# Matriks Fitur & Modul Fungsional: Portal HMSI UNPAM

Dokumen ini memetakan seluruh modul dan fitur fungsional Portal Web Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang berdasarkan [PRD.md](file:///d:/project%20website/hmsi-portal/docs/PRD.md), [MVP.md](file:///d:/project%20website/hmsi-portal/docs/MVP.md), dan implementasi nyata pada server Express 5 serta antarmuka React + TypeScript.

---

## 1. Inventaris Fitur Global

```mermaid
mindmap
  root((Portal HMSI UNPAM))
    Situs Publik
      Berita & Pengumuman
      Agenda & Pendaftaran
      Profil & Struktur
      Sponsor & Kemitraan
      Etalase Kewirausahaan
      Pencarian Terpadu
      Bilik Aspirasi BILAS
      Galeri & Prestasi
      Repositori Publikasi
      Transparansi Dana
      Open Recruitment & Pemilihan Ketum
      Arsip Publik Kegiatan
    CMS & Kelola Konten
      Kelola Berita & Agenda
      Kelola Profil & Struktur Kepengurusan
      Kelola Galeri & Prestasi
      Kelola Publikasi Ilmiah Mahasiswa
      Kelola Pengumuman Penting
      Kelola Mitra & Kotak Masuk Ajuan
      Validasi Produk Usaha KWH
      Kelola Konten Media Sosial
      Pustaka Aset Media & Kurasi
      Validasi Folder Dokumentasi Kegiatan
    Alur Kerja Internal & Organisasi
      Pengajuan Proposal Berjenjang
      Verifikasi 5 Tahap & Pengesahan Cetak
      Perencanaan Program Kerja Bidang
      Pelaporan Berita Acara & Luaran
      Arsip Dokumen Internal & Notulensi Rapat
      Perekapan Keuangan Kegiatan Bendahara
      Penghimpunan Data Bakat Mahasiswa
      Dashboard Analisis & Pemantauan Kaprodi/Pembina
    Administrasi Akun & Keamanan
      Pendaftaran & Verifikasi Email
      Persetujuan Akun oleh Admin
      Manajemen Jabatan & Peran Pengguna
      Sesi Aman Cookie & Reset Kata Sandi
```

---

## 2. Rincian Fitur Berdasarkan Kode Spesifikasi

### 2.1 Fitur Situs Publik (PUB)

| Kode Fitur | Nama Fitur | Deskripsi Teknis | Hak Akses | Status Implementasi |
| :--- | :--- | :--- | :--- | :--- |
| **PUB-1** | Portal Berita Organisasi | Menampilkan daftar artikel, liputan kegiatan, dan pengumuman dengan pemformatan kaya, gambar sampul, dan kategori. | Publik (Semua) | Selesai |
| **PUB-2** | Agenda Kegiatan | Kalender jadwal kegiatan terstruktur per tanggal dengan informasi lokasi, waktu, kuota, dan status pendaftaran. | Publik (Semua) | Selesai |
| **PUB-3** | Profil & Struktur Organisasi | Halaman visi, misi, sejarah, filosofi logo, dan bagan kepengurusan berurutan per periode kepengurusan. | Publik (Semua) | Selesai |
| **PUB-4** | Sponsor & Kemitraan | Menampilkan daftar mitra resmi, bentuk kerja sama, serta formulir pengajuan kolaborasi publik dengan proteksi *rate limit*. | Publik (Semua) | Selesai |
| **PUB-5** | Etalase Usaha Kewirausahaan | Menampilkan katalog merchandise dan produk HMSI tanpa pemesanan langsung di portal (diarahkan ke tautan WhatsApp/pesan eksternal). | Publik (Semua) | Selesai |
| **PUB-6** | Informasi Pemilihan Calon Ketum | Linimasa tahapan suksesi Ketua Umum dengan kalkulasi fase dinamis (*akan datang*, *berlangsung*, *selesai*) dan daftar kandidat lolos. | Publik (Semua) | Selesai |
| **PUB-7** | Pencarian Terpadu | Pencarian kata kunci pada judul berita, ringkasan, isi, nama kegiatan, lokasi agenda, dan arsip publikasi ilmiah. | Publik (Semua) | Selesai |
| **PUB-8** | Galeri Dokumentasi Kegiatan | Album foto dokumentasi kegiatan berbasis kategori dengan penampil modal *lightbox*. | Publik (Semua) | Selesai |
| **PUB-9** | Bilik Aspirasi Mahasiswa (BILAS) | Form pengiriman saran/keluhan mahasiswa (opsi anonim bawaan). Hanya aspirasi yang telah diberi tanggapan resmi pengurus yang tampil ke publik. | Publik (Semua) | Selesai |
| **PUB-10** | Pendaftaran Kegiatan Online | Formulir pendaftaran seminar/workshop langsung di portal: validasi keunikan NIM, pembatasan kuota, dan informasi rekening untuk kegiatan berbayar. | Publik (Semua) | Selesai |
| **PUB-11** | Pendaftaran Open Recruitment | Portal pendaftaran calon pengurus baru sesuai formasi bidang dan syarat, disertai pengecekan status seleksi mandiri (NIM + email). | Publik (Semua) | Selesai |
| **PUB-12** | Prestasi Mahasiswa | Daftar rekam jejak juara lomba, karya, dan publikasi ilmiah mahasiswa Sistem Informasi per tahun. | Publik (Semua) | Selesai |
| **PUB-13** | Pengumuman Penting | Papan pengumuman dinamis pada beranda dengan penanda *penting/pinned* dan tanggal kedaluwarsa otomatis (*auto-expiry*). | Publik (Semua) | Selesai |
| **PUB-14** | Transparansi Penggalangan Dana | Laporan terbuka kampanye dana sosial/organisasi, mencakup target dana, riwayat mutasi masuk/keluar, dan saldo bersih real-time. | Publik (Semua) | Selesai |
| **PUB-15** | Repositori Publikasi Ilmiah | Daftar karya tulis, jurnal, prosiding mahasiswa lengkap dengan abstrak, kata kunci, tautan DOI/sumber luar, dan opsi unduh dokumen. | Publik (Semua) | Selesai |
| **PUB-16** | Alur Seleksi Berkas & Panel Wawancara | Fitur unggah berkas (CV, portofolio, bukti SKS), pemeriksaan kelengkapan berkas oleh PAO/Admin, dan penilaian wawancara oleh 5 anggota panel. | Publik / Panel | Selesai |
| **PUB-17** | Formulir Kontak Kami | Formulir pengiriman pesan, pertanyaan, dan saran dari pengunjung publik dengan pembatasan laju (*rate limiter*) serta penyimpanan otomatis ke database. | Publik (Semua) | Selesai |

---

### 2.2 Fitur Akun & Keamanan (AKN)

| Kode Fitur | Nama Fitur | Deskripsi Teknis | Hak Akses | Status Implementasi |
| :--- | :--- | :--- | :--- | :--- |
| **AKN-1** | Pendaftaran Akun Pengurus/Dosen | Formulir pendaftaran akun portal dengan pengajuan peran (`pengurus`, `pembina`, `kaprodi`) dan pemilihan bidang organisasi. | Publik Baru | Selesai |
| **AKN-2** | Masuk & Keluar Sesi Aman | Autentikasi berbasis cookie HttpOnly dan token database. Tombol Keluar di sidebar yang langsung menghancurkan sesi di server. | Pengguna Terdaftar | Selesai |
| **AKN-3** | Lupa & Atur Ulang Kata Sandi | Alur reset sandi aman via email menggunakan token acak ter-hash berbatas waktu 1 jam. | Publik Terdaftar | Selesai |
| **AKN-4** | Persetujuan Akun oleh Admin | Panel Administrator untuk memverifikasi akun baru: menyetujui, menolak dengan alasan, atau menyesuaikan peran/bidang/departemen. | Super Admin / Admin | Selesai |
| **AKN-5** | Otorisasi Hak Akses Server-Side | Penjagaan seluruh endpoint API privat menggunakan *middleware* peran, bidang, dan jabatan untuk mencegah manipulasi data. | Sistem Server | Selesai |
| **AKN-6** | Verifikasi Email | Verifikasi kepemilikan alamat email pengguna via tautan verifikasi otomatis saat SMTP aktif. | Pengguna Baru | Selesai |
| **AKN-7** | Alur Pemeriksaan Berjenjang Proposal | Penugasan pemeriksaan proposal secara berurutan sesuai peran dan jabatan pengurus dengan notifikasi antrean otomatis. | Sekum/Bendum/Ketum/Pembina/Kaprodi | Selesai |
| **AKN-8** | Manajemen Akun Anggota Mahasiswa | Pendaftaran langsung akun mahasiswa (`role: 'anggota'`) oleh Admin untuk memberikan akses pengajuan naskah publikasi ilmiah. | Super Admin / Admin | Selesai |
| **AKN-9** | Pemantauan Log Sesi Masuk | Audit log riwayat aktivitas masuk administrator dan pengurus untuk pemantauan keamanan akses. | Super Admin | Selesai |

---

### 2.3 Fitur Proposal & Program Kerja (PRO)

| Kode Fitur | Nama Fitur | Deskripsi Teknis | Hak Akses | Status Implementasi |
| :--- | :--- | :--- | :--- | :--- |
| **PRO-1** | Pengajuan Proposal Baru | Pembuatan draf dan pengunggahan berkas proposal (PDF/DOCX maks. 10 MB). Divalidasi minimal 30 hari sebelum tanggal pelaksanaan. | Pengurus Bidang | Selesai |
| **PRO-2** | Pemeriksaan & Keputusan Berjenjang | Antrean giliran persetujuan proposal: menyetujui (diteruskan), mengembalikan (revisi dengan catatan), atau menolak permanen (oleh Kaprodi). | Pemeriksa Terkait | Selesai |
| **PRO-3** | Revisi & Pengajuan Ulang | Pengusul memperbaiki rincian kegiatan atau mengganti berkas proposal sesuai catatan, lalu mengajukan kembali ke tahap yang mengembalikan. | Pengusul Proposal | Selesai |
| **PRO-4** | Rekam Jejak Audit Peristiwa | Tabel riwayat kronologis lengkap yang mencatat waktu, nama aktor, jenis aksi, dan catatan evaluasi proposal. | Semua Terlibat | Selesai |
| **PRO-5** | Validasi Kalender 30 Hari | Pengecekan otomatis server: tanggal pelaksanaan kegiatan tidak boleh kurang dari 30 hari sejak tanggal pengajuan proposal. | Sistem Server | Selesai |
| **PRO-6** | Lembar Pengesahan Siap Cetak | Halaman cetak resmi dokumen pengesahan kegiatan yang memuat data kegiatan, nama, dan paraf digital seluruh pemeriksa setelah disetujui Kaprodi. | Pengurus/Pembina/Kaprodi | Selesai |
| **PRO-7** | Integrasi Jadwal Program Kerja | Kegiatan proposal yang telah disetujui otomatis terhubung dengan status jadwal program kerja organisasi. | Pengurus/Pembina/Kaprodi | Selesai |
| **PRO-8** | Pemantauan Baca-Saja Kaprodi | Dashboard khusus Ketua Program Studi untuk memantau seluruh program kerja dan progres kegiatan tahun berjalan tanpa harus bertatap muka. | Kaprodi / Pembina | Selesai |
| **PRO-9** | Perencanaan Program Kerja (Proker) | Penyusunan draf target program kerja per periode dan per bidang, dapat ditautkan ke ID proposal bersangkutan. | Pengurus Bidang | Selesai |
| **PRO-10** | Unggah Template Lembar Pengesahan | Fitur unggah berkas template format resmi (kop surat, format tanda tangan) oleh Pembina atau Kaprodi untuk diunduh seluruh pengurus. | Pembina / Kaprodi | Selesai |
| **PRO-11** | Validasi Akhir Kaprodi | Tahapan akhir persetujuan proposal: Kaprodi memvalidasi kelayakan akademik dan kepatuhan aturan universitas sebelum lembar pengesahan diterbitkan. | Kaprodi | Selesai |
| **PRO-12** | Penghimpunan Data Bakat Mahasiswa | Ekstraksi otomatis data mahasiswa unik (NIM, nama, email) yang mendaftar pada agenda kegiatan berlabel minat/bakat, disertai unduhan CSV. | Minat dan Bakat / Admin | Selesai |
| **PRO-13** | Hak Eksklusif Workshop/Seminar PA | Pembatasan server: proposal berjenis `workshop_seminar` secara eksklusif hanya dapat dibuat dan diajukan oleh akun dari Bidang PA. | Bidang PA | Selesai |
| **PRO-14** | Laporan Berkala Kaprodi & Pembina | Rekapitulasi analitis berkala per periode kepengurusan atau per bulan: ringkasan status proposal, realisasi biaya, capaian luaran, dan rincian per bidang. | Kaprodi / Pembina | Selesai |
| **PRO-15** | Arsip Kegiatan Terlaksana Publik | Halaman publik `/arsip` yang menyajikan ringkasan kegiatan dan luaran berita acara yang telah lengkap tanpa membuka data sensitif anggaran internal. | Publik (Semua) | Selesai |

---

### 2.4 Fitur Berita Acara & Keuangan (BA & KEU)

| Kode Fitur | Nama Fitur | Deskripsi Teknis | Hak Akses | Status Implementasi |
| :--- | :--- | :--- | :--- | :--- |
| **BA-1** | Pengisian Berita Acara Kegiatan | Formulir pelaporan pascakegiatan yang terikat ke proposal yang telah disetujui: jumlah riil peserta, ringkasan, luaran, dan total biaya. | Pengurus Pengusul | Selesai |
| **BA-2** | Kategori Luaran Berita Acara | Klasifikasi jenis luaran kegiatan: berita, artikel opini, prestasi lomba, karya mahasiswa, publikasi ilmiah, atau tanpa luaran. | Pengurus Pengusul | Selesai |
| **BA-3** | Arsip Berita Acara Terpadu | Panel pencarian, penyaringan bidang, dan unduh data rekapitulasi arsip berita acara dalam format file CSV. | Pengurus/Pembina/Kaprodi | Selesai |
| **BA-4** | Manajemen Berkas Dokumen & LPJ | Repositori dokumen pendukung, LPJ, dan notulensi (PDF/DOCX) dengan pembatasan hak akses internal atau pengurus. | Pengurus / Pembina | Selesai |
| **BA-5** | Notulensi Rapat & Tindak Lanjut | Pencatatan notula rapat organisasi lengkap dengan daftar hadir, pokok bahasan, keputusan, dan butir tugas tindak lanjut berserta penanggung jawab. | Pengurus / Pembina | Selesai |
| **BA-6** | Pengiriman Folder Dokumentasi | Setiap bidang pelaksana wajib mengirimkan satu tautan folder penyimpanan dokumentasi dengan format standar nama per kegiatan. | Seluruh Bidang Pengurus | Selesai |
| **KEU-1** | Validasi Tanda Lunas Peserta | Otorisasi eksklusif Bendahara: menandai status lunas peserta kegiatan berbayar secara manual di sistem. | Jabatan Bendahara | Selesai |
| **KEU-2** | Rekapitulasi Pemasukan Kegiatan | Pemantauan pemasukan kas kegiatan yang dihitung otomatis dari (jumlah peserta lunas × tarif tiket pendaftaran). | Jabatan Bendahara | Selesai |
| **KEU-3** | Pencatatan Pengeluaran Kegiatan | Buku catatan pos pengeluaran riil per kegiatan dan kalkulasi saldo akhir (pemasukan - pengeluaran). | Jabatan Bendahara | Selesai |

---

### 2.5 Fitur Pengelolaan Konten (CMS)

| Kode Fitur | Nama Fitur | Deskripsi Teknis | Hak Akses | Status Implementasi |
| :--- | :--- | :--- | :--- | :--- |
| **CMS-1** | Isolasi Akses CMS Menurut Bidang | Seluruh rute `/api/kelola/*` dijaga ketat di tingkat server berdasarkan bidang akun pengurus yang berwenang. | Pengurus Terkait | Selesai |
| **CMS-2** | Manajemen Konten Mandiri (CRUD) | Kemampuan pengurus menambah, memperbarui, dan menghapus konten website tanpa menyentuh kode program. | Pengurus Bidang Berwenang | Selesai |
| **CMS-3** | Publikasi Dinamis Instan | Seluruh pembaruan konten di CMS langsung tercermin pada antarmuka publik secara real-time melalui REST API. | Pengurus / Publik | Selesai |
| **CMS-4** | Manajemen Status Draf / Terbit | Fitur penjadwalan status visibilitas konten (konten draf tidak akan bocor ke hasil pencarian atau antarmuka publik). | Pengurus Bidang | Selesai |
| **CMS-5** | Pengunggahan Media & Gambar Aman | Validasi tipe berkas (MIME inspection) dan pembatasan ukuran berkas unggahan logo mitra, gambar produk, dan foto galeri. | Pengurus Bidang | Selesai |
| **CMS-6** | Kotak Masuk Permohonan & Unduh CSV | Tabel pengelola pesan masuk ajuan kerja sama, aspirasi mahasiswa, dan daftar peserta pendaftar disertai ekspor CSV. | Pengurus Berwenang | Selesai |
| **CMS-7** | Hak Kelola Spesifik HUMINKOM/PAO/KWH | HUMINKOM mengelola web/media, PAO mengelola rekrutmen/pemilihan, KWH mengelola produk usaha organisasi. | HUMINKOM, PAO, KWH | Selesai |
| **CMS-8** | Alur Validasi Perubahan Produk KWH | Permintaan ubah/hapus produk oleh KWH harus diverifikasi dan disetujui oleh HUMINKOM sebelum aktif di etalase. | KWH (Ajukan) & HUMINKOM (Validasi) | Selesai |
| **CMS-9** | Manajemen Konten Media Sosial | Perencanaan kalender konten media sosial (Instagram, TikTok, YouTube), pencatatan draf narasi, dan tautan ke agenda/berita. | Bidang HUMINKOM | Selesai |
| **CMS-10** | Validasi Folder Dokumentasi HUMINKOM | Panel daftar periksa validasi folder kegiatan: verifikasi kelengkapan foto, video, presensi, berita acara, dan persetujuan etika wajah. | Bidang HUMINKOM | Selesai |
| **CMS-11** | Pustaka Aset Media & Kurasi | Manajemen arsip foto resolusi tinggi, logo resmi organisasi, dan berkas desain dengan tingkatan akses (publik, internal, terbatas bidang). | Bidang HUMINKOM | Selesai |
| **CMS-12** | Dashboard Berbasis Peran & Bidang | Tampilan ruang kerja dashboard personal yang menyesuaikan menu navigasi dengan tugas bidang pengurus yang sedang masuk. | Seluruh Pengurus | Selesai |
| **CMS-13** | Manajemen Tugas To-Do Per Bidang | Pengelolaan butir daftar tugas per bidang: penambahan dan pengaturan tenggat oleh Sekum/Bendum, serta pemantauan oleh fungsionaris. | Sekum & Bendahara (Kelola) / Pengurus (Baca) | Selesai |
| **CMS-14** | Kotak Masuk Pesan Kontak Publik | Pengelolaan pesan masuk dari formulir kontak: peninjauan isi, pembaruan status tindak lanjut (`baru`, `dibaca`, `dibalas`). | Seluruh Pengurus | Selesai |
| **CMS-15** | Kalender Program Kerja Kaprodi | Tampilan visual kalender pelaksanaan proker seluruh bidang sepanjang tahun berjalan khusus untuk pemantauan pimpinan Prodi. | Kaprodi / Pembina | Selesai |
