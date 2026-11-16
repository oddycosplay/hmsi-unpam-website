# Rencana Tugas & Status Eksekusi Proyek: Portal HMSI UNPAM

Dokumen ini memetakan seluruh paket pekerjaan (*work packages*), pembagian fase, status pencapaian tugas, dan kriteria penyelesaian (*Definition of Done*) pembangunan Portal Web Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang.

---

## 1. Ikhtisar Kemajuan Proyek

```mermaid
pie title Status Pelaksanaan Tugas Proyek Portal HMSI
    "Selesai & Terverifikasi" : 48
    "Siap Deploy / Pemeliharaan" : 4
    "Belum Ditentukan pada Requirement" : 0
```

| Fase Proyek | Fokus Pekerjaan | Target | Status |
| :--- | :--- | :--- | :--- |
| **Fase 1 (MVP)** | Fitur skor urgensi 5, alur proposal 5 tahap, CMS dasar, registrasi & autentikasi | Rilis Awal | **SELESAI (100%)** |
| **Fase 2 (Rilis 2)** | Perencanaan proker, berita acara terpadu, arsip publik, pengelolaan pendaftar agenda | Rilis Menengah | **SELESAI (100%)** |
| **Fase 3 (Rilis 3)** | Laporan berkala Kaprodi, data bakat, keuangan Bendahara, validasi produk KWH, publikasi ilmiah | Rilis Penuh | **SELESAI (100%)** |
| **Fase 4 (Penyempurnaan)** | Panel pewawancara 5 peran, validasi folder dokumentasi, pustaka aset media, sosmed, optimasi build | Rilis Mutakhir | **SELESAI (100%)** |

---

## 2. Rincian Matriks Tugas & *Work Breakdown Structure* (WBS)

### 2.1 Fase 1: Fondasi Sistem, Autentikasi, & Alur Inti Proposal (MVP)

- [x] **TSK-01 (Database Engine)**: Inisialisasi basis data SQLite dengan `better-sqlite3`, penegakan *foreign keys*, dan mode `WAL`.
- [x] **TSK-02 (Sistem Akun)**: Implementasi pendaftaran akun (`/api/auth/register`), alur persetujuan Admin (`/api/admin/profiles/:id/decide`), dan *hashing* kata sandi bcrypt.
- [x] **TSK-03 (Manajemen Sesi)**: Pengamanan sesi berbasis cookie `httpOnly`, pembuatan tabel token, dan logika keluar (*logout*) yang menghapus sesi server.
- [x] **TSK-04 (Alur Reset Sandi)**: Pembuatan tautan reset kata sandi berbatas waktu via email dan verifikasi token acak SHA-256.
- [x] **TSK-05 (Proposal Multi-Tahap)**: Implementasi tabel `proposals` dan `proposal_events` untuk mencatat siklus: draf -> dikirim -> diperiksa -> revisi -> disetujui.
- [x] **TSK-06 (Pemeriksaan Berjenjang)**: Logika giliran persetujuan beruntun: Sekretaris Umum -> Bendahara Umum -> Ketua Umum -> Pembina.
- [x] **TSK-07 (Validasi Tanggal Proposal)**: Penegakan aturan pengajuan minimal 30 hari sebelum pelaksanaan kegiatan di sisi server.
- [x] **TSK-08 (Lembar Pengesahan Cetak)**: Halaman dokumen pengesahan kegiatan siap cetak dengan daftar tanda tangan digital seluruh pemeriksa.
- [x] **TSK-09 (CMS Berita & Agenda)**: CRUD berita dan agenda dengan status draf/terbit dan isolasi akses ke Bidang HUMINKOM.
- [x] **TSK-10 (Situs Publik Utama)**: Landing page responsif (desktop & mobile) untuk berita, agenda, profil, mitra, dan etalase usaha.

---

### 2.2 Fase 2: Program Kerja, Berita Acara, & Pengelolaan Pendaftar (Rilis 2)

- [x] **TSK-11 (Perencanaan Proker)**: Pembuatan modul proker per bidang dan per periode, dengan opsi penautan ke ID proposal terkait.
- [x] **TSK-12 (Formulir Berita Acara)**: Pembuatan tabel `berita_acara` terikat ke proposal disetujui untuk pelaporan peserta, biaya riil, dan luaran.
- [x] **TSK-13 (Arsip Publik Kegiatan)**: Halaman publik `/arsip` yang menampilkan kegiatan terlaksana yang berita acaranya lengkap tanpa data anggaran sensitif.
- [x] **TSK-14 (Pendaftaran Agenda Online)**: Form pendaftaran publik pada agenda kegiatan dengan validasi keunikan NIM dan pembatasan kuota.
- [x] **TSK-15 (Presensi Kegiatan)**: Fitur absensi kehadiran peserta oleh pengurus di hari pelaksanaan acara.
- [x] **TSK-16 (Kemitraan & Sponsor)**: Pengelolaan direktori logo mitra dan kotak masuk permohonan kerja sama dari pihak luar.
- [x] **TSK-17 (Pencarian Terpadu)**: Endpoint `/api/cari` untuk menelusuri berita, agenda kegiatan, dan arsip publikasi ilmiah.
- [x] **TSK-18 (Bilik Aspirasi BILAS)**: Formulir aspirasi anonim mahasiswa dan mekanisme penayangan resmi hanya setelah ditanggapi pengurus.
- [x] **TSK-19 (Galeri Dokumentasi)**: Manajemen album kegiatan dan pengunggahan berkas foto dokumentasi dengan penampil modal *lightbox*.
- [x] **TSK-20 (Notulensi Rapat Internal)**: Pencatatan notula rapat antar-bidang beserta pembagian tugas penanggung jawab dan tenggat waktu.

---

### 2.3 Fase 3: Validasi Kaprodi, Keuangan, & Fitur Khusus Bidang (Rilis 3)

- [x] **TSK-21 (Validasi Akhir Kaprodi)**: Integrasi tahap ke-5 proposal: Kaprodi memvalidasi akhir, mengembalikan untuk revisi, atau menolak permanen.
- [x] **TSK-22 (Hak Eksklusif PA)**: Penegakan aturan server bahwa proposal bertipe `workshop_seminar` hanya dapat diajukan oleh akun Bidang PA.
- [x] **TSK-23 (Perekapan Keuangan Bendahara)**: Otorisasi tanda lunas pendaftaran berbayar hanya oleh Bendahara, serta pencatatan pos pengeluaran riil per agenda.
- [x] **TSK-24 (Data Bakat Mahasiswa)**: Pemberian label bakat pada agenda dan ekstraksi otomatis data mahasiswa berbakat untuk Bidang Minat dan Bakat.
- [x] **TSK-25 (Alur Perubahan Produk KWH)**: Pengajuan ubah/hapus produk oleh KWH yang wajib disetujui atau ditolak dengan catatan oleh HUMINKOM.
- [x] **TSK-26 (Laporan Berkala Eksekutif)**: Penyusunan laporan analitis berkala siap cetak untuk Pembina dan Kaprodi per periode/bulan.
- [x] **TSK-27 (Repositori Publikasi Ilmiah)**: Manajemen karya ilmiah mahasiswa (jurnal, artikel, prosiding) dengan opsi unggah dokumen PDF/DOCX.
- [x] **TSK-28 (Transparansi Dana Sosial)**: Kampanye penggalangan dana sosial terbuka dengan mutasi pemasukan/pengeluaran dan saldo *real-time*.
- [x] **TSK-29 (Pengumuman Pinned/Berbatas Waktu)**: Manajemen pengumuman penting dengan tanggal kedaluwarsa otomatis dan banner beranda dinamis.
- [x] **TSK-30 (Template Dokumen Pengesahan)**: Fitur unggah berkas template format resmi pengesahan oleh Pembina atau Kaprodi.

---

### 2.4 Fase 4: Rekrutmen Lanjutan, Kurasi Media, & Optimasi Lingkungan

- [x] **TSK-31 (Alur Berkas Open Recruitment)**: Penambahan kolom berkas (CV, portofolio, nilai SKS) dan verifikasi kelengkapan berkas oleh PAO/Admin.
- [x] **TSK-32 (Panel Pewawancara 5 Peran)**: Penilaian independen kelulusan wawancara oleh Ketua Umum, Sekum, Bendahara, Kabid PAO, dan Wakabid PAO.
- [x] **TSK-33 (Pengecekan Mandiri Rekrutmen)**: Antarmuka pelamar memeriksa status seleksi dan membaca catatan revisi berkas via NIM dan Email.
- [x] **TSK-34 (Pemilihan Calon Ketua Umum)**: Pengelolaan linimasa suksesi, pendaftaran kandidat, verifikasi berkas, dan wawancara panel.
- [x] **TSK-35 (Folder Dokumentasi Kegiatan)**: Standarisasi format pengiriman folder dokumentasi `[Bidang]_[Kegiatan]_[Tanggal]` oleh seluruh bidang.
- [x] **TSK-36 (Validasi Folder HUMINKOM)**: Panel daftar periksa validasi folder kegiatan (kualitas foto, video, presensi, berita acara, izin wajah).
- [x] **TSK-37 (Pustaka Aset Media & Kurasi)**: Manajemen inventaris berkas media dengan penandaan hak akses (publik, internal, terbatas bidang).
- [x] **TSK-38 (Permintaan Aset Desain)**: Modul pengajuan kebutuhan aset desain dari bidang lain ke tim kreatif HUMINKOM.
- [x] **TSK-39 (Kalender Media Sosial)**: Pencatatan draf konten, jadwal posting multi-platform (Instagram, TikTok, YouTube), dan penautan ke agenda.
- [x] **TSK-40 (Penyelarasan Struktur 2026-2027)**: Penambahan kolom departemen pada profil pengguna dan struktur pengurus per periode.
- [x] **TSK-41 (Optimasi Kompilasi Tailwind & Vite)**: Optimasi pemindaian direktori bundler Vite dan konfigurasi Tailwind CSS v4, memangkas waktu build menjadi 0.82s.
- [x] **TSK-42 (Pembersihan Linter & Diagnostik)**: Perbaikan kompatibilitas CSS Safari, pembersihan CSS inline, dan pemenuhan standar Markdownlint.

---

## 3. Kriteria Penyelesaian (*Definition of Done*)

Sebuah tugas dinyatakan selesai (*Done*) apabila memenuhi ketentuan berikut:

1. **Sinkronisasi Arsitektur**: Alur basis data, logika API, otorisasi server, dan antarmuka pengguna berada dalam kondisi sinkron tanpa *mismatch* tipe data.
2. **Keamanan Server**: Tidak mengandalkan penyembunyian tombol di antarmuka; seluruh aturan bisnis divalidasi oleh *middleware* Express.
3. **Bebas Galat Kompilasi**: Lolos pengujian tipe data TypeScript (`tsc --noEmit`) dan kompilasi bundel aset Vite (`vite build`) dengan kode keluar `0`.
4. **Pencegahan Data Korup**: Operasi mutasi kritis (migrasi, persetujuan proposal, mutasi dana) dilindungi oleh transaksi basis data atomik.
