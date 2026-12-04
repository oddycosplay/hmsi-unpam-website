import express, { Router } from 'express'
import { eAdmin } from '../akses.js'
import rateLimit from 'express-rate-limit'
import { randomUUID } from 'node:crypto'
import { z } from 'zod'
import { bolehKelolaBidang, normalisasiBidang } from '../akses.js'
import { requireAuth, requireFitur, requireRole } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'
import { detectImage, imageDir, imageUrl, removeImage, saveImage } from '../upload.js'

const now = () => new Date().toISOString()
const firstIssue = (parsed) => parsed.error.issues[0]?.message ?? 'Data tidak valid.'
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k)

const httpUrl = (pesan) =>
  z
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
    }, pesan)
const urlOpsional = (pesan) => z.union([httpUrl(pesan), z.literal('')]).nullish().transform((v) => v || null)
const statusTerbit = z.enum(['draf', 'terbit'], { error: 'Status harus draf atau terbit.' })

// ---------- Bentuk data ----------

const mitraOut = (r) => ({
  id: r.id,
  nama: r.nama,
  tipe: r.tipe,
  kelompok: r.kelompok,
  bentukKerjasama: r.bentuk_kerjasama,
  contactPerson: r.contact_person ?? undefined,
  email: r.email ?? undefined,
  website: r.website ?? undefined,
  logoUrl: imageUrl(r.logo_file),
  status: r.status,
  updatedAt: r.updated_at,
})
const usahaOut = (r) => ({
  id: r.id,
  nama: r.nama,
  deskripsi: r.deskripsi,
  harga: r.harga ?? undefined,
  stok: r.stok ?? undefined,
  linkPesan: r.link_pesan ?? undefined,
  fotoUrl: imageUrl(r.foto_file),
  status: r.status,
  updatedAt: r.updated_at,
})
const ajuanOut = (r) => ({
  id: r.id,
  instansi: r.instansi,
  kontak: r.kontak,
  email: r.email,
  telepon: r.telepon ?? undefined,
  bentuk: r.bentuk,
  pesan: r.pesan,
  status: r.status,
  createdAt: r.created_at,
})

// ---------- Publik ----------

export const publikBisnis = Router()

publikBisnis.get('/mitra', (_req, res) => {
  res.json(db.prepare("select * from mitra where status = 'terbit' order by tipe = 'sponsor' desc, nama collate nocase").all().map(mitraOut))
})
publikBisnis.get('/usaha', (_req, res) => {
  res.json(db.prepare("select * from usaha where status = 'terbit' order by created_at desc").all().map(usahaOut))
})

// Pre-order produk Kewirausahaan. Pembayaran dilakukan terpisah (mis. transfer); website hanya mencatat pesanan.
const pesananLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak pesanan dari perangkat ini. Coba lagi beberapa menit lagi.' },
})
const pesananSchema = z.object({
  namaPemesan: z.string().trim().min(2, 'Nama pemesan minimal 2 huruf.').max(100),
  kontak: z.string().trim().min(5, 'Isi nomor WhatsApp atau email yang bisa dihubungi.').max(100),
  jumlah: z.coerce.number({ error: 'Jumlah harus berupa angka.' }).int('Jumlah harus bilangan bulat.').min(1, 'Jumlah minimal 1.').max(50, 'Jumlah maksimal 50 per pesanan.'),
  ukuran: z.string().trim().max(20).optional().default(''),
  catatan: z.string().trim().max(500).optional().default(''),
})

publikBisnis.post('/usaha/:id/pesanan', pesananLimiter, (req, res) => {
  const parsed = pesananSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const produk = db.prepare("select id, nama, stok from usaha where id = ? and status = 'terbit'").get(req.params.id)
  if (!produk) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
  const d = parsed.data
  // Stok dikurangi dan pesanan dicatat dalam satu transaksi, sehingga dua pesanan bersamaan tidak melebihi stok.
  const hasil = db.transaction(() => {
    if (produk.stok !== null) {
      const info = db.prepare('update usaha set stok = stok - ? where id = ? and stok >= ?').run(d.jumlah, produk.id, d.jumlah)
      if (info.changes === 0) return 'habis'
    }
    db.prepare('insert into pesanan_usaha (id, usaha_id, nama_produk, nama_pemesan, kontak, jumlah, ukuran, catatan) values (?,?,?,?,?,?,?,?)').run(
      randomUUID(),
      produk.id,
      produk.nama,
      d.namaPemesan,
      d.kontak,
      d.jumlah,
      d.ukuran,
      d.catatan,
    )
    return 'ok'
  })()
  if (hasil === 'habis') return res.status(409).json({ error: 'Stok tidak mencukupi untuk jumlah yang dipesan.' })
  res.status(201).json({ ok: true })
})

publikBisnis.get('/gambar/:file', (req, res) => {
  // Nama berkas: UUID lama, atau nama dari album/judul (huruf kecil, angka, tanda hubung).
  const m = /^([0-9a-f-]{36}|[a-z0-9][a-z0-9-]{0,80})\.(png|jpg|webp)$/.exec(req.params.file)
  if (!m) return res.status(404).json({ error: 'Gambar tidak ditemukan.' })
  res.set('Cache-Control', 'public, max-age=86400')
  res.type(m[2] === 'jpg' ? 'image/jpeg' : `image/${m[2]}`)
  res.sendFile(req.params.file, { root: imageDir }, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: 'Gambar tidak ditemukan.' })
  })
})

const ajuanLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' },
})
const ajuanSchema = z.object({
  instansi: z.string().trim().min(2, 'Nama instansi minimal 2 huruf.').max(150),
  kontak: z.string().trim().min(2, 'Nama kontak minimal 2 huruf.').max(100),
  email: z.string().trim().toLowerCase().email('Email tidak valid.').max(150),
  telepon: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{6,20}$/, 'Nomor telepon tidak valid.')
    .or(z.literal(''))
    .nullish()
    .transform((v) => v || null),
  bentuk: z.enum(['sponsor', 'kolaborasi', 'media', 'lainnya'], { error: 'Pilih bentuk kerja sama.' }),
  pesan: z.string().trim().min(10, 'Pesan minimal 10 huruf.').max(2000),
})

publikBisnis.post('/ajuan-kerjasama', ajuanLimiter, (req, res) => {
  const parsed = ajuanSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  db.prepare('insert into ajuan_kerjasama (id, instansi, kontak, email, telepon, bentuk, pesan) values (?,?,?,?,?,?,?)').run(
    randomUUID(),
    d.instansi,
    d.kontak,
    d.email,
    d.telepon,
    d.bentuk,
    d.pesan,
  )
  res.status(201).json({ ok: true })
})

// ---------- Kelola (pengurus) ----------

export const kelolaBisnis = Router()
kelolaBisnis.use(
  requireAuth,
  requireRole('pengurus'),
)
// Pemeriksaan fitur dibatasi ke jalur milik router ini: router-router /api/kelola berbagi jalur, jadi use() tanpa jalur ikut menutup rute lain.
kelolaBisnis.use(
  ['/mitra', '/usaha', '/usaha-perubahan', '/pesanan-usaha', '/ajuan'],
  requireFitur('/dashboard/pengurus/mitra', '/dashboard/pengurus/ajuan', '/dashboard/pengurus/usaha'),
)

const mitraFields = {
  nama: z.string().trim().min(2, 'Nama mitra minimal 2 huruf.').max(120),
  tipe: z.enum(['sponsor', 'mitra', 'media'], { error: 'Jenis mitra tidak valid.' }),
  kelompok: z.enum(['internal', 'eksternal'], { error: 'Kelompok mitra harus internal atau eksternal.' }).default('eksternal'),
  bentukKerjasama: z.string().trim().max(300).default(''),
  contactPerson: z.string().trim().max(150).or(z.literal('')).nullish().transform((v) => v || null),
  email: z.string().trim().toLowerCase().email('Email tidak valid.').max(150).or(z.literal('')).nullish().transform((v) => v || null),
  website: urlOpsional('Alamat situs harus berawalan http:// atau https://.'),
  status: statusTerbit,
}
const usahaFields = {
  nama: z.string().trim().min(2, 'Nama produk minimal 2 huruf.').max(120),
  deskripsi: z.string().trim().max(1000).default(''),
  harga: z
    .number({ error: 'Harga harus berupa angka.' })
    .int('Harga harus bilangan bulat (rupiah).')
    .min(0, 'Harga tidak boleh negatif.')
    .max(1_000_000_000, 'Harga terlalu besar.')
    .nullish()
    .transform((v) => v ?? null),
  linkPesan: urlOpsional('Tautan pesan harus berawalan http:// atau https://.'),
  status: statusTerbit,
}

kelolaBisnis.get('/mitra', (_req, res) => res.json(db.prepare('select * from mitra order by updated_at desc').all().map(mitraOut)))
kelolaBisnis.post('/mitra', (req, res) => {
  const parsed = z.object(mitraFields).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into mitra (id, nama, tipe, kelompok, bentuk_kerjasama, contact_person, email, website, status, penulis_id) values (?,?,?,?,?,?,?,?,?,?)').run(
    id, d.nama, d.tipe, d.kelompok, d.bentukKerjasama, d.contactPerson, d.email, d.website, d.status, req.user.id,
  )
  res.status(201).json(mitraOut(db.prepare('select * from mitra where id = ?').get(id)))
})
kelolaBisnis.patch('/mitra/:id', (req, res) => {
  const cur = db.prepare('select * from mitra where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Mitra tidak ditemukan.' })
  const parsed = z.object(mitraFields).partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  db.prepare('update mitra set nama = ?, tipe = ?, kelompok = ?, bentuk_kerjasama = ?, contact_person = ?, email = ?, website = ?, status = ?, updated_at = ? where id = ?').run(
    p.nama ?? cur.nama,
    p.tipe ?? cur.tipe,
    p.kelompok ?? cur.kelompok,
    p.bentukKerjasama ?? cur.bentuk_kerjasama,
    has(p, 'contactPerson') ? p.contactPerson : cur.contact_person,
    has(p, 'email') ? p.email : cur.email,
    has(p, 'website') ? p.website : cur.website,
    p.status ?? cur.status,
    now(),
    cur.id,
  )
  res.json(mitraOut(db.prepare('select * from mitra where id = ?').get(cur.id)))
})
kelolaBisnis.delete('/mitra/:id', (req, res) => {
  const cur = db.prepare('select logo_file from mitra where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Mitra tidak ditemukan.' })
  db.prepare('delete from mitra where id = ?').run(req.params.id)
  removeImage(cur.logo_file)
  res.status(204).end()
})

const usahaPerubahanOut = (r) => ({
  id: r.id,
  usahaId: r.usaha_id,
  namaUsahaLama: r.nama_usaha_lama ?? undefined,
  aksi: r.aksi,
  nama: r.nama ?? undefined,
  deskripsi: r.deskripsi ?? undefined,
  harga: r.harga ?? undefined,
  linkPesan: r.link_pesan ?? undefined,
  alasan: r.alasan,
  status: r.status,
  pengajuId: r.pengaju_id,
  pengajuNama: r.pengaju_nama,
  validatorNama: r.validator_nama ?? undefined,
  catatanValidator: r.catatan_validator ?? undefined,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

kelolaBisnis.get('/usaha', (_req, res) => res.json(db.prepare('select * from usaha order by updated_at desc').all().map(usahaOut)))
kelolaBisnis.post('/usaha', (req, res) => {
  if (!bolehKelolaBidang(req.user, ['KWH', 'HUMINKOM'])) {
    return res.status(403).json({ error: 'Hanya bidang Kewirausahaan atau HUMINKOM yang dapat menambah produk.' })
  }
  const parsed = z.object(usahaFields).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare('insert into usaha (id, nama, deskripsi, harga, link_pesan, status, penulis_id) values (?,?,?,?,?,?,?)').run(id, d.nama, d.deskripsi, d.harga, d.linkPesan, d.status, req.user.id)
  res.status(201).json(usahaOut(db.prepare('select * from usaha where id = ?').get(id)))
})
kelolaBisnis.patch('/usaha/:id', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Perubahan produk oleh Kewirausahaan wajib diajukan melalui menu Ajukan Perubahan untuk divalidasi HUMINKOM.' })
  }
  const cur = db.prepare('select * from usaha where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
  const parsed = z.object(usahaFields).partial().safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const p = parsed.data
  db.prepare('update usaha set nama = ?, deskripsi = ?, harga = ?, link_pesan = ?, status = ?, updated_at = ? where id = ?').run(
    p.nama ?? cur.nama,
    p.deskripsi ?? cur.deskripsi,
    has(p, 'harga') ? p.harga : cur.harga,
    has(p, 'linkPesan') ? p.linkPesan : cur.link_pesan,
    p.status ?? cur.status,
    now(),
    cur.id,
  )
  res.json(usahaOut(db.prepare('select * from usaha where id = ?').get(cur.id)))
})
kelolaBisnis.delete('/usaha/:id', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Penghapusan produk oleh Kewirausahaan wajib diajukan melalui menu Ajukan Perubahan untuk divalidasi HUMINKOM.' })
  }
  const cur = db.prepare('select foto_file from usaha where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
  db.prepare('delete from usaha where id = ?').run(req.params.id)
  removeImage(cur.foto_file)
  res.status(204).end()
})

kelolaBisnis.get('/usaha-perubahan', (_req, res) => {
  const rows = db
    .prepare('select up.*, u.nama as nama_usaha_lama from usaha_perubahan up left join usaha u on u.id = up.usaha_id order by up.created_at desc')
    .all()
  res.json(rows.map(usahaPerubahanOut))
})

const ajuanPerubahanUsahaSchema = z.object({
  aksi: z.enum(['ubah', 'hapus'], { error: 'Aksi harus ubah atau hapus.' }),
  nama: z.string().trim().min(2, 'Nama produk minimal 2 huruf.').max(120).optional(),
  deskripsi: z.string().trim().max(1000).optional(),
  harga: z.number().int().min(0).max(1_000_000_000).nullish(),
  linkPesan: urlOpsional('Tautan pesan harus berawalan http:// atau https://.'),
  alasan: z.string().trim().min(3, 'Alasan perubahan/penghapusan minimal 3 huruf.').max(500),
})

kelolaBisnis.post('/usaha/:id/perubahan', (req, res) => {
  if (!bolehKelolaBidang(req.user, ['KWH', 'HUMINKOM'])) {
    return res.status(403).json({ error: 'Hanya bidang Kewirausahaan atau HUMINKOM yang dapat mengajukan perubahan produk.' })
  }
  const cur = db.prepare('select * from usaha where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Produk tidak ditemukan.' })
  const parsed = ajuanPerubahanUsahaSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const d = parsed.data
  const id = randomUUID()
  db.prepare(
    `insert into usaha_perubahan (id, usaha_id, aksi, nama, deskripsi, harga, link_pesan, alasan, status, pengaju_id, pengaju_nama)
     values (?,?,?,?,?,?,?,?,'menunggu',?,?)`,
  ).run(
    id,
    cur.id,
    d.aksi,
    d.nama ?? cur.nama,
    d.deskripsi ?? cur.deskripsi,
    d.harga !== undefined ? d.harga : cur.harga,
    d.linkPesan !== undefined ? d.linkPesan : cur.link_pesan,
    d.alasan,
    req.user.id,
    req.user.nama,
  )
  const r = db.prepare('select up.*, u.nama as nama_usaha_lama from usaha_perubahan up left join usaha u on u.id = up.usaha_id where up.id = ?').get(id)
  res.status(201).json(usahaPerubahanOut(r))
})

kelolaBisnis.post('/usaha-perubahan/:pid/keputusan', (req, res) => {
  if (normalisasiBidang(req.user.bidang) !== 'HUMINKOM' && !eAdmin(req.user.role)) {
    return res.status(403).json({ error: 'Hanya HUMINKOM yang berwenang memvalidasi ajuan perubahan produk.' })
  }
  const parsed = z
    .object({
      setuju: z.boolean({ error: 'Pilih setuju atau tolak.' }),
      catatan: z.string().trim().max(500).optional(),
    })
    .safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const up = db.prepare('select * from usaha_perubahan where id = ?').get(req.params.pid)
  if (!up) return res.status(404).json({ error: 'Ajuan perubahan tidak ditemukan.' })
  if (up.status !== 'menunggu') return res.status(409).json({ error: 'Ajuan ini sudah diputuskan.' })
  const { setuju, catatan } = parsed.data
  if (!setuju && (!catatan || catatan.length < 3)) {
    return res.status(400).json({ error: 'Penolakan wajib disertai catatan minimal 3 huruf.' })
  }
  const t = now()
  let fotoDihapus = null
  db.transaction(() => {
    const statusBaru = setuju ? 'disetujui' : 'ditolak'
    db.prepare('update usaha_perubahan set status = ?, validator_id = ?, validator_nama = ?, catatan_validator = ?, updated_at = ? where id = ?').run(
      statusBaru,
      req.user.id,
      req.user.nama,
      catatan || null,
      t,
      up.id,
    )
    if (setuju) {
      const cur = db.prepare('select * from usaha where id = ?').get(up.usaha_id)
      if (cur) {
        if (up.aksi === 'hapus') {
          fotoDihapus = cur.foto_file
          db.prepare('delete from usaha where id = ?').run(cur.id)
        } else {
          db.prepare('update usaha set nama = ?, deskripsi = ?, harga = ?, link_pesan = ?, updated_at = ? where id = ?').run(
            up.nama ?? cur.nama,
            up.deskripsi ?? cur.deskripsi,
            up.harga,
            up.link_pesan,
            t,
            cur.id,
          )
        }
      }
    }
  })()
  if (fotoDihapus) removeImage(fotoDihapus)
  const r = db.prepare('select up.*, u.nama as nama_usaha_lama from usaha_perubahan up left join usaha u on u.id = up.usaha_id where up.id = ?').get(up.id)
  res.json(usahaPerubahanOut(r))
})

// Unggah logo mitra dan foto produk: isi berkas dikirim mentah, jenisnya dicek dari isinya.
const rawImage = express.raw({ type: () => true, limit: config.maxImageBytes })
// Allowlist tabel dan kolom gambar: nama dari luar tidak pernah dimasukkan ke SQL.
const KOLOM_GAMBAR = { mitra: 'logo_file', usaha: 'foto_file' }

function imageUpload(path, table, column, out, nama) {
  if (KOLOM_GAMBAR[table] !== column) throw new Error(`Kolom gambar tidak diizinkan: ${table}.${column}`)
  kelolaBisnis.put(path, (req, res, next) => {
    rawImage(req, res, async (err) => {
      if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Gambar terlalu besar. Maksimal 1 MB.' })
      if (err) return next(err)
      const cur = db.prepare(`select * from ${table} where id = ?`).get(req.params.id)
      if (!cur) return res.status(404).json({ error: `${nama} tidak ditemukan.` })
      const buf = req.body
      if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Gambar kosong.' })
      const type = detectImage(buf)
      if (!type) return res.status(415).json({ error: 'Gambar harus PNG, JPEG, WebP, atau SVG.' })
      const file = await saveImage(buf, type)
      if (!file) return res.status(415).json({ error: 'Gambar tidak dapat diproses. Pastikan berkasnya gambar yang valid.' })
      db.prepare(`update ${table} set ${column} = ?, updated_at = ? where id = ?`).run(file, now(), cur.id)
      removeImage(cur[column])
      res.json(out(db.prepare(`select * from ${table} where id = ?`).get(cur.id)))
    })
  })
}
imageUpload('/mitra/:id/logo', 'mitra', 'logo_file', mitraOut, 'Mitra')
imageUpload('/usaha/:id/foto', 'usaha', 'foto_file', usahaOut, 'Produk')

const pesananOut = (r) => ({
  id: r.id,
  produk: r.nama_produk,
  namaPemesan: r.nama_pemesan,
  kontak: r.kontak,
  jumlah: r.jumlah,
  ukuran: r.ukuran,
  catatan: r.catatan,
  status: r.status,
  createdAt: r.created_at,
})
kelolaBisnis.get('/pesanan-usaha', (req, res) => {
  if (!bolehKelolaBidang(req.user, ['KWH', 'HUMINKOM'])) return res.status(403).json({ error: 'Hanya bidang Kewirausahaan atau HUMINKOM yang dapat melihat pesanan.' })
  res.json(db.prepare('select * from pesanan_usaha order by created_at desc limit 200').all().map(pesananOut))
})
kelolaBisnis.patch('/pesanan-usaha/:id', (req, res) => {
  if (!bolehKelolaBidang(req.user, ['KWH', 'HUMINKOM'])) return res.status(403).json({ error: 'Hanya bidang Kewirausahaan atau HUMINKOM yang dapat mengubah pesanan.' })
  const parsed = z.object({ status: z.enum(['baru', 'diproses', 'selesai', 'dibatalkan'], { error: 'Status tidak valid.' }) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const info = db.prepare('update pesanan_usaha set status = ? where id = ?').run(parsed.data.status, req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Pesanan tidak ditemukan.' })
  res.json(pesananOut(db.prepare('select * from pesanan_usaha where id = ?').get(req.params.id)))
})
kelolaBisnis.get('/ajuan', (_req, res) => res.json(db.prepare('select * from ajuan_kerjasama order by created_at desc').all().map(ajuanOut)))
kelolaBisnis.patch('/ajuan/:id', (req, res) => {
  const parsed = z.object({ status: z.enum(['baru', 'dihubungi', 'selesai'], { error: 'Status tidak valid.' }) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed) })
  const info = db.prepare('update ajuan_kerjasama set status = ? where id = ?').run(parsed.data.status, req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Ajuan tidak ditemukan.' })
  res.json(ajuanOut(db.prepare('select * from ajuan_kerjasama where id = ?').get(req.params.id)))
})
kelolaBisnis.delete('/ajuan/:id', (req, res) => {
  const info = db.prepare('delete from ajuan_kerjasama where id = ?').run(req.params.id)
  if (info.changes === 0) return res.status(404).json({ error: 'Ajuan tidak ditemukan.' })
  res.status(204).end()
})
