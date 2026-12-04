import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { eSuperAdmin, kodeBidangUser } from '../akses.js'
import { db } from '../db.js'
import { imageUrl } from '../upload.js'

const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)
const statusTerbit = z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' })
const urut = z.number({ error: 'Urutan harus berupa angka.' }).int('Urutan harus bilangan bulat.').min(0, 'Urutan tidak boleh negatif.').max(9999, 'Urutan terlalu besar.')

const tanggal = z
  .string({ error: 'Tanggal harus berupa teks.' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat TTTT-BB-HH.')
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`)
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
  }, 'Tanggal tidak valid.')
  .or(z.literal(''))
  .nullish()
  .transform((v) => v || null)
const linkOpsional = z
  .string()
  .trim()
  .max(500)
  .refine((v) => {
    if (v === '') return true
    try {
      const u = new URL(v)
      return u.protocol === 'https:' || u.protocol === 'http:'
    } catch {
      return false
    }
  }, 'Tautan harus berawalan http:// atau https://.')
  .nullish()
  .transform((v) => v || null)

export const publik = Router()
export const kelola = Router()
kelola.use(requireAuth, requireRole('pengurus'))

// Pimpinan inti (Ketum, Sekum, Bendahara), bidang yang disebut, dan Super Admin.
const pimpinanAtauBidang = (user, daftarKode) =>
  eSuperAdmin(user.role) || ['ketum', 'sekum', 'bendahara'].includes(user.jabatan) || daftarKode.includes(kodeBidangUser(user))
const hanya = (daftarKode, pesan) => (req, res, next) => (pimpinanAtauBidang(req.user, daftarKode) ? next() : res.status(403).json({ error: pesan }))
// BILAS memuat email pengirim: dibaca dan diubah hanya BPH.
const hanyaBph = hanya(['BPH'], 'BILAS hanya dapat dibuka BPH.')
const hanyaBphPao = hanya(['BPH', 'PAO'], 'Open Recruitment hanya dapat diubah BPH dan PAO.')

// ======================= BILAS =======================

const KATEGORI_ASPIRASI = ['kegiatan', 'akademik', 'fasilitas', 'dosen', 'mahasiswa', 'pengurus_hmsi', 'pelecehan_seksual', 'bullying', 'lainnya']
const KATEGORI_ASPIRASI_PRIVAT = new Set(['pelecehan_seksual', 'bullying'])

const aspirasiOut = (r, { privat = false } = {}) => ({
  id: r.id,
  kategori: r.kategori,
  judul: r.judul,
  isi: r.isi,
  status: r.status,
  tanggapan: r.tanggapan,
  privat: KATEGORI_ASPIRASI_PRIVAT.has(r.kategori),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
  ...(privat ? { nama: r.nama ?? undefined, email: r.email ?? undefined } : {}),
})

const aspirasiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' },
})
const aspirasiSchema = z.object({
  kategori: z.enum(KATEGORI_ASPIRASI, { error: 'Pilih kategori aspirasi.' }),
  judul: z.string().trim().min(5, 'Judul minimal 5 huruf.').max(100, 'Judul maksimal 100 huruf.'),
  isi: z.string().trim().min(20, 'Isi aspirasi minimal 20 huruf.').max(1000, 'Isi aspirasi maksimal 1.000 huruf.'),
  anonim: z.boolean({ error: 'Pilihan tanpa nama tidak valid.' }).default(true),
  nama: z.string().trim().max(120, 'Nama maksimal 120 huruf.').or(z.literal('')).nullish().transform((v) => v || null),
  email: z.string().trim().toLowerCase().email('Email tidak valid.').max(150).or(z.literal('')).nullish().transform((v) => v || null),
})

publik.post('/aspirasi', aspirasiLimiter, (req, res) => {
  const parsed = aspirasiSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if (!d.anonim && !d.nama && !d.email) {
    return res.status(400).json({ error: 'Isi nama atau email, atau centang kirim tanpa nama dan email.' })
  }
  // Bila dikirim tanpa nama dan email, keduanya sengaja tidak disimpan.
  db.prepare('insert into aspirasi (id, kategori, judul, isi, nama, email) values (?,?,?,?,?,?)').run(
    randomUUID(),
    d.kategori,
    d.judul,
    d.isi,
    d.anonim ? null : d.nama,
    d.anonim ? null : d.email,
  )
  res.status(201).json({ ok: true, privat: KATEGORI_ASPIRASI_PRIVAT.has(d.kategori) })
})
publik.get('/aspirasi', (_req, res) => {
  // Kategori pelecehan seksual dan bullying bersifat privat: tidak pernah ditampilkan di halaman publik.
  const rows = db
    .prepare("select * from aspirasi where status in ('diteruskan','ditanggapi') and tanggapan <> '' and kategori not in ('pelecehan_seksual','bullying') order by updated_at desc limit 50")
    .all()
  res.json(rows.map((r) => aspirasiOut(r)))
})

kelola.get('/aspirasi', hanyaBph, (_req, res) => {
  res.json(db.prepare('select * from aspirasi order by (status = \'baru\') desc, created_at desc').all().map((r) => aspirasiOut(r, { privat: true })))
})
kelola.patch('/aspirasi/:id', hanyaBph, (req, res) => {
  const cur = db.prepare('select * from aspirasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Aspirasi tidak ditemukan.' })
  const parsed = z
    .object({
      status: z.enum(['baru', 'diteruskan', 'ditanggapi', 'ditolak'], { error: 'Status tidak valid.' }),
      tanggapan: z.string().trim().max(1000, 'Tanggapan maksimal 1.000 huruf.'),
    })
    .partial()
    .safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const status = parsed.data.status ?? cur.status
  const tanggapan = parsed.data.tanggapan ?? cur.tanggapan
  if ((status === 'diteruskan' || status === 'ditanggapi') && !tanggapan) {
    return res.status(400).json({ error: 'Tulis tanggapan sebelum menandai aspirasi diteruskan atau ditanggapi.' })
  }
  db.prepare('update aspirasi set status = ?, tanggapan = ?, updated_at = ? where id = ?').run(status, tanggapan, now(), cur.id)
  res.json(aspirasiOut(db.prepare('select * from aspirasi where id = ?').get(cur.id), { privat: true }))
})
kelola.delete('/aspirasi/:id', hanyaBph, (req, res) => {
  const r = db.prepare('delete from aspirasi where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Aspirasi tidak ditemukan.' })
  res.status(204).end()
})

// ======================= PRESTASI =======================

const prestasiOut = (r) => ({
  id: r.id,
  jenis: r.jenis,
  tahun: r.tahun,
  peringkat: r.peringkat,
  judul: r.judul,
  siapa: r.siapa,
  link: r.link ?? undefined,
  tingkat: r.tingkat ?? undefined,
  bentuk: r.bentuk ?? undefined,
  kategori: r.kategori ?? undefined,
  penyelenggara: r.penyelenggara ?? '',
  tanggal: r.tanggal ?? undefined,
  fotoUrl: imageUrl(r.foto),
  status: r.status,
  updatedAt: r.updated_at,
})
const prestasiFields = {
  tingkat: z.enum(['lokal', 'regional', 'nasional', 'internasional']).nullable().optional(),
  bentuk: z.enum(['individu', 'kelompok']).nullable().optional(),
  kategori: z.enum(['akademik', 'non_akademik']).nullable().optional(),
  penyelenggara: z.string().trim().max(150, 'Penyelenggara maksimal 150 huruf.').optional(),
  tanggal: z.string().trim().regex(/^d{4}-d{2}-d{2}$/, 'Tanggal harus berformat tahun-bulan-hari.').nullable().optional(),
  jenis: z.enum(['lomba', 'karya', 'publikasi', 'mbkm', 'lainnya'], { error: 'Jenis prestasi tidak valid.' }),
  tahun: z.number({ error: 'Tahun harus berupa angka.' }).int('Tahun harus bilangan bulat.').min(1990, 'Tahun tidak valid.').max(2100, 'Tahun tidak valid.'),
  peringkat: z.string().trim().max(60, 'Peringkat maksimal 60 huruf.'),
  judul: z.string().trim().min(3, 'Judul minimal 3 huruf.').max(150),
  siapa: z.string().trim().max(200, 'Keterangan penerima maksimal 200 huruf.'),
  link: linkOpsional,
  status: statusTerbit,
}
publik.get('/prestasi', (_req, res) => {
  res.json(db.prepare("select * from prestasi where status = 'terbit' order by tahun desc, updated_at desc").all().map(prestasiOut))
})
kelola.get('/prestasi', (_req, res) => {
  res.json(db.prepare('select * from prestasi order by tahun desc, updated_at desc').all().map(prestasiOut))
})
// Prestasi diubah bidang Minat dan Bakat, Ketum, Sekum, Bendahara, dan Super Admin; pengurus lain hanya melihat.
const hanyaLihatPrestasi = hanya(['MB'], 'Prestasi hanya dapat diubah bidang Minat dan Bakat, Ketua Umum, Sekretaris Umum, atau Bendahara.')

kelola.post('/prestasi', hanyaLihatPrestasi, (req, res) => {
  const parsed = z.object({ ...prestasiFields, peringkat: prestasiFields.peringkat.default(''), siapa: prestasiFields.siapa.default(''), status: prestasiFields.status.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into prestasi (id, jenis, tahun, peringkat, judul, siapa, link, status, tingkat, bentuk, kategori, penyelenggara, tanggal) values (?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id, d.jenis, d.tahun, d.peringkat, d.judul, d.siapa, d.link, d.status, d.tingkat ?? null, d.bentuk ?? null, d.kategori ?? null, d.penyelenggara ?? '', d.tanggal ?? null)
  res.status(201).json(prestasiOut(db.prepare('select * from prestasi where id = ?').get(id)))
})
kelola.patch('/prestasi/:id', hanyaLihatPrestasi, (req, res) => {
  const cur = db.prepare('select * from prestasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Prestasi tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(prestasiFields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  db.prepare('update prestasi set jenis=?, tahun=?, peringkat=?, judul=?, siapa=?, link=?, status=?, tingkat=?, bentuk=?, kategori=?, penyelenggara=?, tanggal=?, updated_at=? where id=?').run(
    p.jenis ?? cur.jenis, p.tahun ?? cur.tahun, p.peringkat ?? cur.peringkat, p.judul ?? cur.judul, p.siapa ?? cur.siapa, has(body, 'link') ? p.link : cur.link, p.status ?? cur.status,
    has(body, 'tingkat') ? p.tingkat ?? null : cur.tingkat, has(body, 'bentuk') ? p.bentuk ?? null : cur.bentuk, has(body, 'kategori') ? p.kategori ?? null : cur.kategori,
    p.penyelenggara ?? cur.penyelenggara ?? '', has(body, 'tanggal') ? p.tanggal ?? null : cur.tanggal, now(), cur.id,
  )
  res.json(prestasiOut(db.prepare('select * from prestasi where id = ?').get(cur.id)))
})
kelola.delete('/prestasi/:id', hanyaLihatPrestasi, (req, res) => {
  const r = db.prepare('delete from prestasi where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Prestasi tidak ditemukan.' })
  res.status(204).end()
})

// ======================= OPEN RECRUITMENT =======================

function fase(r, hari) {
  if (!r.mulai) return 'belum'
  const akhir = r.selesai ?? r.mulai
  if (hari < r.mulai) return 'akan'
  if (hari > akhir) return 'selesai'
  return 'berlangsung'
}
const tahapOut = (r, hari = todayWIB()) => ({ id: r.id, nama: r.nama, urutan: r.urutan, mulai: r.mulai ?? undefined, selesai: r.selesai ?? undefined, status: r.status, fase: fase(r, hari) })
const bidangOut = (r) => ({ id: r.id, nama: r.nama, tugas: r.tugas, kuota: r.kuota ?? undefined, urutan: r.urutan, status: r.status })
const infoOut = (r, hari = todayWIB()) => ({
  judul: r.judul,
  dibuka: r.dibuka === 1,
  terima: r.dibuka === 1 && (!r.tutup || r.tutup >= hari),
  tutup: r.tutup ?? undefined,
  syarat: r.syarat,
  linkDaftar: r.link_daftar ?? undefined,
  hasilDiumumkan: r.hasil_umum === 1,
})
const bacaInfo = () => infoOut(db.prepare('select * from rekrutmen where id = 1').get())

publik.get('/rekrutmen', (_req, res) => {
  const hari = todayWIB()
  res.json({
    ...bacaInfo(),
    tahap: db.prepare("select * from rekrutmen_tahap where status = 'terbit' order by urutan, coalesce(mulai,'9999-99-99')").all().map((r) => tahapOut(r, hari)),
    bidang: db.prepare("select * from rekrutmen_bidang where status = 'terbit' order by urutan, nama collate nocase").all().map(bidangOut),
  })
})
kelola.get('/rekrutmen', (_req, res) => {
  const hari = todayWIB()
  res.json({
    ...bacaInfo(),
    tahap: db.prepare("select * from rekrutmen_tahap order by urutan, coalesce(mulai,'9999-99-99')").all().map((r) => tahapOut(r, hari)),
    bidang: db.prepare('select * from rekrutmen_bidang order by urutan, nama collate nocase').all().map(bidangOut),
  })
})
kelola.put('/rekrutmen', hanyaBphPao, (req, res) => {
  const body = req.body ?? {}
  const parsed = z
    .object({
      judul: z.string().trim().max(150, 'Judul maksimal 150 huruf.'),
      dibuka: z.boolean({ error: 'Status pendaftaran harus true atau false.' }),
      tutup: tanggal,
      syarat: z.string().trim().max(2000, 'Syarat maksimal 2.000 huruf.'),
      linkDaftar: linkOpsional,
      hasilDiumumkan: z.boolean({ error: 'Pilihan umumkan hasil harus true atau false.' }),
    })
    .partial()
    .safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const cur = db.prepare('select * from rekrutmen where id = 1').get()
  const dibuka = p.dibuka ?? cur.dibuka === 1
  const link = has(body, 'linkDaftar') ? p.linkDaftar : cur.link_daftar
  const umum = p.hasilDiumumkan ?? cur.hasil_umum === 1
  if (umum && cur.hasil_umum !== 1) {
    const sisa = db.prepare("select count(*) as n from rekrutmen_pendaftar where status in ('baru','screening','wawancara')").get().n
    if (sisa > 0) return res.status(400).json({ error: `Masih ada ${sisa} pendaftar yang belum diputuskan (lulus atau tidak lulus).` })
  }
  db.prepare('update rekrutmen set judul=?, dibuka=?, tutup=?, syarat=?, link_daftar=?, hasil_umum=?, updated_at=? where id=1').run(
    p.judul ?? cur.judul, dibuka ? 1 : 0, has(body, 'tutup') ? p.tutup : cur.tutup, p.syarat ?? cur.syarat, link, umum ? 1 : 0, now(),
  )
  res.json(bacaInfo())
})

const rentang = (d) => (d.selesai && !d.mulai ? 'Isi tanggal mulai bila tanggal selesai diisi.' : d.mulai && d.selesai && d.selesai < d.mulai ? 'Tanggal selesai tidak boleh sebelum tanggal mulai.' : null)
const tahapFields = {
  nama: z.string().trim().min(3, 'Nama tahap minimal 3 huruf.').max(100),
  urutan: urut,
  mulai: tanggal,
  selesai: tanggal,
  status: statusTerbit,
}
kelola.post('/rekrutmen/tahap', hanyaBphPao, (req, res) => {
  const parsed = z.object({ ...tahapFields, urutan: urut.default(100), status: statusTerbit.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const salah = rentang(d)
  if (salah) return res.status(400).json({ error: salah })
  const id = randomUUID()
  db.prepare('insert into rekrutmen_tahap (id, nama, urutan, mulai, selesai, status) values (?,?,?,?,?,?)').run(id, d.nama, d.urutan, d.mulai, d.selesai, d.status)
  res.status(201).json(tahapOut(db.prepare('select * from rekrutmen_tahap where id = ?').get(id)))
})
kelola.patch('/rekrutmen/tahap/:id', hanyaBphPao, (req, res) => {
  const cur = db.prepare('select * from rekrutmen_tahap where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Tahap tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(tahapFields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const d = { nama: p.nama ?? cur.nama, urutan: p.urutan ?? cur.urutan, mulai: has(body, 'mulai') ? p.mulai : cur.mulai, selesai: has(body, 'selesai') ? p.selesai : cur.selesai, status: p.status ?? cur.status }
  const salah = rentang(d)
  if (salah) return res.status(400).json({ error: salah })
  db.prepare('update rekrutmen_tahap set nama=?, urutan=?, mulai=?, selesai=?, status=?, updated_at=? where id=?').run(d.nama, d.urutan, d.mulai, d.selesai, d.status, now(), cur.id)
  res.json(tahapOut(db.prepare('select * from rekrutmen_tahap where id = ?').get(cur.id)))
})
kelola.delete('/rekrutmen/tahap/:id', hanyaBphPao, (req, res) => {
  const r = db.prepare('delete from rekrutmen_tahap where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Tahap tidak ditemukan.' })
  res.status(204).end()
})

const kuota = z
  .number({ error: 'Kuota harus berupa angka.' })
  .int('Kuota harus bilangan bulat.')
  .min(1, 'Kuota minimal 1.')
  .max(1000, 'Kuota maksimal 1.000.')
  .nullish()
  .transform((v) => v ?? null)
const bidangFields = {
  nama: z.string().trim().min(2, 'Nama bidang minimal 2 huruf.').max(100),
  tugas: z.string().trim().max(300, 'Uraian tugas maksimal 300 huruf.'),
  kuota,
  urutan: urut,
  status: statusTerbit,
}
kelola.post('/rekrutmen/bidang', hanyaBphPao, (req, res) => {
  const parsed = z.object({ ...bidangFields, tugas: bidangFields.tugas.default(''), urutan: urut.default(100), status: statusTerbit.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into rekrutmen_bidang (id, nama, tugas, kuota, urutan, status) values (?,?,?,?,?,?)').run(id, d.nama, d.tugas, d.kuota, d.urutan, d.status)
  res.status(201).json(bidangOut(db.prepare('select * from rekrutmen_bidang where id = ?').get(id)))
})
kelola.patch('/rekrutmen/bidang/:id', hanyaBphPao, (req, res) => {
  const cur = db.prepare('select * from rekrutmen_bidang where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Bidang tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(bidangFields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  db.prepare('update rekrutmen_bidang set nama=?, tugas=?, kuota=?, urutan=?, status=?, updated_at=? where id=?').run(
    p.nama ?? cur.nama, p.tugas ?? cur.tugas, has(body, 'kuota') ? p.kuota : cur.kuota, p.urutan ?? cur.urutan, p.status ?? cur.status, now(), cur.id,
  )
  res.json(bidangOut(db.prepare('select * from rekrutmen_bidang where id = ?').get(cur.id)))
})
kelola.delete('/rekrutmen/bidang/:id', hanyaBphPao, (req, res) => {
  const r = db.prepare('delete from rekrutmen_bidang where id = ?').run(req.params.id)
  if (!r.changes) return res.status(404).json({ error: 'Bidang tidak ditemukan.' })
  res.status(204).end()
})
