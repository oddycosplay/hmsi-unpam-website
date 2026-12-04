import express, { Router } from 'express'
import { createHash, randomInt, randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireFitur, requireRole } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'
import { detectImage, imageUrl, removeImage, saveImage } from '../upload.js'

const SESI_AKTIF = 'mubes-v-2026-2027'
const sha256 = (s) => createHash('sha256').update(String(s)).digest('hex')

// Pengaturan tautan Google Form & gambar barcode pendaftaran calon Ketua Umum.
try {
  db.exec(`create table if not exists pendaftaran_ketum (
    id text primary key,
    link_daftar text not null default '',
    barcode_file text,
    updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`)
  // Tabel inti Voting Online sesuai docs/schema-voting-online.md (pemisahan DPT & kotak suara anonim).
  db.exec(`create table if not exists voting_pemilih (
    id text primary key,
    sesi_id text not null,
    nim text not null,
    nama text not null,
    prodi text not null default 'Sistem Informasi' check (prodi = 'Sistem Informasi'),
    kategori_pemilih text not null default 'mahasiswa_aktif' check (kategori_pemilih in ('mahasiswa_aktif', 'alumni')),
    semester text not null default '',
    email text not null default '',
    status text not null default 'belum_memilih' check (status in ('belum_memilih', 'sudah_memilih', 'tidak_sah')),
    kanal text check (kanal in ('online', 'offline')),
    waktu_memilih text,
    created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    updated_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
    unique (sesi_id, nim collate nocase)
  )`)
  db.exec(`create table if not exists voting_otp (
    id text primary key,
    sesi_id text not null,
    pemilih_id text not null references voting_pemilih(id) on delete cascade,
    token_hash text not null,
    expires_at text not null,
    used_at text,
    created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`)
  db.exec(`create table if not exists voting_suara (
    id text primary key,
    sesi_id text not null,
    kandidat_id text not null,
    receipt_hash text not null unique,
    created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
  )`)
} catch {
  /* tabel belum siap */
}

const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'
const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())

// Fase dihitung dari tanggal, supaya tidak perlu diubah tangan setiap hari.
function fase(r, hari) {
  if (!r.mulai) return 'belum'
  const akhir = r.selesai ?? r.mulai
  if (hari < r.mulai) return 'akan'
  if (hari > akhir) return 'selesai'
  return 'berlangsung'
}
const out = (r, hari = todayWIB()) => ({
  id: r.id,
  nama: r.nama,
  urutan: r.urutan,
  mulai: r.mulai ?? undefined,
  selesai: r.selesai ?? undefined,
  keterangan: r.keterangan,
  status: r.status,
  fase: fase(r, hari),
  updatedAt: r.updated_at,
})

// Fase tahap terbit yang namanya memuat kata kunci (mis. "hasil"); null bila tahap itu belum ada.
function faseTahap(kataKunci, hari) {
  const r = db.prepare("select * from tahapan_pemilihan where status = 'terbit' and lower(nama) like ? order by urutan limit 1").get(`%${kataKunci}%`)
  return r ? fase(r, hari) : null
}

const outHasil = (r) => ({
  id: r.id,
  nama: r.nama,
  urutan: r.urutan,
  suaraOnline: r.suara_online,
  suaraOffline: r.suara_offline,
  total: r.suara_online == null && r.suara_offline == null ? null : (r.suara_online ?? 0) + (r.suara_offline ?? 0),
  terpilih: !!r.terpilih,
  status: r.status,
})
const outKetum = (r) => (r && r.nama ? { nama: r.nama, periode: r.periode, foto: r.foto, visi: r.visi, misi: r.misi } : null)
const outPendaftaranKetum = (r) => ({
  linkDaftar: r?.link_daftar ?? '',
  barcodeUrl: imageUrl(r?.barcode_file) ?? '',
})

export const publikPemilihan = Router()
publikPemilihan.get('/pemilihan/pendaftaran', (_req, res) => {
  res.json(outPendaftaranKetum(db.prepare("select * from pendaftaran_ketum where id = 'saat-ini'").get()))
})

// Voting Online: 1) Minta OTP verifikasi DPT khusus Prodi Sistem Informasi (Mahasiswa Aktif & Alumni)
const normNamaPemilih = (s) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase()

function cariNamaSudahMemilih(nama, kecualiId = null) {
  const target = normNamaPemilih(nama)
  if (!target) return null
  const rows = db
    .prepare("select id, nama, nim, kanal from voting_pemilih where sesi_id = ? and status = 'sudah_memilih'")
    .all(SESI_AKTIF)
  return rows.find((r) => r.id !== kecualiId && normNamaPemilih(r.nama) === target) ?? null
}

publikPemilihan.post('/pemilihan/voting/minta-otp', (req, res) => {
  const parsed = z
    .object({
      kategoriPemilih: z.enum(['mahasiswa_aktif', 'alumni'], { error: 'Pilih status pemilih.' }),
      nama: z.string().trim().min(2, 'Nama lengkap minimal 2 huruf.').max(120),
      nim: z.string().trim().regex(/^\d{6,20}$/, 'NIM harus berupa angka 6 sampai 20 digit.'),
      prodi: z.literal('Sistem Informasi', { error: 'Voting hanya untuk Program Studi Sistem Informasi.' }),
      semester: z.string().trim().min(1, 'Isi semester atau tahun lulus.').max(40),
      email: z.string().trim().toLowerCase().email('Email tidak valid.').max(120),
    })
    .safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data

  const cur = db.prepare('select * from voting_pemilih where sesi_id = ? and nim = ? collate nocase').get(SESI_AKTIF, d.nim)
  if (cur?.status === 'sudah_memilih') {
    return res.status(409).json({
      error: `NIM ${d.nim} sudah menggunakan hak pilih melalui kanal ${cur.kanal ?? 'online'}. 1 NIM dan 1 Nama hanya dapat memilih 1 paslon.`,
    })
  }
  const namaTerpakai = cariNamaSudahMemilih(d.nama, cur?.id)
  if (namaTerpakai) {
    return res.status(409).json({
      error: `Nama "${d.nama}" sudah menggunakan hak pilih melalui kanal ${namaTerpakai.kanal ?? 'online'}. 1 NIM dan 1 Nama hanya dapat memilih 1 paslon.`,
    })
  }
  if (cur?.status === 'tidak_sah') {
    return res.status(403).json({ error: 'NIM ini tidak memenuhi syarat pada Daftar Pemilih Tetap.' })
  }

  const ts = now()
  const pemilihId = cur?.id ?? randomUUID()
  if (cur) {
    db.prepare(
      'update voting_pemilih set nama = ?, kategori_pemilih = ?, semester = ?, email = ?, updated_at = ? where id = ?',
    ).run(d.nama, d.kategoriPemilih, d.semester, d.email, ts, pemilihId)
  } else {
    db.prepare(
      `insert into voting_pemilih (id, sesi_id, nim, nama, prodi, kategori_pemilih, semester, email, status, created_at, updated_at)
       values (?,?,?,?,?,?,?,?,'belum_memilih',?,?)`,
    ).run(pemilihId, SESI_AKTIF, d.nim, d.nama, d.prodi, d.kategoriPemilih, d.semester, d.email, ts, ts)
  }

  const otp = String(randomInt(100000, 999999))
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()
  db.prepare('insert into voting_otp (id, sesi_id, pemilih_id, token_hash, expires_at, created_at) values (?,?,?,?,?,?)').run(
    randomUUID(),
    SESI_AKTIF,
    pemilihId,
    sha256(otp),
    expiresAt,
    ts,
  )

  res.status(201).json({
    ok: true,
    expiresAt,
    ...(process.env.NODE_ENV !== 'production' ? { devOtp: otp } : {}),
  })
})

// Voting Online: 2) Kirim suara anonim dalam transaksi atomik (anti double-voting & secret ballot)
publikPemilihan.post('/pemilihan/voting/suara', (req, res) => {
  const parsed = z
    .object({
      nim: z.string().trim().regex(/^\d{6,20}$/, 'NIM tidak valid.'),
      otp: z.string().trim().regex(/^\d{6}$/, 'Kode OTP harus 6 digit angka.'),
      kandidatId: z.string().trim().min(5, 'Pilih salah satu calon Ketua Umum.'),
    })
    .safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data

  const kandidat = db
    .prepare("select id from pemilihan_kandidat where id = ? and keputusan_wawancara = 'terima'")
    .get(d.kandidatId)
  if (!kandidat) return res.status(404).json({ error: 'Calon Ketua Umum tidak ditemukan atau belum ditetapkan.' })

  const ts = now()
  const receiptHash = `rcpt_${sha256(`${randomUUID()}:${ts}`).slice(0, 16)}`

  try {
    const hasil = db.transaction(() => {
      const pemilih = db
        .prepare('select * from voting_pemilih where sesi_id = ? and nim = ? collate nocase')
        .get(SESI_AKTIF, d.nim)
      if (!pemilih) return { status: 404, error: 'Data pemilih tidak ditemukan. Minta kode OTP terlebih dahulu.' }
      if (pemilih.status === 'sudah_memilih') {
        return { status: 409, error: 'NIM ini sudah menggunakan hak pilih. 1 NIM dan 1 Nama hanya dapat memilih 1 paslon.' }
      }
      const namaDuplikat = cariNamaSudahMemilih(pemilih.nama, pemilih.id)
      if (namaDuplikat) {
        return { status: 409, error: `Nama "${pemilih.nama}" sudah menggunakan hak pilih. 1 NIM dan 1 Nama hanya dapat memilih 1 paslon.` }
      }

      const otpRow = db
        .prepare('select * from voting_otp where sesi_id = ? and pemilih_id = ? and used_at is null order by created_at desc limit 1')
        .get(SESI_AKTIF, pemilih.id)
      if (!otpRow || otpRow.token_hash !== sha256(d.otp)) {
        return { status: 400, error: 'Kode OTP tidak sesuai.' }
      }
      if (otpRow.expires_at < ts) {
        return { status: 400, error: 'Kode OTP sudah kedaluwarsa. Silakan minta kode baru.' }
      }

      const upd = db
        .prepare("update voting_pemilih set status = 'sudah_memilih', kanal = 'online', waktu_memilih = ?, updated_at = ? where id = ? and status = 'belum_memilih'")
        .run(ts, ts, pemilih.id)
      if (upd.changes !== 1) {
        return { status: 409, error: 'Hak pilih untuk NIM ini sudah digunakan.' }
      }

      db.prepare('update voting_otp set used_at = ? where id = ?').run(ts, otpRow.id)
      // Kotak suara anonim: TIDAK menyimpan nim/pemilih_id/email.
      db.prepare('insert into voting_suara (id, sesi_id, kandidat_id, receipt_hash, created_at) values (?,?,?,?,?)').run(
        randomUUID(),
        SESI_AKTIF,
        kandidat.id,
        receiptHash,
        ts,
      )
      return { status: 201, receiptHash, waktu: ts }
    })()

    if (hasil.status !== 201) return res.status(hasil.status).json({ error: hasil.error })
    res.status(201).json({ ok: true, receiptHash: hasil.receiptHash, waktu: hasil.waktu })
  } catch {
    res.status(500).json({ error: 'Gagal mencatat suara. Coba lagi.' })
  }
})

// Voting Online: 3) Verifikasi tanda terima suara anonim (tanpa mengungkap pilihan/identitas)
publikPemilihan.get('/pemilihan/voting/tanda-terima/:hash', (req, res) => {
  const hash = String(req.params.hash ?? '').trim()
  if (!hash) return res.status(400).json({ error: 'Masukkan kode tanda terima.' })
  const row = db.prepare('select receipt_hash, created_at from voting_suara where receipt_hash = ?').get(hash)
  if (!row) return res.status(404).json({ error: 'Kode tanda terima tidak ditemukan di kotak suara.' })
  res.json({ valid: true, receiptHash: row.receipt_hash, waktu: row.created_at })
})

// Voting Online: 4) Daftar publik pemilih yang sudah voting + hasil voting online otomatis setelah waktu voting selesai.
publikPemilihan.get('/pemilihan/voting/status-publik', (req, res) => {
  const hari = todayWIB()
  const jadwalVoting = db
    .prepare("select * from tahapan_pemilihan where status = 'terbit' and (lower(nama) like '%voting%' or lower(nama) like '%pemungutan%' or lower(nama) like '%musyawarah besar%' or lower(nama) like '%mubes%') order by urutan")
    .all()
  const simulasiSelesai = process.env.NODE_ENV !== 'production' && req.query.simulasiSelesai === '1'
  const sesiSelesai = simulasiSelesai || (jadwalVoting.length > 0 && jadwalVoting.every((r) => fase(r, hari) === 'selesai'))

  const sudahRows = db
    .prepare(
      `select id, nama, nim, kategori_pemilih, semester, kanal, waktu_memilih
       from voting_pemilih
       where sesi_id = ? and status = 'sudah_memilih'
       order by coalesce(waktu_memilih, updated_at) desc`,
    )
    .all(SESI_AKTIF)

  const maskNim = (n) => (n.length >= 6 ? `${n.slice(0, 4)}****${n.slice(-2)}` : n)
  const totalOnline = sudahRows.filter((r) => r.kanal === 'online').length
  const totalOffline = sudahRows.filter((r) => r.kanal === 'offline').length

  let hasilOnline = []
  let totalSuaraOnline = 0
  if (sesiSelesai) {
    const kandidat = db
      .prepare("select id, nama, foto_url from pemilihan_kandidat where keputusan_wawancara = 'terima' order by nama collate nocase")
      .all()
    const suaraMap = new Map(
      db
        .prepare('select kandidat_id, count(*) as n from voting_suara where sesi_id = ? group by kandidat_id')
        .all(SESI_AKTIF)
        .map((r) => [r.kandidat_id, r.n]),
    )
    totalSuaraOnline = [...suaraMap.values()].reduce((a, b) => a + b, 0)
    hasilOnline = kandidat
      .map((k, idx) => {
        const suara = suaraMap.get(k.id) ?? 0
        return {
          id: k.id,
          nomorUrut: idx + 1,
          nama: k.nama,
          fotoUrl: k.foto_url || undefined,
          suaraOnline: suara,
          persen: totalSuaraOnline > 0 ? Math.round((suara / totalSuaraOnline) * 1000) / 10 : 0,
        }
      })
      .sort((a, b) => b.suaraOnline - a.suaraOnline || a.nomorUrut - b.nomorUrut)
  }

  res.json({
    sesiSelesai,
    totalSudahVoting: sudahRows.length,
    totalOnline,
    totalOffline,
    totalSuaraOnline,
    sudahVoting: sudahRows.map((r) => ({
      id: r.id,
      nama: r.nama,
      nim: maskNim(r.nim),
      kategoriPemilih: r.kategori_pemilih,
      semester: r.semester,
      kanal: r.kanal ?? 'online',
      waktuMemilih: r.waktu_memilih ?? undefined,
    })),
    hasilOnline,
  })
})
publikPemilihan.get('/pemilihan', (_req, res) => {
  const hari = todayWIB()
  res.json(db.prepare("select * from tahapan_pemilihan where status = 'terbit' order by urutan, coalesce(mulai,'9999-99-99')").all().map((r) => out(r, hari)))
})
// Ketua Umum saat ini hanya dibuka saat pendaftaran calon sedang berlangsung.
publikPemilihan.get('/pemilihan/ketum', (_req, res) => {
  const hari = todayWIB()
  const pendaftaranBuka = db
    .prepare("select * from tahapan_pemilihan where status = 'terbit' and lower(nama) like '%daftar%'")
    .all()
    .some((r) => fase(r, hari) === 'berlangsung')
  if (!pendaftaranBuka) return res.json(null)
  res.json(outKetum(db.prepare("select * from ketum_pemilihan where id = 'saat-ini'").get()))
})
// Hasil hanya dibuka saat tahap yang namanya memuat "hasil" sudah berlangsung atau selesai.
publikPemilihan.get('/pemilihan/hasil', (_req, res) => {
  const tahap = faseTahap('hasil', todayWIB())
  if (tahap !== 'berlangsung' && tahap !== 'selesai') return res.json({ dibuka: false, tahap, items: [], terpilih: null })
  const items = db.prepare("select * from hasil_calon_pemilihan where status = 'terbit' order by urutan, nama").all().map(outHasil)
  res.json({ dibuka: true, tahap, items, terpilih: items.find((i) => i.terpilih) ?? null })
})

export const kelolaPemilihan = Router()
kelolaPemilihan.use(requireAuth, requireRole('pengurus'))
// Pemeriksaan fitur dibatasi ke jalur milik router ini: router-router /api/kelola berbagi jalur, jadi use() tanpa jalur ikut menutup rute lain.
kelolaPemilihan.use(['/pemilihan', '/hasil-pemilihan', '/ketum-pemilihan', '/pendaftaran-pemilihan', '/voting-pemilihan'], requireFitur('/dashboard/pengurus/pemilihan'))

const tanggal = z
  .string({ error: 'Tanggal harus berupa teks.' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat TTTT-BB-HH.')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
  }, 'Tanggal tidak valid.')
  .nullish()
  .transform((v) => v || null)

const fields = {
  nama: z.string().trim().min(3, 'Nama tahap minimal 3 huruf.').max(100),
  urutan: z.number({ error: 'Urutan harus berupa angka.' }).int('Urutan harus bilangan bulat.').min(0, 'Urutan tidak boleh negatif.').max(9999, 'Urutan terlalu besar.'),
  mulai: tanggal,
  selesai: tanggal,
  keterangan: z.string().trim().max(1000, 'Keterangan terlalu panjang (maksimal 1000 huruf).'),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}
const urutanRentang = (d) => (d.selesai && !d.mulai ? 'Isi tanggal mulai bila tanggal selesai diisi.' : d.mulai && d.selesai && d.selesai < d.mulai ? 'Tanggal selesai tidak boleh sebelum tanggal mulai.' : null)
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)

kelolaPemilihan.get('/pemilihan', (_req, res) => {
  const hari = todayWIB()
  res.json(db.prepare("select * from tahapan_pemilihan order by urutan, coalesce(mulai,'9999-99-99')").all().map((r) => out(r, hari)))
})
kelolaPemilihan.post('/pemilihan', (req, res) => {
  const schema = z.object({ ...fields, urutan: fields.urutan.default(100), keterangan: fields.keterangan.default(''), status: fields.status.default('draf') })
  const parsed = schema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const salah = urutanRentang(d)
  if (salah) return res.status(400).json({ error: salah })
  const id = randomUUID()
  db.prepare('insert into tahapan_pemilihan (id, nama, urutan, mulai, selesai, keterangan, status) values (?,?,?,?,?,?,?)').run(id, d.nama, d.urutan, d.mulai, d.selesai, d.keterangan, d.status)
  res.status(201).json(out(db.prepare('select * from tahapan_pemilihan where id = ?').get(id)))
})
kelolaPemilihan.patch('/pemilihan/:id', (req, res) => {
  const cur = db.prepare('select * from tahapan_pemilihan where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Tahap tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(fields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const d = {
    nama: p.nama ?? cur.nama,
    urutan: p.urutan ?? cur.urutan,
    mulai: has(body, 'mulai') ? p.mulai : cur.mulai,
    selesai: has(body, 'selesai') ? p.selesai : cur.selesai,
    keterangan: p.keterangan ?? cur.keterangan,
    status: p.status ?? cur.status,
  }
  const salah = urutanRentang(d)
  if (salah) return res.status(400).json({ error: salah })
  db.prepare('update tahapan_pemilihan set nama=?, urutan=?, mulai=?, selesai=?, keterangan=?, status=?, updated_at=? where id=?').run(d.nama, d.urutan, d.mulai, d.selesai, d.keterangan, d.status, now(), cur.id)
  res.json(out(db.prepare('select * from tahapan_pemilihan where id = ?').get(cur.id)))
})
kelolaPemilihan.delete('/pemilihan/:id', (req, res) => {
  const r = db.prepare('delete from tahapan_pemilihan where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Tahap tidak ditemukan.' })
  res.status(204).end()
})

// Perolehan suara per calon: suara online dan offline, serta calon yang terpilih.
const suara = (label) =>
  z.number({ error: `${label} harus berupa angka.` }).int(`${label} harus bilangan bulat.`).min(0, `${label} tidak boleh negatif.`).nullish().transform((v) => v ?? null)
const hasilFields = {
  nama: z.string().trim().min(3, 'Nama calon minimal 3 huruf.').max(100),
  suaraOnline: suara('Suara online'),
  suaraOffline: suara('Suara offline'),
  terpilih: z.boolean({ error: 'Terpilih harus benar atau salah.' }),
  urutan: fields.urutan,
  status: fields.status,
}

kelolaPemilihan.get('/hasil-pemilihan', (_req, res) => {
  res.json(db.prepare('select * from hasil_calon_pemilihan order by urutan, nama').all().map(outHasil))
})
kelolaPemilihan.post('/hasil-pemilihan', (req, res) => {
  const schema = z.object({ ...hasilFields, terpilih: hasilFields.terpilih.default(false), urutan: fields.urutan.default(100), status: fields.status.default('draf') })
  const parsed = schema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.transaction(() => {
    if (d.terpilih) db.prepare('update hasil_calon_pemilihan set terpilih = 0').run()
    db.prepare('insert into hasil_calon_pemilihan (id, nama, suara_online, suara_offline, terpilih, urutan, status) values (?,?,?,?,?,?,?)').run(id, d.nama, d.suaraOnline, d.suaraOffline, d.terpilih ? 1 : 0, d.urutan, d.status)
  })()
  res.status(201).json(outHasil(db.prepare('select * from hasil_calon_pemilihan where id = ?').get(id)))
})
kelolaPemilihan.patch('/hasil-pemilihan/:id', (req, res) => {
  const cur = db.prepare('select * from hasil_calon_pemilihan where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Calon tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(hasilFields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const d = {
    nama: p.nama ?? cur.nama,
    suaraOnline: has(body, 'suaraOnline') ? p.suaraOnline : cur.suara_online,
    suaraOffline: has(body, 'suaraOffline') ? p.suaraOffline : cur.suara_offline,
    terpilih: p.terpilih ?? !!cur.terpilih,
    urutan: p.urutan ?? cur.urutan,
    status: p.status ?? cur.status,
  }
  db.transaction(() => {
    if (d.terpilih) db.prepare('update hasil_calon_pemilihan set terpilih = 0 where id != ?').run(cur.id)
    db.prepare('update hasil_calon_pemilihan set nama=?, suara_online=?, suara_offline=?, terpilih=?, urutan=?, status=?, updated_at=? where id=?').run(d.nama, d.suaraOnline, d.suaraOffline, d.terpilih ? 1 : 0, d.urutan, d.status, now(), cur.id)
  })()
  res.json(outHasil(db.prepare('select * from hasil_calon_pemilihan where id = ?').get(cur.id)))
})
kelolaPemilihan.delete('/hasil-pemilihan/:id', (req, res) => {
  const r = db.prepare('delete from hasil_calon_pemilihan where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Calon tidak ditemukan.' })
  res.status(204).end()
})

// Ketua Umum yang sedang menjabat, ditampilkan saat pendaftaran calon dibuka.
const ketumFields = {
  nama: z.string().trim().max(120, 'Nama terlalu panjang (maksimal 120 huruf).'),
  periode: z.string().trim().max(40, 'Periode terlalu panjang.'),
  foto: z.string().trim().max(500, 'Alamat foto terlalu panjang.'),
  visi: z.string().trim().max(3000, 'Visi terlalu panjang (maksimal 3000 huruf).'),
  misi: z.string().trim().max(5000, 'Misi terlalu panjang (maksimal 5000 huruf).'),
}
kelolaPemilihan.get('/ketum-pemilihan', (_req, res) => {
  const r = db.prepare("select * from ketum_pemilihan where id = 'saat-ini'").get()
  res.json(r ? { nama: r.nama, periode: r.periode, foto: r.foto, visi: r.visi, misi: r.misi } : { nama: '', periode: '', foto: '', visi: '', misi: '' })
})
kelolaPemilihan.put('/ketum-pemilihan', (req, res) => {
  const parsed = z.object(ketumFields).safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  db.prepare(`insert into ketum_pemilihan (id, nama, periode, foto, visi, misi, updated_at) values ('saat-ini',?,?,?,?,?,?)
    on conflict(id) do update set nama=excluded.nama, periode=excluded.periode, foto=excluded.foto, visi=excluded.visi, misi=excluded.misi, updated_at=excluded.updated_at`)
    .run(d.nama, d.periode, d.foto, d.visi, d.misi, now())
  res.json(d)
})

// Tautan Google Form & gambar barcode untuk pendaftaran calon Ketua Umum.
const linkDaftarSchema = z.object({
  linkDaftar: z
    .string({ error: 'Tautan pendaftaran harus berupa teks.' })
    .trim()
    .max(500, 'Tautan pendaftaran maksimal 500 huruf.')
    .refine((v) => !v || /^https?:\/\//i.test(v), 'Tautan pendaftaran harus diawali http:// atau https://.')
    .default(''),
})
const rawBarcode = express.raw({ type: () => true, limit: config.maxImageBytes })

kelolaPemilihan.get('/pendaftaran-pemilihan', (_req, res) => {
  res.json(outPendaftaranKetum(db.prepare("select * from pendaftaran_ketum where id = 'saat-ini'").get()))
})
kelolaPemilihan.put('/pendaftaran-pemilihan', (req, res) => {
  const parsed = linkDaftarSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const { linkDaftar } = parsed.data
  db.prepare(
    `insert into pendaftaran_ketum (id, link_daftar, updated_at) values ('saat-ini', ?, ?)
     on conflict(id) do update set link_daftar = excluded.link_daftar, updated_at = excluded.updated_at`,
  ).run(linkDaftar, now())
  res.json(outPendaftaranKetum(db.prepare("select * from pendaftaran_ketum where id = 'saat-ini'").get()))
})
kelolaPemilihan.post('/pendaftaran-pemilihan/barcode', (req, res, next) => {
  rawBarcode(req, res, async (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Gambar barcode terlalu besar. Maksimal 1 MB.' })
    if (err) return next(err)
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Berkas gambar kosong.' })
    const type = detectImage(buf)
    if (!type) return res.status(415).json({ error: 'Barcode harus berformat JPG, JPEG, PNG, WebP, atau SVG.' })
    const cur = db.prepare("select barcode_file from pendaftaran_ketum where id = 'saat-ini'").get()
    const file = await saveImage(buf, type, { nama: 'barcode-pendaftaran-ketum' })
    if (!file) return res.status(415).json({ error: 'Gambar barcode tidak dapat diproses.' })
    db.prepare(
      `insert into pendaftaran_ketum (id, barcode_file, updated_at) values ('saat-ini', ?, ?)
       on conflict(id) do update set barcode_file = excluded.barcode_file, updated_at = excluded.updated_at`,
    ).run(file, now())
    if (cur?.barcode_file) removeImage(cur.barcode_file)
    res.json(outPendaftaranKetum(db.prepare("select * from pendaftaran_ketum where id = 'saat-ini'").get()))
  })
})
kelolaPemilihan.delete('/pendaftaran-pemilihan/barcode', (_req, res) => {
  const cur = db.prepare("select barcode_file from pendaftaran_ketum where id = 'saat-ini'").get()
  if (cur?.barcode_file) {
    db.prepare("update pendaftaran_ketum set barcode_file = null, updated_at = ? where id = 'saat-ini'").run(now())
    removeImage(cur.barcode_file)
  }
  res.json(outPendaftaranKetum(db.prepare("select * from pendaftaran_ketum where id = 'saat-ini'").get()))
})

// ---------- Dashboard Voting Online & Rekonsiliasi Offline (PAO / Panitia MUBES) ----------

kelolaPemilihan.get('/voting-pemilihan', (_req, res) => {
  const pemilih = db
    .prepare(
      `select id, nim, nama, prodi, kategori_pemilih, semester, email, status, kanal, waktu_memilih, created_at
       from voting_pemilih where sesi_id = ? order by updated_at desc, nama collate nocase`,
    )
    .all(SESI_AKTIF)
  const suaraPerCalon = new Map(
    db
      .prepare('select kandidat_id, count(*) as n from voting_suara where sesi_id = ? group by kandidat_id')
      .all(SESI_AKTIF)
      .map((r) => [r.kandidat_id, r.n]),
  )
  const kandidat = db
    .prepare("select id, nama, nim, angkatan from pemilihan_kandidat where keputusan_wawancara = 'terima' order by nama collate nocase")
    .all()
  const totalSuaraOnline = db.prepare('select count(*) as n from voting_suara where sesi_id = ?').get(SESI_AKTIF).n
  const sudahOnline = pemilih.filter((p) => p.status === 'sudah_memilih' && p.kanal === 'online').length
  const sudahOffline = pemilih.filter((p) => p.status === 'sudah_memilih' && p.kanal === 'offline').length
  const belumMemilih = pemilih.filter((p) => p.status === 'belum_memilih').length

  res.json({
    sesiId: SESI_AKTIF,
    ringkasan: {
      totalDpt: pemilih.length,
      sudahOnline,
      sudahOffline,
      belumMemilih,
      totalSuaraOnline,
      rekonsiliasiCocok: totalSuaraOnline === sudahOnline,
    },
    rekapCalon: kandidat.map((k, idx) => ({
      id: k.id,
      nomorUrut: idx + 1,
      nama: k.nama,
      nim: k.nim,
      angkatan: k.angkatan,
      suaraOnline: suaraPerCalon.get(k.id) ?? 0,
    })),
    pemilih: pemilih.map((p) => ({
      id: p.id,
      nim: p.nim,
      nama: p.nama,
      prodi: p.prodi,
      kategoriPemilih: p.kategori_pemilih,
      semester: p.semester,
      email: p.email,
      status: p.status,
      kanal: p.kanal ?? undefined,
      waktuMemilih: p.waktu_memilih ?? undefined,
    })),
  })
})

// Catat pemilih DPT atau langsung tandai coblos offline di TPS (khusus Prodi Sistem Informasi).
kelolaPemilihan.post('/voting-pemilihan/dpt', (req, res) => {
  const parsed = z
    .object({
      nama: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(120),
      nim: z.string().trim().regex(/^\d{6,20}$/, 'NIM harus 6–20 digit angka.'),
      kategoriPemilih: z.enum(['mahasiswa_aktif', 'alumni']).default('mahasiswa_aktif'),
      semester: z.string().trim().max(40).default(''),
      email: z.string().trim().toLowerCase().max(120).default(''),
      tandaiOffline: z.boolean().default(true),
    })
    .safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const cur = db.prepare('select * from voting_pemilih where sesi_id = ? and nim = ? collate nocase').get(SESI_AKTIF, d.nim)
  if (cur?.status === 'sudah_memilih') {
    return res.status(409).json({ error: `NIM ${d.nim} sudah menggunakan hak pilih melalui kanal ${cur.kanal ?? 'online'}. 1 NIM dan 1 Nama hanya dapat memilih 1 paslon.` })
  }
  const namaTerpakai = d.tandaiOffline ? cariNamaSudahMemilih(d.nama, cur?.id) : null
  if (namaTerpakai) {
    return res.status(409).json({ error: `Nama "${d.nama}" sudah menggunakan hak pilih melalui kanal ${namaTerpakai.kanal ?? 'online'}. 1 NIM dan 1 Nama hanya dapat memilih 1 paslon.` })
  }
  const ts = now()
  const status = d.tandaiOffline ? 'sudah_memilih' : 'belum_memilih'
  const kanal = d.tandaiOffline ? 'offline' : null
  const waktu = d.tandaiOffline ? ts : null
  if (cur) {
    db.prepare(
      'update voting_pemilih set nama = ?, kategori_pemilih = ?, semester = ?, email = ?, status = ?, kanal = ?, waktu_memilih = ?, updated_at = ? where id = ?',
    ).run(d.nama, d.kategoriPemilih, d.semester, d.email, status, kanal, waktu, ts, cur.id)
    return res.json({ ok: true, id: cur.id })
  }
  const id = randomUUID()
  db.prepare(
    `insert into voting_pemilih (id, sesi_id, nim, nama, prodi, kategori_pemilih, semester, email, status, kanal, waktu_memilih, created_at, updated_at)
     values (?,?,?,?,'Sistem Informasi',?,?,?,?,?,?,?,?)`,
  ).run(id, SESI_AKTIF, d.nim, d.nama, d.kategoriPemilih, d.semester, d.email, status, kanal, waktu, ts, ts)
  res.status(201).json({ ok: true, id })
})

// Tandai pemilih DPT yang sudah ada sebagai sudah mencoblos di TPS offline.
kelolaPemilihan.patch('/voting-pemilihan/dpt/:id/offline', (req, res) => {
  const cur = db.prepare('select * from voting_pemilih where id = ? and sesi_id = ?').get(req.params.id, SESI_AKTIF)
  if (!cur) return res.status(404).json({ error: 'Data pemilih tidak ditemukan.' })
  if (cur.status === 'sudah_memilih') {
    return res.status(409).json({ error: `Pemilih ini sudah menggunakan hak pilih (${cur.kanal ?? 'online'}). 1 NIM dan 1 Nama hanya dapat memilih 1 paslon.` })
  }
  const namaTerpakai = cariNamaSudahMemilih(cur.nama, cur.id)
  if (namaTerpakai) {
    return res.status(409).json({ error: `Nama "${cur.nama}" sudah menggunakan hak pilih (${namaTerpakai.kanal ?? 'online'}). 1 NIM dan 1 Nama hanya dapat memilih 1 paslon.` })
  }
  const ts = now()
  db.prepare("update voting_pemilih set status = 'sudah_memilih', kanal = 'offline', waktu_memilih = ?, updated_at = ? where id = ?").run(ts, ts, cur.id)
  res.json({ ok: true })
})

// Sinkronkan rekap suara_online dari voting_suara ke tabel hasil_calon_pemilihan (mempertahankan suara_offline yang sudah diinput).
kelolaPemilihan.post('/voting-pemilihan/sinkron-hasil', (_req, res) => {
  const kandidat = db
    .prepare("select id, nama from pemilihan_kandidat where keputusan_wawancara = 'terima' order by nama collate nocase")
    .all()
  const suaraMap = new Map(
    db
      .prepare('select kandidat_id, count(*) as n from voting_suara where sesi_id = ? group by kandidat_id')
      .all(SESI_AKTIF)
      .map((r) => [r.kandidat_id, r.n]),
  )
  const ts = now()
  let disinkron = 0
  db.transaction(() => {
    kandidat.forEach((k, idx) => {
      const online = suaraMap.get(k.id) ?? 0
      const ada = db.prepare('select id from hasil_calon_pemilihan where lower(nama) = lower(?)').get(k.nama)
      if (ada) {
        db.prepare('update hasil_calon_pemilihan set suara_online = ?, updated_at = ? where id = ?').run(online, ts, ada.id)
      } else {
        db.prepare(
          'insert into hasil_calon_pemilihan (id, nama, suara_online, suara_offline, terpilih, urutan, status, updated_at) values (?,?,?,?,0,?,?,?)',
        ).run(randomUUID(), k.nama, online, 0, (idx + 1) * 10, 'draf', ts)
      }
      disinkron++
    })
  })()
  res.json({ ok: true, disinkron })
})
