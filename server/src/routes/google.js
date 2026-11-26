import jwt from 'jsonwebtoken'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { catatSesi, setSession, COOKIE_STATE, COOKIE_DAFTAR } from '../auth.js'
import { config } from '../config.js'
import { db } from '../db.js'

// Login Google. Akun Google yang belum pernah terdaftar dibuat dengan status pending dan menunggu persetujuan super admin.
// Akun yang sudah disetujui masuk seperti biasa. Akun yang ditolak, pending, atau dinonaktifkan tidak mendapat sesi.
const router = Router()
const googleLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan login Google. Coba lagi beberapa menit lagi.' },
})

function stateCocok(a, b) {
  const ba = Buffer.from(String(a ?? ''))
  const bb = Buffer.from(String(b ?? ''))
  return ba.length > 0 && ba.length === bb.length && timingSafeEqual(ba, bb)
}

const REDIRECT_PATH = '/api/auth/google/callback'
const aktif = () => Boolean(config.google.clientId && config.google.clientSecret)
const redirectUri = () => config.google.redirectUri ?? `${config.appUrl}${REDIRECT_PATH}`

router.get('/status', (_req, res) => res.json({ aktif: aktif() }))

router.get('/', googleLimiter, (req, res) => {
  if (!aktif()) return res.status(404).json({ error: 'Login Google belum diatur.' })
  const state = randomBytes(24).toString('hex')
  res.cookie(COOKIE_STATE, state, { httpOnly: true, sameSite: 'lax', secure: config.isProd, maxAge: 10 * 60 * 1000, path: '/api/auth/google' })
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  url.search = new URLSearchParams({
    client_id: config.google.clientId,
    redirect_uri: redirectUri(),
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  }).toString()
  res.redirect(url.toString())
})

// Ambil token dari Google lalu periksa id_token lewat tokeninfo (memastikan audiens dan email terverifikasi).
async function ambilEmailGoogle(code) {
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: config.google.clientId,
      client_secret: config.google.clientSecret,
      redirect_uri: redirectUri(),
      grant_type: 'authorization_code',
    }),
  })
  if (!tokenRes.ok) return null
  const { id_token: idToken } = await tokenRes.json()
  if (!idToken) return null
  const infoRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`)
  if (!infoRes.ok) return null
  const info = await infoRes.json()
  if (info.aud !== config.google.clientId) return null
  if (String(info.email_verified) !== 'true' || !info.email) return null
  return { email: info.email.trim().toLowerCase(), nama: String(info.name ?? '').slice(0, 120) }
}

router.get('/callback', googleLimiter, async (req, res) => {
  const keluar = (q) => res.redirect(`${config.appUrl}/masuk?${q}`)
  if (!aktif()) return keluar('google=tidak-aktif')
  const { code, state } = req.query
  const simpan = req.cookies?.[COOKIE_STATE]
  res.clearCookie(COOKIE_STATE, { path: '/api/auth/google' })
  if (!code || !state || !simpan || !stateCocok(state, simpan)) return keluar('google=gagal')

  let profil
  try {
    profil = await ambilEmailGoogle(String(code))
  } catch {
    profil = null
  }
  if (!profil) return keluar('google=gagal')

  let u = db.prepare('select * from users where lower(email) = lower(?)').get(profil.email)
  if (!u) {
    // Email baru: tidak langsung dibuat akunnya. Email dari Google disimpan sebentar (30 menit)
    // dan pengguna melengkapi form pendaftaran. Akun dibuat ketika form dikirim.
    const tanda = jwt.sign({ email: profil.email, nama: profil.nama, tujuan: 'google-daftar' }, config.jwtSecret, { expiresIn: '30m', algorithm: 'HS256' })
    res.cookie(COOKIE_DAFTAR, tanda, { httpOnly: true, sameSite: 'lax', secure: config.isProd, maxAge: 30 * 60 * 1000, path: '/' })
    return res.redirect(`${config.appUrl}/daftar?google=isi-form`)
  }
  if (u.login_aktif === 0) {
    catatSesi({ userId: u.id, email: u.email, nama: u.nama, peristiwa: 'gagal', req })
    return keluar('google=nonaktif')
  }
  if (u.status === 'rejected') return keluar('google=ditolak')
  if (u.status !== 'approved') return keluar('google=menunggu')

  setSession(res, u.id)
  catatSesi({ userId: u.id, email: u.email, nama: u.nama, peristiwa: 'masuk', req })
  res.redirect(`${config.appUrl}/dashboard`)
})

// Email dari Google untuk pendaftaran yang sedang diisi (form daftar memakai data ini).
router.get('/daftar', (req, res) => {
  const tanda = req.cookies?.[COOKIE_DAFTAR]
  if (!tanda) return res.status(404).json({ error: 'Tidak ada data dari Google.' })
  try {
    const d = jwt.verify(tanda, config.jwtSecret, { algorithms: ['HS256'] })
    if (d.tujuan !== 'google-daftar') throw new Error('tujuan')
    res.json({ email: d.email, nama: d.nama ?? '' })
  } catch {
    res.clearCookie(COOKIE_DAFTAR, { path: '/' })
    res.status(404).json({ error: 'Data dari Google sudah kedaluwarsa. Masuk dengan Google lagi.' })
  }
})

export default router
