import jwt from 'jsonwebtoken'
import { config } from './config.js'
import { db } from './db.js'
import { getEffectiveAksesFitur } from './roleAksesCatalog.js'

export const COOKIE = 'hmsi_session'
export const COOKIE_STATE = 'hmsi_google_state'
export const COOKIE_DAFTAR = 'hmsi_google_daftar'

export function bumpTokenVersion(userId) {
  db.prepare('update users set token_version = coalesce(token_version, 1) + 1 where id = ?').run(userId)
}

export function setSession(res, userId) {
  const row = db.prepare('select token_version from users where id = ?').get(userId)
  const tv = row?.token_version ?? 1
  const token = jwt.sign({ sub: userId, tv }, config.jwtSecret, { expiresIn: '7d', algorithm: 'HS256' })
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    maxAge: 7 * 24 * 3600 * 1000,
    path: '/',
  })
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/' })
}

// Memuat pengguna dari database di setiap permintaan, sehingga perubahan peran dan pencabutan sesi langsung berlaku.
export function loadUser(req, _res, next) {
  const token = req.cookies?.[COOKIE]
  if (token) {
    try {
      const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] })
      const u = db.prepare('select * from users where id = ?').get(payload.sub)
      const tvCocok = (u?.token_version ?? 1) === (payload.tv ?? 1)
      if (u && u.status === 'approved' && u.login_aktif !== 0 && tvCocok) {
        req.user = u
        catatTrafik(u.id)
      }
    } catch {
      /* token tidak valid atau kedaluwarsa */
    }
  }
  next()
}

// Hitung permintaan API per akun per hari (tanggal WIB) untuk log trafik.
function catatTrafik(userId) {
  const hari = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date())
  db.prepare(
    `insert into trafik (user_id, tanggal, jumlah, terakhir_at) values (?, ?, 1, ?)
     on conflict(user_id, tanggal) do update set jumlah = jumlah + 1, terakhir_at = excluded.terakhir_at`,
  ).run(userId, hari, new Date().toISOString())
}

export function catatSesi({ userId = null, email = '', nama = '', peristiwa, req }) {
  db.prepare('insert into log_sesi (id, user_id, email, nama, peristiwa, ip, agen) values (?,?,?,?,?,?,?)').run(
    crypto.randomUUID(),
    userId,
    email,
    nama,
    peristiwa,
    String(req?.ip ?? '').slice(0, 64),
    String(req?.headers?.['user-agent'] ?? '').slice(0, 200),
  )
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Belum masuk.' })
  next()
}

export const requireRole = (role) => (req, res, next) => {
  // super_admin punya semua akses admin.
  // super_admin juga mengelola semua halaman pengurus.
  const cocok =
    role === 'admin' ? req.user?.role === 'admin' || req.user?.role === 'super_admin'
    : role === 'pengurus' ? req.user?.role === 'pengurus' || req.user?.role === 'super_admin'
    : req.user?.role === role
  if (!cocok) return res.status(403).json({ error: 'Tidak punya akses.' })
  next()
}

// Menegakkan hak akses fitur per role/bidang di sisi server sesuai matriks role_akses_fitur.
export const requireFitur = (...fiturKeys) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Belum masuk.' })
  if (req.user.role === 'super_admin') return next()
  const akses = getEffectiveAksesFitur(req.user, db)
  if (fiturKeys.some((k) => akses.includes(k))) return next()
  return res.status(403).json({ error: 'Akses fitur ini tidak diaktifkan untuk peran akun Anda.' })
}

// Mencatat permintaan yang mengubah data (bukan GET) dari akun yang sedang masuk.
export function auditMutasi(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next()
  res.on('finish', () => {
    if (res.statusCode >= 500) return
    db.prepare('insert into audit_log (id, user_id, nama, metode, jalur, status) values (?,?,?,?,?,?)').run(
      crypto.randomUUID(),
      req.user?.id ?? null,
      req.user?.nama ?? '',
      req.method,
      String(req.originalUrl ?? '').split('?')[0].slice(0, 200),
      res.statusCode,
    )
  })
  next()
}
