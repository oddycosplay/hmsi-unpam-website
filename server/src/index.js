import cookieParser from 'cookie-parser'
import { z } from 'zod'
import express from 'express'
import helmet from 'helmet'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { auditMutasi, loadUser } from './auth.js'
import { blockBlockedIp, ddosLimiter } from './keamanan.js'
import { config } from './config.js'
import { db, ensureAdmin } from './db.js'
import { syncKetum2027 } from './sync-ketum-2027.js'
import { syncLpjSekum } from './sync-lpj-sekum.js'
import { syncLpjBendahara } from './sync-lpj-bendahara.js'
import { syncRoleAksesOverrides } from './sync-role-akses.js'
import adminRoutes from './routes/admin.js'
import roleAksesRoutes from './routes/roleAkses.js'
import authRoutes from './routes/auth.js'
import googleRoutes from './routes/google.js'
import { kelolaBisnis, publikBisnis } from './routes/bisnis.js'
import { kelolaProfil, publikProfil } from './routes/profil.js'
import { kelolaPemilihan, publikPemilihan } from './routes/pemilihan.js'
import { kelolaGaleri, publikGaleri } from './routes/galeri.js'
import { kelola as kelolaDana, publik as publikDana } from './routes/dana.js'
import { kelola as kelolaPendaftar, publik as publikPendaftar } from './routes/rekrutmenPendaftar.js'
import { anggota as anggotaPublikasi, kelola as kelolaPublikasi, publik as publikPublikasi } from './routes/publikasi.js'
import { kelola as kelolaPengumuman, publik as publikPengumuman } from './routes/pengumuman.js'
import { kelola as kelolaKomunitas, publik as publikKomunitas } from './routes/komunitas.js'
import { kelola as kelolaKontak, publik as publikKontak } from './routes/kontak.js'
import { kelola, publik } from './routes/konten.js'
import proposalRoutes, { jalankanPengingat } from './routes/proposals.js'
import beritaAcaraRoutes from './routes/beritaAcara.js'
import dokumenRoutes from './routes/dokumen.js'
import { kelola as kelolaProker, pantau as pantauProker, publik as publikProker } from './routes/proker.js'
import notulensiRoutes from './routes/notulensi.js'
import { kelolaFitur, publikFitur } from './routes/fitur.js'
import { suratRoutes } from './routes/surat.js'
import { kasRoutes } from './routes/kas.js'
import { kendalaRouter } from './routes/kendala.js'
import { dashboardKetum } from './routes/dashboardKetum.js'
import { logSesi } from './routes/logSesi.js'
import { kelolaTambahan, publikTambahan } from './routes/tambahan.js'
import { todoRouter } from './routes/todo.js'

ensureAdmin()
// Sinkron data Ketum 2027: dalam satu transaksi dan tidak boleh menjatuhkan server (mis. belum ada akun pengurus).
try {
  db.transaction(() => syncKetum2027(db))()
} catch (err) {
  console.error('[sync-ketum-2027] dilewati:', err.message)
}
try {
  db.transaction(() => syncRoleAksesOverrides(db))()
} catch (err) {
  console.error('[sync-role-akses] dilewati:', err.message)
}
try {
  db.transaction(() => syncLpjSekum(db))()
} catch (err) {
  console.error('[sync-lpj-sekum] dilewati:', err.message)
}
try {
  db.transaction(() => syncLpjBendahara(db))()
} catch (err) {
  console.error('[sync-lpj-bendahara] dilewati:', err.message)
}

// Pesan bawaan zod (mis. field tidak dikenal) dalam bahasa Indonesia.
z.config(z.locales.id())

const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1)
const cspDirectives = {
  defaultSrc: ["'self'"],
  scriptSrc: ["'self'"],
  styleSrc: ["'self'", "'unsafe-inline'"],
  imgSrc: ["'self'", 'data:', 'blob:', 'https://i.ytimg.com', 'https://drive.google.com', 'https://lh3.googleusercontent.com'],
  fontSrc: ["'self'", 'data:'],
  connectSrc: ["'self'"],
  frameSrc: ["'self'", 'https://www.youtube-nocookie.com', 'https://www.youtube.com', 'https://drive.google.com'],
  frameAncestors: ["'none'"],
  objectSrc: ["'none'"],
  baseUri: ["'self'"],
  formAction: ["'self'", 'https://accounts.google.com'],
  upgradeInsecureRequests: config.isProd ? [] : null,
}

app.use(
  helmet({
    contentSecurityPolicy: { directives: cspDirectives },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: config.isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
  }),
)
app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()')
  next()
})
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())
app.use('/api', blockBlockedIp, ddosLimiter)
// Proteksi CSRF tambahan di produksi: tolak request mutasi bila Origin tidak cocok dengan APP_URL.
const allowedOrigin = (() => {
  try {
    return new URL(config.appUrl).origin
  } catch {
    return null
  }
})()
app.use((req, res, next) => {
  if (config.isProd && allowedOrigin && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.get('origin')
    if (origin && origin !== allowedOrigin) {
      return res.status(403).json({ error: 'Origin tidak diizinkan.' })
    }
  }
  next()
})
app.use(loadUser)
app.use(auditMutasi)

app.get('/api/health', (_req, res) => {
  try {
    db.prepare('select 1').get()
    res.json({ ok: true, db: 'ok' })
  } catch {
    res.status(503).json({ ok: false, db: 'error' })
  }
})
app.use('/api/auth/google', googleRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/admin/akses-fitur', roleAksesRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/super', logSesi)
app.use('/api/kelola', kelolaTambahan)
app.use('/api', publikTambahan)
app.use('/api/proposals', proposalRoutes)
app.use('/api/berita-acara', beritaAcaraRoutes)
app.use('/api/dokumen', dokumenRoutes)
app.use('/api/proker-pantau', pantauProker)
app.use('/api/notulensi', notulensiRoutes)
// Rute laporan dipasang lebih dulu agar pemeriksaan pengurus di router berikutnya tidak menolak Pembina dan Kaprodi.
app.use('/api/kelola', kelolaFitur)
app.use('/api/kelola', suratRoutes)
app.use('/api/kelola', kasRoutes)
app.use('/api/kendala', kendalaRouter)
app.use('/api/kelola', dashboardKetum)
app.use('/api/kelola', todoRouter)
app.use('/api/kelola', kelolaPendaftar)
app.use('/api/kelola', kelola)
app.use('/api/kelola', kelolaProfil)
app.use('/api/kelola', kelolaKontak)
app.use('/api/kelola', kelolaBisnis)
app.use('/api/kelola', kelolaPemilihan)
app.use('/api/kelola', kelolaGaleri)
app.use('/api/kelola', kelolaKomunitas)
app.use('/api/kelola', kelolaProker)
app.use('/api', publik)
app.use('/api', publikBisnis)
app.use('/api', publikProfil)
app.use('/api', publikPemilihan)
app.use('/api', publikGaleri)
app.use('/api', publikKomunitas)
app.use('/api', publikKontak)
app.use('/api', publikProker)
app.use('/api/kelola', kelolaPengumuman)
app.use('/api', publikPengumuman)
app.use('/api', publikPendaftar)
app.use('/api/kelola', kelolaPublikasi)
app.use('/api/anggota', anggotaPublikasi)
app.use('/api', publikPublikasi)
app.use('/api/kelola', kelolaDana)
app.use('/api', publikDana)
app.use('/api', publikFitur)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Rute tidak ditemukan.' }))

// Dynamic SEO endpoints: robots.txt dan sitemap.xml memakai APP_URL/SITE_URL dan konten terbit dari database.
const seoBaseUrl = (process.env.SITE_URL ?? config.appUrl).replace(/\/+$/, '')
const STATIC_SITEMAP_PATHS = [
  '/',
  '/berita',
  '/agenda',
  '/pengumuman',
  '/faq',
  '/profil',
  '/profil/sejarah',
  '/profil/sejarah/angkatan',
  '/profil/visi-misi',
  '/profil/ad-art',
  '/profil/struktur',
  '/profil/filosofi-logo',
  '/pemilihan',
  '/kewirausahaan',
  '/partnership',
  '/program-kerja',
  '/arsip',
  '/galeri',
  '/prestasi',
  '/publikasi',
  '/bilas',
  '/rekrutmen',
  '/transparansi-dana',
  '/kontak',
]
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

app.get('/robots.txt', (_req, res) => {
  res.type('text/plain; charset=utf-8').send(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /dashboard',
      'Disallow: /masuk',
      'Disallow: /daftar',
      'Disallow: /lupa-password',
      'Disallow: /reset',
      'Disallow: /cari',
      '',
      `Sitemap: ${seoBaseUrl}/sitemap.xml`,
    ].join('\n'),
  )
})

app.get('/sitemap.xml', (_req, res) => {
  const urls = STATIC_SITEMAP_PATHS.map((p) => ({ loc: `${seoBaseUrl}${p}` }))
  try {
    for (const r of db.prepare("select id, updated_at from berita where status = 'terbit'").all()) {
      urls.push({ loc: `${seoBaseUrl}/berita/${encodeURIComponent(r.id)}`, lastmod: r.updated_at })
    }
    for (const r of db.prepare("select id, updated_at from agenda where status = 'terbit'").all()) {
      urls.push({ loc: `${seoBaseUrl}/agenda/${encodeURIComponent(r.id)}`, lastmod: r.updated_at })
    }
    for (const r of db.prepare("select id, updated_at from album where status = 'terbit'").all()) {
      urls.push({ loc: `${seoBaseUrl}/galeri/${encodeURIComponent(r.id)}`, lastmod: r.updated_at })
    }
    for (const r of db.prepare("select id, updated_at from dana where status = 'terbit' and coalesce(lingkup, 'eksternal') = 'eksternal'").all()) {
      urls.push({ loc: `${seoBaseUrl}/transparansi-dana/${encodeURIComponent(r.id)}`, lastmod: r.updated_at })
    }
  } catch {
    /* fallback ke rute statis jika tabel opsional belum tersedia */
  }
  const body = urls
    .map((u) => {
      const lm = u.lastmod ? `<lastmod>${xmlEsc(String(u.lastmod).slice(0, 10))}</lastmod>` : ''
      return `  <url><loc>${xmlEsc(u.loc)}</loc>${lm}</url>`
    })
    .join('\n')
  res.set('Cache-Control', 'public, max-age=300')
  res.type('application/xml; charset=utf-8').send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`,
  )
})

// Produksi: Express ikut menyajikan hasil build React dengan kebijakan cache optimal.
const dist = fileURLToPath(new URL('../../dist', import.meta.url))
if (config.isProd && existsSync(dist)) {
  // extensions: /berita dilayani dari berkas berita.html hasil prerender.
  app.use(
    express.static(dist, {
      extensions: ['html'],
      setHeaders: (res, filePath) => {
        if (filePath.includes(`${filePath.includes('\\') ? '\\' : '/'}assets${filePath.includes('\\') ? '\\' : '/'}`)) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        } else if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache')
        }
      },
    }),
  )
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(`${dist}/index.html`))
}

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Terjadi kesalahan di server.' })
})

app.listen(config.port, () => console.log(`[server] http://localhost:${config.port}`))

// Pengingat proposal: dicek tiap jam. unref() agar timer tidak menahan proses saat server dimatikan.
if (config.reminderDays > 0) {
  const cek = () => {
    try {
      jalankanPengingat()
    } catch (e) {
      console.error('[pengingat proposal gagal]', e.message)
    }
  }
  setTimeout(cek, 30_000).unref()
  setInterval(cek, 60 * 60 * 1000).unref()
}
