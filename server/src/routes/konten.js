import express, { Router } from 'express'
import { eAdmin } from '../akses.js'
import rateLimit from 'express-rate-limit'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { requireAuth, requireFitur, requireRole } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'
import { mailEnabled, sendMail } from '../mailer.js'
import { detectImage, imageUrl, removeImage, saveImage } from '../upload.js'

const now = () => new Date().toISOString()
const todayWIB = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'

// ---------- Bentuk data ----------

const beritaOut = (r, { isi = true } = {}) => ({
  id: r.id,
  judul: r.judul,
  ringkasan: r.ringkasan,
  judulEn: r.judul_en ?? '',
  ringkasanEn: r.ringkasan_en ?? '',
  ...(isi ? { isi: r.isi, isiEn: r.isi_en ?? '' } : {}),
  fotoUrls: JSON.parse(r.foto || '[]').map(imageUrl),
  videoId: r.video_id ?? undefined,
  // Cover: foto pertama artikel, bila tidak ada pakai sampul album kegiatan yang terkait.
  sampulUrl: JSON.parse(r.foto || '[]')[0] ? imageUrl(JSON.parse(r.foto)[0]) : r.album_sampul ? imageUrl(r.album_sampul) : undefined,
  kategori: r.kategori,
  tanggal: r.tanggal ?? undefined,
  lokasi: r.lokasi ?? undefined,
  status: r.status,
  penulis: r.penulis_nama ?? undefined,
  terbitAt: r.terbit_at ?? undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const agendaOut = (r) => ({
  id: r.id,
  nama: r.nama,
  namaEn: r.nama_en ?? '',
  lokasiEn: r.lokasi_en ?? '',
  deskripsiEn: r.deskripsi_en ?? '',
  infoBayarEn: r.info_bayar_en ?? '',
  jenis: r.jenis,
  tanggal: r.tanggal,
  jam: r.jam ?? undefined,
  lokasi: r.lokasi,
  deskripsi: r.deskripsi,
  // Acara yang tanggalnya sudah lewat otomatis berstatus pendaftaran ditutup.
  pendaftaran: r.tanggal < todayWIB() && r.pendaftaran !== 'ditutup' ? 'ditutup' : r.pendaftaran,
  linkDaftar: r.link_daftar ?? undefined,
  posterUrl: imageUrl(r.poster),
  kuota: r.kuota ?? undefined,
  biaya: r.biaya ?? undefined,
  infoBayar: r.info_bayar ?? undefined,
  labelBakat: r.label_bakat ?? undefined,
  terdaftar: r.terdaftar ?? 0,
  status: r.status,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const AGENDA = 'select a.*, (select count(*) from pendaftar_agenda p where p.agenda_id = a.id) as terdaftar from agenda a'
const BERITA = `select b.*, u.nama as penulis_nama,
  (select f.file from foto_album f where f.album_id = b.album_id order by f.created_at, f.rowid limit 1) as album_sampul
  from berita b join users u on u.id = b.penulis_id`

// ---------- Validasi ----------

const beritaFields = {
  judul: z.string().trim().min(5, 'Judul minimal 5 huruf.').max(160),
  ringkasan: z.string().trim().max(300, 'Ringkasan maksimal 300 huruf.').default(''),
  isi: z.string().trim().min(20, 'Isi berita minimal 20 huruf.').max(20000),
  // Versi bahasa Inggris opsional; kalau kosong, situs menampilkan teks Indonesia.
  judulEn: z.string().trim().max(160).default(''),
  ringkasanEn: z.string().trim().max(300).default(''),
  isiEn: z.string().trim().max(20000).default(''),
  kategori: z.enum(['kegiatan', 'prestasi', 'pengumuman'], { error: 'Kategori tidak valid.' }),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
  videoUrl: z.string().trim().max(200, 'Tautan video maksimal 200 huruf.').optional(),
  tanggal: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal kegiatan tidak valid.')
    .or(z.literal(''))
    .nullish()
    .transform((v) => v || null),
  lokasi: z.string().trim().max(160, 'Lokasi maksimal 160 huruf.').nullish().transform((v) => v || null),
}

// Kata umum yang tidak membedakan makna judul berita.
const KATA_UMUM = new Set(['dan', 'yang', 'untuk', 'dari', 'di', 'ke', 'dengan', 'the', 'of', 'and', 'pada', 'dalam', 'serta', 'atau', 'hmsi', 'unpam'])
const maknaKata = (judul) =>
  new Set(
    judul
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KATA_UMUM.has(w)),
  )

// Dua judul dianggap bermakna sama bila sekitar 60% kata yang lebih pendek muncul di judul lainnya.
function judulMirip(a, b) {
  const A = maknaKata(a)
  const B = maknaKata(b)
  if (!A.size || !B.size) return false
  let sama = 0
  for (const w of A) if (B.has(w)) sama += 1
  return sama / Math.min(A.size, B.size) >= 0.6
}

const normal = (s) => (s ?? '').trim().toLowerCase().replace(/\s+/g, ' ')

// Berita ganda: makna sama dengan berita lain. Hanya diterima bila tanggal DAN lokasinya berbeda.
function beritaGanda(judul, tanggal, lokasi, kecualiId) {
  const kandidat = db.prepare('select id, judul, tanggal, lokasi from berita where id != ?').all(kecualiId ?? '')
  return kandidat.find((b) => {
    if (!judulMirip(b.judul, judul)) return false
    const tanggalBeda = !!b.tanggal && !!tanggal && b.tanggal !== tanggal
    const lokasiBeda = !!normal(b.lokasi) && !!normal(lokasi) && normal(b.lokasi) !== normal(lokasi)
    return !(tanggalBeda && lokasiBeda)
  })
}

const pesanGanda = (b) =>
  `Berita dengan makna yang sama sudah ada: "${b.judul}". Berita serupa hanya diterima bila tanggal dan lokasi kegiatannya berbeda.`

// Mengambil ID video dari tautan YouTube (watch, youtu.be, embed, atau shorts). Kosong berarti tanpa video.
function idVideoYoutube(teks) {
  if (!teks) return null
  const m = String(teks).match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/)
  return m ? m[1] : null
}

const httpUrl = z
  .string()
  .trim()
  .max(500)
  .refine((v) => {
    try {
      const u = new URL(v)
      return u.protocol === 'https:' || u.protocol === 'http:'
    } catch {
      return false
    }
  }, 'Tautan pendaftaran harus berawalan http:// atau https://.')

const agendaFields = {
  nama: z.string().trim().min(3, 'Nama kegiatan minimal 3 huruf.').max(150),
  jenis: z.enum(['seminar', 'workshop', 'rekrutmen', 'lainnya'], { error: 'Jenis kegiatan tidak valid.' }),
  tanggal: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat TTTT-BB-HH.')
    .refine((v) => !Number.isNaN(Date.parse(v)), 'Tanggal tidak valid.'),
  jam: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Jam harus berformat JJ:MM.')
    .nullish()
    .transform((v) => v || null),
  lokasi: z.string().trim().max(150).default(''),
  deskripsi: z.string().trim().max(2000).default(''),
  namaEn: z.string().trim().max(150).default(''),
  lokasiEn: z.string().trim().max(150).default(''),
  deskripsiEn: z.string().trim().max(2000).default(''),
  infoBayarEn: z.string().trim().max(2000).default(''),
  pendaftaran: z.enum(['direncanakan', 'segera', 'dibuka', 'ditutup'], { error: 'Status pendaftaran tidak valid.' }),
  linkDaftar: z
    .union([httpUrl, z.literal('')])
    .nullish()
    .transform((v) => v || null),
  kuota: z
    .number({ error: 'Kuota harus berupa angka.' })
    .int('Kuota harus bilangan bulat.')
    .min(1, 'Kuota minimal 1.')
    .max(10000, 'Kuota maksimal 10.000.')
    .nullish()
    .transform((v) => v ?? null),
  biaya: z
    .number({ error: 'Biaya harus berupa angka.' })
    .int('Biaya harus bilangan bulat (rupiah).')
    .min(0, 'Biaya tidak boleh negatif.')
    .max(10000000, 'Biaya terlalu besar.')
    .nullish()
    .transform((v) => v ?? null),
  infoBayar: z
    .string()
    .trim()
    .max(300, 'Info pembayaran terlalu panjang (maksimal 300 huruf).')
    .nullish()
    .transform((v) => v || null),
  labelBakat: z
    .string()
    .trim()
    .max(120, 'Label bakat maksimal 120 huruf.')
    .nullish()
    .transform((v) => v || null),
  status: z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' }),
}
const cekBayar = (d) => (d.biaya > 0 && !d.infoBayar ? 'Isi info pembayaran (rekening atau cara bayar) bila kegiatan berbiaya.' : null)

// ---------- Publik (tanpa login) ----------

export const publik = Router()

publik.get('/berita', (req, res) => {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 50)
  const offset = Math.max(Number.parseInt(req.query.offset, 10) || 0, 0)
  const rows = db
    .prepare(`${BERITA} where b.status = 'terbit' order by b.terbit_at desc limit ? offset ?`)
    .all(limit, offset)
  res.json(rows.map((r) => beritaOut(r, { isi: false })))
})

const cariLimiter = rateLimit({ windowMs: 60 * 1000, limit: 60, standardHeaders: true, legacyHeaders: false, message: { error: 'Terlalu banyak pencarian. Coba lagi sebentar.' } })

// Pencarian publik atas berita, agenda, publikasi, dan arsip kegiatan yang sudah terbit. Karakter khusus LIKE di-escape agar % dan _ dicari apa adanya.
// Video dari channel YouTube HMSI UNPAM (https://www.youtube.com/@hmsi_unpam) lewat RSS publik, di-cache 1 jam.
const CHANNEL_YT = 'UC2uBRUz0OWACe7vi85FIxkg'
let cacheVideo = { at: 0, items: [] }
const decodeXml = (t = '') => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
publik.get('/video-youtube', async (_req, res) => {
  if (Date.now() - cacheVideo.at < 60 * 60 * 1000 && cacheVideo.items.length) return res.json(cacheVideo.items)
  try {
    const r = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_YT}`, { signal: AbortSignal.timeout(8000) })
    if (!r.ok) throw new Error('rss')
    const xml = await r.text()
    const items = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
      .map((m) => {
        const e = m[1]
        const ambil = (t) => (e.match(new RegExp(`<${t}[^>]*>([^<]*)</${t}>`)) || [])[1]
        return { id: ambil('yt:videoId'), judul: decodeXml(ambil('title')), terbit: ambil('published') }
      })
      .filter((v) => v.id)
    cacheVideo = { at: Date.now(), items }
    res.json(items)
  } catch {
    res.json(cacheVideo.items)
  }
})

publik.get('/cari', cariLimiter, (req, res) => {
  const q = String(req.query.q ?? '').trim()
  if (q.length < 2) return res.status(400).json({ error: 'Ketik minimal 2 huruf untuk mencari.' })
  if (q.length > 80) return res.status(400).json({ error: 'Kata kunci terlalu panjang (maksimal 80 huruf).' })
  const pola = `%${q.replace(/[\\%_]/g, '\\$&')}%`
  const berita = db
    .prepare(
      `${BERITA} where b.status = 'terbit' and (b.judul like @p escape '\\' or b.ringkasan like @p escape '\\' or b.isi like @p escape '\\')
       order by (b.judul like @p escape '\\') desc, b.terbit_at desc limit 20`,
    )
    .all({ p: pola })
  const agenda = db
    .prepare(
      `${AGENDA} where a.status = 'terbit' and (a.nama like @p escape '\\' or a.lokasi like @p escape '\\' or a.deskripsi like @p escape '\\')
       order by (a.nama like @p escape '\\') desc, a.tanggal desc limit 20`,
    )
    .all({ p: pola })
  const publikasi = db
    .prepare(
      `select id, judul, jenis, tahun, penulis, abstrak as ringkasan, berkas_nama, terbit_at from publikasi
       where status = 'terbit' and (judul like @p escape '\\' or penulis like @p escape '\\' or abstrak like @p escape '\\')
       order by tahun desc, terbit_at desc limit 20`,
    )
    .all({ p: pola })
    .map((r) => ({ id: r.id, judul: r.judul, jenis: r.jenis, tahun: r.tahun, penulis: r.penulis, ringkasan: r.ringkasan, adaBerkas: Boolean(r.berkas_nama) }))
  const arsip = db
    .prepare(
      `select b.id, p.nama_kegiatan, p.bidang, p.tanggal_pelaksanaan, b.jumlah_peserta, b.ringkasan, b.luaran, b.luaran_judul, b.luaran_link
       from berita_acara b
       join proposals p on p.id = b.proposal_id
       where b.status = 'lengkap' and p.status = 'disetujui'
         and (p.nama_kegiatan like @p escape '\\' or p.bidang like @p escape '\\' or b.ringkasan like @p escape '\\')
       order by p.tanggal_pelaksanaan desc limit 20`,
    )
    .all({ p: pola })
    .map((r) => ({
      id: r.id,
      judulKegiatan: r.nama_kegiatan,
      bidang: r.bidang,
      tanggalPelaksanaan: r.tanggal_pelaksanaan,
      jumlahPeserta: r.jumlah_peserta,
      ringkasanJalannya: r.ringkasan,
      luaran: r.luaran,
      luaranJudul: r.luaran_judul,
      luaranLink: r.luaran_link ?? undefined,
    }))
  res.json({ q, berita: berita.map((r) => beritaOut(r, { isi: false })), agenda: agenda.map(agendaOut), publikasi, arsip })
})

publik.get('/berita/:id', (req, res) => {
  const r = db.prepare(`${BERITA} where b.id = ? and b.status = 'terbit'`).get(req.params.id)
  if (!r) return res.status(404).json({ error: 'Berita tidak ditemukan.' })
  let albumVideos = []
  if (r.album_id) {
    try {
      albumVideos = db
        .prepare("select id, judul, drive_url, drive_id, video_url, thumbnail_url, deskripsi from video_galeri where album_id = ? and status = 'terbit' order by coalesce(tanggal, substr(created_at,1,10)), created_at")
        .all(r.album_id)
        .map((v) => ({
          id: v.id,
          judul: v.judul,
          driveUrl: v.drive_url || '',
          videoUrl: v.video_url || undefined,
          embedUrl: v.drive_id ? `https://drive.google.com/file/d/${v.drive_id}/preview` : '',
          thumbnailUrl: v.thumbnail_url || (v.drive_id ? `https://drive.google.com/thumbnail?id=${v.drive_id}&sz=w800` : ''),
          deskripsi: v.deskripsi || '',
        }))
    } catch {
      albumVideos = []
    }
  }
  res.json({ ...beritaOut(r), albumId: r.album_id ?? undefined, albumVideos })
})

publik.get('/agenda', (req, res) => {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 20, 1), 50)
  const lalu = req.query.waktu === 'lalu'
  const rows = db
    .prepare(
      lalu
        ? `${AGENDA} where a.status = 'terbit' and a.tanggal < ? order by a.tanggal desc, coalesce(a.jam, '00:00') desc limit ?`
        : `${AGENDA} where a.status = 'terbit' and a.tanggal >= ? order by a.tanggal asc, coalesce(a.jam, '99:99') asc limit ?`,
    )
    .all(todayWIB(), limit)
  res.json(rows.map(agendaOut))
})

publik.get('/agenda/:id', (req, res) => {
  const r = db.prepare(`${AGENDA} where a.id = ? and a.status = 'terbit'`).get(req.params.id)
  if (!r) return res.status(404).json({ error: 'Agenda tidak ditemukan.' })
  res.json(agendaOut(r))
})

const daftarLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' },
})

const daftarSchema = z.object({
  nama: z.string().trim().min(2, 'Nama minimal 2 huruf.').max(100),
  nim: z.string().trim().regex(/^\d{6,20}$/, 'NIM harus berupa angka 6 sampai 20 digit.'),
  email: z.string().trim().toLowerCase().email('Email tidak valid.').max(150),
})

publik.post('/agenda/:id/daftar', daftarLimiter, async (req, res) => {
  const parsed = daftarSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const result = db.transaction(() => {
    const a = db.prepare(`${AGENDA} where a.id = ? and a.status = 'terbit'`).get(req.params.id)
    if (!a) return { code: 404, error: 'Kegiatan tidak ditemukan.' }
    if (a.tanggal < todayWIB()) return { code: 409, error: 'Kegiatan ini sudah lewat.' }
    if (a.link_daftar) return { code: 409, error: 'Pendaftaran kegiatan ini memakai tautan lain.' }
    if (a.pendaftaran !== 'dibuka') return { code: 409, error: 'Pendaftaran kegiatan ini belum dibuka atau sudah ditutup.' }
    if (a.kuota != null && a.terdaftar >= a.kuota) return { code: 409, error: 'Kuota sudah penuh.' }
    try {
      db.prepare('insert into pendaftar_agenda (id, agenda_id, nama, nim, email) values (?,?,?,?,?)').run(randomUUID(), a.id, d.nama, d.nim, d.email)
    } catch (e) {
      if (String(e.code).startsWith('SQLITE_CONSTRAINT')) return { code: 409, error: 'NIM ini sudah terdaftar di kegiatan ini.' }
      throw e
    }
    return { code: 201, a }
  })()
  if (result.code !== 201) return res.status(result.code).json({ error: result.error })
  // Email konfirmasi tidak boleh menggagalkan pendaftaran yang sudah tersimpan.
  const a = result.a
  const waktu = [new Date(`${a.tanggal}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), a.jam ? `${a.jam} WIB` : '']
    .filter(Boolean)
    .join(', ')
  let emailTerkirim = false
  if (mailEnabled) {
    try {
      await Promise.race([
        sendMail({
          to: d.email,
          subject: `Pendaftaran berhasil: ${a.nama}`,
          text: `Halo ${d.nama},\n\nKamu sudah terdaftar di ${a.nama}.\n\nWaktu: ${waktu}\nLokasi: ${a.lokasi || 'akan diumumkan'}\nNIM: ${d.nim}\n${a.biaya > 0 ? `\nBiaya: Rp ${a.biaya.toLocaleString('id-ID')}\nPembayaran: ${a.info_bayar}\nPendaftaran dianggap lengkap setelah Bendahara menerima pembayaranmu.\n` : ''}\nSampai jumpa di kegiatan.\nHMSI Universitas Pamulang\n\nBila kamu tidak merasa mendaftar, abaikan email ini.`,
        }),
        new Promise((_, rej) => setTimeout(() => rej(new Error('waktu habis')), 8000)),
      ])
      emailTerkirim = true
    } catch (e) {
      console.error('[email konfirmasi gagal]', e.message)
    }
  }
  res.status(201).json({ ok: true, kegiatan: a.nama, emailTerkirim })
})

// ---------- Kelola (pengurus) ----------

export const kelola = Router()
kelola.use(requireAuth, (req, res, next) =>
  req.user?.role === 'pengurus' || eAdmin(req.user?.role) ? next() : res.status(403).json({ error: 'Tidak punya akses.' }),
)
// Pemeriksaan fitur dibatasi ke jalur milik router ini: router-router /api/kelola berbagi jalur, jadi use() tanpa jalur ikut menutup rute lain.
kelola.use(['/berita', '/agenda'], requireFitur('/dashboard/pengurus/berita', '/dashboard/pengurus/agenda'))

kelola.get('/berita', (_req, res) => {
  res.json(db.prepare(`${BERITA} order by b.updated_at desc`).all().map((r) => beritaOut(r, { isi: false })))
})

kelola.get('/berita/:id', (req, res) => {
  const r = db.prepare(`${BERITA} where b.id = ?`).get(req.params.id)
  if (!r) return res.status(404).json({ error: 'Berita tidak ditemukan.' })
  res.json(beritaOut(r))
})

kelola.post('/berita', (req, res) => {
  const parsed = z.object(beritaFields).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const videoId = idVideoYoutube(d.videoUrl)
  if (d.videoUrl && !videoId) return res.status(400).json({ error: 'Tautan video YouTube tidak valid.' })
  const ganda = beritaGanda(d.judul, d.tanggal, d.lokasi)
  if (ganda) return res.status(409).json({ error: pesanGanda(ganda) })
  const id = randomUUID()
  const t = now()
  db.prepare(
    `insert into berita (id, judul, ringkasan, isi, kategori, status, penulis_id, terbit_at, video_id, tanggal, lokasi, judul_en, ringkasan_en, isi_en) values (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).run(id, d.judul, d.ringkasan, d.isi, d.kategori, d.status, req.user.id, d.status === 'terbit' ? t : null, videoId, d.tanggal, d.lokasi, d.judulEn, d.ringkasanEn, d.isiEn)
  res.status(201).json(beritaOut(db.prepare(`${BERITA} where b.id = ?`).get(id)))
})

kelola.patch('/berita/:id', (req, res) => {
  const cur = db.prepare('select * from berita where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Berita tidak ditemukan.' })
  const parsed = z.object(beritaFields).partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = { ...cur, ...parsed.data }
  // Pemeriksaan ganda hanya bila isi yang menentukan makna atau waktu/lokasinya diubah.
  if (['judul', 'tanggal', 'lokasi'].some((k) => Object.prototype.hasOwnProperty.call(parsed.data, k))) {
    const ganda = beritaGanda(d.judul, d.tanggal, d.lokasi, cur.id)
    if (ganda) return res.status(409).json({ error: pesanGanda(ganda) })
  }
  const t = now()
  // Waktu terbit dicatat saat pertama kali diterbitkan dan tidak berubah saat diedit.
  const terbitAt = d.status === 'terbit' ? (cur.terbit_at ?? t) : cur.terbit_at
  let videoId = cur.video_id ?? null
  if (parsed.data.videoUrl !== undefined) {
    videoId = idVideoYoutube(parsed.data.videoUrl)
    if (parsed.data.videoUrl && !videoId) return res.status(400).json({ error: 'Tautan video YouTube tidak valid.' })
  }
  db.prepare(
    `update berita set judul = ?, ringkasan = ?, isi = ?, kategori = ?, status = ?, terbit_at = ?, updated_at = ?, video_id = ?, tanggal = ?, lokasi = ?, judul_en = ?, ringkasan_en = ?, isi_en = ? where id = ?`,
  ).run(d.judul, d.ringkasan, d.isi, d.kategori, d.status, terbitAt, t, videoId, d.tanggal ?? null, d.lokasi ?? null, d.judulEn ?? cur.judul_en ?? '', d.ringkasanEn ?? cur.ringkasan_en ?? '', d.isiEn ?? cur.isi_en ?? '', cur.id)
  res.json(beritaOut(db.prepare(`${BERITA} where b.id = ?`).get(cur.id)))
})

kelola.delete('/berita/:id', (req, res) => {
  const info = db.prepare('delete from berita where id = ?').run(req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Berita tidak ditemukan.' })
  res.status(204).end()
})

kelola.get('/agenda', (_req, res) => {
  res.json(db.prepare(`${AGENDA} order by a.tanggal desc, coalesce(a.jam, '00:00') desc`).all().map(agendaOut))
})

kelola.post('/agenda', (req, res) => {
  const parsed = z.object(agendaFields).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const salah = cekBayar(d)
  if (salah) return res.status(400).json({ error: salah })
  const id = randomUUID()
  db.prepare(
    `insert into agenda (id, nama, jenis, tanggal, jam, lokasi, deskripsi, pendaftaran, link_daftar, kuota, biaya, info_bayar, label_bakat, status, penulis_id, nama_en, lokasi_en, deskripsi_en, info_bayar_en)
     values (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
  ).run(id, d.nama, d.jenis, d.tanggal, d.jam, d.lokasi, d.deskripsi, d.pendaftaran, d.linkDaftar, d.kuota, d.biaya, d.infoBayar, d.labelBakat ?? null, d.status, req.user.id, d.namaEn, d.lokasiEn, d.deskripsiEn, d.infoBayarEn)
  res.status(201).json(agendaOut(db.prepare(`${AGENDA} where a.id = ?`).get(id)))
})

kelola.patch('/agenda/:id', (req, res) => {
  const cur = db.prepare('select * from agenda where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Agenda tidak ditemukan.' })
  const parsed = z.object(agendaFields).partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  const has = (k) => Object.prototype.hasOwnProperty.call(p, k)
  const d = {
    nama: p.nama ?? cur.nama,
    jenis: p.jenis ?? cur.jenis,
    tanggal: p.tanggal ?? cur.tanggal,
    jam: has('jam') ? p.jam : cur.jam,
    lokasi: p.lokasi ?? cur.lokasi,
    deskripsi: p.deskripsi ?? cur.deskripsi,
    pendaftaran: p.pendaftaran ?? cur.pendaftaran,
    linkDaftar: has('linkDaftar') ? p.linkDaftar : cur.link_daftar,
    kuota: has('kuota') ? p.kuota : cur.kuota,
    biaya: has('biaya') ? p.biaya : cur.biaya,
    infoBayar: has('infoBayar') ? p.infoBayar : cur.info_bayar,
    labelBakat: has('labelBakat') ? p.labelBakat : cur.label_bakat,
    status: p.status ?? cur.status,
  }
  const salah = cekBayar(d)
  if (salah) return res.status(400).json({ error: salah })
  db.prepare(
    `update agenda set nama = ?, jenis = ?, tanggal = ?, jam = ?, lokasi = ?, deskripsi = ?, pendaftaran = ?, link_daftar = ?, kuota = ?, biaya = ?, info_bayar = ?, label_bakat = ?, status = ?, updated_at = ?, nama_en = ?, lokasi_en = ?, deskripsi_en = ?, info_bayar_en = ? where id = ?`,
  ).run(d.nama, d.jenis, d.tanggal, d.jam, d.lokasi, d.deskripsi, d.pendaftaran, d.linkDaftar, d.kuota, d.biaya, d.infoBayar, d.labelBakat ?? null, d.status, now(), d.namaEn ?? cur.nama_en ?? '', d.lokasiEn ?? cur.lokasi_en ?? '', d.deskripsiEn ?? cur.deskripsi_en ?? '', d.infoBayarEn ?? cur.info_bayar_en ?? '', cur.id)
  res.json(agendaOut(db.prepare(`${AGENDA} where a.id = ?`).get(cur.id)))
})

kelola.delete('/agenda/:id', (req, res) => {
  const cur = db.prepare('select poster from agenda where id = ?').get(req.params.id)
  const info = db.prepare('delete from agenda where id = ?').run(req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Agenda tidak ditemukan.' })
  removeImage(cur?.poster)
  res.status(204).end()
})

// Poster kegiatan: satu gambar per permintaan, isi dikirim mentah (sama seperti foto galeri). Jenis dicek dari isinya.
const rawPoster = express.raw({ type: () => true, limit: config.maxImageBytes })
kelola.post('/agenda/:id/poster', (req, res, next) => {
  rawPoster(req, res, async (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Poster terlalu besar. Maksimal 1 MB.' })
    if (err) return next(err)
    const cur = db.prepare('select id, nama, poster from agenda where id = ?').get(req.params.id)
    if (!cur) return res.status(404).json({ error: 'Agenda tidak ditemukan.' })
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Poster kosong.' })
    const type = detectImage(buf)
    if (!type) return res.status(415).json({ error: 'Poster harus PNG, JPEG, WebP, atau SVG.' })
    const file = await saveImage(buf, type, { nama: `poster ${cur.nama}` })
    if (!file) return res.status(415).json({ error: 'Gambar tidak dapat diproses. Pastikan berkasnya gambar yang valid.' })
    db.prepare('update agenda set poster = ?, updated_at = ? where id = ?').run(file, now(), cur.id)
    removeImage(cur.poster)
    res.status(201).json(agendaOut(db.prepare(`${AGENDA} where a.id = ?`).get(cur.id)))
  })
})

// ---------- Peserta pendaftaran (pengurus) ----------

const pendaftarOut = (r) => ({ id: r.id, nama: r.nama, nim: r.nim, email: r.email, daftarAt: r.created_at, hadir: r.hadir === 1, hadirAt: r.hadir_at ?? undefined, lunas: r.lunas === 1, lunasAt: r.lunas_at ?? undefined })

kelola.get('/agenda/:id/pendaftar', (req, res) => {
  const a = db.prepare('select id from agenda where id = ?').get(req.params.id)
  if (!a) return res.status(404).json({ error: 'Agenda tidak ditemukan.' })
  res.json(db.prepare('select * from pendaftar_agenda where agenda_id = ? order by created_at').all(a.id).map(pendaftarOut))
})

// Sel yang diawali = + - @ diberi tanda kutip tunggal agar tidak dijalankan sebagai rumus di Excel.
const csvCell = (v) => {
  let t = String(v ?? '')
  if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`
  return `"${t.replace(/"/g, '""')}"`
}

kelola.get('/agenda/:id/pendaftar.csv', (req, res) => {
  const a = db.prepare('select id, nama from agenda where id = ?').get(req.params.id)
  if (!a) return res.status(404).json({ error: 'Agenda tidak ditemukan.' })
  const rows = db.prepare('select * from pendaftar_agenda where agenda_id = ? order by created_at').all(a.id)
  const csv = ['No,Nama,NIM,Email,Waktu daftar,Hadir,Lunas']
    .concat(rows.map((r, i) => [i + 1, r.nama, r.nim, r.email, r.created_at, r.hadir ? 'Ya' : 'Tidak', r.lunas ? 'Ya' : 'Tidak'].map(csvCell).join(',')))
    .join('\r\n')
  const nama = a.nama.replace(/[^\w\-]+/g, '_').slice(0, 60) || 'agenda'
  res.set('Content-Type', 'text/csv; charset=utf-8')
  res.set('Content-Disposition', `attachment; filename="pendaftar_${nama}.csv"`)
  res.send(`\ufeff${csv}\r\n`)
})

kelola.patch('/agenda/:id/pendaftar/:pid', (req, res) => {
  const parsed = z
    .object({
      hadir: z.boolean({ error: 'Nilai hadir harus true atau false.' }).optional(),
      lunas: z.boolean({ error: 'Nilai lunas harus true atau false.' }).optional(),
    })
    .safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const { hadir, lunas } = parsed.data
  if (hadir === undefined && lunas === undefined) return res.status(400).json({ error: 'Tidak ada yang diubah.' })
  if (lunas !== undefined && !(req.user.role === 'pengurus' && req.user.jabatan === 'bendahara') && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya Bendahara yang berwenang mengubah status pelunasan peserta.' })
  }
  const cur = db.prepare('select * from pendaftar_agenda where id = ? and agenda_id = ?').get(req.params.pid, req.params.id)
  if (!cur) return res.status(404).json({ error: 'Pendaftar tidak ditemukan.' })
  const h = hadir ?? cur.hadir === 1
  const l = lunas ?? cur.lunas === 1
  db.prepare('update pendaftar_agenda set hadir = ?, hadir_at = ?, lunas = ?, lunas_at = ? where id = ?').run(
    h ? 1 : 0,
    hadir === undefined ? cur.hadir_at : h ? now() : null,
    l ? 1 : 0,
    lunas === undefined ? cur.lunas_at : l ? now() : null,
    cur.id,
  )
  res.json(pendaftarOut(db.prepare('select * from pendaftar_agenda where id = ?').get(cur.id)))
})

kelola.delete('/agenda/:id/pendaftar/:pid', (req, res) => {
  const info = db.prepare('delete from pendaftar_agenda where id = ? and agenda_id = ?').run(req.params.pid, req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Pendaftar tidak ditemukan.' })
  res.status(204).end()
})
