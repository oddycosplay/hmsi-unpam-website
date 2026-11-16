import express, { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireRole } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'
import { detectImage, imageUrl, removeImage, saveImage } from '../upload.js'

const MAKS_FOTO = 60
const now = () => new Date().toISOString()
const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)

const ALBUM = `select a.*,
  (select count(*) from foto_album f where f.album_id = a.id) as jumlah,
  (select f.file from foto_album f where f.album_id = a.id order by f.created_at, f.rowid limit 1) as sampul
  from album a`
const albumOut = (r) => ({
  id: r.id,
  nama: r.nama,
  namaEn: r.nama_en ?? '',
  deskripsiEn: r.deskripsi_en ?? '',
  jenis: r.jenis,
  tanggal: r.tanggal ?? undefined,
  deskripsi: r.deskripsi,
  jumlah: r.jumlah,
  sampulUrl: imageUrl(r.sampul),
  status: r.status,
  updatedAt: r.updated_at,
})
const fotoOut = (r) => ({ id: r.id, url: imageUrl(r.file), keterangan: r.keterangan })

export const publikGaleri = Router()
publikGaleri.get('/galeri', (_req, res) => {
  res.json(db.prepare(`${ALBUM} where a.status = 'terbit' order by coalesce(a.tanggal, substr(a.created_at,1,10)) desc, a.created_at desc`).all().map(albumOut))
})
publikGaleri.get('/galeri/:id', (req, res) => {
  const a = db.prepare(`${ALBUM} where a.id = ? and a.status = 'terbit'`).get(req.params.id)
  if (!a) return res.status(404).json({ error: 'Album tidak ditemukan.' })
  const foto = db.prepare('select * from foto_album where album_id = ? order by created_at, rowid').all(a.id).map(fotoOut)
  res.json({ ...albumOut(a), foto })
})

export const kelolaGaleri = Router()
kelolaGaleri.use(requireAuth, requireRole('pengurus'))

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
// Kategori album. Harus sama dengan CHECK pada tabel album (db.js) dan jenisAlbumLabel di src/lib/komunitas.ts.
const JENIS_ALBUM = ['seminar', 'workshop', 'rekrutmen', 'ldko', 'pkkmb', 'makrab', 'internal', 'mubes', 'minat_bakat', 'hima_excursion', 'rakasi', 'eksternal', 'lainnya']

const fields = {
  nama: z.string().trim().min(3, 'Nama album minimal 3 huruf.').max(120),
  jenis: z.enum(JENIS_ALBUM, { error: 'Jenis kegiatan tidak valid.' }),
  tanggal,
  deskripsi: z.string().trim().max(1000, 'Deskripsi terlalu panjang (maksimal 1000 huruf).'),
  namaEn: z.string().trim().max(120).default(''),
  deskripsiEn: z.string().trim().max(1000).default(''),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}

kelolaGaleri.get('/galeri', (_req, res) => {
  res.json(db.prepare(`${ALBUM} order by a.updated_at desc`).all().map(albumOut))
})
kelolaGaleri.get('/galeri/:id', (req, res) => {
  const a = db.prepare(`${ALBUM} where a.id = ?`).get(req.params.id)
  if (!a) return res.status(404).json({ error: 'Album tidak ditemukan.' })
  res.json({ ...albumOut(a), foto: db.prepare('select * from foto_album where album_id = ? order by created_at, rowid').all(a.id).map(fotoOut) })
})
kelolaGaleri.post('/galeri', (req, res) => {
  const parsed = z.object({ ...fields, jenis: fields.jenis.default('lainnya'), deskripsi: fields.deskripsi.default(''), status: fields.status.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into album (id, nama, jenis, tanggal, deskripsi, status, penulis_id, nama_en, deskripsi_en) values (?,?,?,?,?,?,?,?,?)').run(id, d.nama, d.jenis, d.tanggal, d.deskripsi, d.status, req.user.id, d.namaEn, d.deskripsiEn)
  res.status(201).json(albumOut(db.prepare(`${ALBUM} where a.id = ?`).get(id)))
})
kelolaGaleri.patch('/galeri/:id', (req, res) => {
  const cur = db.prepare('select * from album where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Album tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(fields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  db.prepare('update album set nama=?, jenis=?, tanggal=?, deskripsi=?, status=?, updated_at=?, nama_en=?, deskripsi_en=? where id=?').run(
    p.nama ?? cur.nama, p.jenis ?? cur.jenis, has(body, 'tanggal') ? p.tanggal : cur.tanggal, p.deskripsi ?? cur.deskripsi, p.status ?? cur.status, now(), p.namaEn ?? cur.nama_en ?? '', p.deskripsiEn ?? cur.deskripsi_en ?? '', cur.id,
  )
  res.json(albumOut(db.prepare(`${ALBUM} where a.id = ?`).get(cur.id)))
})
kelolaGaleri.delete('/galeri/:id', (req, res) => {
  const cur = db.prepare('select id from album where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Album tidak ditemukan.' })
  const files = db.prepare('select file from foto_album where album_id = ?').all(cur.id)
  db.prepare('delete from album where id = ?').run(cur.id)
  for (const f of files) removeImage(f.file)
  res.status(204).end()
})

// Unggah satu foto per permintaan: isi dikirim mentah, jenis dicek dari isinya. Keterangan lewat ?keterangan=.
const rawImage = express.raw({ type: () => true, limit: config.maxImageBytes })
kelolaGaleri.post('/galeri/:id/foto', (req, res, next) => {
  rawImage(req, res, async (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Foto terlalu besar. Maksimal 1 MB.' })
    if (err) return next(err)
    const a = db.prepare('select id, nama from album where id = ?').get(req.params.id)
    if (!a) return res.status(404).json({ error: 'Album tidak ditemukan.' })
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Foto kosong.' })
    const type = detectImage(buf)
    if (!type) return res.status(415).json({ error: 'Foto harus PNG, JPEG, WebP, atau SVG.' })
    const { n } = db.prepare('select count(*) as n from foto_album where album_id = ?').get(a.id)
    if (n >= MAKS_FOTO) return res.status(409).json({ error: `Satu album maksimal ${MAKS_FOTO} foto.` })
    const ket = String(req.query.keterangan ?? '').trim().slice(0, 200)
    const file = await saveImage(buf, type, { nama: a.nama })
    if (!file) return res.status(415).json({ error: 'Gambar tidak dapat diproses. Pastikan berkasnya gambar yang valid.' })
    const id = randomUUID()
    db.prepare('insert into foto_album (id, album_id, file, keterangan) values (?,?,?,?)').run(id, a.id, file, ket)
    db.prepare('update album set updated_at = ? where id = ?').run(now(), a.id)
    res.status(201).json(fotoOut(db.prepare('select * from foto_album where id = ?').get(id)))
  })
})
kelolaGaleri.delete('/galeri/:id/foto/:fid', (req, res) => {
  const f = db.prepare('select * from foto_album where id = ? and album_id = ?').get(req.params.fid, req.params.id)
  if (!f) return res.status(404).json({ error: 'Foto tidak ditemukan.' })
  db.prepare('delete from foto_album where id = ?').run(f.id)
  removeImage(f.file)
  res.status(204).end()
})
