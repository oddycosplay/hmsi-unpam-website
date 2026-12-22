import rateLimit from 'express-rate-limit'
import { db } from './db.js'

db.exec(`
create table if not exists blocked_ips (
  ip text primary key,
  reason text not null default '',
  blocked_by text,
  created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
`)

const normIp = (ip) => String(ip ?? '').trim().slice(0, 64)

const ipTerblokir = new Set(
  db.prepare('select ip from blocked_ips').all().map((r) => normIp(r.ip)).filter(Boolean),
)

export function isIpDiblokir(ip) {
  const key = normIp(ip)
  return Boolean(key && ipTerblokir.has(key))
}

export function blokirIp(ip, reason = '', blockedBy = null) {
  const key = normIp(ip)
  if (!key) return false
  db.prepare(
    `insert into blocked_ips (ip, reason, blocked_by, created_at) values (?, ?, ?, ?)
     on conflict(ip) do update set reason = excluded.reason, blocked_by = excluded.blocked_by, created_at = excluded.created_at`,
  ).run(key, String(reason ?? '').slice(0, 200), blockedBy, new Date().toISOString())
  ipTerblokir.add(key)
  return true
}

export function bukaBlokirIp(ip) {
  const key = normIp(ip)
  if (!key) return false
  const r = db.prepare('delete from blocked_ips where ip = ?').run(key)
  ipTerblokir.delete(key)
  return r.changes > 0
}

export function daftarIpDiblokir() {
  return db.prepare('select ip, reason, blocked_by, created_at from blocked_ips order by created_at desc').all()
}

// Ambil IP klien asli: gunakan CF-Connecting-IP hanya jika TRUST_CLOUDFLARE=1 diaktifkan agar tidak bisa di-spoof langsung ke origin.
export function getClientIp(req) {
  if (process.env.TRUST_CLOUDFLARE === '1') {
    const cfIp = normIp(req.get?.('cf-connecting-ip') ?? req.headers?.['cf-connecting-ip'])
    if (cfIp) return cfIp
  }
  return normIp(req.ip)
}

// Tolak seluruh permintaan API dari IP yang diblokir oleh Super Admin.
export function blockBlockedIp(req, res, next) {
  if (req.path === '/api/health') return next()
  if (isIpDiblokir(getClientIp(req))) {
    return res.status(403).json({ error: 'Akses dari alamat IP Anda telah diblokir oleh Super Admin.' })
  }
  next()
}

// Proteksi anti-DDoS / flood request per IP untuk endpoint API.
export const ddosLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 200,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => getClientIp(req) || 'unknown',
  skip: (req) => Boolean(process.env.VITEST) || req.path === '/api/health',
  message: { error: 'Terlalu banyak permintaan dari IP Anda. Akses dibatasi sementara untuk mencegah DDoS.' },
})
