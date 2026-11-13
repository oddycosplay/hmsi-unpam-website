# Daftar periksa peramban, Portal HMSI

Jalankan `npm run dev`, buka http://localhost:5173. Uji di dua lebar: desktop dan ponsel (DevTools, 390 px).
Tandai tiap baris Lulus atau Gagal. Untuk yang gagal, catat apa yang kamu klik dan apa yang muncul.

## A. Mahasiswa umum (tanpa login)
1. Landing terbuka. Bagian Berita, Agenda, Profil, Pemilihan, Kewirausahaan, Partnership tampil. Tidak ada geser samping di ponsel.
2. Klik Daftar pada agenda berstatus "dibuka". Isi nama, NIM, email, lalu kirim. Muncul "Pendaftaran berhasil".
3. Daftar lagi dengan NIM yang sama. Muncul pesan "NIM ini sudah terdaftar".
4. Isi email salah ("abc"). Muncul pesan yang jelas, bukan layar kosong.
5. Klik "Ajukan kerja sama", isi lengkap, kirim. Muncul ucapan terima kasih.
6. Buka Berita, lalu satu berita. Halaman baca terbuka dan tombol kembali berfungsi.
7. Tekan Tab berulang kali di landing. Fokus terlihat jelas dan urutannya wajar.

## B. Pengurus
1. Daftar akun baru lewat halaman daftar. Akun menunggu persetujuan Admin dan belum bisa masuk.
2. Masuk setelah disetujui. Menu: Proposal, Berita acara, Berita, Agenda, Profil HMSI, Struktur pengurus, Pemilihan Ketum, Sponsor dan mitra, Ajuan kerja sama, Kewirausahaan.
3. Proposal: ajukan baru dengan tanggal kurang dari satu bulan. Harus ditolak dengan pesan jelas.
4. Proposal: ajukan dengan tanggal sah dan berkas PDF, lalu "Kirim ke Pembina". Status menjadi Menunggu.
5. Setelah dikembalikan Pembina: baca catatan, ganti berkas, ajukan kembali.
6. Berita: buat draf, terbitkan, cek di landing, sembunyikan, cek hilang dari landing, hapus.
7. Agenda: buat dengan kuota 2. Daftarkan 2 mahasiswa. Yang ketiga ditolak (penuh).
8. Agenda: buka daftar pendaftar, tandai hadir, unduh CSV, buka di Excel.
9. Sponsor dan mitra: tambah dengan logo PNG. Logo tampil di landing. Coba unggah berkas .svg atau .exe. Harus ditolak.
10. Kewirausahaan: tambah produk dengan harga dan foto. Kosongkan harga. Di landing harga tidak tampil.
11. Ajuan kerja sama: ubah status ke Dihubungi, lalu Selesai.
12. Profil HMSI: isi visi, misi, sejarah, filosofi logo. Simpan dan cek di landing.
13. Struktur pengurus: tambah 3 orang dengan urutan 1, 2, 3. Urutan di landing benar.
14. Pemilihan Ketum: buat 3 tahap. Pilih tanggal mulai di masa lalu, hari ini, dan masa depan. Tanda "Selesai", "Sedang berlangsung", "Akan datang" benar.

## C. Pembina
1. Daftar proposal menampilkan semua proposal yang sudah dikirim, tidak termasuk draf.
2. Buka proposal, unduh berkas.
3. Kembalikan tanpa catatan. Harus ditolak.
4. Kembalikan dengan catatan, lalu setujui versi berikutnya.
5. Setelah disetujui, buka lembar pengesahan dan cetak (Ctrl+P). Menu samping tidak ikut tercetak.

## D. Kaprodi
1. Hanya bisa membaca. Tidak ada tombol setujui atau kembalikan.
2. Ringkasan jumlah menunggu, revisi, disetujui sesuai kenyataan.

## E. Admin
1. Daftar persetujuan akun muncul. Setujui dan tolak berfungsi.
2. Ubah peran seseorang. Orang itu langsung kehilangan atau mendapat akses tanpa harus keluar-masuk.

## F. Keamanan dasar
1. Buka alamat /dashboard/pengurus tanpa login. Dialihkan ke halaman masuk.
2. Masuk sebagai Kaprodi lalu buka /dashboard/pengurus/berita. Tidak boleh bisa mengelola.
3. Logout lalu tekan tombol Back. Data dashboard tidak tampil.
4. Salah kata sandi lebih dari 30 kali dalam 15 menit. Muncul pembatasan.

## G. Yang perlu diamati untuk penelitian UI/UX
- Berapa klik dari landing sampai terdaftar di kegiatan.
- Apakah pengurus paham perbedaan "Simpan draf", "Tampilkan di situs", dan "Sembunyikan" tanpa dijelaskan.
- Apakah menu pengurus yang berisi 10 butir terasa terlalu panjang.
- Apakah pesan galat bisa dipahami orang yang tidak teknis.
