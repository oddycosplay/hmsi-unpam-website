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

// ---------- daftar artboard ----------
const publik = [
  { file: 'ProfilSejarahAngkatanDetail.dc.html', judul: 'Sejarah angkatan [Nama angkatan]', tinggi: 1200, isi:
    eyebrow('PROFIL / SEJARAH NAMA ANGKATAN') + judul('Angkatan [Nama]') + lead('[Makna nama angkatan dan latar belakang pemilihannya.]') +
    grid([kartu('Tahun masuk', '[Tahun]'), kartu('Jumlah anggota', '[Jumlah]'), kartu('Ketua angkatan', '[Nama]')]) +
    bagian('Cerita', `<p style="margin:0;max-width:760px;font-size:17px;line-height:1.75;color:#262B35">[Paragraf sejarah angkatan.]</p>`) +
    bagian('Dokumentasi', grid([gambar('Foto angkatan 1'), gambar('Foto angkatan 2'), gambar('Foto angkatan 3')])) },
  { file: 'ProfilFilosofiLogoDetail.dc.html', judul: 'Filosofi logo HMSI', tinggi: 1100, isi:
    eyebrow('PROFIL / FILOSOFI LOGO') + judul('Logo HMSI') + lead('[Penjelasan makna setiap unsur logo.]') +
    `<div style="display:flex;flex-wrap:wrap;gap:40px;align-items:flex-start"><div style="flex:1 1 420px">${gambar('Gambar logo HMSI besar', 420)}</div><div style="flex:1 1 420px;display:flex;flex-direction:column;gap:16px">${kartu('[Unsur 1]', '[Makna]')}${kartu('[Unsur 2]', '[Makna]')}${kartu('[Unsur 3]', '[Makna]')}</div></div>` },
  { file: 'PemilihanTahapan.dc.html', judul: 'Tahapan pemilihan', tinggi: 1200, isi:
    eyebrow('PEMILIHAN') + judul('Tahapan pemilihan Ketua Umum') + lead('Lima tahap yang dilalui setiap calon. Tanggal mengikuti jadwal resmi.') +
    `<div style="display:flex;flex-direction:column;gap:16px">${['Pendaftaran calon', 'Verifikasi berkas', 'Pemaparan visi misi', 'Pemungutan suara', 'Pengumuman hasil'].map((t, i) => `<div style="display:flex;gap:20px;align-items:center;padding:20px 24px;border:1px solid #E3E6EB;border-radius:16px"><span style="width:44px;height:44px;flex:none;border-radius:999px;background:#1E40AF;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:800">${i + 1}</span><div style="display:flex;flex-direction:column"><span style="font-weight:700;font-size:18px">${t}</span><span style="color:#4A5160;font-size:14px">[Tanggal mulai] – [Tanggal selesai]</span></div></div>`).join('')}</div>` },
  { file: 'PemilihanHasil.dc.html', judul: 'Hasil pemilihan', tinggi: 1100, isi:
    eyebrow('PEMILIHAN') + judul('Hasil pemilihan Ketua Umum') + lead('[Hasil akan ditampilkan setelah pemungutan suara ditutup.]') +
    grid([kartu('[Nama calon 1]', '[Perolehan suara]'), kartu('[Nama calon 2]', '[Perolehan suara]'), kartu('[Nama calon 3]', '[Perolehan suara]')]) },
  { file: 'KewirausahaanKatalog.dc.html', judul: 'Katalog produk', tinggi: 1200, isi:
    eyebrow('KEWIRAUSAHAAN') + judul('Katalog produk HMSI') + lead('Produk dari usaha yang dikelola anggota dan bidang KWH.') +
    grid([1, 2, 3, 4, 5, 6].map((n) => `<div style="border:1px solid #E3E6EB;border-radius:16px;overflow:hidden;display:flex;flex-direction:column">${gambar('Foto produk ' + n, 180).replace('border-radius:16px', 'border-radius:0')}<div style="padding:18px;display:flex;flex-direction:column;gap:6px;flex:1"><div style="font-weight:700;font-size:17px">[Nama produk]</div><div style="color:#4A5160;font-size:14px">[Deskripsi singkat]</div><div style="font-weight:800;font-family:'Bricolage Grotesque',sans-serif;font-size:20px">[Harga]</div>${tombol('Pesan', true)}</div></div>`), 3) },
  { file: 'KewirausahaanAjuan.dc.html', judul: 'Ajukan kerja sama', tinggi: 1100, isi:
    eyebrow('KEWIRAUSAHAAN') + judul('Ajukan kerja sama') + lead('Isi formulir ini untuk mengajukan kerja sama atau kolaborasi usaha dengan HMSI.') +
    `<div style="max-width:820px;display:flex;flex-direction:column;gap:20px">${formGrid([['Nama usaha', '[Nama usaha]'], ['Nama pemilik', '[Nama lengkap]'], ['Email', '[Email aktif]'], ['Telepon', '[Nomor telepon]']])}${isiField('Deskripsi kerja sama', '[Jelaskan rencana kerja sama]')}${tombol('Kirim ajuan', true)}</div>` },
  { file: 'PartnershipMitra.dc.html', judul: 'Sponsor dan mitra', tinggi: 1300, isi:
    eyebrow('PARTNERSHIP') + judul('Sponsor dan mitra') + lead('Mitra dan sponsor yang mendukung kegiatan HMSI.') +
    bagian('Sponsor', grid([1, 2, 3].map((n) => kartu('[Nama sponsor ' + n + ']', '[Bentuk kerja sama]')), 3)) +
    bagian('Mitra', grid([1, 2, 3, 4, 5, 6].map((n) => gambar('Logo mitra ' + n, 120)), 3)) },
  { file: 'PartnershipJadiMitra.dc.html', judul: 'Jadi mitra', tinggi: 1200, isi:
    eyebrow('PARTNERSHIP') + judul('Jadi mitra HMSI') + lead('Pilih bentuk kerja sama yang sesuai, lalu kirim ajuan.') +
    grid([kartu('Sponsor', '[Manfaat dan kontribusi]'), kartu('Kolaborasi', '[Manfaat dan kontribusi]'), kartu('Media', '[Manfaat dan kontribusi]')]) +
    bagian('Ajukan', `<div style="max-width:820px;display:flex;flex-direction:column;gap:20px">${formGrid([['Nama instansi', '[Nama instansi]'], ['Kontak', '[Nama kontak]'], ['Email', '[Email]'], ['Bentuk kerja sama', '[Pilih]']])}${tombol('Kirim ajuan', true)}</div>`) },
  { file: 'GaleriAlbum.dc.html', judul: 'Album galeri', tinggi: 1200, isi:
    `<a href="Galeri.dc.html" style="font-size:14px;text-decoration:none">Galeri</a> <span style="color:#4A5160">/ [Nama album]</span>` + judul('[Nama album]') + lead('[Tanggal] · [Jenis kegiatan] · [Jumlah foto] foto') +
    grid([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<div>${gambar('Foto ' + n, 200)}<div style="font-size:13px;color:#4A5160;margin-top:6px">[Keterangan foto]</div></div>`), 4) },
  { file: 'TransparansiDanaRincian.dc.html', judul: 'Rincian dana', tinggi: 1200, isi:
    eyebrow('TRANSPARANSI DANA') + judul('[Nama penggalangan]') + lead('[Deskripsi tujuan penggalangan dana.]') +
    grid([kartu('Target', '[Rp]'), kartu('Terkumpul', '[Rp]'), kartu('Saldo', '[Rp]')]) +
    bagian('Catatan pemasukan dan pengeluaran', tabel(['KETERANGAN', 'TANGGAL', 'JENIS', 'JUMLAH'], [0, 1, 2, 3].map((n) => ['[Keterangan ' + n + ']', '[Tanggal]', n % 2 ? chip('Keluar', '#FDECEF', '#A3162B') : chip('Masuk', '#E4F4EA', '#14532D'), '[Rp]']))) },
]

const pengurus = [
  { file: 'PeranAkun.dc.html', judul: 'Peran akun', aktif: 'Peran akun', tinggi: 1100,
    sub: 'Super admin mengatur peran setiap akun, divisi, jabatan, dan kata sandi.',
    isi: tabel(['AKUN', 'PERAN SAAT INI', 'DIVISI', 'JABATAN', 'PERAN BARU', 'KATA SANDI'],
      [0, 1, 2, 3].map((n) => ['<b>[Nama akun ' + n + ']</b><div style="font-size:13px;color:#4A5160">[email]</div>', chip('[Peran]'), '[Divisi]', '[Jabatan]', '<span style="display:inline-block;min-height:40px;padding:0 12px;line-height:40px;border:1px solid #9AA1B0;border-radius:10px;background:#FFFFFF">[Pilih peran]</span>', '<span style="display:inline-flex;gap:8px"><span style="min-height:40px;line-height:40px;padding:0 12px;border:1px solid #9AA1B0;border-radius:10px;color:#4A5160">Kata sandi baru</span>' + tombolKecil('Ganti kata sandi')])) },
  { file: 'Laporan.dc.html', judul: 'Laporan berkala', aktif: 'Dokumen dan arsip', tinggi: 1100,
    sub: 'Laporan kegiatan per periode.', aksi: tombolKecil('Unduh laporan', true),
    isi: `<div style="display:flex;flex-wrap:wrap;gap:16px">${kpi('Kegiatan selesai', '[Jumlah]')}${kpi('Peserta', '[Jumlah]')}${kpi('Dana terpakai', '[Rp]')}</div>` + tabel(['KEGIATAN', 'BIDANG', 'TANGGAL', 'STATUS'], [0, 1, 2].map(() => ['[Nama kegiatan]', '[Bidang]', '[Tanggal]', chip('Lengkap', '#E4F4EA', '#14532D')])) },
  { file: 'Notulensi.dc.html', judul: 'Notulensi rapat', aktif: 'Dokumen dan arsip', tinggi: 1200,
    sub: 'Catat hasil rapat dan tugas tindak lanjut.', aksi: tombolKecil('Notulensi baru', true),
    isi: tabel(['JUDUL RAPAT', 'TANGGAL', 'STATUS', 'PENULIS'], [0, 1, 2].map(() => ['[Judul rapat]', '[Tanggal]', chip('Final', '#E4F4EA', '#14532D'), '[Nama]'])) + panel('Tugas tindak lanjut', tabel(['TUGAS', 'PJ', 'TENGGAT', 'STATUS'], [0, 1].map(() => ['[Tugas]', '[Nama]', '[Tanggal]', chip('Belum', '#F1F2F5', '#3A4152')]))) },
  { file: 'RencanaProker.dc.html', judul: 'Rencana program kerja', aktif: 'Program kerja', tinggi: 1100,
    sub: 'Rencana kegiatan per periode dan bidang.', aksi: tombolKecil('Program kerja baru', true),
    isi: tabel(['PROGRAM', 'BIDANG', 'TANGGAL', 'STATUS'], [0, 1, 2, 3].map(() => ['[Nama program]', '[Bidang]', '[Tanggal]', chip('Draf')])) },
  { file: 'ProposalDetail.dc.html', judul: 'Detail proposal', aktif: 'Proposal', tinggi: 1200,
    sub: '[Nama kegiatan] · [Bidang]', aksi: tombolKecil('Cetak pengesahan', true),
    isi: panel('Informasi proposal', formGrid([['Nama kegiatan', '[Nama kegiatan]'], ['Jenis', '[Workshop/seminar atau kegiatan lain]'], ['Tanggal pelaksanaan', '[Tanggal]'], ['Penanggung jawab', '[Nama]']]) + `<div style="display:flex;gap:10px;align-items:center">${chip('Menunggu pemeriksaan', '#E8EEFB', '#1E3A8A')}<span style="font-size:13px;color:#4A5160">Tahap: [Pembina / Kaprodi]</span></div>`) +
      panel('Riwayat', tabel(['AKSI', 'OLEH', 'TANGGAL', 'CATATAN'], [0, 1, 2].map(() => ['[Aksi]', '[Nama]', '[Tanggal]', '[Catatan]']))) },
  { file: 'DashboardBidang.dc.html', judul: 'Bidang', aktif: 'Bidang', tinggi: 1100,
    sub: 'Ringkasan setiap bidang dan pintasan kerjanya.',
    isi: `<div style="display:flex;flex-wrap:wrap;gap:16px">${['PA', 'PAO', 'HUMINKOM', 'KWH', 'MB', 'BPH'].map((b) => `<div style="flex:1 1 260px;padding:22px;border:1px solid #E3E6EB;border-radius:16px;background:#FFFFFF;display:flex;flex-direction:column;gap:10px"><div style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:24px">${b}</div><div style="font-size:14px;color:#4A5160">[Ringkasan tugas bidang]</div><div style="font-size:13px">[Jumlah] proposal · [Jumlah] proker</div></div>`).join('')}</div>` },
  { file: 'KeuanganKegiatan.dc.html', judul: 'Keuangan kegiatan', aktif: 'Keuangan', tinggi: 1200,
    sub: 'Pemasukan dihitung dari peserta lunas. Pengeluaran dicatat oleh Bendahara.', aksi: tombolKecil('Catat pengeluaran', true),
    isi: `<div style="display:flex;flex-wrap:wrap;gap:16px">${kpi('Total pemasukan', '[Rp]')}${kpi('Total pengeluaran', '[Rp]')}${kpi('Saldo bersih', '[Rp]')}</div>` +
      [0, 1].map(() => panel('[Nama agenda]', tabel(['KETERANGAN', 'TANGGAL', 'JUMLAH', 'AKSI'], [0, 1].map(() => ['[Keterangan pengeluaran]', '[Tanggal]', '[Rp]', tombolKecil('Hapus')])))).join('') },
  { file: 'KelolaBerita.dc.html', judul: 'Kelola berita', aktif: 'Berita', tinggi: 1100,
    sub: 'Hanya berita berstatus terbit yang tampil di situs.', aksi: tombolKecil('Berita baru', true),
    isi: tabel(['JUDUL', 'KATEGORI', 'STATUS', 'TERBIT'], [0, 1, 2, 3].map((n) => ['[Judul berita ' + n + ']', '[Kategori]', chip(n % 2 ? 'Terbit' : 'Draf', n % 2 ? '#E4F4EA' : '#F1F2F5', n % 2 ? '#14532D' : '#3A4152'), '[Tanggal]'])) },
  { file: 'KelolaAgenda.dc.html', judul: 'Kelola agenda', aktif: 'Agenda', tinggi: 1100,
    sub: 'Kegiatan, pendaftaran, dan daftar peserta.', aksi: tombolKecil('Agenda baru', true),
    isi: tabel(['KEGIATAN', 'TANGGAL', 'PENDAFTARAN', 'PESERTA'], [0, 1, 2].map(() => ['[Nama kegiatan]', '[Tanggal]', chip('Dibuka', '#E8EEFB', '#1E3A8A'), '[Jumlah] peserta'])) },
  { file: 'KelolaProfil.dc.html', judul: 'Kelola profil', aktif: 'Profil', tinggi: 1300,
    sub: 'Teks profil HMSI yang tampil di halaman Profil.',
    isi: panel('Teks profil', ['Tentang', 'Visi', 'Misi', 'Sejarah', 'Filosofi logo', 'Periode'].map((l) => isiField(l, '[Isi ' + l.toLowerCase() + ']')).join('')) },
  { file: 'KelolaStruktur.dc.html', judul: 'Kelola struktur', aktif: 'Struktur', tinggi: 1200,
    sub: 'Susunan pengurus per periode.', aksi: tombolKecil('Tambah pengurus', true),
    isi: tabel(['NAMA', 'JABATAN', 'BIDANG', 'PERIODE'], [0, 1, 2, 3].map(() => ['[Nama]', '[Jabatan]', '[Bidang]', '[Periode]'])) },
  { file: 'KelolaGaleri.dc.html', judul: 'Kelola galeri', aktif: 'Galeri', tinggi: 1100,
    sub: 'Album dokumentasi kegiatan.', aksi: tombolKecil('Album baru', true),
    isi: tabel(['ALBUM', 'JENIS', 'STATUS', 'AKSI'], [0, 1, 2].map(() => ['[Nama album] · [Jumlah] foto', '[Jenis]', chip('Tampil', '#E4F4EA', '#14532D'), tombolKecil('Kelola foto') + ' ' + tombolKecil('Hapus')])) },
  { file: 'KelolaAspirasi.dc.html', judul: 'Aspirasi', aktif: 'Aspirasi', tinggi: 1100,
    sub: 'Aspirasi dari mahasiswa. Tanggapi atau teruskan ke bidang terkait.',
    isi: tabel(['ASPIRASI', 'KATEGORI', 'STATUS', 'AKSI'], [0, 1, 2].map(() => ['[Judul aspirasi]', '[Kategori]', chip('Baru', '#E8EEFB', '#1E3A8A'), tombolKecil('Tanggapi')])) },
  { file: 'KelolaPrestasi.dc.html', judul: 'Kelola prestasi', aktif: 'Prestasi', tinggi: 1100,
    sub: 'Prestasi mahasiswa dan HMSI.', aksi: tombolKecil('Prestasi baru', true),
    isi: tabel(['JUDUL', 'JENIS', 'TAHUN', 'STATUS'], [0, 1, 2].map(() => ['[Judul]', '[Jenis]', '[Tahun]', chip('Draf')])) },
  { file: 'KelolaDana.dc.html', judul: 'Kelola dana', aktif: 'Dana', tinggi: 1100,
    sub: 'Penggalangan dana. Menghapus penggalangan juga menghapus seluruh catatannya.', aksi: tombolKecil('Penggalangan baru', true),
    isi: tabel(['PENGGALANGAN', 'TARGET', 'STATUS', 'AKSI'], [0, 1, 2].map(() => ['[Nama penggalangan]', '[Rp]', chip('Terbit', '#E4F4EA', '#14532D'), tombolKecil('Catatan') + ' ' + tombolKecil('Hapus')])) },
  { file: 'KelolaDanaCatatan.dc.html', judul: 'Catatan dana', aktif: 'Dana', tinggi: 1100,
    sub: '[Nama penggalangan] · catatan pemasukan dan pengeluaran', aksi: tombolKecil('Catat transaksi', true),
    isi: tabel(['KETERANGAN', 'TANGGAL', 'JENIS', 'JUMLAH'], [0, 1, 2].map((n) => ['[Keterangan]', '[Tanggal]', n % 2 ? chip('Keluar', '#FDECEF', '#A3162B') : chip('Masuk', '#E4F4EA', '#14532D'), '[Rp]'])) },
  { file: 'KelolaPengumuman.dc.html', judul: 'Kelola pengumuman', aktif: 'Pengumuman', tinggi: 1000,
    sub: 'Pengumuman singkat dengan penanda penting.', aksi: tombolKecil('Pengumuman baru', true),
    isi: tabel(['JUDUL', 'PENTING', 'STATUS', 'BERLAKU SAMPAI'], [0, 1, 2].map(() => ['[Judul pengumuman]', '[Ya/Tidak]', chip('Terbit', '#E4F4EA', '#14532D'), '[Tanggal]'])) },
  { file: 'KelolaPublikasi.dc.html', judul: 'Kelola publikasi', aktif: 'Publikasi', tinggi: 1100,
    sub: 'Karya ilmiah mahasiswa: metadata dan berkas.', aksi: tombolKecil('Publikasi baru', true),
    isi: tabel(['JUDUL', 'JENIS', 'TAHUN', 'STATUS'], [0, 1, 2].map(() => ['[Judul karya]', '[Jenis]', '[Tahun]', chip('Terbit', '#E4F4EA', '#14532D')])) },
  { file: 'KelolaPendaftarRekrutmen.dc.html', judul: 'Pendaftar rekrutmen', aktif: 'Pendaftar rekrutmen', tinggi: 1200,
    sub: 'Seleksi berkas, wawancara, dan keputusan per pendaftar.',
    isi: tabel(['NAMA', 'BIDANG', 'BERKAS', 'STATUS'], [0, 1, 2, 3].map((n) => ['[Nama pendaftar ' + n + ']', '[Bidang]', chip('Menunggu', '#F1F2F5', '#3A4152'), chip(n % 2 ? 'Screening' : 'Wawancara', '#E8EEFB', '#1E3A8A')])) },
]

const semua = [
  ...publik.map((d) => ({ ...d, tipe: 'publik' })),
  ...pengurus.map((d) => ({ ...d, tipe: 'dash' })),
]

for (const d of semua) {
  const isi = d.tipe === 'publik'
    ? halamanPublik({ judul: d.judul, tinggi: d.tinggi, isi: d.isi })
    : dashboard({ judul: d.judul, sub: d.sub, aktif: d.aktif, tinggi: d.tinggi, aksi: d.aksi ?? '', isi: d.isi })
  writeFileSync(new URL(d.file, dir), isi, 'utf8')
  console.log('ditulis', d.file, d.tinggi)
}
console.log('total', semua.length)
