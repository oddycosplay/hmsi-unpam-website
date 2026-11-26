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

// ---------- batch 4: lima halaman yang sebelumnya hanya sebagian ----------
const kertas = (isi) => `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Lembar Pengesahan Proposal</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
${FONTS}
<div style="width:1440px;height:1200px;overflow:hidden;background:#F4F5F8;color:#0E1116;font-family:'Plus Jakarta Sans',sans-serif;font-size:15px;line-height:1.5;display:flex;justify-content:center;padding-top:40px;box-sizing:border-box">
<div style="width:794px;min-height:1000px;background:#FFFFFF;border:1px solid #E3E6EB;padding:64px;box-sizing:border-box;display:flex;flex-direction:column;gap:24px">${isi}</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":1440,"height":1200}}'>
class Component extends DCLogic {
  renderVals() {
    return {};
  }
}
</script>
</body>
</html>
`

const pengesahan = kertas(`
<div style="display:flex;align-items:center;gap:16px"><div style="width:64px;height:64px;border-radius:12px;background:#E3E6EB;display:flex;align-items:center;justify-content:center;font-size:12px;color:#4A5160">[Logo HMSI]</div><div style="display:flex;flex-direction:column;line-height:1.3"><span style="font-weight:700;font-size:16px">Himpunan Mahasiswa Sistem Informasi</span><span>Universitas Pamulang</span></div></div>
<h1 style="margin:16px 0 0;text-align:center;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:28px">Lembar Pengesahan Proposal</h1>
<table style="width:100%;border-collapse:collapse;font-size:15px">${[['Nama kegiatan', '[Nama kegiatan]'], ['Bidang', '[Bidang]'], ['Jenis kegiatan', '[Jenis]'], ['Tanggal pelaksanaan', '[Tanggal]'], ['Penanggung jawab', '[Nama]']].map(([a, b]) => `<tr><td style="padding:10px 0;width:220px;font-weight:700;vertical-align:top">${a}</td><td style="padding:10px 0;border-bottom:1px solid #F1F2F5">${b}</td></tr>`).join('')}</table>
<p style="margin:8px 0 0;color:#4A5160">Proposal ini telah diperiksa dan disetujui oleh pihak berikut.</p>
<div style="display:flex;justify-content:space-between;gap:24px;margin-top:24px">${['Pembina', 'Kaprodi', 'Ketua Umum'].map((r) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:8px"><span style="font-weight:700">${r}</span><div style="height:90px;width:100%;border-bottom:1px solid #0E1116"></div><span style="font-size:13px;color:#4A5160">[Nama ${r}]</span></div>`).join('')}</div>
<div style="margin-top:auto;display:flex;justify-content:flex-end;gap:12px"><span style="display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:10px;background:#1E40AF;color:#FFFFFF;font-weight:700">Cetak pengesahan</span></div>`)

const arsipDokumenIsi = `<div style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">
<div style="flex:0 0 300px;background:#FFFFFF;border:1px solid #E3E6EB;border-radius:16px;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px"><div style="font-weight:700">Daftar kegiatan</div><div style="min-height:44px;padding:0 12px;line-height:44px;border:1px solid #9AA1B0;border-radius:10px;color:#4A5160;font-size:14px">Cari dokumen</div>${[1, 2, 3].map((n) => `<div style="padding:12px;border-radius:12px;background:${n === 1 ? '#E8EEFB' : '#F4F5F8'}"><div style="font-weight:700">[Nama kegiatan ${n}]</div><div style="font-size:13px;color:#4A5160">[Tanggal] · [Bidang]</div></div>`).join('')}</div>
<div style="flex:1 1 520px;min-width:0;background:#FFFFFF;border:1px solid #E3E6EB;border-radius:16px;padding:20px;box-sizing:border-box;display:flex;flex-direction:column;gap:14px"><div style="font-weight:700">Dokumen pada folder terpilih</div>${tabel(['BERKAS', 'JENIS', 'DIUNGGAH', 'AKSES', 'AKSI'], [0, 1, 2].map((n) => ['[Nama berkas ' + n + ']', '[Jenis]', '[Tanggal]', chip(n === 1 ? 'Internal' : 'Pengurus', '#F1F2F5', '#3A4152'), tombolKecil('Unduh') + ' ' + tombolKecil('Hapus')]))}<div style="font-size:13px;color:#4A5160">Akses menentukan siapa yang bisa membuka berkas: Internal untuk pengusul dan sebidang, Pembina, dan Kaprodi; Pengurus untuk seluruh pengurus.</div></div></div>`

const arsipBA = tabel(['KEGIATAN', 'BIDANG', 'TANGGAL', 'LUARAN', 'TOTAL BIAYA', 'AKSI'], [0, 1, 2].map(() => ['[Nama kegiatan]', '[Bidang]', '[Tanggal]', chip('Publikasi', '#E8EEFB', '#1E3A8A'), '[Rp]', tombolKecil('Lihat')]))

const beritaAcaraIsi = `<div style="display:flex;gap:20px;align-items:flex-start;flex-wrap:wrap">
<div style="flex:0 0 300px;background:#FFFFFF;border:1px solid #E3E6EB;border-radius:16px;padding:16px;box-sizing:border-box;display:flex;flex-direction:column;gap:10px"><div style="font-weight:700">Proposal disetujui</div>${[['[Nama kegiatan 1]', chip('Lengkap', '#E4F4EA', '#14532D')], ['[Nama kegiatan 2]', chip('Draf', '#E8EEFB', '#1E3A8A')], ['[Nama kegiatan 3]', chip('Belum diisi', '#FDECEF', '#A3162B')], ['[Nama kegiatan 4]', chip('Belum waktunya', '#F1F2F5', '#3A4152')]].map(([a, b]) => `<div style="padding:12px;border-radius:12px;background:#F4F5F8;display:flex;flex-direction:column;gap:6px"><div style="font-weight:700">${a}</div>${b}</div>`).join('')}</div>
<div style="flex:1 1 520px;min-width:0;background:#FFFFFF;border:1px solid #E3E6EB;border-radius:16px;padding:24px;box-sizing:border-box;display:flex;flex-direction:column;gap:16px"><div style="font-weight:700;font-size:18px">[Nama kegiatan terpilih]</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">${[['Ringkasan kegiatan', '[Ringkasan]'], ['Jumlah peserta', '[Jumlah]'], ['Total biaya (Rp)', '[Rp]'], ['Jenis luaran', '[Pilih jenis]'], ['Hubungkan ke publikasi (opsional)', 'Tidak dihubungkan'], ['Judul luaran', '[Judul]'], ['Tautan luaran (opsional)', 'https://'], ['Catatan (opsional)', '[Catatan]']].map(([a, b]) => isiField(a, b)).join('')}</div><div style="font-size:13px;color:#4A5160">Belum ada publikasi. Tambahkan dulu di menu Publikasi, lalu hubungkan di sini.</div>${tombolKecil('Simpan berita acara', true)}</div></div>`

const ajuanIsi = tabel(['INSTANSI', 'BENTUK', 'KONTAK', 'EMAIL', 'STATUS'], [0, 1, 2].map((n) => ['[Nama instansi ' + n + ']', '[Bentuk]', '[Nama kontak]', '[Email]', chip(n === 1 ? 'Dihubungi' : 'Baru', '#E8EEFB', '#1E3A8A')]))

const batch4 = [
  { file: 'Pengesahan.dc.html', tipe: 'raw', isi: pengesahan },
  { file: 'ArsipDokumen.dc.html', tipe: 'dash', judul: 'Arsip dokumen', aktif: 'Dokumen dan arsip', tinggi: 1100, sub: 'Proposal, laporan, dan dokumen pendukung yang dikelompokkan per kegiatan.', aksi: tombolKecil('Unggah dokumen', true), isi: arsipDokumenIsi },
  { file: 'ArsipBeritaAcara.dc.html', tipe: 'dash', judul: 'Arsip berita acara', aktif: 'Berita acara', tinggi: 1000, sub: 'Berita acara yang sudah ditandai lengkap. Telusuri menurut periode, bidang, dan jenis luaran.', isi: `<div style="display:flex;gap:12px;flex-wrap:wrap">${['Nama kegiatan atau penanggung jawab', 'Semua periode', 'Semua bidang', 'Semua luaran'].map((t) => `<span style="min-height:44px;line-height:44px;padding:0 14px;border:1px solid #9AA1B0;border-radius:10px;background:#FFFFFF;color:#4A5160;font-size:14px;flex:1 1 180px">${t}</span>`).join('')}</div>` + arsipBA },
  { file: 'BeritaAcara.dc.html', tipe: 'dash', judul: 'Berita acara kegiatan', aktif: 'Berita acara', tinggi: 1200, sub: 'Lengkapi berita acara setelah kegiatan dilaksanakan agar masuk arsip. Hanya proposal yang sudah disetujui yang muncul di sini.', isi: beritaAcaraIsi },
  { file: 'AjuanKerjasama.dc.html', tipe: 'dash', judul: 'Ajuan kerja sama', aktif: 'Mitra', tinggi: 1000, sub: 'Ajuan dari instansi atau perusahaan lewat landing. Hubungi lewat email atau telepon, lalu tandai statusnya.', isi: ajuanIsi },
]

for (const d of batch4) {
  const isi = d.tipe === 'raw' ? d.isi : dashboard({ judul: d.judul, sub: d.sub, aktif: d.aktif, tinggi: d.tinggi, aksi: d.aksi ?? '', isi: d.isi })
  writeFileSync(new URL(d.file, dir), isi, 'utf8')
  console.log('ditulis', d.file)
}
