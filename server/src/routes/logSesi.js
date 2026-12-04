import express, { Router } from 'express'
import { z } from 'zod'
import { bumpTokenVersion, requireAuth, requireRole } from '../auth.js'
import { db } from '../db.js'
import { blokirIp, bukaBlokirIp, daftarIpDiblokir, isIpDiblokir } from '../keamanan.js'
import { config } from '../config.js'
import { detectImage, imageUrl, removeImage, saveImage } from '../upload.js'


// Khusus super admin: log login, akun yang sedang online, trafik per akun, dan izin masuk per akun.
export const logSesi = Router()
logSesi.use(requireAuth, requireRole('super_admin'))

const ONLINE_MENIT = 15
const hariWIB = (offsetHari = 0) => {
  const d = new Date(Date.now() + offsetHari * 86400000)
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d)
}

logSesi.get('/log-sesi', (_req, res) => {
  const batas = new Date(Date.now() - ONLINE_MENIT * 60000).toISOString()
  const hariIni = hariWIB()
  const mingguAwal = hariWIB(-6)
  const akun = db.prepare("select id, nama, email, role, jabatan, login_aktif from users where status = 'approved' order by nama collate nocase").all()
  const trafikHariIni = Object.fromEntries(db.prepare('select user_id, jumlah from trafik where tanggal = ?').all(hariIni).map((r) => [r.user_id, r.jumlah]))
  const trafikMingguan = db
    .prepare('select user_id, sum(jumlah) as total, max(terakhir_at) as terakhir from trafik where tanggal >= ? group by user_id')
    .all(mingguAwal)
  const mingguan = Object.fromEntries(trafikMingguan.map((r) => [r.user_id, r]))
  const terakhirLogin = Object.fromEntries(
    db.prepare("select user_id, max(created_at) as at from log_sesi where peristiwa = 'masuk' group by user_id").all().map((r) => [r.user_id, r.at]),
  )
  const online = akun
    .filter((u) => mingguan[u.id]?.terakhir && mingguan[u.id].terakhir >= batas)
    .map((u) => ({ id: u.id, nama: u.nama, role: u.role, jabatan: u.jabatan, terakhirAktif: mingguan[u.id].terakhir, jumlahHariIni: trafikHariIni[u.id] ?? 0 }))
  res.json({
    hariIni,
    onlineMenit: ONLINE_MENIT,
    online,
    akun: akun.map((u) => ({
      id: u.id,
      nama: u.nama,
      email: u.email,
      role: u.role,
      jabatan: u.jabatan ?? null,
      bolehMasuk: u.login_aktif !== 0,
      terakhirMasuk: terakhirLogin[u.id] ?? null,
      terakhirAktif: mingguan[u.id]?.terakhir ?? null,
      trafikHariIni: trafikHariIni[u.id] ?? 0,
      trafik7Hari: mingguan[u.id]?.total ?? 0,
    })),
    kejadian: db
      .prepare('select id, user_id, nama, email, peristiwa, ip, agen, created_at from log_sesi order by created_at desc limit 200')
      .all()
      .map((k) => ({ ...k, ipDiblokir: isIpDiblokir(k.ip) })),
    blockedIps: daftarIpDiblokir(),
  })
})

logSesi.get('/audit', (_req, res) => {
  res.json(db.prepare('select nama, metode, jalur, status, created_at from audit_log order by created_at desc limit 300').all())
})

// Data admin: daftar akun dan profil lengkapnya. Peran dan jabatan tetap diatur di menu Peran akun.
logSesi.get('/akun', (_req, res) => {
  const rows = db.prepare("select id, nama, email, nim, username, telepon, alamat, posisi, bidang, departemen, role, jabatan, status_anggota, foto from users where status = 'approved' order by nama collate nocase").all()
  res.json(rows.map((r) => ({ id: r.id, nama: r.nama, email: r.email, nba: r.nim, username: r.username ?? '', telepon: r.telepon, alamat: r.alamat, posisi: r.posisi ?? '', bidang: r.bidang, departemen: r.departemen ?? '', role: r.role, jabatan: r.jabatan ?? null, statusAnggota: r.status_anggota ?? 'aktif', fotoUrl: r.foto ? imageUrl(r.foto) : null })))
})

const profilSchema = z.strictObject({
  nama: z.string().trim().min(3, 'Nama minimal 3 huruf.').max(120),
  email: z.string().trim().toLowerCase().email('Email tidak valid.').max(160),
  nba: z.string().trim().max(30).default(''),
  username: z.string().trim().max(40).default(''),
  telepon: z.string().trim().max(20).default(''),
  alamat: z.string().trim().max(300).default(''),
  posisi: z.string().trim().max(100).default(''),
  bidang: z.string().trim().max(60).default(''),
  departemen: z.string().trim().max(100).default(''),
  statusAnggota: z.enum(['aktif', 'nonaktif', 'demisioner'], { error: 'Status anggota tidak valid.' }),
})
logSesi.patch('/akun/:id/profil', (req, res) => {
  const cur = db.prepare('select id, email from users where id = ?').get(req.params.id)
  if (!cur) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  const parsed = profilSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const d = parsed.data
  const dipakai = db.prepare('select id from users where lower(email) = ? and id != ?').get(d.email, cur.id)
  if (dipakai) return res.status(409).json({ error: 'Email sudah dipakai akun lain.' })
  if (d.username && db.prepare('select id from users where lower(username) = lower(?) and id != ?').get(d.username, cur.id)) {
    return res.status(409).json({ error: 'Username sudah dipakai akun lain.' })
  }
  db.prepare('update users set nama=?, email=?, nim=?, username=?, telepon=?, alamat=?, posisi=?, bidang=?, departemen=?, status_anggota=? where id=?').run(
    d.nama, d.email, d.nba, d.username || null, d.telepon, d.alamat, d.posisi, d.bidang, d.departemen, d.statusAnggota, cur.id,
  )
  res.json({ id: cur.id })
})

// Foto profil: satu gambar per permintaan, isi dikirim mentah, jenis dicek dari isinya.
const rawFoto = express.raw({ type: () => true, limit: config.maxImageBytes })
logSesi.post('/akun/:id/foto', (req, res, next) => {
  rawFoto(req, res, async (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Foto terlalu besar. Maksimal 1 MB.' })
    if (err) return next(err)
    const cur = db.prepare('select id, nama, foto from users where id = ?').get(req.params.id)
    if (!cur) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Foto kosong.' })
    const type = detectImage(buf)
    if (!type) return res.status(415).json({ error: 'Foto harus PNG, JPEG, WebP, atau SVG.' })
    const file = await saveImage(buf, type, { nama: cur.nama })
    if (!file) return res.status(415).json({ error: 'Gambar tidak dapat diproses.' })
    db.prepare('update users set foto = ? where id = ?').run(file, cur.id)
    removeImage(cur.foto)
    res.json({ fotoUrl: imageUrl(file) })
  })
})

const izinSchema = z.strictObject({ bolehMasuk: z.boolean({ error: 'Izin masuk harus benar atau salah.' }) })
logSesi.patch('/akun/:id/izin-masuk', (req, res) => {
  const parsed = izinSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data tidak valid.' })
  const target = db.prepare('select id, nama, email, role, login_aktif from users where id = ?').get(req.params.id)
  if (!target) return res.status(404).json({ error: 'Akun tidak ditemukan.' })
  if (target.id === req.user.id && !parsed.data.bolehMasuk) return res.status(409).json({ error: 'Tidak dapat menonaktifkan akun sendiri.' })
  if (target.role === 'super_admin' && !parsed.data.bolehMasuk) {
    const lain = db.prepare("select count(*) as n from users where role = 'super_admin' and status = 'approved' and login_aktif != 0 and id != ?").get(target.id).n
    if (lain === 0) return res.status(409).json({ error: 'Super admin terakhir tidak boleh dinonaktifkan.' })
  }
  db.prepare('update users set login_aktif = ? where id = ?').run(parsed.data.bolehMasuk ? 1 : 0, target.id)
  if (!parsed.data.bolehMasuk) bumpTokenVersion(target.id)
  res.json({ id: target.id, bolehMasuk: parsed.data.bolehMasuk })
})

const ipSchema = z.strictObject({
  ip: z.string().trim().min(3, 'Alamat IP wajib diisi.').max(64, 'Alamat IP terlalu panjang.'),
  alasan: z.string().trim().max(200).optional().default('Aktivitas mencurigakan'),
})

logSesi.post('/ip/blokir', (req, res) => {
  const parsed = ipSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data IP tidak valid.' })
  const targetIp = parsed.data.ip
  if (targetIp === String(req.ip ?? '').trim()) {
    return res.status(409).json({ error: 'Tidak dapat memblokir alamat IP Anda sendiri.' })
  }
  blokirIp(targetIp, parsed.data.alasan, req.user.id)
  res.json({ ok: true, ip: targetIp, diblokir: true })
})

const bukaIpSchema = z.strictObject({
  ip: z.string().trim().min(3, 'Alamat IP wajib diisi.').max(64, 'Alamat IP terlalu panjang.'),
})

logSesi.post('/ip/buka', (req, res) => {
  const parsed = bukaIpSchema.safeParse(req.body ?? {})
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data IP tidak valid.' })
  bukaBlokirIp(parsed.data.ip)
  res.json({ ok: true, ip: parsed.data.ip, diblokir: false })
})
