import express, { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'

// Publikasi karya ilmiah mahasiswa: metadata, tautan luar, dan berkas PDF atau DOCX bila ada.
export const publik = Router()
export const kelola = Router()
kelola.use(requireAuth, requireRole('pengurus'))

const now = () => new Date().toISOString()
const tahunIni = () => Number(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric' }).format(new Date()))
const has = (o, k) => Object.prototype.hasOwnProperty.call(o ?? {}, k)
const firstIssue = (p) => p.error.issues[0]?.message ?? 'Data tidak valid.'

export const JENIS = ['jurnal', 'prosiding', 'artikel', 'karya_tulis', 'laporan']
export const jenisLabel = { jurnal: 'Jurnal', prosiding: 'Prosiding', artikel: 'Artikel', karya_tulis: 'Karya tulis', laporan: 'Laporan penelitian' }

// Tautan hanya http atau https, supaya tidak ada javascript: atau data: yang tampil sebagai tautan.
const tautan = z
  .string({ error: 'Tautan harus berupa teks.' })
  .trim()
  .max(500, 'Tautan maksimal 500 karakter.')
  .refine((v) => {
    if (v === '') return true
    try {
      const u = new URL(v)
      return u.protocol === 'http:' || u.protocol === 'https:'
    } catch {
      return false
    }
  }, 'Tautan harus diawali http:// atau https://.')
  .nullish()
  .transform((v) => v || null)

// Kata kunci boleh dikirim sebagai larik atau teks dipisah koma; disimpan sebagai teks dipisah koma.
const kataKunci = z
  .union([z.array(z.string()), z.string()], { error: 'Kata kunci harus berupa teks atau daftar teks.' })
  .transform((v) => (Array.isArray(v) ? v : v.split(',')).map((s) => s.trim()).filter(Boolean))
  .refine((a) => a.length <= 8, 'Kata kunci maksimal 8.')
  .refine((a) => a.every((s) => s.length <= 40 && !s.includes(',')), 'Tiap kata kunci maksimal 40 huruf.')

const fields = {
  judul: z.string().trim().min(5, 'Judul minimal 5 huruf.').max(250, 'Judul maksimal 250 huruf.'),
  penulis: z.string().trim().min(3, 'Nama penulis minimal 3 huruf.').max(250, 'Nama penulis maksimal 250 huruf.'),
  jenis: z.enum(JENIS, { error: 'Jenis publikasi tidak valid.' }),
  tahun: z.number({ error: 'Tahun harus berupa angka.' }).int('Tahun harus bilangan bulat.').min(2000, 'Tahun minimal 2000.').refine((v) => v <= tahunIni() + 1, 'Tahun terlalu jauh ke depan.'),
  abstrak: z.string().trim().min(20, 'Abstrak minimal 20 huruf.').max(3000, 'Abstrak maksimal 3.000 huruf.'),
  kataKunci,
  tautan,
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}

const rawFile = express.raw({ type: () => true, limit: config.maxUploadBytes })
function detectType(buf) {
  if (buf.length >= 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-') return { ext: 'pdf', label: 'PDF' }
  if (buf.length >= 4 && buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) return { ext: 'docx', label: 'DOCX' }
  return null
}
const hapusBerkas = (file) => {
  if (!file) return
  try {
    unlinkSync(join(config.uploadDir, file))
  } catch {
    /* berkas sudah tidak ada */
  }
}
// Kegiatan yang menjadikan publikasi ini luaran berita acara. Publik hanya melihat yang berita acaranya sudah lengkap.
const kegiatanDari = (id, hanyaLengkap) =>
  db
    .prepare(`select p.nama_kegiatan from berita_acara b join proposals p on p.id = b.proposal_id where b.publikasi_id = ? ${hanyaLengkap ? "and b.status = 'lengkap'" : ''} order by p.tanggal_pelaksanaan desc limit 1`)
    .get(id)?.nama_kegiatan

const out = (r, hanyaLengkap = false) => ({
  id: r.id,
  judul: r.judul,
  penulis: r.penulis,
  jenis: r.jenis,
  jenisLabel: jenisLabel[r.jenis],
  tahun: r.tahun,
  abstrak: r.abstrak,
  kataKunci: r.kata_kunci ? r.kata_kunci.split(',') : [],
  tautan: r.tautan ?? undefined,
  berkasNama: r.berkas_file ? r.berkas_nama : undefined,
  berkasTipe: r.berkas_file ? (r.berkas_file.endsWith('.pdf') ? 'PDF' : 'DOCX') : undefined,
  kegiatan: kegiatanDari(r.id, hanyaLengkap),
  status: r.status,
  terbitAt: r.terbit_at ?? undefined,
  updatedAt: r.updated_at,
})
const ORDER = 'order by tahun desc, coalesce(terbit_at, updated_at) desc'
const like = (s) => `%${s.replace(/[\\%_]/g, (c) => `\\${c}`)}%`

// Daftar publik: saring dengan q (judul, penulis, abstrak, kata kunci), jenis, dan tahun.
publik.get('/publikasi', (req, res) => {
  const where = ["status = 'terbit'"]
  const args = []
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : ''
  if (q) {
    where.push("(judul like ? escape '\\' or penulis like ? escape '\\' or abstrak like ? escape '\\' or kata_kunci like ? escape '\\')")
    args.push(like(q), like(q), like(q), like(q))
  }
  const jenis = req.query.jenis
  if (typeof jenis === 'string' && jenis) {
    if (!JENIS.includes(jenis)) return res.status(400).json({ error: 'Jenis publikasi tidak valid.' })
    where.push('jenis = ?')
    args.push(jenis)
  }
  const tahun = req.query.tahun
  if (typeof tahun === 'string' && tahun) {
    if (!/^\d{4}$/.test(tahun)) return res.status(400).json({ error: 'Tahun harus berupa empat angka.' })
    where.push('tahun = ?')
    args.push(Number(tahun))
  }
  const items = db.prepare(`select * from publikasi where ${where.join(' and ')} ${ORDER}`).all(...args).map((r) => out(r, true))
  const tahunTersedia = db.prepare("select distinct tahun from publikasi where status = 'terbit' order by tahun desc").all().map((r) => r.tahun)
  res.json({ items: items.map(({ status: _s, updatedAt: _u, ...o }) => o), tahun: tahunTersedia })
})

publik.get('/publikasi/:id', (req, res) => {
  const r = db.prepare("select * from publikasi where id = ? and status = 'terbit'").get(req.params.id)
  if (!r) return res.status(404).json({ error: 'Publikasi tidak ditemukan.' })
  const { status: _s, updatedAt: _u, ...o } = out(r, true)
  res.json(o)
})

kelola.get('/publikasi', (_req, res) => {
  res.json(db.prepare(`select * from publikasi ${ORDER}`).all().map(out))
})
kelola.post('/publikasi', (req, res) => {
  const parsed = z.object({ ...fields, jenis: fields.jenis.default('jurnal'), kataKunci: kataKunci.default([]), status: fields.status.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into publikasi (id, judul, penulis, jenis, tahun, abstrak, kata_kunci, tautan, status, terbit_at, penulis_id) values (?,?,?,?,?,?,?,?,?,?,?)').run(
    id, d.judul, d.penulis, d.jenis, d.tahun, d.abstrak, d.kataKunci.join(','), d.tautan, d.status, d.status === 'terbit' ? now() : null, req.user.id,
  )
  res.status(201).json(out(db.prepare('select * from publikasi where id = ?').get(id)))
})
kelola.patch('/publikasi/:id', (req, res) => {
  const cur = db.prepare('select * from publikasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Publikasi tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(fields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const status = p.status ?? cur.status
  const terbitAt = status === 'terbit' ? (cur.terbit_at ?? now()) : cur.terbit_at
  db.prepare('update publikasi set judul=?, penulis=?, jenis=?, tahun=?, abstrak=?, kata_kunci=?, tautan=?, status=?, terbit_at=?, updated_at=? where id=?').run(
    p.judul ?? cur.judul, p.penulis ?? cur.penulis, p.jenis ?? cur.jenis, p.tahun ?? cur.tahun, p.abstrak ?? cur.abstrak,
    p.kataKunci ? p.kataKunci.join(',') : cur.kata_kunci, has(body, 'tautan') ? p.tautan : cur.tautan, status, terbitAt, now(), cur.id,
  )
  res.json(out(db.prepare('select * from publikasi where id = ?').get(cur.id)))
})
kelola.delete('/publikasi/:id', (req, res) => {
  const cur = db.prepare('select berkas_file from publikasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Publikasi tidak ditemukan.' })
  db.prepare('delete from publikasi where id = ?').run(req.params.id)
  hapusBerkas(cur.berkas_file)
  res.status(204).end()
})

// ---------- Berkas ----------

kelola.put('/publikasi/:id/berkas', (req, res, next) => {
  rawFile(req, res, (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Berkas terlalu besar. Maksimal 10 MB.' })
    if (err) return next(err)
    const cur = db.prepare('select * from publikasi where id = ?').get(req.params.id)
    if (!cur) return res.status(404).json({ error: 'Publikasi tidak ditemukan.' })
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Berkas kosong.' })
    const type = detectType(buf)
    if (!type) return res.status(415).json({ error: 'Jenis berkas harus PDF atau DOCX.' })
    let nama = 'publikasi'
    try {
      nama = decodeURIComponent(String(req.get('x-nama-berkas') ?? 'publikasi')).replace(/[^\w\s.\-()]/g, '_').slice(0, 120) || 'publikasi'
    } catch {
      /* nama asli tidak terbaca, pakai bawaan */
    }
    if (!nama.toLowerCase().endsWith(`.${type.ext}`)) nama = `${nama}.${type.ext}`
    mkdirSync(config.uploadDir, { recursive: true })
    const file = `${randomUUID()}.${type.ext}`
    writeFileSync(join(config.uploadDir, file), buf)
    db.prepare('update publikasi set berkas_nama = ?, berkas_file = ?, updated_at = ? where id = ?').run(nama, file, now(), cur.id)
    hapusBerkas(cur.berkas_file)
    res.json(out(db.prepare('select * from publikasi where id = ?').get(cur.id)))
  })
})

kelola.delete('/publikasi/:id/berkas', (req, res) => {
  const cur = db.prepare('select * from publikasi where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Publikasi tidak ditemukan.' })
  db.prepare('update publikasi set berkas_nama = null, berkas_file = null, updated_at = ? where id = ?').run(now(), cur.id)
  hapusBerkas(cur.berkas_file)
  res.json(out(db.prepare('select * from publikasi where id = ?').get(cur.id)))
})

function kirimBerkas(r, res) {
  if (!r?.berkas_file) return res.status(404).json({ error: 'Publikasi ini tidak memiliki berkas.' })
  const path = join(config.uploadDir, r.berkas_file)
  if (!existsSync(path)) return res.status(404).json({ error: 'Berkas tidak ditemukan di server.' })
  res.set('X-Content-Type-Options', 'nosniff')
  res.download(path, r.berkas_nama ?? r.berkas_file)
}
kelola.get('/publikasi/:id/berkas', (req, res) => kirimBerkas(db.prepare('select * from publikasi where id = ?').get(req.params.id), res))
publik.get('/publikasi/:id/berkas', (req, res) => kirimBerkas(db.prepare("select * from publikasi where id = ? and status = 'terbit'").get(req.params.id), res))

// Anggota HMSI (didaftarkan admin): mengajukan publikasi sendiri sebagai draf. Penerbitan dilakukan HUMINKOM atau super admin.
export const anggota = Router()
anggota.use(requireAuth, requireRole('anggota'))
const { status: _statusDiabaikan, ...fieldsAnggota } = fields

anggota.get('/publikasi-saya', (req, res) => {
  res.json(db.prepare('select * from publikasi where penulis_id = ? order by updated_at desc').all(req.user.id).map(out))
})
anggota.post('/publikasi-saya', (req, res) => {
  const parsed = z.object({ ...fieldsAnggota, jenis: fieldsAnggota.jenis.default('jurnal'), kataKunci: kataKunci.default([]) }).safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into publikasi (id, judul, penulis, jenis, tahun, abstrak, kata_kunci, tautan, status, terbit_at, penulis_id) values (?,?,?,?,?,?,?,?,?,?,?)').run(
    id, d.judul, d.penulis, d.jenis, d.tahun, d.abstrak, d.kataKunci.join(','), d.tautan, 'draf', null, req.user.id,
  )
  res.status(201).json(out(db.prepare('select * from publikasi where id = ?').get(id)))
})
anggota.patch('/publikasi-saya/:id', (req, res) => {
  const cur = db.prepare('select * from publikasi where id = ? and penulis_id = ?').get(req.params.id, req.user.id)
  if (!cur) return res.status(404).json({ error: 'Publikasi tidak ditemukan.' })
  if (cur.status !== 'draf') return res.status(409).json({ error: 'Publikasi yang sudah diterbitkan tidak bisa diubah oleh anggota.' })
  const body = req.body ?? {}
  const parsed = z.object(fieldsAnggota).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  db.prepare('update publikasi set judul=?, penulis=?, jenis=?, tahun=?, abstrak=?, kata_kunci=?, tautan=?, updated_at=? where id=?').run(
    p.judul ?? cur.judul, p.penulis ?? cur.penulis, p.jenis ?? cur.jenis, p.tahun ?? cur.tahun, p.abstrak ?? cur.abstrak,
    p.kataKunci ? p.kataKunci.join(',') : cur.kata_kunci, has(body, 'tautan') ? p.tautan : cur.tautan, now(), cur.id,
  )
  res.json(out(db.prepare('select * from publikasi where id = ?').get(cur.id)))
})
