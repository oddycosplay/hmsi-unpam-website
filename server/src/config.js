import { fileURLToPath } from 'node:url'

// Passenger (cPanel) menjalankan src/index.js langsung, tanpa --env-file, jadi di produksi baca server/.env sendiri.
// loadEnvFile tidak menimpa variabel yang sudah ada, jadi isian dari cPanel tetap menang.
if (process.env.NODE_ENV === 'production') {
  try {
    process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)))
  } catch (e) {
    if (e.code !== 'ENOENT') throw e
  }
}

const isProd = process.env.NODE_ENV === 'production'

if (isProd && (!process.env.JWT_SECRET || process.env.JWT_SECRET.startsWith('ganti-'))) {
  throw new Error('JWT_SECRET wajib diisi dengan string acak di produksi.')
}

export const config = {
  isProd,
  // API_PORT menang atas PORT: peladen dev kadang memberi PORT milik Vite, sedangkan Vite mengarahkan /api ke 3001.
  port: Number(process.env.API_PORT ?? process.env.PORT ?? 3001),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-only-secret-jangan-dipakai-di-produksi',
  appUrl: (process.env.APP_URL ?? 'http://localhost:5176').replace(/\/$/, ''),
  uploadDir: process.env.UPLOAD_DIR ?? fileURLToPath(new URL('../data/berkas', import.meta.url)),
  // Pengingat proposal yang menunggu pemeriksaan: batas hari sebelum pengingat. Bawaan 0 (mati) karena belum ada batas waktu pemeriksaan yang ditetapkan.
  reminderDays: Math.max(0, Math.floor(Number(process.env.PROPOSAL_REMINDER_DAYS ?? 0)) || 0),
  maxUploadBytes: 10 * 1024 * 1024,
  maxImageBytes: 1024 * 1024,
  // Pisahkan file database bawaan antara dev (data/hmsi.db) dan produksi (data/hmsi.prod.db) bila DB_FILE tidak diisi.
  dbFile: process.env.DB_FILE ?? fileURLToPath(new URL(isProd ? '../data/hmsi.prod.db' : '../data/hmsi.db', import.meta.url)),
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    // Bawaan: APP_URL + /api/auth/google/callback. Isi bila alamat callback berbeda.
    redirectUri: process.env.GOOGLE_REDIRECT_URI || null,
  },
  smtp: process.env.SMTP_HOST
    ? {
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
        from: process.env.SMTP_FROM ?? 'HMSI UNPAM <no-reply@localhost>',
      }
    : null,
  admin: {
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    nama: process.env.ADMIN_NAMA ?? 'Admin HMSI',
  },
}
