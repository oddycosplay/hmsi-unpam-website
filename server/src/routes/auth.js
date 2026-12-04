import bcrypt from 'bcryptjs'
import { createHash, randomBytes, randomUUID } from 'node:crypto'
import express, { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { z } from 'zod'
import jwt from 'jsonwebtoken'
import { bumpTokenVersion, catatSesi, clearSession, COOKIE_DAFTAR, requireAuth, setSession } from '../auth.js'
import { config } from '../config.js'
import { db, toProfile } from '../db.js'
import { mailEnabled, sendMail } from '../mailer.js'
import { getEffectiveAksesFitur } from '../roleAksesCatalog.js'
import { detectImage, imageUrl, removeImage, saveImage } from '../upload.js'

const router = Router()
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false, message: { error: 'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.' } })

const sha = (s) => createHash('sha256').update(s).digest('hex')
const DUMMY_HASH = bcrypt.hashSync('dummy-password-untuk-menyamakan-waktu', 12)
// Verifikasi email hanya diwajibkan bila email benar-benar bisa terkirim (SMTP aktif).
const REQUIRE_VERIFY = mailEnabled

function makeToken(userId, type, ttlMs) {
  const raw = randomBytes(32).toString('hex')
  db.prepare('delete from tokens where user_id = ? and type = ?').run(userId, type)
  db.prepare('insert into tokens (id, user_id, type, token_hash, expires_at) values (?, ?, ?, ?, ?)').run(randomUUID(), userId, type, sha(raw), Date.now() + ttlMs)
  return raw
}

function useToken(raw, type) {
  const row = db.prepare('select * from tokens where token_hash = ? and type = ? and used = 0').get(sha(String(raw)), type)
  if (!row || row.expires_at < Date.now()) return null
  db.prepare('update tokens set used = 1 where id = ?').run(row.id)
  return row
}

const registerSchema = z.strictObject({
  nama: z.string().trim().min(1).max(120),
  nim: z.string().trim().min(1).max(40),
  bidang: z.string().trim().max(80).default(''),
  departemen: z.string().trim().max(80).default(''),
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(8).max(200),
  peranDiajukan: z.enum(['pengurus', 'pembina', 'kaprodi']),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, 'Username 3 sampai 20 karakter: huruf kecil, angka, atau garis bawah.'),
  statusAnggota: z.enum(['aktif', 'nonaktif', 'demisioner']).default('aktif'),
  posisi: z.enum(['Anggota']).default('Anggota'),
}).superRefine((d, ctx) => {
  // Pembina dan kaprodi wajib memakai email kampus (domain unpam.ac.id). Pengurus bebas.
  if (d.peranDiajukan !== 'pengurus' && !/(^|\.)unpam\.ac\.id$/.test(d.email.split('@')[1] ?? '')) {
    ctx.addIssue({ code: 'custom', path: ['email'], message: 'Pembina dan kaprodi wajib memakai email kampus (unpam.ac.id).' })
  }
})

router.post('/register', limiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data pendaftaran belum lengkap atau tidak valid.' })
  const d = parsed.data

  // Bila pendaftaran dimulai dari login Google, email harus sama dengan email dari Google dan dianggap terverifikasi.
  const tandaGoogle = req.cookies?.[COOKIE_DAFTAR]
  let dariGoogle = null
  if (tandaGoogle) {
    try {
      const g = jwt.verify(tandaGoogle, config.jwtSecret, { algorithms: ['HS256'] })
      if (g.tujuan === 'google-daftar') dariGoogle = g
    } catch {
      dariGoogle = null
    }
  }
  if (dariGoogle && dariGoogle.email !== d.email) {
    return res.status(400).json({ error: 'Email harus sama dengan email akun Google yang dipakai.' })
  }
  if (db.prepare('select 1 from users where email = ?').get(d.email)) return res.status(409).json({ error: 'Email ini sudah terdaftar.' })
  if (db.prepare('select 1 from users where username = ? collate nocase').get(d.username)) return res.status(409).json({ error: 'Username ini sudah dipakai.' })

  const id = randomUUID()
  db.prepare(
    `insert into users (id, email, nama, nim, bidang, departemen, peran_diajukan, password_hash, email_verified, username, status_anggota, posisi)
     values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    id,
    d.email,
    d.nama,
    d.nim,
    d.bidang,
    d.departemen,
    d.peranDiajukan,
    await bcrypt.hash(d.password, 12),
    dariGoogle || !REQUIRE_VERIFY ? 1 : 0,
    d.username,
    d.statusAnggota,
    d.posisi,
  )
  if (dariGoogle) res.clearCookie(COOKIE_DAFTAR, { path: '/' })

  if (REQUIRE_VERIFY) {
    const token = makeToken(id, 'verify', 24 * 3600 * 1000)
    await sendMail({ to: d.email, subject: 'Verifikasi email portal HMSI', text: `Buka tautan ini untuk memverifikasi email:\n${config.appUrl}/api/auth/verify?token=${token}\n\nTautan berlaku 24 jam.` })
  }
  res.status(201).json({ ok: true, verifyEmail: REQUIRE_VERIFY })
})

router.get('/verify', (req, res) => {
  const row = useToken(req.query.token, 'verify')
  if (row) db.prepare('update users set email_verified = 1 where id = ?').run(row.user_id)
  res.redirect(`${config.appUrl}/masuk?verified=${row ? 1 : 0}`)
})

const loginSchema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(200) })

router.post('/login', limiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Email atau kata sandi salah.' })
  const u = db.prepare('select * from users where email = ?').get(parsed.data.email)
  const ok = await bcrypt.compare(parsed.data.password, u?.password_hash ?? DUMMY_HASH)
  if (!u || !ok) {
    catatSesi({ userId: u?.id ?? null, email: parsed.data.email, nama: u?.nama ?? '', peristiwa: 'gagal', req })
    return res.status(401).json({ error: 'Email atau kata sandi salah.' })
  }
  if (u.login_aktif === 0) {
    catatSesi({ userId: u.id, email: u.email, nama: u.nama, peristiwa: 'gagal', req })
    return res.status(403).json({ error: 'Akun ini dinonaktifkan oleh admin. Hubungi pengurus HMSI.' })
  }
  if (u.status === 'pending') return res.status(403).json({ error: 'Akun kamu masih menunggu persetujuan admin.' })
  if (u.status === 'rejected') return res.status(403).json({ error: `Pendaftaran ditolak.${u.alasan ? ` Alasan: ${u.alasan}` : ''}` })
  if (!u.email_verified) return res.status(403).json({ error: 'Verifikasi email dulu lewat tautan yang kami kirim.' })
  setSession(res, u.id)
  catatSesi({ userId: u.id, email: u.email, nama: u.nama, peristiwa: 'masuk', req })
  res.json({ ...toProfile(u), aksesFitur: getEffectiveAksesFitur(u, db) })
})

router.post('/logout', (req, res) => {
  if (req.user) catatSesi({ userId: req.user.id, email: req.user.email, nama: req.user.nama, peristiwa: 'keluar', req })
  clearSession(res)
  res.json({ ok: true })
})

// Dipanggil setiap halaman dibuka. Pengunjung tanpa sesi bukan galat: jawab 200 dengan null (401 dihitung "resource rusak" oleh pemantau situs).
router.get('/me', (req, res) => {
  if (!req.user) return res.json(null)
  res.json({ ...toProfile(req.user), aksesFitur: getEffectiveAksesFitur(req.user, db) })
})

const pengaturanSchema = z.strictObject({
  nama: z.string().trim().min(1, 'Nama wajib diisi.').max(120, 'Nama maksimal 120 huruf.').optional(),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, 'Username 3 sampai 20 karakter: huruf kecil, angka, atau garis bawah.')
    .optional(),
  nim: z.string().trim().min(1, 'NIM wajib diisi.').max(40, 'NIM maksimal 40 karakter.').optional(),
  avatar: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Warna avatar tidak valid.').optional(),
  passwordLama: z.string().min(1).max(200).optional(),
  passwordBaru: z.string().min(8, 'Kata sandi baru minimal 8 karakter.').max(200).optional(),
})

router.patch('/pengaturan', requireAuth, limiter, async (req, res) => {
  const parsed = pengaturanSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? 'Data pengaturan tidak valid.' })
  const d = parsed.data
  const u = req.user

  if (d.username && d.username !== (u.username ?? '').toLowerCase()) {
    const dipakai = db.prepare('select 1 from users where username = ? collate nocase and id != ?').get(d.username, u.id)
    if (dipakai) return res.status(409).json({ error: 'Username ini sudah dipakai akun lain.' })
  }

  let passwordHash = u.password_hash
  let passwordBerubah = false
  if (d.passwordBaru) {
    if (!d.passwordLama) return res.status(400).json({ error: 'Masukkan kata sandi saat ini untuk mengganti kata sandi.' })
    const cocok = await bcrypt.compare(d.passwordLama, u.password_hash ?? DUMMY_HASH)
    if (!cocok) return res.status(401).json({ error: 'Kata sandi saat ini tidak sesuai.' })
    passwordHash = await bcrypt.hash(d.passwordBaru, 12)
    passwordBerubah = true
  }

  db.prepare('update users set nama = ?, username = ?, nim = ?, avatar = ?, password_hash = ? where id = ?').run(
    d.nama ?? u.nama,
    d.username ?? u.username ?? null,
    d.nim ?? u.nim,
    d.avatar ?? u.avatar ?? '',
    passwordHash,
    u.id,
  )

  if (passwordBerubah) {
    bumpTokenVersion(u.id)
    setSession(res, u.id)
  }

  const updated = db.prepare('select * from users where id = ?').get(u.id)
  res.json({ ...toProfile(updated), aksesFitur: getEffectiveAksesFitur(updated, db) })
})

const MAKS_FOTO_PROFIL_BYTES = 10 * 1024 * 1024
const rawFoto = express.raw({ type: () => true, limit: MAKS_FOTO_PROFIL_BYTES })
router.post('/pengaturan/foto', requireAuth, (req, res, next) => {
  rawFoto(req, res, async (err) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ error: 'Foto terlalu besar. Maksimal 10 MB.' })
    if (err) return next(err)
    const buf = req.body
    if (!Buffer.isBuffer(buf) || buf.length === 0) return res.status(400).json({ error: 'Foto kosong.' })
    const type = detectImage(buf)
    if (!type) return res.status(415).json({ error: 'Foto harus berupa gambar valid (PNG, JPEG, WebP, GIF, atau SVG).' })
    const file = await saveImage(buf, type, { nama: req.user.nama, width: 512, height: 512, fit: 'cover' })
    if (!file) return res.status(415).json({ error: 'Gambar tidak dapat diproses.' })
    db.prepare('update users set foto = ? where id = ?').run(file, req.user.id)
    removeImage(req.user.foto)
    const updated = db.prepare('select * from users where id = ?').get(req.user.id)
    res.json({ ...toProfile(updated), aksesFitur: getEffectiveAksesFitur(updated, db), fotoUrl: imageUrl(file) })
  })
})

router.delete('/pengaturan/foto', requireAuth, (req, res) => {
  removeImage(req.user.foto)
  db.prepare('update users set foto = null where id = ?').run(req.user.id)
  const updated = db.prepare('select * from users where id = ?').get(req.user.id)
  res.json({ ...toProfile(updated), aksesFitur: getEffectiveAksesFitur(updated, db) })
})

router.post('/forgot', limiter, async (req, res) => {
  const parsed = z.object({ email: z.string().trim().toLowerCase().email() }).safeParse(req.body)
  if (parsed.success) {
    const u = db.prepare('select * from users where email = ?').get(parsed.data.email)
    if (u) {
      const token = makeToken(u.id, 'reset', 30 * 60 * 1000)
      const link = `${config.appUrl}/reset?token=${token}`
      await sendMail({ to: u.email, subject: 'Atur ulang kata sandi portal HMSI', text: `Buka tautan ini untuk membuat kata sandi baru:\n${link}\n\nTautan berlaku 30 menit. Abaikan email ini bila bukan kamu yang meminta.` })
      if (!config.isProd && !mailEnabled && process.env.DEV_LOG_RESET_LINK === '1') {
        console.log(`[dev-reset] ${u.email}: ${link}`)
      }
    }
  }
  // Respons sama untuk email terdaftar maupun tidak, agar akun tidak bisa ditebak dan token tidak pernah bocor ke klien.
  res.json({ ok: true })
})

router.post('/reset', limiter, async (req, res) => {
  const parsed = z.object({ token: z.string().min(10), password: z.string().min(8).max(200) }).safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Data tidak valid.' })
  const row = useToken(parsed.data.token, 'reset')
  if (!row) return res.status(400).json({ error: 'Tautan tidak valid atau kedaluwarsa. Minta tautan baru.' })
  db.prepare('update users set password_hash = ? where id = ?').run(await bcrypt.hash(parsed.data.password, 12), row.user_id)
  bumpTokenVersion(row.user_id)
  res.json({ ok: true })
})

export default router
