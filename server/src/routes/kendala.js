import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { eAdmin, eSuperAdmin, kodeBidangUser } from '../akses.js'
import { requireAuth } from '../auth.js'
import { db } from '../db.js'
import { sendMail } from '../mailer.js'

export const kendalaRouter = Router()
kendalaRouter.use(requireAuth)

const now = () => new Date().toISOString()
const firstIssue = (p) => p.error.issues[0]?.message ?? 'Data tidak valid.'
const ketum = (u) => u.role === 'pengurus' && u.jabatan === 'ketum'

// Kendala HIMA dilaporkan pengurus bidang ke Pembimbing. Bidang wajib ada di akun (dicek saat simpan).
const bolehLaporHima = (u) => u.role === 'pengurus'

// Kendala website dilaporkan semua role ke Super Admin. Kendala HIMA dibaca Pembimbing, Kaprodi, Ketua Umum, admin, dan bidangnya.
function bolehLihat(u, lap) {
  if (lap.pelapor_id === u.id) return true
  if (lap.jenis === 'website') return eSuperAdmin(u.role)
  if (eAdmin(u.role) || u.role === 'pembina' || u.role === 'kaprodi' || ketum(u)) return true
  return u.role === 'pengurus' && kodeBidangUser(u) === lap.bidang
}

const bolehBalas = (u, lap) => (lap.jenis === 'website' ? eSuperAdmin(u.role) : u.role === 'pembina' || ketum(u) || eAdmin(u.role))
const bolehUbahStatus = (u, lap) => (lap.jenis === 'website' ? eSuperAdmin(u.role) : ketum(u) || eAdmin(u.role))

function keluaran(r, u) {
  const balasan = db.prepare('select * from laporan_kendala_balasan where laporan_id = ? order by created_at').all(r.id)
  // Baru jika ada aktivitas (laporan atau balasan) sesudah terakhir dilihat pengguna ini.
  const terakhir = balasan.reduce((m, b) => (b.created_at > m ? b.created_at : m), r.created_at)
  const dilihat = db.prepare('select dilihat_at from laporan_kendala_dilihat where user_id = ? and laporan_id = ?').get(u.id, r.id)
  return {
    baru: !dilihat || terakhir > dilihat.dilihat_at,
    id: r.id,
    jenis: r.jenis,
    kategori: r.kategori,
    bidang: r.bidang,
    judul: r.judul,
    isi: r.isi,
    pelaporId: r.pelapor_id,
    pelaporNama: r.pelapor_nama,
    tiketKode: r.tiket_kode,
    status: r.status,
    createdAt: r.created_at,
    balasan: balasan.map((b) => ({ id: b.id, pengirimNama: b.pengirim_nama, isi: b.isi, createdAt: b.created_at })),
    bisaBalas: bolehBalas(u, r),
    bisaUbahStatus: bolehUbahStatus(u, r),
  }
}

const ambilLaporan = (id) => db.prepare('select * from laporan_kendala where id = ?').get(id)

// Balasan ditandai baru bagi pelapor dan dikirim lewat email (jika SMTP aktif).
function tambahBalasan(laporanId, user, isi) {
  db.prepare('insert into laporan_kendala_balasan (id, laporan_id, pengirim_id, pengirim_nama, isi) values (?,?,?,?,?)').run(randomUUID(), laporanId, user.id, user.nama, isi)
  tandaiDilihat(user.id, laporanId)
  const lap = ambilLaporan(laporanId)
  const pelapor = db.prepare('select email from users where id = ?').get(lap.pelapor_id)
  if (pelapor?.email && lap.pelapor_id !== user.id) {
    Promise.resolve()
      .then(() => sendMail({
        to: pelapor.email,
        subject: `Balasan untuk laporan kendala ${lap.tiket_kode || lap.judul}`,
        text: `${user.nama} membalas laporan kendala Anda "${lap.judul}":\n\n${isi}\n\nBuka menu Laporan kendala di portal HMSI untuk melihat selengkapnya.`,
      }))
      .catch((err) => console.error('Email balasan kendala gagal:', err.message))
  }
}

function tandaiDilihat(userId, laporanId) {
  db.prepare('insert into laporan_kendala_dilihat (user_id, laporan_id, dilihat_at) values (?,?,?) on conflict(user_id, laporan_id) do update set dilihat_at = excluded.dilihat_at').run(userId, laporanId, now())
}

// Nomor tiket berurutan untuk kendala website yang sudah selesai diperbaiki.
function tiketBaru() {
  const { n } = db.prepare("select count(*) as n from laporan_kendala where jenis = 'website' and tiket_kode != ''").get()
  return `TC-${String(n + 1).padStart(4, '0')}`
}

kendalaRouter.post('/:id/dilihat', (req, res) => {
  const cur = ambilLaporan(req.params.id)
  if (!cur || !bolehLihat(req.user, cur)) return res.status(404).json({ error: 'Laporan kendala tidak ditemukan.' })
  tandaiDilihat(req.user.id, cur.id)
  res.json({ ok: true })
})

kendalaRouter.get('/', (req, res) => {
  const laporan = db.prepare('select * from laporan_kendala order by created_at desc').all()
  res.json(laporan.filter((l) => bolehLihat(req.user, l)).map((l) => keluaran(l, req.user)))
})

// Tujuan laporan: kendala HIMA ke Pembimbing, atau kendala sistem dan CMS ke Super Admin (bertiket testcase).
export const KATEGORI = {
  anggota_hima: { jenis: 'hima', label: 'Kendala anggota HIMA (ke Pembimbing)' },
  bidang_hima: { jenis: 'hima', label: 'Kendala bidang HIMA (ke Pembimbing)' },
  sistem_website: { jenis: 'website', label: 'Kendala sistem website (ke Super Admin)' },
  cms_portal: { jenis: 'website', label: 'Kendala portal HIMA untuk CMS (ke Super Admin)' },
}

const kendalaSchema = z.object({
  kategori: z.enum(Object.keys(KATEGORI), { error: 'Tujuan kendala tidak valid.' }),
  judul: z.string().trim().min(3, 'Judul kendala minimal 3 huruf.').max(150),
  isi: z.string().trim().min(10, 'Jelaskan kendala minimal 10 huruf.').max(2000),
})

// Bidang untuk kendala HIMA diambil dari akun, bukan dari isian.
kendalaRouter.post('/', (req, res) => {
  const u = req.user
  const parsed = kendalaSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const jenis = KATEGORI[d.kategori].jenis
  let bidang = ''
  if (jenis === 'hima') {
    if (!bolehLaporHima(u)) return res.status(403).json({ error: 'Kendala HIMA hanya dapat dilaporkan pengurus bidang.' })
    bidang = kodeBidangUser(u)
    if (!bidang) return res.status(403).json({ error: 'Akun ini belum punya bidang, sehingga tidak bisa melaporkan kendala HIMA.' })
  }
  const id = randomUUID()
  const tiket = ''
  db.prepare('insert into laporan_kendala (id, jenis, kategori, bidang, judul, isi, pelapor_id, pelapor_nama, tiket_kode) values (?,?,?,?,?,?,?,?,?)').run(id, jenis, d.kategori, bidang, d.judul, d.isi, u.id, u.nama, tiket)
  tandaiDilihat(u.id, id)
  res.status(201).json(keluaran(ambilLaporan(id), u))
})

// Tindak lanjut: Super Admin untuk kendala website, Ketua Umum atau admin untuk kendala HIMA.
// Pesan opsional dikirim sebagai balasan ke pelapor, misalnya saat kendala sudah diselesaikan.
const statusSchema = z.object({
  status: z.enum(['baru', 'ditindaklanjuti', 'selesai'], { error: 'Status tidak valid.' }),
  pesan: z.string().trim().max(2000, 'Pesan maksimal 2000 huruf.').default(''),
})
kendalaRouter.patch('/:id/status', (req, res) => {
  const cur = ambilLaporan(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Laporan kendala tidak ditemukan.' })
  if (!bolehUbahStatus(req.user, cur)) {
    return res.status(403).json({ error: cur.jenis === 'website' ? 'Hanya Super Admin yang dapat menindaklanjuti kendala website.' : 'Hanya Ketua Umum atau admin yang dapat mencatat tindak lanjut kendala HIMA.' })
  }
  const parsed = statusSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const tiketKode = cur.jenis === 'website' && parsed.data.status === 'selesai' && !cur.tiket_kode ? tiketBaru() : cur.tiket_kode
  db.prepare('update laporan_kendala set status = ?, tiket_kode = ?, updated_at = ? where id = ?').run(parsed.data.status, tiketKode, now(), cur.id)
  if (parsed.data.pesan) tambahBalasan(cur.id, req.user, parsed.data.pesan)
  res.json(keluaran(ambilLaporan(cur.id), req.user))
})

const balasanSchema = z.object({
  isi: z.string().trim().min(3, 'Pesan minimal 3 huruf.').max(2000, 'Pesan maksimal 2000 huruf.'),
})
kendalaRouter.post('/:id/balasan', (req, res) => {
  const cur = ambilLaporan(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Laporan kendala tidak ditemukan.' })
  if (!bolehBalas(req.user, cur)) return res.status(403).json({ error: 'Anda tidak dapat membalas laporan kendala ini.' })
  const parsed = balasanSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  tambahBalasan(cur.id, req.user, parsed.data.isi)
  res.status(201).json(keluaran(cur, req.user))
})
