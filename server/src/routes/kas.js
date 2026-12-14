import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { z } from 'zod'
import { requireAuth } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'

const eAdmin = (role) => role === 'admin' || role === 'super_admin'

const bolehBacaKas = (user) =>
  Boolean(
    user &&
      (eAdmin(user.role) ||
        user.role === 'pembina' ||
        user.role === 'kaprodi' ||
        (user.role === 'pengurus' && ['bendahara', 'ketum', 'sekum'].includes(user.jabatan || ''))),
  )

const bolehUbahKas = (user) =>
  Boolean(user && (eAdmin(user.role) || (user.role === 'pengurus' && user.jabatan === 'bendahara')))

const kasOut = (r) => ({
  id: r.id,
  kodeLpj: r.kode_lpj || '',
  bulan: r.bulan || '',
  tanggal: r.tanggal,
  keterangan: r.keterangan,
  jenis: r.jenis,
  jumlah: Number(r.jumlah || 0),
  metode: r.metode || '',
  sumber: r.sumber || 'bendahara',
  pencatatNama: r.pencatat_nama || '',
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const rabOut = (r) => ({
  id: r.id,
  kodeLpj: r.kode_lpj || '',
  bidang: r.bidang,
  kegiatan: r.kegiatan,
  biaya: Number(r.biaya || 0),
  periode: r.periode || '2026/2027',
  keterangan: r.keterangan || '',
  pencatatNama: r.pencatat_nama || '',
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const kegiatanItemOut = (r) => ({
  id: r.id,
  kodeLpj: r.kode_lpj || '',
  kegiatan: r.kegiatan,
  divisi: r.divisi || '',
  uraian: r.uraian,
  satuan: r.satuan || '',
  volume: r.volume || '',
  hargaSatuan: Number(r.harga_satuan || 0),
  jumlah: Number(r.jumlah || 0),
  halaman: Number(r.halaman || 0),
})

const buktiOut = (r) => ({
  id: r.id,
  kodeLpj: r.kode_lpj || '',
  halaman: Number(r.halaman || 0),
  judul: r.judul,
  fileUrl: r.file_url,
  keterangan: r.keterangan || '',
  pencatatNama: r.pencatat_nama || '',
  createdAt: r.created_at,
})

const buktiSchema = z.object({
  judul: z.string().trim().min(2, 'Judul bukti wajib diisi.').max(200),
  fileUrl: z.string().trim().min(2, 'Tautan / path gambar wajib diisi.').max(500),
  keterangan: z.string().trim().max(300).optional().default(''),
})

const kasSchema = z.object({
  bulan: z.string().trim().max(40).optional().default(''),
  tanggal: z.string().trim().min(4, 'Tanggal wajib diisi.').max(30),
  keterangan: z.string().trim().min(2, 'Keterangan wajib diisi.').max(300),
  jenis: z.enum(['debit', 'kredit']),
  jumlah: z.coerce.number().int().min(1, 'Nominal harus lebih dari 0.'),
  metode: z.string().trim().max(80).optional().default(''),
})

const rabSchema = z.object({
  bidang: z.string().trim().min(2, 'Bidang wajib diisi.').max(120),
  kegiatan: z.string().trim().min(2, 'Nama kegiatan wajib diisi.').max(200),
  biaya: z.coerce.number().int().min(0, 'Biaya tidak boleh negatif.'),
  periode: z.string().trim().max(30).optional().default('2026/2027'),
  keterangan: z.string().trim().max(300).optional().default(''),
})

export const kasRoutes = Router()
kasRoutes.use(requireAuth)

kasRoutes.get('/kas', (req, res) => {
  if (!bolehBacaKas(req.user)) {
    return res.status(403).json({ error: 'Akses ditolak.' })
  }
  const rows = db.prepare('select * from kas_transaksi order by tanggal desc, created_at desc').all()
  const rabRows = db.prepare('select * from rab_realisasi order by bidang asc, kegiatan asc').all()
  const kegItemRows = db.prepare('select * from kas_kegiatan_item order by halaman asc, kode_lpj asc').all()
  const buktiRows = db.prepare('select * from kas_bukti order by halaman asc, kode_lpj asc').all()

  let totalDebit = 0
  let totalKredit = 0
  for (const r of rows) {
    if (r.jenis === 'debit') totalDebit += Number(r.jumlah || 0)
    else totalKredit += Number(r.jumlah || 0)
  }
  const totalRab = rabRows.reduce((s, r) => s + Number(r.biaya || 0), 0)

  res.json({
    items: rows.map(kasOut),
    ringkasan: {
      totalDebit,
      totalKredit,
      saldoKas: totalDebit - totalKredit,
      jumlahTransaksi: rows.length,
    },
    rab: {
      items: rabRows.map(rabOut),
      totalRab,
    },
    kegiatanItems: kegItemRows.map(kegiatanItemOut),
    bukti: buktiRows.map(buktiOut),
  })
})

kasRoutes.post('/kas', (req, res) => {
  if (!bolehUbahKas(req.user)) {
    return res.status(403).json({ error: 'Hanya Bendahara Umum dan Admin yang dapat mencatat kas.' })
  }
  const parsed = kasSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  const id = randomUUID()
  db.prepare(
    `insert into kas_transaksi (id, bulan, tanggal, keterangan, jenis, jumlah, metode, sumber, pencatat_id, pencatat_nama)
     values (?, ?, ?, ?, ?, ?, ?, 'bendahara', ?, ?)`,
  ).run(id, d.bulan, d.tanggal, d.keterangan, d.jenis, d.jumlah, d.metode, req.user.id, req.user.nama || 'Bendahara Umum')
  const saved = db.prepare('select * from kas_transaksi where id = ?').get(id)
  res.status(201).json(kasOut(saved))
})

kasRoutes.patch('/kas/:id', (req, res) => {
  if (!bolehUbahKas(req.user)) {
    return res.status(403).json({ error: 'Hanya Bendahara Umum dan Admin yang dapat mengubah data kas.' })
  }
  const cur = db.prepare('select * from kas_transaksi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Transaksi kas tidak ditemukan.' })
  const parsed = kasSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  db.prepare(
    `update kas_transaksi
     set bulan = ?, tanggal = ?, keterangan = ?, jenis = ?, jumlah = ?, metode = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
     where id = ?`,
  ).run(
    d.bulan ?? cur.bulan,
    d.tanggal ?? cur.tanggal,
    d.keterangan ?? cur.keterangan,
    d.jenis ?? cur.jenis,
    d.jumlah ?? cur.jumlah,
    d.metode ?? cur.metode,
    cur.id,
  )
  const saved = db.prepare('select * from kas_transaksi where id = ?').get(cur.id)
  res.json(kasOut(saved))
})

kasRoutes.delete('/kas/:id', (req, res) => {
  if (!bolehUbahKas(req.user)) {
    return res.status(403).json({ error: 'Hanya Bendahara Umum dan Admin yang dapat menghapus data kas.' })
  }
  const cur = db.prepare('select id from kas_transaksi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Transaksi kas tidak ditemukan.' })
  db.prepare('delete from kas_transaksi where id = ?').run(cur.id)
  res.json({ ok: true })
})

kasRoutes.post('/rab', (req, res) => {
  if (!bolehUbahKas(req.user)) {
    return res.status(403).json({ error: 'Hanya Bendahara Umum dan Admin yang dapat menambah RAB.' })
  }
  const parsed = rabSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  const id = randomUUID()
  db.prepare(
    `insert into rab_realisasi (id, bidang, kegiatan, biaya, periode, keterangan, pencatat_id, pencatat_nama)
     values (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, d.bidang, d.kegiatan, d.biaya, d.periode, d.keterangan, req.user.id, req.user.nama || 'Bendahara Umum')
  const saved = db.prepare('select * from rab_realisasi where id = ?').get(id)
  res.status(201).json(rabOut(saved))
})

kasRoutes.patch('/rab/:id', (req, res) => {
  if (!bolehUbahKas(req.user)) {
    return res.status(403).json({ error: 'Hanya Bendahara Umum dan Admin yang dapat mengubah RAB.' })
  }
  const cur = db.prepare('select * from rab_realisasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Data RAB tidak ditemukan.' })
  const parsed = rabSchema.partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  db.prepare(
    `update rab_realisasi
     set bidang = ?, kegiatan = ?, biaya = ?, periode = ?, keterangan = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
     where id = ?`,
  ).run(
    d.bidang ?? cur.bidang,
    d.kegiatan ?? cur.kegiatan,
    d.biaya ?? cur.biaya,
    d.periode ?? cur.periode,
    d.keterangan ?? cur.keterangan,
    cur.id,
  )
  const saved = db.prepare('select * from rab_realisasi where id = ?').get(cur.id)
  res.json(rabOut(saved))
})

kasRoutes.delete('/rab/:id', (req, res) => {
  if (!bolehUbahKas(req.user)) {
    return res.status(403).json({ error: 'Hanya Bendahara Umum dan Admin yang dapat menghapus RAB.' })
  }
  const cur = db.prepare('select id from rab_realisasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Data RAB tidak ditemukan.' })
  db.prepare('delete from rab_realisasi where id = ?').run(cur.id)
  res.json({ ok: true })
})

// Screenshot bukti transfer memuat nama dan rekening: disimpan di luar folder publik,
// hanya dikirim ke pengguna yang berhak membaca kas.
const buktiDir = join(config.uploadDir, 'privat', 'lpj-bendahara-bukti')

kasRoutes.get('/kas/bukti-berkas/:nama', (req, res) => {
  if (!bolehBacaKas(req.user)) return res.status(403).json({ error: 'Akses ditolak.' })
  const tidakAda = () => res.status(404).json({ error: 'Berkas bukti tidak ditemukan.' })
  if (!/^bukti-h\d+-\d+\.jpeg$/.test(req.params.nama)) return tidakAda()
  res.set('Cache-Control', 'private, no-store')
  res.sendFile(req.params.nama, { root: buktiDir, cacheControl: false }, (err) => {
    if (err && !res.headersSent) tidakAda()
  })
})

kasRoutes.post('/kas/bukti', (req, res) => {
  if (!bolehUbahKas(req.user)) {
    return res.status(403).json({ error: 'Hanya Bendahara Umum dan Admin yang dapat menambah bukti.' })
  }
  const parsed = buktiSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Data tidak valid.' })
  const d = parsed.data
  const id = randomUUID()
  db.prepare(
    `insert into kas_bukti (id, judul, file_url, keterangan, pencatat_nama)
     values (?, ?, ?, ?, ?)`,
  ).run(id, d.judul, d.fileUrl, d.keterangan, req.user.nama || 'Bendahara Umum')
  const saved = db.prepare('select * from kas_bukti where id = ?').get(id)
  res.status(201).json(buktiOut(saved))
})

kasRoutes.delete('/kas/bukti/:id', (req, res) => {
  if (!bolehUbahKas(req.user)) {
    return res.status(403).json({ error: 'Hanya Bendahara Umum dan Admin yang dapat menghapus bukti.' })
  }
  const cur = db.prepare('select id from kas_bukti where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Bukti tidak ditemukan.' })
  db.prepare('delete from kas_bukti where id = ?').run(cur.id)
  res.json({ ok: true })
})
