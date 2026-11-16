# Daftar periksa peramban, Portal HMSI (v3)

Menggantikan versi sebelumnya. Jalankan `npm run dev` (atau server produksi), lalu buka <http://localhost:5173>.
Uji di dua lebar: desktop (1280 px) dan ponsel (DevTools, 390 px). Tandai tiap baris **Lulus** atau **Gagal**.
Untuk yang gagal, catat apa yang kamu klik dan apa yang muncul.

Persiapan akun uji (buat sekali, kata sandi bebas): satu admin (dari `ADMIN_EMAIL` di `server/.env`), pengurus **Budi** (bidang Kominfo, tanpa jabatan), pengurus **Sari** (bidang Humas, tanpa jabatan), pengurus **Seka** (jabatan Sekretaris Umum), **Bend** (Bendahara), **Ketu** (Ketua Umum), satu **Pembina**, satu **Kaprodi**. Jabatan diberikan admin saat menyetujui akun.

Tanpa SMTP, email tidak terkirim sungguhan; isinya tercetak di jendela terminal server. Pantau terminal itu pada bagian H.

## A. Mahasiswa umum (tanpa login)

1. Landing terbuka. Berita, Agenda, Profil, Pemilihan, Kewirausahaan, Partnership tampil. Tidak ada geser samping di ponsel.
2. Navbar desktop satu baris. Menu "Lainnya" terbuka, berisi Program Kerja, Galeri, Prestasi, Transparansi Dana, Publikasi, dan menutup dengan Escape serta setelah pindah halaman. Di ponsel, tombol menu memuat semua tautan.
3. Banner pengumuman di landing menampilkan pengumuman aktif dan tautannya membuka halaman Pengumuman. Pengumuman yang kedaluwarsa atau draf tidak tampil.
4. Klik Daftar pada agenda berstatus "dibuka". Isi nama, NIM, email, kirim. Muncul "Pendaftaran berhasil". Daftar lagi dengan NIM sama: muncul "NIM ini sudah terdaftar". Email "abc": pesan jelas, bukan layar kosong.
5. Klik "Ajukan kerja sama", isi lengkap, kirim. Muncul ucapan terima kasih.
6. Berita: buka daftar, buka satu berita, tombol kembali berfungsi. Pencarian (/cari) menemukan berita yang judulnya kamu ketik.
7. Program Kerja (/program-kerja): pilih periode, daftar muncul dengan status ringkas. Proker berstatus draf tidak tampil.
8. Transparansi Dana: daftar penggalangan dana dengan total terkumpul dan terpakai. Buka rincian: pemasukan dan pengeluaran tampil, nama donatur yang disembunyikan tampil sebagai anonim, info rekening hilang bila penggalangan sudah selesai.
9. Open Recruitment (/rekrutmen): saat dibuka ada formulir **di halaman itu** (tombol "Daftar sekarang" tidak lagi membuka tab baru). Isi dan kirim, muncul konfirmasi. Daftar lagi dengan NIM sama: ditolak dengan pesan jelas. Saat ditutup, formulir tidak ada. Setelah hasil diumumkan, cek status pakai NIM (bila fitur ini ada di halaman) menunjukkan diterima atau tidak.
10. Publikasi (/publikasi): daftar karya tampil dengan jenis, tahun, penulis, kata kunci. Cari judul, penulis, atau kata kunci: daftar menyaring dan jumlah hasil diumumkan. Saring jenis dan tahun. Kata acak: muncul pesan "Tidak ada publikasi yang cocok" dan "Hapus saringan" mengembalikan daftar. Abstrak panjang punya tombol "Baca abstrak lengkap". Tautan membuka tab baru. Draf tidak tampil.
11. Galeri, BILAS (kirim aspirasi), Prestasi: halaman terbuka, kirim aspirasi berhasil, tidak ada galat di tampilan.
12. Tekan Tab berulang di landing. Fokus terlihat jelas dan urutannya wajar.

## B. Pengurus (Budi, tanpa jabatan)

1. Daftar akun baru: menunggu persetujuan Admin dan belum bisa masuk. Setelah disetujui, bisa masuk.
2. Menu dashboard berisi Proposal, Program kerja, Berita acara, Arsip, Notulensi, Berita, Pengumuman, Agenda, Profil HMSI, Struktur, Pemilihan Ketum, Sponsor dan mitra, Ajuan kerja sama, Galeri, BILAS, Prestasi, Publikasi, Open Recruitment, Pendaftar rekrutmen, Kewirausahaan, Penggalangan dana. **Tidak ada** "Pemeriksaan proposal" (karena tanpa jabatan).
3. Proposal: ajukan dengan tanggal kurang dari satu bulan. Ditolak dengan pesan jelas. Penanggung jawab satu huruf: ditolak.
4. Proposal: tanggal sah dan berkas PDF, lalu "Kirim untuk diperiksa". Status Menunggu. Stepper menunjukkan Sekretaris Umum sebagai tahap aktif.
5. Setelah dikembalikan: baca catatan (diberi label pemeriksa yang mengembalikan), ganti berkas, ajukan kembali. Proposal kembali ke tahap yang mengembalikan, bukan mulai dari awal.
6. Daftar proposal menunjukkan "Di tahap ..." atau "Dikembalikan oleh ..." di bawah status.
7. Program kerja: tambah rencana untuk bidangmu, hubungkan ke proposal. Status ikut berubah mengikuti proposal. Rencana bidang lain tidak bisa diubah.
8. Pengumuman: buat, atur tanggal tayang dan berakhir, cek banner di landing, sembunyikan, cek hilang.
9. Berita: draf, terbitkan, cek di landing, sembunyikan, hapus.
10. Agenda: kuota 2, daftarkan 2 mahasiswa, yang ketiga ditolak (penuh). Buka pendaftar, tandai hadir, unduh CSV, buka di Excel (sel yang diawali `=` tidak dieksekusi).
11. Open Recruitment: atur periode dan tombol terima pendaftar. Di "Pendaftar rekrutmen": cari, saring, ubah status seleksi dan catatan, unduh CSV. Umumkan hasil saat masih ada yang belum diputuskan: ditolak dengan pesan. Setelah diumumkan, keputusan terkunci.
12. Penggalangan dana: buat kampanye (draf tidak tampil publik), catat pemasukan dan pengeluaran, tandai donatur anonim, publikasikan lalu cek total di halaman publik.
13. Sponsor dan mitra: logo PNG tampil di landing. Unggah .svg atau .exe: ditolak.
14. Publikasi: buat dengan tautan https dan abstrak panjang, tampil di /publikasi. Isi tautan tanpa https:// atau pakai `javascript:`: ditolak dengan pesan jelas. Kata kunci lebih dari 8: ditolak. Unggah PDF lalu cek di /publikasi: tombol "Unduh dokumen (PDF)" berfungsi dan file terunduh utuh. Unggah berkas .exe: ditolak dengan pesan jelas dan data tetap tersimpan tanpa salinan ganda. Hapus dokumen: tombol unduh hilang dari publik. Sembunyikan: hilang dari publik. Hapus: ada konfirmasi. Berita acara: pilih luaran Publikasi atau Karya, muncul pilihan "Hubungkan ke publikasi"; memilih mengisi judul dan tautan luaran; mengganti luaran ke jenis lain menyembunyikan pilihan. Setelah ditandai lengkap, kartu di /publikasi menyebut "Luaran kegiatan: ..." dan arsip berita acara menampilkan "Terhubung ke publikasi". Berita acara yang masih draf tidak memunculkan nama kegiatan di publik. Kaprodi tidak bisa membuka halaman kelola.
15. Kewirausahaan, Struktur, Profil HMSI, Pemilihan Ketum (3 tahap dengan tanggal lampau, hari ini, mendatang: tanda "Selesai", "Sedang berlangsung", "Akan datang" benar), Ajuan kerja sama (Dihubungi lalu Selesai): berfungsi dan tampil di landing.

## C. Pemeriksa berjenjang (Seka, Bend, Ketu, Pembina)

Gunakan satu proposal dari Budi yang baru dikirim.

1. Seka: menu "Pemeriksaan proposal" ada, sidebar menulis "Pengurus · Sekretaris Umum". Tab "Giliran saya (n)" berisi proposal itu. Seka bisa melihat proposal bidang lain.
2. Bend, Ketu, dan Pembina: proposal **belum** ada di "Giliran saya" dan tidak ada panel keputusan. Tab "Semua" menampilkannya dengan label tahap.
3. Seka: kembalikan tanpa catatan, ditolak. Kembalikan dengan catatan: status Perlu revisi. Budi ajukan kembali: proposal kembali ke Seka.
4. Seka setujui: muncul "diteruskan ke tahap berikutnya", panel hilang, riwayat mencatat "Disetujui dan diteruskan · Sekretaris Umum". Proposal pindah ke Bendahara, lalu Ketua Umum, lalu Pembina.
5. Pembina setujui: status Disetujui. Setujui dua kali dari dua tab: yang kedua ditolak dengan pesan "sudah diputuskan".
6. Budi (pengusul) tidak bisa memutuskan proposalnya sendiri. Sari (Humas, tanpa jabatan) tidak bisa membuka proposal Kominfo.
7. Seka mengajukan proposal sendiri: tahap Sekretaris Umum dilewati (stepper menandai "dilewati", riwayat mencatat alasannya) dan proposal langsung ke Bendahara.
8. Admin mencabut jabatan Bend lalu Budi mengirim proposal baru: tahap Bendahara dilewati.
9. Lembar pengesahan: memuat nama Sekretaris Umum, Bendahara, Ketua Umum, dan Pembina yang benar-benar menyetujui. Cetak (Ctrl+P): menu samping tidak ikut. Di ponsel, nama tanda tangan tidak bertumpuk.

## D. Kaprodi

1. Hanya baca. Tidak ada tombol setujui atau kembalikan.
2. Ringkasan menunggu, revisi, disetujui sesuai kenyataan. Catatan: kini "Menunggu" berarti sedang dalam pemeriksaan berjenjang.
3. Rencana proker menampilkan status rinci dan draf (baca saja).

## E. Admin

1. Persetujuan akun: setujui dan tolak berfungsi, penolakan wajib alasan.
2. Pilih peran Pengurus: muncul "Jabatan pemeriksa proposal". Ganti ke peran lain: pilihan jabatan hilang.
3. Tab "Disetujui", pilih seseorang, ubah jabatan, "Simpan perubahan peran". Pesan "Peran ... diubah menjadi Pengurus · ...". Orang itu langsung mendapat atau kehilangan menu pemeriksaan tanpa perlu keluar-masuk (muat ulang halaman cukup).

## F. Keamanan dasar

1. Buka /dashboard/pengurus tanpa login: dialihkan ke halaman masuk.
2. Masuk sebagai Kaprodi, buka /dashboard/pengurus/berita: tidak boleh mengelola.
3. Masuk sebagai Budi (tanpa jabatan), buka /dashboard/pemeriksaan: dialihkan kembali ke Proposal.
4. Logout lalu tekan Back: data dashboard tidak tampil.
5. Salah kata sandi lebih dari 30 kali dalam 15 menit: muncul pembatasan. (Setelah ini, tunggu 15 menit atau mulai ulang server sebelum lanjut menguji.)

## G. Email proposal (lihat terminal server)

1. Budi kirim proposal: muncul email contoh ke Seka. Seka setujui: email ke Bend. Berlanjut ke Ketu dan Pembina.
2. Dikembalikan: email ke Budi berisi nama pemeriksa dan catatan. Disetujui Pembina: email ke Budi.
3. Budi tidak menerima email giliran untuk proposalnya sendiri.
4. Lama menunggu: antrean dan daftar pengusul menampilkan "Menunggu N hari" (abu-abu, tanpa tanda merah) dan yang paling lama ada di atas; detail proposal punya lencana lama menunggu. Tidak ada email pengingat karena fitur itu mati bawaan (tidak ada batasan pemeriksaan). Untuk mencoba pengingat: isi `PROPOSAL_REMINDER_DAYS=1` di `server/.env`, mundurkan tanggal peristiwa proposal di database, lalu mulai ulang server dan lihat terminal dalam 30 detik; tanda merah "(melewati batas)" ikut muncul.

## H. Yang perlu diamati untuk penelitian UI/UX

- Berapa klik dari landing sampai terdaftar di kegiatan dan di open recruitment.
- Apakah pengurus paham beda "Simpan draf", "Tampilkan di situs", dan "Sembunyikan" tanpa dijelaskan.
- Menu pengurus kini berisi 21 butir: apakah terlalu panjang, dan apakah perlu dikelompokkan.
- Apakah pemeriksa paham harus menunggu giliran, dan apakah label "Di tahap ..." cukup jelas bagi pengusul.
- Apakah pesan galat bisa dipahami orang yang tidak teknis.
- Apakah admin memahami istilah "jabatan pemeriksa" tanpa penjelasan lisan.
