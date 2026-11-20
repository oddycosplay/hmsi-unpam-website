// Membuat artboard halaman publik (batch 1) dari templat yang sama dengan Main.dc.html.
// Hanya untuk folder .canvas-sinkron. Isi teks memakai placeholder [..] sesuai aturan: tidak ada data karangan.
import { readFileSync, writeFileSync } from 'node:fs'

const dir = new URL('./project/', import.meta.url)
const main = readFileSync(new URL('Main.dc.html', dir), 'utf8')
const header = main.match(/<header[\s\S]*?<\/header>/)[0]

const footer = `<footer style="background:#0E1116;color:#C9CEDA;padding:40px;box-sizing:border-box;border-top:1px solid #3A4152"><div style="max-width:1280px;margin:0 auto;display:flex;flex-wrap:wrap;justify-content:space-between;gap:16px;font-size:14px"><span style="color:#FFFFFF;font-weight:700">HMSI Universitas Pamulang</span><span>[Email HMSI] · [Instagram HMSI]</span><span style="font-size:13px">© 2026 HMSI Universitas Pamulang</span></div></footer>`

const eyebrow = (t) => `<div style="font-weight:700;font-size:13px;letter-spacing:0.1em;color:#D7263D">${t}</div>`
const judul = (t) => `<h1 style="margin:4px 0 12px;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:48px;line-height:1.05;letter-spacing:-0.02em">${t}</h1>`
const lead = (t) => `<p style="margin:0 0 40px;max-width:760px;font-size:18px;color:#4A5160">${t}</p>`
const kartu = (judulKartu, teks) =>
  `<div style="padding:24px;box-sizing:border-box;border:1px solid #E3E6EB;border-radius:16px;display:flex;flex-direction:column;gap:8px"><div style="font-weight:700;font-size:18px">${judulKartu}</div><div style="color:#4A5160;font-size:15px">${teks}</div></div>`
const grid = (items, kolom = 3) => `<div style="display:grid;grid-template-columns:repeat(${kolom},minmax(0,1fr));gap:20px">${items.join('')}</div>`
const gambar = (label, tinggi = 200) =>
  `<div style="height:${tinggi}px;border-radius:16px;background:#F4F5F8;color:#4A5160;display:flex;align-items:flex-end;padding:16px;box-sizing:border-box;font-size:13px;font-weight:600">[${label}]</div>`
const tombol = (label, utama = false) =>
  utama
    ? `<a href="#" style="display:inline-flex;align-items:center;min-height:48px;padding:0 24px;box-sizing:border-box;border-radius:12px;background:#1E40AF;color:#FFFFFF;text-decoration:none;font-weight:700">${label}</a>`
    : `<a href="#" style="display:inline-flex;align-items:center;min-height:48px;padding:0 24px;box-sizing:border-box;border-radius:12px;border:2px solid #0E1116;color:#0E1116;text-decoration:none;font-weight:700">${label}</a>`
const bagian = (judulBagian, isi) =>
  `<section style="margin-top:56px"><h2 style="margin:0 0 20px;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:30px;letter-spacing:-0.01em">${judulBagian}</h2>${isi}</section>`

function halaman({ judul: judulHalaman, tinggi, isi }) {
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>${judulHalaman}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
<style>
body{margin:0}
a{color:#1E40AF}a:hover{color:#D7263D}
</style>
</helmet>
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

const daftar = [
  {
    file: 'ProfilSejarah.dc.html', judul: 'Sejarah HMSI', tinggi: 1500,
    isi: eyebrow('PROFIL') + judul('Sejarah HMSI') + lead('Cerita berdirinya Himpunan Mahasiswa Sistem Informasi Universitas Pamulang. [Teks sejarah belum diisi; akan diambil dari menu Profil di dashboard.]') +
      bagian('Linimasa', grid([kartu('[Tahun]', '[Peristiwa penting pertama]'), kartu('[Tahun]', '[Peristiwa penting kedua]'), kartu('[Tahun]', '[Peristiwa penting ketiga]')])) +
      bagian('Dokumentasi', grid([gambar('Foto sejarah 1'), gambar('Foto sejarah 2'), gambar('Foto sejarah 3')])),
  },
  {
    file: 'ProfilSejarahAngkatan.dc.html', judul: 'Sejarah nama per angkatan', tinggi: 1200,
    isi: eyebrow('PROFIL / SEJARAH') + judul('Sejarah nama per angkatan') + lead('Setiap angkatan mahasiswa memiliki nama. Pilih angkatan untuk melihat ceritanya.') +
      grid([kartu('Sirius', '[Makna nama angkatan Sirius]'), kartu('Golden', '[Makna nama angkatan Golden]'), kartu('[Angkatan berikutnya]', '[Ditambahkan saat data tersedia]')]),
  },
  {
    file: 'ProfilVisiMisi.dc.html', judul: 'Visi dan misi', tinggi: 1000,
    isi: eyebrow('PROFIL') + judul('Visi dan misi') + lead('[Pengantar visi dan misi HMSI.]') +
      bagian('Visi', `<div style="padding:28px;border-radius:16px;background:#F4F5F8;font-size:20px;line-height:1.5">[Teks visi HMSI]</div>`) +
      bagian('Misi', grid([kartu('Misi 1', '[Teks misi pertama]'), kartu('Misi 2', '[Teks misi kedua]'), kartu('Misi 3', '[Teks misi ketiga]')])),
  },
  {
    file: 'ProfilFilosofiLogo.dc.html', judul: 'Filosofi logo', tinggi: 1200,
    isi: eyebrow('PROFIL') + judul('Filosofi logo') + lead('Pilih bagian untuk melihat makna di baliknya.') +
      grid([kartu('Logo HMSI', '[Makna logo HMSI]'), kartu('Filosofi baju HMSI', '[Makna baju HMSI]'), kartu('Maskot HMSI', '[Makna maskot HMSI]'), kartu('Lambang HMSI', '[Makna lambang HMSI]')], 2) +
      bagian('Pratinjau', grid([gambar('Gambar logo'), gambar('Gambar baju'), gambar('Gambar maskot')])),
  },
  {
    file: 'ProfilStruktur.dc.html', judul: 'Struktur pengurus', tinggi: 900,
    isi: eyebrow('PROFIL') + judul('Struktur pengurus') + lead('Struktur kepengurusan HMSI dibagi per periode.') +
      grid([kartu('Periode 2026-2027', 'Struktur lengkap pengurus periode ini'), kartu('Periode 2025-2026', 'Struktur lengkap pengurus periode sebelumnya')], 2),
  },
  {
    file: 'StrukturPeriode.dc.html', judul: 'Struktur pengurus per periode', tinggi: 1400,
    isi: eyebrow('PROFIL / STRUKTUR') + judul('Struktur pengurus 2026-2027') + lead('[Data struktur belum diisi. Tampilan ini memakai contoh susunan jabatan.]') +
      bagian('Pimpinan', grid([kartu('Ketua Umum', '[Nama]'), kartu('Sekretaris Umum', '[Nama]'), kartu('Bendahara Umum', '[Nama]')])) +
      bagian('Kepala bidang', grid([kartu('PA', '[Nama]'), kartu('PAO', '[Nama]'), kartu('HUMINKOM', '[Nama]'), kartu('KWH', '[Nama]'), kartu('MB', '[Nama]'), kartu('BPH', '[Nama]')])),
  },
  {
    file: 'Galeri.dc.html', judul: 'Galeri', tinggi: 1300,
    isi: eyebrow('INFORMASI') + judul('Galeri kegiatan') + lead('Dokumentasi kegiatan HMSI dalam bentuk album.') +
      `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:24px">${['Semua', 'Seminar', 'Workshop', 'Rekrutmen', 'Lainnya'].map((j) => `<span style="padding:6px 14px;border-radius:999px;border:1px solid #0E1116;font-size:13px;font-weight:600">${j}</span>`).join('')}</div>` +
      grid([gambar('Sampul album 1', 220), gambar('Sampul album 2', 220), gambar('Sampul album 3', 220), gambar('Sampul album 4', 220), gambar('Sampul album 5', 220), gambar('Sampul album 6', 220)]),
  },
  {
    file: 'Bilas.dc.html', judul: 'BILAS', tinggi: 1200,
    isi: eyebrow('PROGRAM KERJA') + judul('BILAS') + lead('[Penjelasan singkat program BILAS.]') +
      grid([kartu('[Edisi 1]', '[Ringkasan kegiatan]'), kartu('[Edisi 2]', '[Ringkasan kegiatan]'), kartu('[Edisi 3]', '[Ringkasan kegiatan]')]) +
      bagian('Dokumentasi', grid([gambar('Foto BILAS 1'), gambar('Foto BILAS 2'), gambar('Foto BILAS 3')])),
  },
  {
    file: 'Rekrutmen.dc.html', judul: 'Rekrutmen', tinggi: 1300,
    isi: eyebrow('REKRUTMEN') + judul('Open Recruitment') + lead('[Syarat dan tahapan rekrutmen pengurus HMSI.]') +
      bagian('Bidang yang dibuka', grid([kartu('PA', '[Tugas dan kuota]'), kartu('PAO', '[Tugas dan kuota]'), kartu('HUMINKOM', '[Tugas dan kuota]')])) +
      `<div style="margin-top:40px;display:flex;gap:12px">${tombol('Daftar sekarang', true)}${tombol('Lihat syarat')}</div>`,
  },
  {
    file: 'Pengumuman.dc.html', judul: 'Pengumuman', tinggi: 1000,
    isi: eyebrow('INFORMASI') + judul('Pengumuman') + lead('Pengumuman resmi dari HMSI Universitas Pamulang.') +
      grid([kartu('[Judul pengumuman penting]', '[Isi ringkas] · [Tanggal]'), kartu('[Judul pengumuman]', '[Isi ringkas] · [Tanggal]'), kartu('[Judul pengumuman]', '[Isi ringkas] · [Tanggal]')], 2),
  },
  {
    file: 'Prestasi.dc.html', judul: 'Prestasi', tinggi: 1200,
    isi: eyebrow('INFORMASI') + judul('Prestasi') + lead('Prestasi mahasiswa dan HMSI.') +
      grid([kartu('[Nama lomba]', '[Peringkat] · [Tahun] · [Peraih]'), kartu('[Nama lomba]', '[Peringkat] · [Tahun] · [Peraih]'), kartu('[Nama lomba]', '[Peringkat] · [Tahun] · [Peraih]')], 3),
  },
  {
    file: 'ProgramKerja.dc.html', judul: 'Program kerja', tinggi: 1200,
    isi: eyebrow('PROGRAM KERJA') + judul('Program kerja') + lead('Rencana kegiatan HMSI per periode dan per bidang.') +
      grid([kartu('PA', '[Ringkasan program]'), kartu('PAO', '[Ringkasan program]'), kartu('HUMINKOM', '[Ringkasan program]'), kartu('KWH', '[Ringkasan program]'), kartu('MB', '[Ringkasan program]'), kartu('BPH', '[Ringkasan program]')]),
  },
  {
    file: 'Publikasi.dc.html', judul: 'Publikasi', tinggi: 1200,
    isi: eyebrow('INFORMASI') + judul('Publikasi') + lead('Karya ilmiah mahasiswa Sistem Informasi Universitas Pamulang.') +
      grid([kartu('[Judul karya]', '[Penulis] · [Jenis] · [Tahun]'), kartu('[Judul karya]', '[Penulis] · [Jenis] · [Tahun]'), kartu('[Judul karya]', '[Penulis] · [Jenis] · [Tahun]')]),
  },
  {
    file: 'TransparansiDana.dc.html', judul: 'Transparansi dana', tinggi: 1300,
    isi: eyebrow('PROGRAM KERJA') + judul('Transparansi dana') + lead('Penggalangan dana dan catatan pemasukan serta pengeluaran, terbuka untuk publik.') +
      grid([kartu('[Nama penggalangan]', 'Target: [Rp] · Terkumpul: [Rp]'), kartu('[Nama penggalangan]', 'Target: [Rp] · Terkumpul: [Rp]'), kartu('[Nama penggalangan]', 'Target: [Rp] · Terkumpul: [Rp]')]) +
      bagian('Rincian [pilih penggalangan]', `<div style="border:1px solid #E3E6EB;border-radius:16px;padding:20px">${['[Tanggal] · Masuk · [Rp] · [Keterangan]', '[Tanggal] · Keluar · [Rp] · [Keterangan]', '[Tanggal] · Keluar · [Rp] · [Keterangan]'].map((b) => `<div style="padding:12px 0;border-bottom:1px solid #F1F2F5;font-size:15px">${b}</div>`).join('')}</div>`),
  },
  {
    file: 'Arsip.dc.html', judul: 'Arsip kegiatan', tinggi: 1000,
    isi: eyebrow('PROGRAM KERJA') + judul('Arsip kegiatan') + lead('Arsip dokumen dan berita acara kegiatan HMSI.') +
      grid([kartu('[Nama kegiatan]', '[Tanggal] · Berita acara · Dokumen'), kartu('[Nama kegiatan]', '[Tanggal] · Berita acara · Dokumen'), kartu('[Nama kegiatan]', '[Tanggal] · Berita acara · Dokumen')]),
  },
  {
    file: 'Cari.dc.html', judul: 'Cari', tinggi: 900,
    isi: eyebrow('INFORMASI') + judul('Cari di portal') + lead('Cari berita, agenda, dan informasi lain.') +
      `<div style="display:flex;gap:12px"><input placeholder="Ketik kata kunci" aria-label="Kata kunci" style="flex:1;min-height:52px;padding:0 16px;box-sizing:border-box;border:1px solid #9AA1B0;border-radius:12px;font-size:16px"><button type="button" style="min-height:52px;padding:0 28px;border:0;border-radius:12px;background:#1E40AF;color:#FFFFFF;font-weight:700;cursor:pointer">Cari</button></div>` +
      bagian('Hasil', grid([kartu('[Judul hasil]', '[Jenis] · [Tanggal]'), kartu('[Judul hasil]', '[Jenis] · [Tanggal]')], 2)),
  },
]

for (const d of daftar) {
  const isi = halaman({ judul: d.judul, tinggi: d.tinggi, isi: d.isi })
  writeFileSync(new URL(d.file, dir), isi, 'utf8')
  console.log('ditulis', d.file, d.tinggi)
}
