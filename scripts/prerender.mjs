// Membuat HTML awal untuk setiap halaman publik setelah `vite build`.
// Setiap berkas memuat judul, deskripsi, dan tag Open Graph yang sesuai halaman,
// sehingga mesin pencari dan pembagi tautan membacanya tanpa menunggu JavaScript.
// Isi halaman tetap dirender oleh React di browser.
//
// Opsional: isi SITE_URL (contoh https://domain-anda.ac.id) untuk menambahkan
// tag canonical dan og:url. Tanpa SITE_URL, kedua tag itu dilewati.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const dist = join(root, 'dist')
const NAMA_SITUS = 'HMSI Portal UNPAM'
const siteUrl = (process.env.SITE_URL ?? '').replace(/\/+$/, '')
const rute = JSON.parse(readFileSync(join(root, 'src/data/rute-publik.json'), 'utf8'))
const templat = readFileSync(join(dist, 'index.html'), 'utf8')

const escapeHtml = (teks) =>
  teks.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function buatHtml(r) {
  const judul = escapeHtml(`${r.judul} | ${NAMA_SITUS}`)
  const deskripsi = escapeHtml(r.deskripsi)
  const ogImg = siteUrl ? `${siteUrl}/og-hmsi.png` : '/og-hmsi.png'
  let tambahan = ''
  if (r.noindex) {
    tambahan += '    <meta name="robots" content="noindex, follow" />\n'
  }
  if (siteUrl) {
    tambahan += `    <link rel="canonical" href="${siteUrl}${r.path}" />\n    <meta property="og:url" content="${siteUrl}${r.path}" />\n`
  }

  return templat
    .replace(/<title>[^<]*<\/title>/, `<title>${judul}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${deskripsi}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${judul}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${deskripsi}" />`)
    .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${ogImg}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${judul}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${deskripsi}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${ogImg}" />`)
    .replace('<div id="root"></div>', `<div id="root"><noscript><h1>${escapeHtml(r.judul)}</h1><p>${deskripsi}</p></noscript></div>`)
    .replace('</head>', `${tambahan}  </head>`)
}

for (const r of rute) {
  const berkas = r.path === '/' ? join(dist, 'index.html') : join(dist, `${r.path.slice(1)}.html`)
  mkdirSync(dirname(berkas), { recursive: true })
  writeFileSync(berkas, buatHtml(r), 'utf8')
}

console.log(`Prerender selesai: ${rute.length} halaman${siteUrl ? ` (canonical: ${siteUrl})` : ' (tanpa canonical, SITE_URL belum diisi)'}.`)
