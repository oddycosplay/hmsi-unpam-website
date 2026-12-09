import express, { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireFitur, requireRole } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'
import { detectImage, imageUrl, removeImage, saveImage } from '../upload.js'
import { cekTautan } from './dokumen.js'

const MAKS_FOTO = 60
const now = () => new Date().toISOString()
const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)

// Pastikan kolom bidang tersedia pada tabel album untuk filter galeri per bidang.
try {
  const cols = db.prepare('pragma table_info(album)').all().map((c) => c.name)
  if (!cols.includes('bidang')) {
    db.exec("alter table album add column bidang text not null default ''")
  }
} catch {
  /* tabel belum siap */
}

// Tabel video kegiatan bersumber dari link Google Drive (ringan untuk web, tanpa simpan file video di server).
try {
  db.exec(`create table if not exists video_galeri (
    id text primary key,
    judul text not null,
    drive_url text not null,
    drive_id text not null,
    bidang text not null default '',
    jenis text not null default 'lainnya',
    tanggal text,
    deskripsi text not null default '',
    status text not null default 'terbit' check (status in ('draf', 'terbit')),
    penulis_id text,
    created_at text not null,
    updated_at text not null
  )`)
} catch {
  /* tabel belum siap */
}

// Video boleh dimasukkan ke folder (album), mis. video Dies Natalis; kosong berarti video lepas.
// Kolom video_url dan thumbnail_url mendukung pemutaran file video MP4 langsung (selain Google Drive).
try {
  const cols = db.prepare('pragma table_info(video_galeri)').all().map((c) => c.name)
  if (!cols.includes('album_id')) db.exec('alter table video_galeri add column album_id text')
  if (!cols.includes('video_url')) db.exec('alter table video_galeri add column video_url text')
  if (!cols.includes('thumbnail_url')) db.exec('alter table video_galeri add column thumbnail_url text')
} catch {
  /* tabel belum siap */
}

function ekstrakDriveId(rawUrl) {
  const teks = String(rawUrl ?? '').trim()
  if (!teks) return null
  try {
    const u = new URL(teks)
    if (!/(^|\.)drive\.google\.com$/i.test(u.hostname)) return null
    const dariPath = u.pathname.match(/\/file\/d\/([A-Za-z0-9_-]{10,120})/)
    const id = dariPath?.[1] ?? u.searchParams.get('id')
    if (!id || !/^[A-Za-z0-9_-]{10,120}$/.test(id)) return null
    return id
  } catch {
    return null
  }
}

const BIDANG_DARI_JENIS = {
  seminar: 'PA',
  workshop: 'PA',
  rekrutmen: 'PAO',
  ldko: 'PAO',
  pkkmb: 'PAO',
  makrab: 'PAO',
  internal: 'PAO',
  mubes: 'BPH',
  minat_bakat: 'MB',
  rakasi: 'MB',
  hima_excursion: 'HUMINKOM',
  eksternal: 'HUMINKOM',
}

const ALBUM = `select a.*,
  (select count(*) from foto_album f where f.album_id = a.id) as jumlah,
  (select count(*) from video_galeri v where v.album_id = a.id and v.status = 'terbit') as jumlah_video,
  (select f.file from foto_album f where f.album_id = a.id order by f.created_at, f.rowid limit 1) as sampul,
  (select v.drive_id from video_galeri v where v.album_id = a.id and v.status = 'terbit' order by coalesce(v.tanggal, substr(v.created_at,1,10)), v.created_at limit 1) as sampul_video
  from album a`
const albumOut = (r) => ({
  id: r.id,
  nama: r.nama,
  namaEn: r.nama_en ?? '',
  deskripsiEn: r.deskripsi_en ?? '',
  jenis: r.jenis,
  bidang: r.bidang || BIDANG_DARI_JENIS[r.jenis] || '',
  tanggal: r.tanggal ?? undefined,
  deskripsi: r.deskripsi,
  jumlah: r.jumlah,
  jumlahVideo: r.jumlah_video,
  // Tanpa foto, sampul folder diambil dari video pertamanya.
  sampulUrl: r.sampul ? imageUrl(r.sampul) : r.sampul_video ? `https://drive.google.com/thumbnail?id=${r.sampul_video}&sz=w800` : imageUrl(r.sampul),
  status: r.status,
  updatedAt: r.updated_at,
})
// Tautan Drive hanya untuk pengurus: sengaja tidak ada di albumOut yang dipakai halaman publik.
const albumKelola = (r) => ({ ...albumOut(r), tautanDrive: r.tautan_drive || undefined })
const fotoOut = (r) => ({ id: r.id, url: imageUrl(r.file), keterangan: r.keterangan })
const videoOut = (r) => ({
  id: r.id,
  judul: r.judul,
  driveUrl: r.drive_url || '',
  driveId: r.drive_id || '',
  videoUrl: r.video_url || undefined,
  embedUrl: r.drive_id ? `https://drive.google.com/file/d/${r.drive_id}/preview` : '',
  thumbnailUrl: r.thumbnail_url || (r.drive_id ? `https://drive.google.com/thumbnail?id=${r.drive_id}&sz=w800` : ''),
  bidang: r.bidang || BIDANG_DARI_JENIS[r.jenis] || '',
  jenis: r.jenis,
  tanggal: r.tanggal ?? undefined,
  deskripsi: r.deskripsi,
  albumId: r.album_id ?? undefined,
  status: r.status,
  updatedAt: r.updated_at,
})

export const publikGaleri = Router()
publikGaleri.get('/galeri', (_req, res) => {
  res.json(db.prepare(`${ALBUM} where a.status = 'terbit' order by coalesce(a.tanggal, substr(a.created_at,1,10)) desc, a.created_at desc`).all().map(albumOut))
})
publikGaleri.get('/galeri/:id', (req, res) => {
  const a = db.prepare(`${ALBUM} where a.id = ? and a.status = 'terbit'`).get(req.params.id)
  if (!a) return res.status(404).json({ error: 'Album tidak ditemukan.' })
  const foto = db.prepare('select * from foto_album where album_id = ? order by created_at, rowid').all(a.id).map(fotoOut)
  const video = db
    .prepare("select * from video_galeri where album_id = ? and status = 'terbit' order by coalesce(tanggal, substr(created_at,1,10)), created_at")
    .all(a.id)
    .map(videoOut)
  res.json({ ...albumOut(a), foto, video })
})
publikGaleri.get('/video-galeri', (_req, res) => {
  res.json(
    db
      .prepare("select * from video_galeri where status = 'terbit' and album_id is null order by coalesce(tanggal, substr(created_at,1,10)) desc, created_at desc")
      .all()
      .map(videoOut),
  )
})

export const kelolaGaleri = Router()
kelolaGaleri.use(requireAuth, requireRole('pengurus'))
// Pemeriksaan fitur dibatasi ke jalur milik router ini: router-router /api/kelola berbagi jalur, jadi use() tanpa jalur ikut menutup rute lain.
kelolaGaleri.use(['/galeri', '/video-galeri'], requireFitur('/dashboard/pengurus/galeri'))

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

const BIDANG_VALID = ['', 'PA', 'PAO', 'HUMINKOM', 'KWH', 'MB', 'BPH']

const fields = {
  nama: z.string().trim().min(3, 'Nama album minimal 3 huruf.').max(120),
  jenis: z.enum(JENIS_ALBUM, { error: 'Jenis kegiatan tidak valid.' }),
  bidang: z.enum(BIDANG_VALID, { error: 'Bidang tidak valid.' }).default(''),
  tanggal,
  deskripsi: z.string().trim().max(1000, 'Deskripsi terlalu panjang (maksimal 1000 huruf).'),
  namaEn: z.string().trim().max(120).default(''),
  deskripsiEn: z.string().trim().max(1000).default(''),
  tautanDrive: z.string().trim().refine((v) => !cekTautan(v), 'Tautan dokumentasi harus berupa tautan Google Drive (https://drive.google.com/...).').optional(),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}

kelolaGaleri.get('/galeri', (_req, res) => {
  res.json(db.prepare(`${ALBUM} order by a.updated_at desc`).all().map(albumKelola))
})
kelolaGaleri.get('/galeri/:id', (req, res) => {
  const a = db.prepare(`${ALBUM} where a.id = ?`).get(req.params.id)
  if (!a) return res.status(404).json({ error: 'Album tidak ditemukan.' })
  res.json({ ...albumKelola(a), foto: db.prepare('select * from foto_album where album_id = ? order by created_at, rowid').all(a.id).map(fotoOut) })
})
kelolaGaleri.post('/galeri', (req, res) => {
  const parsed = z.object({ ...fields, jenis: fields.jenis.default('lainnya'), bidang: fields.bidang.default(''), deskripsi: fields.deskripsi.default(''), status: fields.status.default('draf') }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into album (id, nama, jenis, bidang, tanggal, deskripsi, status, penulis_id, nama_en, deskripsi_en, tautan_drive) values (?,?,?,?,?,?,?,?,?,?,?)').run(id, d.nama, d.jenis, d.bidang, d.tanggal, d.deskripsi, d.status, req.user.id, d.namaEn, d.deskripsiEn, d.tautanDrive ?? '')
  res.status(201).json(albumKelola(db.prepare(`${ALBUM} where a.id = ?`).get(id)))
})
kelolaGaleri.patch('/galeri/:id', (req, res) => {
  const cur = db.prepare('select * from album where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Album tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(fields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  // .partial() tetap menjalankan .default(), jadi hanya kunci yang dikirim yang dipakai.
  const p = Object.fromEntries(Object.entries(parsed.data).filter(([k]) => has(body, k)))
  db.prepare('update album set nama=?, jenis=?, bidang=?, tanggal=?, deskripsi=?, status=?, updated_at=?, nama_en=?, deskripsi_en=?, tautan_drive=? where id=?').run(
    p.nama ?? cur.nama, p.jenis ?? cur.jenis, p.bidang ?? cur.bidang ?? '', has(body, 'tanggal') ? p.tanggal : cur.tanggal, p.deskripsi ?? cur.deskripsi, p.status ?? cur.status, now(), p.namaEn ?? cur.nama_en ?? '', p.deskripsiEn ?? cur.deskripsi_en ?? '', p.tautanDrive ?? cur.tautan_drive, cur.id,
  )
  res.json(albumKelola(db.prepare(`${ALBUM} where a.id = ?`).get(cur.id)))
})
kelolaGaleri.delete('/galeri/:id', (req, res) => {
  const cur = db.prepare('select id from album where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Album tidak ditemukan.' })
  const files = db.prepare('select file from foto_album where album_id = ?').all(cur.id)
  db.prepare('update video_galeri set album_id = null where album_id = ?').run(cur.id)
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
    if (!type) return res.status(415).json({ error: 'Foto harus berformat JPG, JPEG, PNG, GIF, AVIF, BMP, TIFF, WebP, atau SVG.' })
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

const videoFields = {
  judul: z.string().trim().min(3, 'Judul video minimal 3 huruf.').max(160),
  driveUrl: z
    .string()
    .trim()
    .url('Link Google Drive tidak valid.')
    .refine((v) => Boolean(ekstrakDriveId(v)), 'Gunakan link file Google Drive yang valid (contoh: https://drive.google.com/file/d/.../view).'),
  bidang: z.enum(BIDANG_VALID, { error: 'Bidang tidak valid.' }).default(''),
  jenis: z.enum(JENIS_ALBUM, { error: 'Kategori kegiatan tidak valid.' }).default('lainnya'),
  tanggal,
  deskripsi: z.string().trim().max(1000, 'Deskripsi terlalu panjang (maksimal 1000 huruf).').default(''),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }).default('terbit'),
  albumId: z.string().nullable().default(null),
}

// Kosong atau null = video lepas; selain itu album harus ada.
const albumValid = (id) => !id || Boolean(db.prepare('select 1 from album where id = ?').get(id))

kelolaGaleri.get('/video-galeri', (_req, res) => {
  res.json(db.prepare('select * from video_galeri order by updated_at desc').all().map(videoOut))
})
kelolaGaleri.post('/video-galeri', (req, res) => {
  const parsed = z.object(videoFields).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  if (!albumValid(d.albumId)) return res.status(400).json({ error: 'Folder album tidak ditemukan.' })
  const driveId = ekstrakDriveId(d.driveUrl)
  const id = randomUUID()
  const ts = now()
  db.prepare(
    'insert into video_galeri (id, judul, drive_url, drive_id, bidang, jenis, tanggal, deskripsi, status, album_id, penulis_id, created_at, updated_at) values (?,?,?,?,?,?,?,?,?,?,?,?,?)',
  ).run(id, d.judul, d.driveUrl, driveId, d.bidang, d.jenis, d.tanggal, d.deskripsi, d.status, d.albumId || null, req.user.id, ts, ts)
  res.status(201).json(videoOut(db.prepare('select * from video_galeri where id = ?').get(id)))
})
kelolaGaleri.patch('/video-galeri/:id', (req, res) => {
  const cur = db.prepare('select * from video_galeri where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Video tidak ditemukan.' })
  const body = req.body ?? {}
  const parsed = z.object(videoFields).partial().safeParse(body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  if (has(body, 'albumId') && !albumValid(p.albumId)) return res.status(400).json({ error: 'Folder album tidak ditemukan.' })
  const driveUrl = p.driveUrl ?? cur.drive_url
  const driveId = p.driveUrl ? ekstrakDriveId(p.driveUrl) : cur.drive_id
  db.prepare(
    'update video_galeri set judul=?, drive_url=?, drive_id=?, bidang=?, jenis=?, tanggal=?, deskripsi=?, status=?, album_id=?, updated_at=? where id=?',
  ).run(
    p.judul ?? cur.judul,
    driveUrl,
    driveId,
    p.bidang ?? cur.bidang ?? '',
    p.jenis ?? cur.jenis,
    has(body, 'tanggal') ? p.tanggal : cur.tanggal,
    p.deskripsi ?? cur.deskripsi,
    p.status ?? cur.status,
    has(body, 'albumId') ? p.albumId || null : cur.album_id,
    now(),
    cur.id,
  )
  res.json(videoOut(db.prepare('select * from video_galeri where id = ?').get(cur.id)))
})
kelolaGaleri.delete('/video-galeri/:id', (req, res) => {
  const cur = db.prepare('select id from video_galeri where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Video tidak ditemukan.' })
  db.prepare('delete from video_galeri where id = ?').run(cur.id)
  res.status(204).end()
})
