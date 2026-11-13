// Batch 2 (rute publik yang belum ada) dan batch 3 (dashboard yang belum ada).
// Hanya untuk folder .canvas-sinkron. Teks memakai placeholder [..]; tidak ada data karangan.
import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('./project/', import.meta.url)
const main = readFileSync(new URL('Main.dc.html', dir), 'utf8')
const header = main.match(/<header[\s\S]*?<\/header>/)[0]

const FONTS = `<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<style>
body{margin:0}
a{color:#1E40AF}a:hover{color:#D7263D}
</style>
</helmet>`

const footer = `<footer style="background:#0E1116;color:#C9CEDA;padding:40px;box-sizing:border-box;border-top:1px solid #3A4152"><div style="max-width:1280px;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;font-size:14px"><span style="color:#FFFFFF;font-weight:700">HMSI Universitas Pamulang</span><span>[Email HMSI] · [Instagram HMSI]</span><span style="font-size:13px">© 2026 HMSI Universitas Pamulang</span></div></footer>`

// ---------- elemen publik ----------
const eyebrow = (t) => `<div style="font-weight:700;font-size:13px;letter-spacing:0.1em;color:#D7263D">${t}</div>`
const judul = (t) => `<h1 style="margin:4px 0 12px;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:48px;line-height:1.05;letter-spacing:-0.02em">${t}</h1>`
const lead = (t) => `<p style="margin:0 0 40px;max-width:760px;font-size:18px;color:#4A5160">${t}</p>`
const kartu = (a, b) => `<div style="padding:24px;box-sizing:border-box;border:1px solid #E3E6EB;border-radius:16px;display:flex;flex-direction:column;gap:8px"><div style="font-weight:700;font-size:18px">${a}</div><div style="color:#4A5160;font-size:15px">${b}</div></div>`
const grid = (items, kolom = 3) => `<div style="display:grid;grid-template-columns:repeat(${kolom},minmax(0,1fr));gap:20px">${items.join('')}</div>`
const gambar = (label, tinggi = 200) => `<div style="height:${tinggi}px;border-radius:16px;background:#F4F5F8;color:#4A5160;display:flex;align-items:flex-end;padding:16px;box-sizing:border-box;font-size:13px;font-weight:600">[${label}]</div>`
const tombol = (label, utama = false) =>
  `<a href="#" style="display:inline-flex;align-items:center;min-height:48px;padding:0 24px;box-sizing:border-box;border-radius:12px;${utama ? 'background:#1E40AF;color:#FFFFFF' : 'border:2px solid #0E1116;color:#0E1116'};text-decoration:none;font-weight:700">${label}</a>`
const bagian = (a, isi) => `<section style="margin-top:56px"><h2 style="margin:0 0 20px;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:30px;letter-spacing:-0.01em">${a}</h2>${isi}</section>`
const isiField = (label, ph) => `<div style="display:flex;flex-direction:column;gap:6px"><span style="font-size:13px;font-weight:700">${label}</span><div style="min-height:48px;border:1px solid #9AA1B0;border-radius:10px;padding:12px 14px;box-sizing:border-box;color:#4A5160;font-size:15px">${ph}</div></div>`

function halamanPublik({ judul: j, tinggi, isi }) {
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>${j}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${FONTS}
<div style="width: 1440px; height: ${tinggi}px; overflow: hidden; background: #FFFFFF; color: #0E1116; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 16px; line-height: 1.5">
${header}
<main style="max-width: 1280px; margin: 0 auto; padding: 56px 40px; box-sizing: border-box">
${isi}
</main>
${footer}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${tinggi}}}'>
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
</script>
</body>
</html>
`
}

// ---------- elemen dashboard ----------
const MENU = [
  ['Beranda', 'DashboardPengurus.dc.html'],
  ['Proposal', 'DashboardPengurus.dc.html'],
  ['Berita acara', 'DashboardBeritaAcara.dc.html'],
  ['Program kerja', '#'],
  ['Dokumen dan arsip', 'ArsipDokumen.dc.html'],
  ['Bidang', 'DashboardBidang.dc.html'],
  ['Peran akun', 'PeranAkun.dc.html'],
  ['Berita', 'KelolaBerita.dc.html'],
  ['Agenda', 'KelolaAgenda.dc.html'],
  ['Galeri', 'KelolaGaleri.dc.html'],
  ['Prestasi', 'KelolaPrestasi.dc.html'],
  ['Pengumuman', 'KelolaPengumuman.dc.html'],
  ['Publikasi', 'KelolaPublikasi.dc.html'],
  ['Profil', 'KelolaProfil.dc.html'],
  ['Struktur', 'KelolaStruktur.dc.html'],
  ['Keuangan', 'KeuanganKegiatan.dc.html'],
  ['Dana', 'KelolaDana.dc.html'],
  ['Aset media', 'KbHumAsset.dc.html'],
  ['Konten sosmed', 'KbHumSosmed.dc.html'],
  ['Rekrutmen', 'KbPAORekrutmen.dc.html'],
  ['Pendaftar rekrutmen', 'KelolaPendaftarRekrutmen.dc.html'],
  ['Aspirasi', 'KelolaAspirasi.dc.html'],
]

function sidebar(aktif) {
  const item = ([label, href]) => {
    const on = label === aktif
    return `<a href="${href}" style="display:flex;align-items:center;gap:12px;min-height:40px;padding:0 12px;box-sizing:border-box;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px;background:${on ? '#1E40AF' : 'transparent'};color:${on ? '#FFFFFF' : '#C9CEDA'}"><span style="width:8px;height:8px;border-radius:999px;background:${on ? '#FFFFFF' : '#6B7385'}"></span>${label}</a>`
  }
  return `<aside style="flex:0 0 248px;background:#0E1116;color:#C9CEDA;padding:24px 16px;box-sizing:border-box;display:flex;flex-direction:column;gap:20px">
<a href="Main.dc.html" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#FFFFFF"><div style="width:40px;height:40px;border-radius:10px;background:#D7263D;display:flex;align-items:center;justify-content:center;font-family:'Bricolage Grotesque',sans-serif;font-weight:800">HM</div><div style="display:flex;flex-direction:column;line-height:1.15"><span style="font-weight:700">HMSI</span><span style="font-size:12px;color:#C9CEDA">Panel pengurus</span></div></a>
<nav style="display:flex;flex-direction:column;gap:3px">${MENU.map(item).join('')}</nav>
<div style="margin-top:auto;padding:14px;border:1px solid #3A4152;border-radius:12px;font-size:13px"><div style="color:#FFFFFF;font-weight:700">[Nama pengguna]</div><div>[Jabatan] · [Bidang]</div><a href="LoginMasuk.dc.html" style="display:flex;align-items:center;justify-content:center;min-height:40px;margin-top:12px;border:1px solid #6B7385;border-radius:10px;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px">Keluar</a></div>
</aside>`
}

const chip = (t, bg = '#F1F2F5', c = '#3A4152') => `<span style="display:inline-block;padding:3px 12px;border-radius:999px;font-size:12px;font-weight:700;background:${bg};color:${c}">${t}</span>`
const tombolKecil = (t, utama = false) => `<span style="display:inline-flex;align-items:center;min-height:40px;padding:0 16px;box-sizing:border-box;border-radius:10px;font-weight:700;font-size:14px;${utama ? 'background:#1E40AF;color:#FFFFFF' : 'border:1px solid #E3E6EB;background:#FFFFFF;color:#1E40AF'}">${t}</span>`
const tabel = (heads, rows) => `<div style="border:1px solid #E3E6EB;border-radius:16px;background:#FFFFFF;overflow:hidden">
<div style="display:flex;gap:12px;padding:12px 20px;background:#F4F5F8;font-size:12px;font-weight:700;color:#4A5160;letter-spacing:0.04em">${heads.map((h, i) => `<span style="flex:${i === 0 ? 2 : 1}">${h}</span>`).join('')}</div>
${rows.map((r) => `<div style="display:flex;align-items:center;gap:12px;padding:14px 20px;border-top:1px solid #F1F2F5;font-size:14px">${r.map((c, i) => `<span style="flex:${i === 0 ? 2 : 1};min-width:0">${c}</span>`).join('')}</div>`).join('')}
</div>`
const kpi = (label, nilai) => `<div style="flex:1 1 200px;padding:20px;border:1px solid #E3E6EB;border-radius:16px;background:#FFFFFF"><div style="font-size:13px;color:#4A5160">${label}</div><div style="margin-top:6px;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:28px">${nilai}</div></div>`
const panel = (judulPanel, isi) => `<section style="border:1px solid #E3E6EB;border-radius:16px;background:#FFFFFF;padding:24px;box-sizing:border-box;display:flex;flex-direction:column;gap:14px"><h2 style="margin:0;font-size:18px">${judulPanel}</h2>${isi}</section>`
const formGrid = (items) => `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">${items.map(([l, p]) => isiField(l, p)).join('')}</div>`

function dashboard({ judul: j, sub, aktif, tinggi, aksi = '', isi }) {
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>${j}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${FONTS}
<div style="width: 1440px; height: ${tinggi}px; overflow: hidden; display: flex; flex-wrap: wrap; background: #F4F5F8; color: #0E1116; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 15px; line-height: 1.5">
${sidebar(aktif)}
<main style="flex:999 1 900px;min-width:0;padding:32px 40px;box-sizing:border-box;display:flex;flex-direction:column;gap:20px">
<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px">
<div><h1 style="margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:34px;letter-spacing:-0.01em">${j}</h1><p style="margin:4px 0 0;color:#4A5160">${sub}</p></div>
${aksi}
</div>
${isi}
</main>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":${tinggi}}}'>
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
</script>
</body>
</html>
`
}

// ---------- batch 5: halaman Kontak ----------
const inputKontak = (label, ph, tinggi = 48) =>
  `<label style="display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:700">${label}<span style="display:block;min-height:${tinggi}px;border:1px solid #9AA1B0;border-radius:12px;padding:12px 16px;box-sizing:border-box;font-weight:400;color:#4A5160;font-size:15px">${ph}</span></label>`

const kontakIsi = `
<nav style="font-size:14px;color:#4A5160"><a href="Main.dc.html" style="text-decoration:none">Beranda</a> → <span style="font-weight:700;color:#D7263D">Kontak</span></nav>
<div style="font-weight:700;font-size:13px;letter-spacing:0.1em;color:#D7263D;margin-top:24px">KONTAK</div>
<h1 style="margin:4px 0 12px;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:52px;line-height:1.05;letter-spacing:-0.02em">Hubungi HMSI</h1>
<p style="margin:0 0 40px;max-width:720px;font-size:18px;color:#4A5160">Ada pertanyaan, ajakan kerja sama, atau masukan? Tulis pesan lewat formulir ini atau hubungi kami langsung.</p>
<div style="display:flex;gap:24px;align-items:stretch;flex-wrap:wrap">
  <div style="flex:1.6 1 620px;display:flex;flex-direction:column;gap:20px;padding:32px;box-sizing:border-box;border:1px solid #E3E6EB;border-radius:24px;background:#FFFFFF;box-shadow:0 12px 32px rgba(14,17,22,0.06)">
    <div style="font-weight:700;font-size:14px;color:#D7263D">Tulis pesan</div>
    <div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:26px">Kirim pesan kepada kami</div>
    <div style="display:flex;gap:20px;flex-wrap:wrap">
      <div style="flex:1 1 240px">${inputKontak('Nama lengkap *', '[Nama]')}</div>
      <div style="flex:1 1 240px">${inputKontak('Email *', '[Email]')}</div>
      <div style="flex:1 1 240px">${inputKontak('Telepon', '[Nomor telepon]')}</div>
      <div style="flex:1 1 240px">${inputKontak('Subjek', '[Subjek]')}</div>
    </div>
    ${inputKontak('Pesan *', '[Tulis pesan]', 160)}
    <div style="display:flex;flex-direction:column;gap:8px">
      <span style="display:inline-flex;align-items:center;width:max-content;min-height:48px;padding:0 28px;border-radius:12px;background:#1E40AF;color:#FFFFFF;font-weight:700">Kirim pesan</span>
      <span style="font-size:13px;color:#4A5160">Pesan dibuka di aplikasi email kamu, lalu kamu tinggal menekan kirim.</span>
    </div>
  </div>
  <aside style="flex:1 1 320px;display:flex;flex-direction:column;gap:28px;padding:32px;box-sizing:border-box;border:1px solid #E3E6EB;border-radius:24px;background:#FFFFFF;box-shadow:0 12px 32px rgba(14,17,22,0.06)">
    <div><div style="font-weight:700;font-size:14px;color:#D7263D">Informasi</div><div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:26px">Hubungi langsung</div></div>
    ${[['Telepon', '+62 851 5774 0434', '#1E40AF'], ['Email', 'hmsi.unpam@gmail.com', '#D7263D'], ['Alamat', 'Jl. Raya Puspiptek, Buaran, Kec. Pamulang, Kota Tangerang Selatan, Banten 15310', '#0E1116']].map(([a, b, w]) => `<div style="display:flex;gap:16px"><span style="width:48px;height:48px;flex:none;border-radius:16px;background:${w};color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:800">${a[0]}</span><div style="display:flex;flex-direction:column;gap:4px"><span style="font-weight:700">${a}</span><span style="color:#4A5160;font-size:15px">${b}</span></div></div>`).join('')}
  </aside>
</div>
<div style="margin-top:40px;padding:32px;box-sizing:border-box;border:1px solid #E3E6EB;border-radius:24px;background:#FFFFFF;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px">
  <div style="font-weight:700;font-size:14px;color:#D7263D">Kolaborasi</div>
  <div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:26px">Tertarik bekerja sama dengan HMSI?</div>
  <div style="color:#4A5160;max-width:560px">Sponsor, mitra, dan media bisa mengajukan kerja sama lewat halaman khusus.</div>
  <div style="display:flex;gap:12px;margin-top:12px;flex-wrap:wrap;justify-content:center">
    <span style="display:inline-flex;align-items:center;min-height:48px;padding:0 24px;border-radius:12px;background:#1E40AF;color:#FFFFFF;font-weight:700">Jadi mitra</span>
    <span style="display:inline-flex;align-items:center;min-height:48px;padding:0 24px;border-radius:12px;border:2px solid #0E1116;color:#0E1116;font-weight:700">Ajukan kerja sama</span>
  </div>
</div>
<div style="margin-top:32px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px">
  ${[['HIMA Sistem Informasi UNPAM', 'Ikuti kami di Facebook'], ['HMSI UNPAM', 'Tonton di YouTube'], ['HMSI UNPAM', 'Ikuti kami di Instagram'], ['HMSI UNPAM Website', 'Kunjungi situs resmi']].map(([a, b]) => `<div style="display:flex;flex-direction:column;gap:4px;padding:20px;box-sizing:border-box;border:1px solid #E3E6EB;border-radius:16px;background:#F4F5F8"><span style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:16px">${a}</span><span style="font-size:14px;color:#4A5160">${b}</span></div>`).join('')}
</div>`

const batch5 = [{ file: 'Kontak.dc.html', judul: 'Kontak kami', tinggi: 1500, isi: kontakIsi }]

for (const d of batch5) {
  writeFileSync(new URL(d.file, dir), halamanPublik({ judul: d.judul, tinggi: d.tinggi, isi: d.isi }), 'utf8')
  console.log('ditulis', d.file, d.tinggi)
}
