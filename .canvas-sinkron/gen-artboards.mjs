// Membuat 8 artboard dashboard yang belum ada di canvas. Sidebar disalin dari KelolaPengumuman.dc.html.
import fs from 'node:fs'
import path from 'node:path'

const dir = process.argv[2]
const src = fs.readFileSync(path.join(dir, 'project/KelolaPengumuman.dc.html'), 'utf8')
const aside = src.match(/<aside[\s\S]*?<\/aside>/)[0]

const NAV_ITEM = (href, label, aktif) =>
  `<a href="${href}" style="display:flex;align-items:center;gap:12px;min-height:40px;padding:0 12px;box-sizing:border-box;border-radius:10px;text-decoration:none;font-weight:600;font-size:14px;background:${aktif ? '#1E40AF' : 'transparent'};color:${aktif ? '#FFFFFF' : '#C9CEDA'}"><span style="width:8px;height:8px;border-radius:999px;background:${aktif ? '#FFFFFF' : '#6B7385'}"></span>${label}</a>`

function sidebar(panel, aktifHref, aktifLabel) {
  let a = aside
  // Matikan item aktif bawaan (Pengumuman).
  a = a.replace('background:#1E40AF;color:#FFFFFF"><span style="width:8px;height:8px;border-radius:999px;background:#FFFFFF">', 'background:transparent;color:#C9CEDA"><span style="width:8px;height:8px;border-radius:999px;background:#6B7385">')
  a = a.replace('Panel pengurus', panel)
  // Item halaman ini ditaruh di awal menu supaya terlihat aktif.
  a = a.replace('<nav style="display:flex;flex-direction:column;gap:3px">', `<nav style="display:flex;flex-direction:column;gap:3px">${NAV_ITEM(aktifHref, aktifLabel, true)}`)
  return a
}

const h = (t) => t
const judul = (t, p, aksi = '') =>
  `<div style="display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:16px"><div><h1 style="margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:34px;letter-spacing:-0.01em">${t}</h1><p style="margin:4px 0 0;color:#4A5160">${p}</p></div>${aksi}</div>`
const tombol = (t, gelap = true) =>
  `<span style="display:inline-flex;align-items:center;min-height:44px;padding:0 20px;box-sizing:border-box;border-radius:12px;font-weight:700;font-size:14px;${gelap ? 'background:#1E40AF;color:#FFFFFF' : 'border:2px solid #0E1116;background:#FFFFFF;color:#0E1116'}">${t}</span>`
const kartu = (isi, extra = '') => `<div style="border:1px solid #E3E6EB;border-radius:16px;background:#FFFFFF;padding:24px;box-sizing:border-box;${extra}">${isi}</div>`
const lencana = (t, warna = 'gray') => {
  const w = { gray: ['#F1F2F5', '#3A4152'], green: ['#E4F4EA', '#14532D'], blue: ['#E8EEFB', '#1E3A8A'], red: ['#FDECEF', '#A3162B'] }[warna]
  return `<span style="display:inline-block;padding:3px 12px;border-radius:999px;font-size:12px;font-weight:700;background:${w[0]};color:${w[1]}">${t}</span>`
}
const kolom = (t, flex = 1, extra = '') => `<span style="flex:${flex};min-width:0;${extra}">${t}</span>`
const kepala = (cols) => `<div style="display:flex;gap:12px;padding:12px 20px;background:#F4F5F8;font-size:12px;font-weight:700;color:#4A5160;letter-spacing:0.04em">${cols.map(([t, f]) => `<span style="flex:${f || 1}">${t}</span>`).join('')}</div>`
const baris = (cols) => `<div style="display:flex;align-items:center;gap:12px;padding:14px 20px;border-top:1px solid #F1F2F5;font-size:14px">${cols.map(([t, f]) => `<span style="flex:${f || 1};min-width:0">${t}</span>`).join('')}</div>`
const tabel = (head, rows) => `<div style="border:1px solid #E3E6EB;border-radius:16px;background:#FFFFFF;overflow:hidden">${kepala(head)}${rows.map(baris).join('')}</div>`
const isian = (label, nilai, extra = '') =>
  `<div style="display:flex;flex-direction:column;gap:6px;${extra}"><span style="font-weight:700;font-size:13px">${label}</span><span style="display:flex;align-items:center;min-height:48px;padding:0 14px;box-sizing:border-box;border:1px solid #9AA1B0;border-radius:10px;background:#FFFFFF;color:#4A5160">${nilai}</span></div>`
const areaTeks = (label, nilai, tinggi = 96, extra = '') =>
  `<div style="display:flex;flex-direction:column;gap:6px;${extra}"><span style="font-weight:700;font-size:13px">${label}</span><span style="display:block;min-height:${tinggi}px;padding:12px 14px;box-sizing:border-box;border:1px solid #9AA1B0;border-radius:10px;background:#FFFFFF;color:#4A5160">${nilai}</span></div>`
const pesan = (t) => `<div style="padding:12px 16px;border-radius:12px;background:#E8EEFB;color:#1E3A8A;font-weight:600;font-size:14px">${t}</div>`

function halaman({ file, title, tinggi, panel, aktifHref, aktifLabel, main }) {
  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>${title}</title>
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
<div style="width: 1440px; height: ${tinggi}px; overflow: hidden; display: flex; flex-wrap: wrap; background: #F4F5F8; color: #0E1116; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 15px; line-height: 1.5">
${sidebar(panel, aktifHref, aktifLabel)}
<main style="flex:999 1 900px;min-width:0;padding:32px 40px;box-sizing:border-box;display:flex;flex-direction:column;gap:20px">
${main}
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
  fs.writeFileSync(path.join(dir, 'project', file), html)
  console.log('tulis', file, html.length)
}

const dua = (a, b) => `<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">${a}${b}</div>`

// 1. Publikasi saya (anggota)
halaman({
  file: 'AnggotaPublikasi.dc.html', title: 'Publikasi saya', tinggi: 1300, panel: 'Panel anggota', aktifHref: 'AnggotaPublikasi.dc.html', aktifLabel: 'Publikasi saya',
  main: [
    judul('Publikasi saya', 'Ajukan jurnal, prosiding, artikel, atau karya tulis. Pengajuan tersimpan sebagai draf sampai diterbitkan HUMINKOM.'),
    pesan('Publikasi diajukan sebagai draf. HUMINKOM akan memeriksa dan menerbitkannya.'),
    kartu(`<div style="display:flex;flex-direction:column;gap:16px">${isian('Judul', '[Judul publikasi]')}<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px">${isian('Nama penulis', '[Nama penulis]')}${isian('Jenis', 'Jurnal ▾')}${isian('Tahun', '[Tahun]')}</div>${areaTeks('Abstrak', '[Abstrak]', 110)}${isian('Kata kunci (pisahkan dengan koma)', '[kata kunci 1, kata kunci 2]')}${isian('Tautan (opsional)', '[https://...]')}<div>${tombol('Ajukan publikasi')}</div></div>`),
    kartu(`<h2 style="margin:0 0 12px;font-size:18px;font-weight:700">Pengajuan saya</h2>${[0, 1, 2].map(() => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #F1F2F5;font-size:14px"><span style="flex:1;font-weight:700">[Judul publikasi]</span><span style="color:#4A5160">[Tahun]</span><span style="font-weight:600">Draf</span></div>`).join('')}`),
  ].join('\n'),
})

// 2. Daftarkan anggota (admin dan super admin)
halaman({
  file: 'DaftarAnggota.dc.html', title: 'Daftarkan anggota', tinggi: 1000, panel: 'Panel admin', aktifHref: 'DaftarAnggota.dc.html', aktifLabel: 'Daftarkan anggota',
  main: [
    judul('Daftarkan anggota', 'Anggota HMSI yang didaftarkan di sini dapat mengajukan publikasi.'),
    pesan('Akun anggota [Nama] dibuat. Sampaikan email dan kata sandi awal kepada yang bersangkutan.'),
    kartu(`<div style="display:flex;flex-direction:column;gap:16px;max-width:576px">${isian('Jenis akun', 'Anggota ▾')}${isian('Nama lengkap', '[Nama lengkap]')}${isian('Email', '[email@contoh.id]')}${isian('NIM (opsional)', '[NIM]')}${isian('Kata sandi awal (minimal 8 karakter)', '••••••••')}${isian('Jabatan (opsional)', 'Tanpa jabatan ▾')}<div>${tombol('Daftarkan anggota')}</div></div><p style="margin:16px 0 0;font-size:13px;color:#4A5160">Jenis akun lain: Pengurus (ditambah pilihan bidang), Pembina (eksternal), dan Kaprodi (eksternal).</p>`),
  ].join('\n'),
})

// 3. Log login dan akses (super admin)
const akunBaris = [0, 1, 2, 3].map(() => [
  `<b>[Nama akun]</b><div style="font-size:12px;color:#4A5160">[email]</div>`, `[Peran] · [Jabatan]`, `[Tanggal, jam]`, `[Tanggal, jam]`, `[0]`, `[0]`,
  `<span style="display:inline-flex;align-items:center;min-height:36px;padding:0 16px;border-radius:999px;border:1px solid #1F7A4D;background:#E8F6EE;color:#1F7A4D;font-weight:700;font-size:13px">Boleh</span>`,
])
halaman({
  file: 'LogLogin.dc.html', title: 'Log login dan hak akses masuk', tinggi: 1700, panel: 'Panel super admin', aktifHref: 'LogLogin.dc.html', aktifLabel: 'Log login & akses',
  main: [
    judul('Log login & hak akses masuk', 'Akun yang aktif dalam [n] menit terakhir dihitung online. Trafik adalah jumlah permintaan ke sistem.'),
    kartu(`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="margin:0;font-size:18px;font-weight:700">Sedang online</h2>${lencana('[n] akun', 'green')}</div>${[0, 1].map(() => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #F1F2F5;font-size:14px"><span style="flex:1;font-weight:600">[Nama akun]</span><span style="color:#4A5160">[Peran] · [Jabatan]</span><span style="color:#4A5160">Aktif [Tanggal, jam]</span><span style="font-weight:600">[n] permintaan hari ini</span></div>`).join('')}`),
    kartu(`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h2 style="margin:0;font-size:18px;font-weight:700">Akun, izin masuk, dan trafik</h2><span style="display:flex;align-items:center;min-height:44px;width:288px;padding:0 12px;box-sizing:border-box;border:1px solid #9AA1B0;border-radius:10px;color:#4A5160">Cari nama atau email</span></div>${tabel([['AKUN', 2], ['PERAN', 1.2], ['TERAKHIR MASUK', 1.2], ['TERAKHIR AKTIF', 1.2], ['TRAFIK HARI INI', 0.8], ['TRAFIK 7 HARI', 0.8], ['BOLEH MASUK', 1]], akunBaris.map((r) => r.map((c, i) => [c, [2, 1.2, 1.2, 1.2, 0.8, 0.8, 1][i]])))}<p style="margin:12px 0 0;font-size:12px;color:#4A5160">Untuk mengubah peran atau jabatan, buka menu Peran akun.</p>`, 'padding:20px'),
    kartu(`<h2 style="margin:0 0 12px;font-size:18px;font-weight:700">Riwayat masuk dan keluar</h2>${tabel([['WAKTU', 1.2], ['AKUN', 1.6], ['KEJADIAN', 1], ['IP', 1], ['PERANGKAT', 2]], [0, 1, 2].map((i) => [['[Tanggal, jam]', 1.2], [`<b>[Nama akun]</b><div style="font-size:12px;color:#4A5160">[email]</div>`, 1.6], [lencana(['Masuk', 'Keluar', 'Gagal masuk'][i], ['green', 'gray', 'red'][i]), 1], ['[IP]', 1], ['<span style="font-size:12px;color:#4A5160">[Perangkat dan peramban]</span>', 2]]))}`, 'padding:20px'),
    kartu(`<h2 style="margin:0 0 12px;font-size:18px;font-weight:700">Perubahan data terbaru</h2>${tabel([['WAKTU', 1.2], ['PELAKU', 1.4], ['AKSI', 1], ['JALUR', 2], ['HASIL', 1]], [0, 1].map(() => [['[Tanggal, jam]', 1.2], ['[Nama pelaku]', 1.4], ['<b>PATCH</b>', 1], ['<span style="font-size:12px;color:#4A5160">[/api/jalur]</span>', 2], ['Berhasil', 1]]))}`, 'padding:20px'),
  ].join('\n'),
})

// 4. Kalender program kerja
const hari = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((x) => `<div style="padding:8px 0;font-weight:700;color:#4A5160;text-align:center;font-size:13px">${x}</div>`).join('')
const sel = Array.from({ length: 35 }, (_, i) => {
  const tgl = i - 1
  if (tgl < 1 || tgl > 30) return '<div></div>'
  const n = [6, 13, 20, 21].includes(tgl) ? 1 + (tgl % 2) : 0
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:4px;min-height:64px;padding:8px;box-sizing:border-box;border:1px solid ${tgl === 13 ? '#1E40AF' : '#E3E6EB'};border-radius:12px;background:${tgl === 13 ? '#E8EEFB' : '#FFFFFF'}"><b>${tgl}</b>${n ? `<span style="padding:0 8px;border-radius:999px;background:#1E40AF;color:#FFFFFF;font-size:11px;font-weight:700">${n}</span>` : ''}</div>`
}).join('')
halaman({
  file: 'KalenderProker.dc.html', title: 'Kalender program kerja HIMA', tinggi: 1250, panel: 'Panel kaprodi', aktifHref: 'KalenderProker.dc.html', aktifLabel: 'Kalender program kerja',
  main: [
    judul('Kalender program kerja HIMA', 'Kegiatan program kerja dari seluruh bidang, sesuai tanggal pelaksanaannya. Tampilan baca saja.'),
    kartu(`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">${tombol('← Sebelumnya', false)}<h2 style="margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:22px">[Bulan] [Tahun]</h2>${tombol('Berikutnya →', false)}</div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px">${hari}${sel}</div>`),
    kartu(`<h2 style="margin:0 0 12px;font-size:18px;font-weight:700">Kegiatan bulan [Bulan]</h2><div style="display:flex;flex-direction:column;gap:12px">${[0, 1].map(() => `<div style="border:1px solid #E3E6EB;border-radius:12px;padding:16px"><div style="font-weight:700">[Nama kegiatan]</div><div style="font-size:13px;color:#4A5160">[Tanggal] · [Bidang] · Periode [Periode]</div><p style="margin:8px 0 0;font-size:14px">[Deskripsi kegiatan]</p></div>`).join('')}</div>`),
  ].join('\n'),
})

// 5. Pesan kontak
const pesanKartu = (st, w) => `<div style="display:flex;flex-direction:column;gap:12px;border:1px solid #E3E6EB;border-radius:12px;padding:20px;font-size:14px"><div style="display:flex;justify-content:space-between;gap:12px"><div style="display:flex;flex-direction:column;gap:4px"><div style="display:flex;align-items:center;gap:8px"><b>[Nama pengirim]</b>${lencana(st, w)}</div><span style="color:#1E40AF">[email@pengirim]</span><span style="color:#4A5160">Telepon: [Nomor]</span></div><span style="font-size:12px;color:#4A5160">[Tanggal, jam]</span></div><b>[Subjek pesan]</b><p style="margin:0;color:#4A5160">[Isi pesan dari pengunjung]</p><div style="display:flex;gap:8px;border-top:1px solid #E3E6EB;padding-top:12px">${st === 'Baru' ? tombol('Tandai dibaca', false) : ''}${tombol('Tandai sudah dibalas')}</div></div>`
halaman({
  file: 'KelolaPesanKontak.dc.html', title: 'Pesan kontak', tinggi: 1150, panel: 'Panel ketua umum', aktifHref: 'KelolaPesanKontak.dc.html', aktifLabel: 'Pesan kontak',
  main: [
    judul('Pesan Kontak', 'Pesan yang dikirim pengunjung lewat halaman Kontak kami. Balas lewat email, lalu tandai statusnya.'),
    pesan('Pesan dari [Nama] ditandai sudah dibalas.'),
    kartu(`<div style="display:flex;flex-direction:column;gap:16px">${pesanKartu('Baru', 'blue')}${pesanKartu('Sudah dibaca', 'gray')}</div>`),
  ].join('\n'),
})

// 6. Data admin (super admin)
const dataBaris = [0, 1, 2, 3].map(() => [
  ['[NBA]', 0.8], [`<span style="display:block;width:40px;height:40px;border-radius:999px;background:#F1F2F5"></span>`, 0.6], [`<b>[Nama]</b><div style="font-size:12px;color:#4A5160">[email]</div>`, 2], ['[Posisi]', 1.2], ['[Bidang]', 1], [lencana('Aktif', 'green'), 1], [`<span style="display:inline-flex;align-items:center;min-height:40px;padding:0 16px;border-radius:8px;background:#1E40AF;color:#FFFFFF;font-weight:700;font-size:14px">Detail</span>`, 0.8],
])
halaman({
  file: 'DataAdmin.dc.html', title: 'Data admin', tinggi: 1300, panel: 'Panel super admin', aktifHref: 'DataAdmin.dc.html', aktifLabel: 'Data admin',
  main: [
    judul('Data admin', 'Daftar pengurus dengan NBA, posisi, dan status keanggotaan. Pilih Detail untuk mengubah profil.'),
    kartu(`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">${lencana('[n] akun', 'gray')}<span style="display:flex;align-items:center;min-height:44px;width:288px;padding:0 12px;box-sizing:border-box;border:1px solid #9AA1B0;border-radius:10px;color:#4A5160">Cari nama, NBA, atau email</span></div>${tabel([['NBA', 0.8], ['FOTO', 0.6], ['NAMA', 2], ['POSISI', 1.2], ['BIDANG', 1], ['STATUS', 1], ['', 0.8]], dataBaris)}`, 'padding:20px'),
    `<h2 style="margin:8px 0 0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:22px">Detail profil (setelah klik Detail)</h2>`,
    `<div style="display:grid;grid-template-columns:280px minmax(0,1fr);gap:24px">${kartu(`<div style="display:flex;flex-direction:column;align-items:center;gap:12px"><span style="display:block;width:192px;height:192px;border-radius:16px;background:#F1F2F5"></span><span style="font-weight:700;font-size:13px;text-align:center">Ganti foto (PNG, JPEG, WebP, maksimal 1 MB)</span><span style="font-size:13px;color:#4A5160">Pilih berkas</span></div>`)}${kartu(`<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px">${isian('NBA', '[NBA]')}${isian('Nama', '[Nama]')}${isian('Username', '[username]')}${isian('Email', '[email]')}${isian('No. HP', '[Nomor HP]')}${isian('Posisi', '[Posisi]')}${isian('Bidang', '[Bidang]')}${isian('Departemen', '[Departemen]')}${isian('Alamat', '[Alamat]', 'grid-column:span 2')}${isian('Status keanggotaan', 'Aktif ▾')}<div style="grid-column:span 2">${tombol('Simpan profil')}</div></div>`)}</div>`,
  ].join('\n'),
})

// 7. Kelola FAQ
const faqBaris = [0, 1, 2].map(() => `<div style="display:flex;align-items:flex-start;gap:12px;padding:14px 0;border-bottom:1px solid #F1F2F5;font-size:14px"><span style="flex:2;display:flex;flex-direction:column"><b>[Pertanyaan]</b><span style="font-size:12px;color:#4A5160">[Jawaban singkat, dua baris]</span></span><span style="display:inline-flex;gap:8px">${tombol('Ubah', false)}<span style="display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:12px;border:2px solid #A3162B;color:#A3162B;font-weight:700;font-size:14px">Hapus</span></span></div>`).join('')
halaman({
  file: 'KelolaFaq.dc.html', title: 'Kelola FAQ', tinggi: 1250, panel: 'Panel super admin', aktifHref: 'KelolaFaq.dc.html', aktifLabel: 'FAQ',
  main: [
    judul('FAQ', 'Pertanyaan dan jawaban yang tampil di halaman FAQ publik.', tombol('FAQ baru')),
    pesan('FAQ disimpan.'),
    kartu(faqBaris),
    `<h2 style="margin:8px 0 0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:22px">Formulir FAQ baru atau ubah FAQ (jendela)</h2>`,
    kartu(`<div style="display:flex;flex-direction:column;gap:16px;max-width:640px">${isian('Pertanyaan', '[Pertanyaan]')}${areaTeks('Jawaban', '[Jawaban]', 130)}<div style="border:1px solid #E3E6EB;border-radius:12px;padding:16px"><b>Versi bahasa Inggris (opsional)</b><div style="display:flex;flex-direction:column;gap:12px;margin-top:12px">${isian('Pertanyaan (English)', '[Question]')}${areaTeks('Jawaban (English)', '[Answer]', 90)}</div></div><div>${tombol('Simpan')}</div></div>`),
  ].join('\n'),
})

// 8. To-do bidang
const todoBaris = (st, sudah) => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #F1F2F5;font-size:14px"><span style="flex:1;display:flex;align-items:center;gap:12px;min-height:44px"><span style="display:inline-block;width:20px;height:20px;box-sizing:border-box;border:2px solid #1E40AF;border-radius:4px;background:${sudah ? '#1E40AF' : '#FFFFFF'}"></span><span style="${sudah ? 'color:#4A5160;text-decoration:line-through' : 'font-weight:600'}">${st}</span></span><span style="font-size:12px;color:#4A5160">PIC: [Nama] · Tenggat [Tanggal]</span><span style="font-weight:700;color:#A3162B">Hapus</span></div>`
halaman({
  file: 'TodoBidang.dc.html', title: 'To-do bidang', tinggi: 1000, panel: 'Panel pengurus', aktifHref: 'TodoBidang.dc.html', aktifLabel: 'To-do bidang',
  main: [
    judul('To-do bidang', 'Tugas bidang dengan PIC dan tenggat. Sekretaris Umum dan Bendahara mengelola; pengurus lain dan Ketua Umum hanya melihat.'),
    kartu(`<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px"><h3 style="margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:18px">To-do [Nama bidang]</h3>${lencana('[n]/[n] selesai', 'gray')}</div>${todoBaris('[Tugas yang belum selesai]', false)}${todoBaris('[Tugas yang belum selesai]', false)}${todoBaris('[Tugas yang sudah selesai]', true)}<div style="display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:12px;margin-top:16px"><span style="display:flex;align-items:center;min-height:44px;padding:0 12px;border:1px solid #9AA1B0;border-radius:10px;color:#4A5160">Tugas baru</span><span style="display:flex;align-items:center;min-height:44px;padding:0 12px;border:1px solid #9AA1B0;border-radius:10px;color:#4A5160">PIC</span><span style="display:flex;align-items:center;min-height:44px;padding:0 12px;border:1px solid #9AA1B0;border-radius:10px;color:#4A5160">[Tenggat]</span>${tombol('Tambah')}</div><p style="margin:12px 0 0;font-size:12px;color:#4A5160">Untuk pengurus yang hanya melihat, kotak centang nonaktif dan form tambah serta tombol Hapus tidak tampil.</p>`),
  ].join('\n'),
})
