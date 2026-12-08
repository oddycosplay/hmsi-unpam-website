import { Router } from 'express'
import { eAdmin } from '../akses.js'
import express from 'express'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { kodeBidangUser } from '../akses.js'
import { requireAuth, requireRole } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'
import { sendMail } from '../mailer.js'

const router = Router()
router.use(requireAuth)

// ---------- Pembantu ----------

// Tanggal hari ini menurut WIB (YYYY-MM-DD).
function todayWIB() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
}

// Tanggal paling awal yang boleh dipakai kegiatan: satu bulan setelah hari ini.
export function earliestDate(today = todayWIB()) {
  const [y, m, d] = today.split('-').map(Number)
  const t = new Date(Date.UTC(y, m, 1)) // tanggal 1 bulan berikutnya (m sudah 1-based)
  const lastDay = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate()
  t.setUTCDate(Math.min(d, lastDay))
  return t.toISOString().slice(0, 10)
}

const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat TTTT-BB-HH.')
  .refine((v) => !Number.isNaN(Date.parse(v)), 'Tanggal tidak valid.')

const jam = z.string().regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/, 'Jam harus berformat JJ:MM.')

// Tanggal selesai dan jam bersifat opsional (teks kosong); bila diisi harus berurutan.
export function cekJadwal(mulai, selesai, jamMulai, jamSelesai) {
  if (selesai && !mulai) return 'Isi tanggal mulai sebelum tanggal selesai.'
  if (selesai && selesai < mulai) return 'Tanggal selesai tidak boleh sebelum tanggal mulai.'
  if (jamSelesai && !jamMulai) return 'Isi jam mulai sebelum jam selesai.'
  if (jamSelesai && (!selesai || selesai === mulai) && jamSelesai <= jamMulai) return 'Jam selesai harus setelah jam mulai.'
  return null
}

// Workshop dan seminar tetap khusus bidang PA, jadi kelompok `jenis` diturunkan dari nama jenis kegiatannya.
const kelompokJenis = (nama) => (/workshop|seminar/i.test(nama) ? 'workshop_seminar' : 'kegiatan_lain')

const fields = {
  jenisKegiatan: z.string().trim().max(80, 'Jenis kegiatan maksimal 80 huruf.').optional(),
  tanggalSelesai: dateStr.or(z.literal('')).optional(),
  jamMulai: jam.optional(),
  jamSelesai: jam.optional(),
  lokasi: z.string().trim().max(150, 'Lokasi maksimal 150 huruf.').optional(),
  ketuaPelaksana: z.string().trim().max(100, 'Nama ketua pelaksana maksimal 100 huruf.').optional(),
  namaKegiatan: z.string().trim().min(3, 'Nama kegiatan minimal 3 huruf.').max(150),
  jenis: z.enum(['workshop_seminar', 'kegiatan_lain'], { error: 'Jenis proposal tidak valid.' }).default('kegiatan_lain'),
  tanggalPelaksanaan: dateStr,
  penanggungJawab: z.string().trim().min(2, 'Penanggung jawab wajib diisi.').max(100),
  deskripsi: z.string().trim().max(2000).default(''),
}
const createSchema = z.object(fields)
const updateSchema = z.object(fields).partial()

function checkDate(tanggal) {
  const min = earliestDate()
  if (tanggal < min) return `Proposal harus diajukan paling lambat satu bulan sebelum kegiatan. Tanggal kegiatan paling awal: ${min}.`
  return null
}

function checkJenisPA(user, jenis) {
  if (jenis === 'workshop_seminar' && kodeBidangUser(user) !== 'PA') {
    return 'Proposal workshop atau seminar hanya dapat diajukan oleh pengurus bidang PA (Pengembang Akademik).'
  }
  return null
}

function firstIssue(parsed) {
  return parsed.error.issues[0]?.message ?? 'Data tidak valid.'
}

// Tahap persetujuan berurutan dan wajib: setiap tahap harus punya pemegang aktif. Kaprodi adalah validasi akhir (PRO-11).
export const TAHAP = ['sekum', 'bendahara', 'ketum', 'pembina', 'kaprodi']
export const tahapLabel = { sekum: 'Sekretaris Umum', bendahara: 'Bendahara', ketum: 'Ketua Umum', pembina: 'Pembimbing', kaprodi: 'Pembina' }

// Pemegang tahap harus ada dan aktif. Pengusul tidak pernah dihitung sebagai pemegang tahap yang ia ajukan sendiri.
function adaPemegang(tahap, pengusulId) {
  if (tahap === 'pembina' || tahap === 'kaprodi') {
    return !!db.prepare("select 1 from users where role = ? and status = 'approved' and id != ? limit 1").get(tahap, pengusulId)
  }
  return !!db.prepare("select 1 from users where role = 'pengurus' and jabatan = ? and status = 'approved' and id != ? limit 1").get(tahap, pengusulId)
}
// Tahap berikutnya dari indeks tertentu. Tidak ada tahap yang boleh dilewati: bila pemegangnya belum ada, `kurang` berisi tahap itu.
function cariTahap(mulai, pengusulId) {
  if (mulai >= TAHAP.length) return { tahap: null }
  const t = TAHAP[mulai]
  if (!adaPemegang(t, pengusulId)) return { tahap: null, kurang: t }
  return { tahap: t }
}
const pesanKurang = (t) => `Tahap ${tahapLabel[t]} belum memiliki pemegang jabatan aktif. Proposal belum bisa diteruskan.`
const tahapSaatIni = (r) => r.tahap ?? 'pembina'
// Siapa yang boleh memutuskan pada tahap berjalan: pemegang jabatan (bukan pengusul sendiri), Pembina, atau Kaprodi.
function bolehMemutuskan(user, r) {
  if (!user || r.status !== 'menunggu' || r.pengusul_id === user.id) return false
  const t = tahapSaatIni(r)
  if (t === 'pembina') return user.role === 'pembina'
  if (t === 'kaprodi') return user.role === 'kaprodi'
  return user.role === 'pengurus' && user.jabatan === t
}
// ---------- Pemberitahuan email ----------
// Dikirim setelah perubahan tersimpan dan tidak pernah menggagalkan permintaan: galat hanya dicatat di log.
function kirimBerlatar(daftar) {
  if (!daftar.length) return
  void Promise.allSettled(
    daftar.map((m) =>
      Promise.race([sendMail(m), new Promise((_, rej) => setTimeout(() => rej(new Error('waktu habis')), 8000))]).catch((e) => console.error('[email proposal gagal]', m.to, e.message)),
    ),
  )
}
const tautan = (id) => `${config.appUrl}/dashboard/proposal/${id}`
const tglIndo = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

// Penerima di sebuah tahap: pemegang jabatan, Pembina, atau Kaprodi yang akunnya aktif, kecuali pengusul sendiri.
function pemeriksaDi(tahap, pengusulId) {
  if (tahap === 'pembina' || tahap === 'kaprodi') {
    return db.prepare('select email, nama from users where role = ? and status = \'approved\' and id != ?').all(tahap, pengusulId).slice(0, 20)
  }
  return db.prepare("select email, nama from users where role = 'pengurus' and jabatan = ? and status = 'approved' and id != ?").all(tahap, pengusulId).slice(0, 20)
}

function kabariGiliran(id) {
  const r = find(id)
  if (!r || r.status !== 'menunggu') return
  const t = tahapSaatIni(r)
  kirimBerlatar(
    pemeriksaDi(t, r.pengusul_id).map((u) => ({
      to: u.email,
      subject: `Proposal menunggu pemeriksaan ${tahapLabel[t]}: ${r.nama_kegiatan}`,
      text: `Halo ${u.nama},\n\nProposal "${r.nama_kegiatan}" (bidang ${r.bidang}, kegiatan ${tglIndo(r.tanggal_pelaksanaan)}) sedang menunggu pemeriksaan ${tahapLabel[t]}.\n\nPeriksa di:\n${tautan(r.id)}\n\nHMSI Universitas Pamulang`,
    })),
  )
}

// Pengingat berkala bagi pemeriksa yang sedang bergiliran. Dipanggil terjadwal dari index.js.
// Satu pengingat per reminderDays hari pada tiap tahap, paling banyak 3 kali; berpindah tahap menghitung dari awal.
export const MAKS_PENGINGAT = 3
export function jalankanPengingat(sekarang = new Date()) {
  if (config.reminderDays <= 0) return 0
  let terkirim = 0
  const rows = db.prepare("select p.*, u.nama as pengusul_nama from proposals p join users u on u.id = p.pengusul_id where p.status = 'menunggu'").all()
  for (const r of rows) {
    const masuk = new Date(masukTahapAt(r))
    if (sekarang.getTime() - masuk.getTime() < config.reminderDays * HARI) continue
    const sudah = r.pengingat_at && new Date(r.pengingat_at) >= masuk ? r.pengingat_n : 0
    if (sudah >= MAKS_PENGINGAT) continue
    if (r.pengingat_at && new Date(r.pengingat_at) >= masuk && sekarang.getTime() - new Date(r.pengingat_at).getTime() < config.reminderDays * HARI) continue
    const t = tahapSaatIni(r)
    const penerima = pemeriksaDi(t, r.pengusul_id)
    if (!penerima.length) continue
    const hari = hariMenunggu(r, sekarang)
    // Catat dulu supaya pengiriman yang lambat atau gagal tidak diulang pada putaran berikutnya.
    db.prepare('update proposals set pengingat_at = ?, pengingat_n = ? where id = ?').run(sekarang.toISOString(), sudah + 1, r.id)
    kirimBerlatar(
      penerima.map((u) => ({
        to: u.email,
        subject: `Pengingat: proposal menunggu ${tahapLabel[t]} sudah ${hari} hari: ${r.nama_kegiatan}`,
        text: `Halo ${u.nama},\n\nProposal "${r.nama_kegiatan}" (bidang ${r.bidang}, kegiatan ${tglIndo(r.tanggal_pelaksanaan)}) sudah ${hari} hari menunggu pemeriksaan ${tahapLabel[t]}.\n\nPeriksa di:\n${tautan(r.id)}\n\nPengingat ini dikirim paling banyak ${MAKS_PENGINGAT} kali untuk tiap tahap.\nHMSI Universitas Pamulang`,
      })),
    )
    terkirim += 1
  }
  return terkirim
}

function kabariPengusul(id, jenis, oleh) {
  const r = find(id)
  if (!r) return
  const u = db.prepare("select email, nama from users where id = ? and status = 'approved'").get(r.pengusul_id)
  if (!u) return
  const dikembalikan = jenis === 'dikembalikan'
  const ditolak = jenis === 'ditolak_permanen'
  kirimBerlatar([
    {
      to: u.email,
      subject: ditolak ? `Proposal ditolak permanen: ${r.nama_kegiatan}` : dikembalikan ? `Proposal dikembalikan untuk revisi: ${r.nama_kegiatan}` : `Proposal disetujui: ${r.nama_kegiatan}`,
      text: ditolak
        ? `Halo ${u.nama},\n\nProposal "${r.nama_kegiatan}" ditolak permanen oleh ${oleh}.\n\nCatatan:\n${r.catatan ?? '-'}\n\nLihat di:\n${tautan(r.id)}\n\nHMSI Universitas Pamulang`
        : dikembalikan
          ? `Halo ${u.nama},\n\nProposal "${r.nama_kegiatan}" dikembalikan oleh ${oleh} untuk direvisi.\n\nCatatan:\n${r.catatan ?? '-'}\n\nPerbaiki dan ajukan kembali di:\n${tautan(r.id)}\n\nHMSI Universitas Pamulang`
          : `Halo ${u.nama},\n\nProposal "${r.nama_kegiatan}" sudah disetujui seluruh pemeriksa. Lembar pengesahan siap dicetak di:\n${tautan(r.id)}\n\nHMSI Universitas Pamulang`,
    },
  ])
}

const punyaJabatan = (u) => u.role === 'pengurus' && ['sekum', 'bendahara', 'ketum'].includes(u.jabatan)

const HARI = 86_400_000
// Kapan proposal masuk ke tahap berjalan: peristiwa terakhir yang menaruhnya di antrean. Baris lama tanpa riwayat memakai waktu pengajuan.
function masukTahapAt(r) {
  const e = db.prepare("select max(created_at) as t from proposal_events where proposal_id = ? and aksi in ('dikirim','diajukan_kembali','diteruskan')").get(r.id)
  return e?.t ?? r.diajukan_at ?? r.updated_at
}
const hariMenunggu = (r, sekarang = new Date()) => Math.max(0, Math.floor((sekarang.getTime() - new Date(masukTahapAt(r)).getTime()) / HARI))

function toProposal(r, user) {
  const berjalan = r.status === 'menunggu' || r.status === 'revisi'
  const menunggu = r.status === 'menunggu' ? hariMenunggu(r) : undefined
  return {
    menungguHari: menunggu,
    terlambat: menunggu !== undefined && config.reminderDays > 0 ? menunggu >= config.reminderDays : undefined,
    tahap: berjalan ? tahapSaatIni(r) : undefined,
    tahapLabel: berjalan ? tahapLabel[tahapSaatIni(r)] : undefined,
    giliranSaya: user ? bolehMemutuskan(user, r) : undefined,
    id: r.id,
    namaKegiatan: r.nama_kegiatan,
    bidang: r.bidang,
    jenis: r.jenis ?? 'kegiatan_lain',
    jenisKegiatan: r.jenis_kegiatan,
    tanggalPelaksanaan: r.tanggal_pelaksanaan,
    tanggalSelesai: r.tanggal_selesai,
    jamMulai: r.jam_mulai,
    jamSelesai: r.jam_selesai,
    lokasi: r.lokasi,
    ketuaPelaksana: r.ketua_pelaksana,
    penanggungJawab: r.penanggung_jawab,
    deskripsi: r.deskripsi,
    status: r.status,
    catatan: r.catatan ?? undefined,
    berkasNama: r.berkas_nama ?? undefined,
    pengusulId: r.pengusul_id,
    pengusulNama: r.pengusul_nama ?? undefined,
    diajukanAt: r.diajukan_at ?? undefined,
    diputuskanAt: r.diputuskan_at ?? undefined,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }
}

const SELECT = `select p.*, u.nama as pengusul_nama from proposals p join users u on u.id = p.pengusul_id`

function find(id) {
  return db.prepare(`${SELECT} where p.id = ?`).get(id)
}

// Siapa boleh melihat proposal: pengusul, pengurus sebidang, BPH, Pembina, Kaprodi. Draf hanya milik pengusul.
function canView(user, p) {
  if (p.pengusul_id === user.id) return true
  if (p.status === 'draf') return false
  if (user.role === 'pembina' || user.role === 'kaprodi' || user.role === 'super_admin') return true
  if (punyaJabatan(user) || kodeBidangUser(user) === 'BPH') return true
  return user.role === 'pengurus' && !!user.bidang && user.bidang === p.bidang
}

const isOwner = (user, p) => user.role === 'pengurus' && p.pengusul_id === user.id

function addEvent(proposalId, user, aksi, catatan = null, tahap = null) {
  db.prepare('insert into proposal_events (proposal_id, actor_id, actor_nama, aksi, catatan, tahap) values (?,?,?,?,?,?)').run(
    proposalId,
    user.id,
    user.nama,
    aksi,
    catatan,
    tahap,
  )
}

const now = () => new Date().toISOString()

// ---------- Template pengesahan (PRO-10) ----------

const rawFile = express.raw({ type: () => true, limit: config.maxUploadBytes })

function detectType(buf) {
  if (buf.length >= 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-') return { ext: 'pdf', mime: 'application/pdf' }
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04)
    return { ext: 'docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }
  return null
}

router.get('/template-pengesahan', (req, res) => {
  if (!['pengurus', 'pembina', 'kaprodi', 'admin', 'super_admin'].includes(req.user.role)) return res.status(403).json({ error: 'Tidak punya akses.' })
  const t = db.prepare('select * from template_pengesahan where id = 1').get()
  if (!t) return res.json({ ada: false })
  res.json({ ada: true, nama: t.nama, ukuran: t.ukuran, uploaderNama: t.uploader_nama, updatedAt: t.updated_at })
})

router.get('/template-pengesahan/unduh', (req, res) => {
  if (!['pengurus', 'pembina', 'kaprodi', 'admin', 'super_admin'].includes(req.user.role)) return res.status(403).json({ error: 'Tidak punya akses.' })
  const t = db.prepare('select * from template_pengesahan where id = 1').get()
  if (!t) return res.status(404).json({ error: 'Template pengesahan belum diunggah.' })
  const path = join(config.uploadDir, t.file)
  if (!existsSync(path)) return res.status(404).json({ error: 'Berkas template tidak ditemukan di server.' })
  res.download(path, t.nama)
})

router.put('/template-pengesahan', (req, res, next) => {
  if (req.user.role !== 'pembina' && req.user.role !== 'kaprodi') {
    return res.status(403).json({ error: 'Hanya Kaprodi atau Pembina yang dapat mengunggah template pengesahan.' })
  }
  rawFile(req, res, (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Berkas terlalu besar. Maksimal 10 MB.' })
    if (err) return next(err)
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Berkas kosong.' })
    const type = detectType(buf)
    if (!type) return res.status(415).json({ error: 'Jenis berkas harus PDF atau DOCX.' })
    let nama = 'template_pengesahan'
    try {
      nama = decodeURIComponent(String(req.get('x-nama-berkas') ?? 'template_pengesahan')).replace(/[^\w\s.\-()]/g, '_').slice(0, 120) || 'template_pengesahan'
    } catch {
      /* nama asli tidak terbaca */
    }
    if (!nama.toLowerCase().endsWith(`.${type.ext}`)) nama = `${nama}.${type.ext}`
    mkdirSync(config.uploadDir, { recursive: true })
    const file = `tpl_${randomUUID()}.${type.ext}`
    writeFileSync(join(config.uploadDir, file), buf)
    const lama = db.prepare('select file from template_pengesahan where id = 1').get()
    if (lama?.file) {
      try {
        unlinkSync(join(config.uploadDir, lama.file))
      } catch {
        /* abaikan */
      }
    }
    const waktu = now()
    db.prepare(
      `insert into template_pengesahan (id, nama, file, tipe, ukuran, uploader_id, uploader_nama, updated_at)
       values (1, ?, ?, ?, ?, ?, ?, ?)
       on conflict(id) do update set nama = excluded.nama, file = excluded.file, tipe = excluded.tipe, ukuran = excluded.ukuran, uploader_id = excluded.uploader_id, uploader_nama = excluded.uploader_nama, updated_at = excluded.updated_at`,
    ).run(nama, file, type.ext, buf.length, req.user.id, req.user.nama, waktu)
    res.json({ ada: true, nama, ukuran: buf.length, uploaderNama: req.user.nama, updatedAt: waktu })
  })
})

// ---------- Daftar dan ringkasan ----------

router.get('/', (req, res) => {
  const u = req.user
  const status = z.enum(['draf', 'menunggu', 'revisi', 'disetujui', 'ditolak']).safeParse(req.query.status)
  const filter = status.success ? ' and p.status = ?' : ''
  const args = status.success ? [status.data] : []
  let rows
  if (punyaJabatan(u) || kodeBidangUser(u) === 'BPH') {
    rows = db.prepare(`${SELECT} where (p.pengusul_id = ? or p.status != 'draf')${filter} order by p.updated_at desc`).all(u.id, ...args)
  } else if (u.role === 'pengurus') {
    rows = db
      .prepare(`${SELECT} where (p.pengusul_id = ? or (p.bidang = ? and ? != '' and p.status != 'draf'))${filter} order by p.updated_at desc`)
      .all(u.id, u.bidang, u.bidang, ...args)
  } else if (u.role === 'pembina' || u.role === 'kaprodi' || u.role === 'super_admin') {
    rows = db.prepare(`${SELECT} where p.status != 'draf'${filter} order by p.updated_at desc`).all(...args)
  } else {
    return res.status(403).json({ error: 'Tidak punya akses.' })
  }
  res.json(rows.map((r) => toProposal(r, u)))
})

router.get('/ringkasan', (req, res) => {
  if (req.user.role !== 'pembina' && req.user.role !== 'kaprodi') return res.status(403).json({ error: 'Tidak punya akses.' })
  const out = { menunggu: 0, revisi: 0, disetujui: 0, ditolak: 0 }
  for (const r of db.prepare("select status, count(*) as n from proposals where status != 'draf' group by status").all()) out[r.status] = r.n
  res.json(out)
})

// Jenis kegiatan yang pernah dipakai bidang sendiri, supaya jenis tambahan muncul lagi di pilihan.
router.get('/jenis-kegiatan', requireRole('pengurus'), (req, res) => {
  const rows = db.prepare("select distinct jenis_kegiatan as nama from proposals where bidang = ? and jenis_kegiatan != '' order by 1 collate nocase").all(String(req.user.bidang ?? '').trim())
  res.json(rows.map((r) => r.nama))
})

// ---------- Buat dan ubah (pengurus) ----------

router.post('/', requireRole('pengurus'), (req, res) => {
  const parsed = createSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  // Bidang diambil dari akun, bukan dari isian formulir (PRO-13).
  // Nilai bidang akun dipakai apa adanya agar sejalan dengan pemeriksaan kepemilikan di canView.
  const bidang = String(req.user.bidang ?? '').trim()
  if (!bidang || bidang === '-') return res.status(403).json({ error: 'Akun ini belum punya bidang, sehingga tidak bisa mengajukan proposal.' })
  const jenis = d.jenisKegiatan ? kelompokJenis(d.jenisKegiatan) : d.jenis
  const paErr = checkJenisPA(req.user, jenis)
  if (paErr) return res.status(403).json({ error: paErr })
  const dateErr = checkDate(d.tanggalPelaksanaan) ?? cekJadwal(d.tanggalPelaksanaan, d.tanggalSelesai, d.jamMulai, d.jamSelesai)
  if (dateErr) return res.status(400).json({ error: dateErr })
  const id = randomUUID()
  db.prepare(
    `insert into proposals (id, nama_kegiatan, bidang, jenis, tanggal_pelaksanaan, penanggung_jawab, deskripsi, pengusul_id, jenis_kegiatan, tanggal_selesai, jam_mulai, jam_selesai, lokasi, ketua_pelaksana)
     values (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).run(id, d.namaKegiatan, bidang, jenis, d.tanggalPelaksanaan, d.penanggungJawab, d.deskripsi, req.user.id, d.jenisKegiatan ?? '', d.tanggalSelesai ?? '', d.jamMulai ?? '', d.jamSelesai ?? '', d.lokasi ?? '', d.ketuaPelaksana ?? '')
  addEvent(id, req.user, 'dibuat')
  res.status(201).json(toProposal(find(id), req.user))
})

router.patch('/:id', requireRole('pengurus'), (req, res) => {
  const p = find(req.params.id)
  if (!p || !canView(req.user, p)) return res.status(404).json({ error: 'Proposal tidak ditemukan.' })
  if (!isOwner(req.user, p)) return res.status(403).json({ error: 'Hanya pengusul yang bisa mengubah proposal.' })
  if (p.status !== 'draf' && p.status !== 'revisi') return res.status(409).json({ error: 'Proposal yang sedang diperiksa atau sudah disetujui tidak bisa diubah.' })
  const parsed = updateSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const jenisKegiatan = d.jenisKegiatan || p.jenis_kegiatan
  // Skema partial tetap mengisi default `jenis`, jadi hanya dipakai bila memang dikirim.
  const jenisBaru = jenisKegiatan ? kelompokJenis(jenisKegiatan) : req.body?.jenis ? d.jenis : (p.jenis ?? 'kegiatan_lain')
  const paErr = checkJenisPA(req.user, jenisBaru)
  if (paErr) return res.status(403).json({ error: paErr })
  if (d.tanggalPelaksanaan) {
    const dateErr = checkDate(d.tanggalPelaksanaan)
    if (dateErr) return res.status(400).json({ error: dateErr })
  }
  const baru = {
    tanggalSelesai: d.tanggalSelesai ?? p.tanggal_selesai,
    jamMulai: d.jamMulai ?? p.jam_mulai,
    jamSelesai: d.jamSelesai ?? p.jam_selesai,
  }
  const jadwalErr = cekJadwal(d.tanggalPelaksanaan ?? p.tanggal_pelaksanaan, baru.tanggalSelesai, baru.jamMulai, baru.jamSelesai)
  if (jadwalErr) return res.status(400).json({ error: jadwalErr })
  db.prepare('update proposals set jenis_kegiatan = ?, tanggal_selesai = ?, jam_mulai = ?, jam_selesai = ?, lokasi = ?, ketua_pelaksana = ? where id = ?').run(
    jenisKegiatan, baru.tanggalSelesai, baru.jamMulai, baru.jamSelesai, d.lokasi ?? p.lokasi, d.ketuaPelaksana ?? p.ketua_pelaksana, p.id,
  )
  db.prepare(
    `update proposals set nama_kegiatan = ?, jenis = ?, tanggal_pelaksanaan = ?, penanggung_jawab = ?, deskripsi = ?, updated_at = ? where id = ?`,
  ).run(
    d.namaKegiatan ?? p.nama_kegiatan,
    jenisBaru,
    d.tanggalPelaksanaan ?? p.tanggal_pelaksanaan,
    d.penanggungJawab ?? p.penanggung_jawab,
    d.deskripsi ?? p.deskripsi,
    now(),
    p.id,
  )
  res.json(toProposal(find(p.id), req.user))
})

// ---------- Berkas ----------

router.put('/:id/berkas', requireRole('pengurus'), (req, res, next) => {
  rawFile(req, res, (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Berkas terlalu besar. Maksimal 10 MB.' })
    if (err) return next(err)
    const p = find(req.params.id)
    if (!p || !canView(req.user, p)) return res.status(404).json({ error: 'Proposal tidak ditemukan.' })
    if (!isOwner(req.user, p)) return res.status(403).json({ error: 'Hanya pengusul yang bisa mengunggah berkas.' })
    if (p.status !== 'draf' && p.status !== 'revisi') return res.status(409).json({ error: 'Berkas tidak bisa diganti pada status ini.' })
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Berkas kosong.' })
    const type = detectType(buf)
    if (!type) return res.status(415).json({ error: 'Jenis berkas harus PDF atau DOCX.' })
    let nama = 'proposal'
    try {
      nama = decodeURIComponent(String(req.get('x-nama-berkas') ?? 'proposal')).replace(/[^\w\s.\-()]/g, '_').slice(0, 120) || 'proposal'
    } catch {
      /* nama asli tidak terbaca, pakai bawaan */
    }
    if (!nama.toLowerCase().endsWith(`.${type.ext}`)) nama = `${nama}.${type.ext}`
    mkdirSync(config.uploadDir, { recursive: true })
    const file = `${randomUUID()}.${type.ext}`
    writeFileSync(join(config.uploadDir, file), buf)
    if (p.berkas_file) {
      try {
        unlinkSync(join(config.uploadDir, p.berkas_file))
      } catch {
        /* berkas lama sudah tidak ada */
      }
    }
    db.prepare('update proposals set berkas_nama = ?, berkas_file = ?, updated_at = ? where id = ?').run(nama, file, now(), p.id)
    addEvent(p.id, req.user, 'berkas_diganti', nama)
    res.json(toProposal(find(p.id), req.user))
  })
})

router.get('/:id/berkas', (req, res) => {
  const p = find(req.params.id)
  if (!p || !canView(req.user, p)) return res.status(404).json({ error: 'Proposal tidak ditemukan.' })
  if (!p.berkas_file) return res.status(404).json({ error: 'Belum ada berkas.' })
  const path = join(config.uploadDir, p.berkas_file)
  if (!existsSync(path)) return res.status(404).json({ error: 'Berkas tidak ditemukan di server.' })
  res.download(path, p.berkas_nama ?? p.berkas_file)
})

// ---------- Detail dan riwayat ----------

router.get('/:id', (req, res) => {
  const p = find(req.params.id)
  if (!p || !canView(req.user, p)) return res.status(404).json({ error: 'Proposal tidak ditemukan.' })
  const events = db
    .prepare('select id, actor_nama, aksi, catatan, tahap, created_at from proposal_events where proposal_id = ? order by id')
    .all(p.id)
    .map((e) => ({ id: e.id, aktor: e.actor_nama, aksi: e.aksi, catatan: e.catatan ?? undefined, tahap: e.tahap ?? undefined, waktu: e.created_at }))
  res.json({ ...toProposal(p, req.user), riwayat: events, bisaDiubah: isOwner(req.user, p) && (p.status === 'draf' || p.status === 'revisi') })
})

// ---------- Alur status ----------

router.post('/:id/kirim', requireRole('pengurus'), (req, res) => {
  const p = find(req.params.id)
  if (!p || !canView(req.user, p)) return res.status(404).json({ error: 'Proposal tidak ditemukan.' })
  if (!isOwner(req.user, p)) return res.status(403).json({ error: 'Hanya pengusul yang bisa mengirim proposal.' })
  if (p.status !== 'draf' && p.status !== 'revisi') return res.status(409).json({ error: 'Proposal ini sudah dikirim.' })
  if (!p.berkas_file) return res.status(400).json({ error: 'Unggah berkas proposal dulu sebelum mengirim.' })
  const dateErr = checkDate(p.tanggal_pelaksanaan)
  if (dateErr) return res.status(400).json({ error: dateErr })
  const aksi = p.status === 'revisi' ? 'diajukan_kembali' : 'dikirim'
  const t = now()
  // Setelah revisi, proposal kembali ke tahap yang mengembalikannya.
  const mulai = p.status === 'revisi' && p.tahap ? Math.max(0, TAHAP.indexOf(p.tahap)) : 0
  const tujuan = cariTahap(mulai, p.pengusul_id)
  if (!tujuan.tahap) return res.status(409).json({ error: pesanKurang(tujuan.kurang) })
  db.transaction(() => {
    db.prepare("update proposals set status = 'menunggu', tahap = ?, diajukan_at = ?, updated_at = ? where id = ?").run(tujuan.tahap, t, t, p.id)
    addEvent(p.id, req.user, aksi, null, tujuan.tahap)
  })()
  kabariGiliran(p.id)
  res.json(toProposal(find(p.id), req.user))
})

const keputusanSchema = z.discriminatedUnion('setuju', [
  z.object({ setuju: z.literal(true), catatan: z.string().trim().max(1000).optional() }),
  z.object({
    setuju: z.literal(false),
    tolakPermanen: z.boolean().optional(),
    catatan: z.string({ error: 'Pengembalian atau penolakan wajib disertai catatan.' }).trim().min(1, 'Pengembalian atau penolakan wajib disertai catatan.').max(1000),
  }),
])

router.post('/:id/keputusan', (req, res) => {
  const parsed = keputusanSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = find(req.params.id)
  if (!p || !canView(req.user, p)) return res.status(404).json({ error: 'Proposal tidak ditemukan.' })
  if (p.status !== 'menunggu') return res.status(409).json({ error: 'Proposal ini tidak sedang menunggu pemeriksaan.' })
  const sekarang = tahapSaatIni(p)
  if (p.pengusul_id === req.user.id) return res.status(403).json({ error: 'Kamu tidak bisa memutuskan proposal yang kamu ajukan sendiri.' })
  if (!bolehMemutuskan(req.user, p)) return res.status(403).json({ error: `Proposal ini sedang menunggu pemeriksaan ${tahapLabel[sekarang]}.` })
  const d = parsed.data
  // Persetujuan hanya boleh diteruskan bila tahap berikutnya sudah punya pemegang aktif. Kaprodi adalah tahap terakhir.
  if (d.setuju && sekarang !== 'kaprodi') {
    const berikut = sekarang === 'pembina' ? 'kaprodi' : TAHAP[TAHAP.indexOf(sekarang) + 1]
    if (!adaPemegang(berikut, p.pengusul_id)) return res.status(409).json({ error: pesanKurang(berikut) })
  }
  const t = now()
  let hasilAkhir = 'diteruskan'
  const result = db.transaction(() => {
    const guard = "id = ? and status = 'menunggu' and coalesce(tahap, 'pembina') = ?"
    if (!d.setuju) {
      // Penolakan permanen: Kaprodi, Pembina, atau admin.
      if (d.tolakPermanen && (req.user.role === 'kaprodi' || req.user.role === 'pembina' || eAdmin(req.user.role))) {
        const info = db.prepare(`update proposals set status = 'ditolak', catatan = ?, diputuskan_at = ?, updated_at = ? where ${guard}`).run(d.catatan || null, t, t, p.id, sekarang)
        if (!info.changes) return false
        addEvent(p.id, req.user, 'ditolak_permanen', d.catatan || null, sekarang)
        hasilAkhir = 'ditolak'
        return true
      }
      const info = db.prepare(`update proposals set status = 'revisi', catatan = ?, diputuskan_at = ?, updated_at = ? where ${guard}`).run(d.catatan || null, t, t, p.id, sekarang)
      if (!info.changes) return false
      addEvent(p.id, req.user, 'dikembalikan', d.catatan || null, sekarang)
      hasilAkhir = 'revisi'
      return true
    }
    if (sekarang === 'kaprodi') {
      const info = db.prepare(`update proposals set status = 'disetujui', catatan = ?, diputuskan_at = ?, updated_at = ? where ${guard}`).run(d.catatan || null, t, t, p.id, sekarang)
      if (!info.changes) return false
      addEvent(p.id, req.user, 'divalidasi', d.catatan || null, 'kaprodi')
      addEvent(p.id, req.user, 'disetujui', d.catatan || null, 'kaprodi')
      hasilAkhir = 'disetujui'
      return true
    }
    if (sekarang === 'pembina') {
      const info = db.prepare(`update proposals set tahap = 'kaprodi', catatan = ?, updated_at = ? where ${guard}`).run(d.catatan || null, t, p.id, sekarang)
      if (!info.changes) return false
      addEvent(p.id, req.user, 'diteruskan', d.catatan || null, 'pembina')
      hasilAkhir = 'diteruskan'
      return true
    }
    const tujuan = cariTahap(TAHAP.indexOf(sekarang) + 1, p.pengusul_id)
    if (!tujuan.tahap) return false
    const info = db.prepare(`update proposals set tahap = ?, updated_at = ? where ${guard}`).run(tujuan.tahap, t, p.id, sekarang)
    if (!info.changes) return false
    addEvent(p.id, req.user, 'diteruskan', d.catatan || null, sekarang)
    hasilAkhir = 'diteruskan'
    return true
  })()
  if (!result) return res.status(409).json({ error: 'Proposal ini sudah diputuskan oleh orang lain. Muat ulang halaman.' })
  if (hasilAkhir === 'revisi' || hasilAkhir === 'ditolak') kabariPengusul(p.id, 'dikembalikan', `${tahapLabel[sekarang]} (${req.user.nama})`)
  else if (hasilAkhir === 'disetujui') kabariPengusul(p.id, 'disetujui', req.user.nama)
  else kabariGiliran(p.id)
  res.json(toProposal(find(p.id), req.user))
})

// ---------- Lembar pengesahan ----------

router.get('/:id/pengesahan', (req, res) => {
  const p = find(req.params.id)
  if (!p || !canView(req.user, p)) return res.status(404).json({ error: 'Proposal tidak ditemukan.' })
  if (p.status !== 'disetujui') return res.status(409).json({ error: 'Lembar pengesahan hanya tersedia untuk proposal yang disetujui.' })
  const ev = db
    .prepare("select actor_nama, created_at from proposal_events where proposal_id = ? and aksi in ('disetujui', 'divalidasi') order by id desc limit 1")
    .get(p.id)
  const evPembina = db
    .prepare("select actor_nama, created_at from proposal_events where proposal_id = ? and tahap = 'pembina' and aksi in ('diteruskan', 'disetujui') order by id desc limit 1")
    .get(p.id)
  const evKaprodi = db
    .prepare("select actor_nama, created_at from proposal_events where proposal_id = ? and tahap = 'kaprodi' and aksi in ('divalidasi', 'disetujui') order by id desc limit 1")
    .get(p.id)
  const pemeriksa = db
    .prepare("select tahap, actor_nama, created_at from proposal_events where proposal_id = ? and aksi in ('diteruskan', 'disetujui', 'divalidasi') and tahap is not null order by id desc")
    .all(p.id)
  const terakhir = new Map()
  for (const e of pemeriksa) if (!terakhir.has(e.tahap)) terakhir.set(e.tahap, e)
  res.json({
    ...toProposal(p, req.user),
    pembina: evPembina?.actor_nama ?? ev?.actor_nama ?? '',
    kaprodi: evKaprodi?.actor_nama ?? '',
    disetujuiAt: ev?.created_at ?? p.diputuskan_at,
    pemeriksa: TAHAP.filter((x) => terakhir.has(x)).map((x) => ({ tahap: x, label: tahapLabel[x], nama: terakhir.get(x).actor_nama, waktu: terakhir.get(x).created_at })),
  })
})

export default router
