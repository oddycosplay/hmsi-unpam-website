# Rekam Jejak Keputusan Arsitektur: Portal HMSI UNPAM

Dokumen ini mencatat seluruh *Architecture Decision Records* (ADR) serta keputusan teknis utama yang diambil selama proses analisis kebutuhan, perancangan, dan implementasi sistem Portal Web Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang.

---

## Ringkasan Log Keputusan (ADR Index)

| ID ADR | Tanggal | Topik Keputusan | Status | Dampak Arsitektur |
| :--- | :--- | :--- | :--- | :--- |
| **ADR-001** | 2026-10-20 | Pemilihan Mesin Basis Data: SQLite Single-File via WAL | Diterima | Portabilitas penuh, pencadangan mudah (1 berkas) |
| **ADR-002** | 2026-10-22 | Arsitektur Autentikasi: Sesi Berbasis Cookie HttpOnly & Token DB | Diterima | Keamanan XSS tinggi, pemutusan sesi instan dari server |
| **ADR-003** | 2026-10-26 | Model Otorisasi Matriks Bidang & Jabatan (RBAC + ABAC Ringan) | Diterima | Pembatasan rute ketat di level API, bukan sekadar UI |
| **ADR-004** | 2026-10-26 | Alur Persetujuan Proposal Berjenjang 5 Tingkat | Diterima | Transparansi audit proposal dari Sekum hingga Kaprodi |
| **ADR-005** | 2026-10-28 | Validasi Dua Pintu untuk Konten dan Usaha Kewirausahaan (KWH) | Diterima | Pencegahan manipulasi etalase, HUMINKOM sebagai kurator |
| **ADR-006** | 2026-10-28 | Penilaian Rekrutmen & Pemilihan Calon Ketum via Panel 5 Peran | Diterima | Keputusan kolektif kolegial berbasis multi-pewawancara |
| **ADR-007** | 2026-10-29 | Manajemen Keuangan Kegiatan & Tanda Lunas Terpisah dari Proposal | Diterima | Bendahara memiliki kendali mutlak atas pelunasan manual |
| **ADR-008** | 2026-11-09 | Pembatasan Lingkup Pemindaian Vite & Tailwind CSS v4 | Diterima | Kecepatan build meningkat 12x (10.29s -> 0.82s) |

---

## Rincian Dokumen Keputusan

### ADR-001: Pemilihan Mesin Basis Data: SQLite Single-File via WAL

- **Konteks**: Portal HMSI ditargetkan berjalan pada server organisasi atau hosting mahasiswa yang efisien tanpa memerlukan konfigurasi database server yang kompleks seperti MySQL/PostgreSQL terpisah. Data organisasi bersifat terpusat pada satu program studi.
- **Keputusan**: Memilih SQLite 3 menggunakan pustaka C++ bawaan berperforma tinggi `better-sqlite3` dengan mode jurnal `WAL` (*Write-Ahead Logging*) dan penegakan `PRAGMA foreign_keys = ON`.
- **Konsekuensi Positif**:
  - Nol biaya lisensi atau pemeliharaan server database terpisah.
  - Pencadangan dan pemulihan data cukup dengan menyalin satu berkas (`data/hmsi.db`).
  - Waktu baca data sangat cepat karena berada dalam satu proses memori lokal (*in-process engine*).
- **Konsekuensi Negatif / Mitigasi**:
  - SQLite memiliki keterbatasan modifikasi skema tabel yang sudah ada (tidak mendukung `ALTER TABLE DROP COLUMN` atau modifikasi `CHECK constraint` langsung).
  - *Mitigasi*: Diterapkan pola migrasi atomik (buat tabel baru, salin data, ganti nama) pada [server/src/db.js](file:///d:/project%20website/hmsi-portal/server/src/db.js).

---

### ADR-002: Arsitektur Autentikasi: Sesi Berbasis Cookie HttpOnly & Token DB

- **Konteks**: Sistem memerlukan pengelolaan sesi login untuk banyak peran pengguna (Admin, Super Admin, Pengurus, Pembina, Kaprodi) yang aman dari ancaman pencurian token di sisi klien.
- **Keputusan**:
  - Token sesi disimpan pada cookie HTTP dengan atribut `httpOnly: true`, `sameSite: 'lax'`, dan `secure` (pada lingkungan produksi).
  - Data sesi dimuat dari basis data pada setiap permintaan HTTP melalui *middleware* `loadUser`.
- **Konsekuensi Positif**:
  - Skrip berbahaya di peramban (XSS) tidak dapat membaca token autentikasi.
  - Perubahan peran atau penonaktifan akun oleh Admin langsung berlaku seketika pada permintaan berikutnya tanpa menunggu token kedaluwarsa.
  - Tombol Keluar (*Logout*) di sidebar langsung membersihkan cookie dan menghapus sesi di server secara tuntas.

---

### ADR-003: Model Otorisasi Matriks Bidang & Jabatan (RBAC + ABAC Ringan)

- **Konteks**: Dalam organisasi HMSI, peran `pengurus` memiliki tanggung jawab yang berbeda-beda tergantung pada **Bidang** (`PA`, `PAO`, `HUMINKOM`, `KWH`, `MB`, `BPH`) dan **Jabatan Struktural** (`sekum`, `bendahara`, `ketum`, `wakil_kabid`).
- **Keputusan**:
  - Membangun modul otorisasi khusus di [server/src/akses.js](file:///d:/project%20website/hmsi-portal/server/src/akses.js).
  - Menggunakan fungsi pemetaan normalisasi bidang (`normalisasiBidang`) yang secara toleran memetakan istilah lama/variasi ke 6 kode baku.
  - Menerapkan *middleware guard* `requireBidang(...)`, `requireBendahara`, `requireRole(...)`, dan `adalahPanelPewawancara`.
- **Konsekuensi Positif**:
  - Hak kelola konten terisolasi: Bidang PA hanya mengurus workshop/seminar, HUMINKOM mengelola publikasi media/web, PAO mengelola rekrutmen/pemilihan.
  - Server mengembalikan status HTTP `403 Forbidden` jika ada manipulasi *endpoint* oleh pengurus yang bukan bidangnya.

---

### ADR-004: Alur Persetujuan Proposal Berjenjang 5 Tingkat

- **Konteks**: Sebelum sistem dibangun, pengajuan proposal dilakukan secara fisik memakai kertas ke Sekum, Bendahara, Ketua Umum, Pembina, dan Kaprodi secara manual tanpa rekam jejak revisi.
- **Keputusan**:
  - Alur proposal diatur berurutan: `sekum` -> `bendahara` (anggaran) -> `ketum` -> `pembina` -> `kaprodi` (validasi akhir).
  - Tidak ada tahapan pemeriksaan yang boleh dilewati (*tidak boleh dilewati*). Jika pemegang jabatan belum ada atau sedang kosong, proposal ditahan (status HTTP `409 Conflict`) hingga pemegang jabatan aktif tersedia.
  - Pengusul tidak dapat menyetujui atau memutuskan proposal yang diajukannya sendiri (`403 Forbidden`). Jika hanya pengusul yang memegang jabatan tersebut di sistem, proposal ditahan (`409 Conflict`) demi integritas organisasi.
  - Setiap perubahan status dicatat pada tabel `proposal_events` dengan aktor, aksi, tahapan, dan catatan evaluasi.
  - Penolakan permanen (`tolak_permanen`) dapat diputuskan oleh Kaprodi, Pembina, maupun Administrator/Super Admin. Sedangkan pemeriksa tingkat pengurus (Sekum, Bendahara, Ketum) hanya berwenang mengembalikan untuk revisi (`dikembalikan` / status `revisi`) dengan kewajiban mengisi catatan evaluasi.
  - Lembar pengesahan cetak hanya dapat diakses setelah Kaprodi memberikan status `disetujui` (divalidasi).
- **Konsekuensi Positif**:
  - Transparansi audit menyeluruh dan pencegahan konflik kepentingan.
  - Penolakan permanen menghentikan alur tanpa pemborosan proses, sementara catatan revisi mengarahkan perbaikan langsung ke tahap yang mengembalikan.

---

### ADR-005: Validasi Dua Pintu untuk Konten dan Usaha Kewirausahaan (KWH)

- **Konteks**: Bidang Kewirausahaan (KWH) bertanggung jawab atas pencatatan produk dan merchandise organisasi. Namun, seluruh etalase yang tampil ke publik harus selaras dengan citra organisasi yang diawasi oleh HUMINKOM.
- **Keputusan**:
  - KWH memiliki izin menambah produk baru.
  - Perubahan data produk (nama, deskripsi, harga, tautan pesan) atau penghapusan produk oleh KWH wajib diajukan melalui tabel `usaha_perubahan` dan diverifikasi oleh HUMINKOM sebelum berlaku efektif di publik.
  - HUMINKOM dapat langsung mengubah atau menghapus produk dalam situasi darurat organisasi.
- **Konsekuensi Positif**: Mencegah salah ketik harga, tautan eksternal mencurigakan, atau penghapusan sepihak tanpa persetujuan tim komunikasi publik.

---

### ADR-006: Penilaian Rekrutmen & Pemilihan Calon Ketum via Panel 5 Peran

- **Konteks**: Proses seleksi calon pengurus baru (Open Recruitment) dan seleksi berkas/wawancara calon Ketua Umum memerlukan penilaian adil yang tidak diputuskan oleh satu individu.
- **Keputusan**:
  - Membentuk *Panel Pewawancara* resmi yang terdiri dari 5 jabatan: **Ketua Umum**, **Sekretaris Umum**, **Bendahara Umum**, **Kepala Bidang PAO**, dan **Wakil Kepala Bidang PAO**.
  - Tiap anggota panel mencatat keputusan independen (`terima` atau `tolak`) beserta catatan kualitatif di tabel `rekrutmen_wawancara_panel`.
  - Pendaftar dapat memantau status secara mandiri menggunakan kombinasi NIM dan Email tanpa perlu membuat akun portal.
- **Konsekuensi Positif**: Transparansi penuh dalam proses kaderisasi dan suksesi kepengurusan.

---

### ADR-007: Manajemen Keuangan Kegiatan & Tanda Lunas Terpisah dari Proposal

- **Konteks**: Pada PRD disepakati bahwa sistem tidak mengintegrasikan *payment gateway* pihak ketiga demi efisiensi biaya administrasi. Pendaftaran kegiatan seminar/workshop berbayar memerlukan mekanisme konfirmasi pembayaran yang akurat.
- **Keputusan**:
  - Biaya pendaftaran dan informasi nomor rekening tujuan dicantumkan langsung pada data agenda kegiatan.
  - Tanda lunas (`lunas = 1`, `lunas_at`) pada data pendaftar hanya dapat diubah oleh pengguna dengan jabatan `bendahara` via *endpoint* terlindungi.
  - Pengeluaran kegiatan dicatat terpisah pada tabel `agenda_pengeluaran` oleh Bendahara, memungkinkan penghitungan otomatis saldo bersih per kegiatan.
- **Konsekuensi Positif**: Keuangan kegiatan tercatat rapi tanpa membebani sistem dengan integrasi perbankan yang rumit.

---

### ADR-008: Pembatasan Lingkup Pemindaian Vite & Tailwind CSS v4

- **Konteks**: Pada proses build produksi `npm run build` dan *watch* dev server, proses kompilasi bundel aset Vite dan pemindaian utilitas kelas Tailwind CSS v4 memerlukan konfigurasi terarah agar efisien dan tidak membebani penggunaan CPU.
- **Keputusan**:
  - Mengonfigurasi Tailwind CSS v4 melalui plugin `@tailwindcss/vite` pada [vite.config.ts](file:///d:/project%20website/hmsi-portal/vite.config.ts) dan berkas gaya utama [src/index.css](file:///d:/project%20website/hmsi-portal/src/index.css).
  - Membatasi cakupan pemindaian sumber kelas CSS secara terisolasi pada berkas aplikasi React dan TypeScript (`src/**/*.{tsx,ts}`) serta antarmuka HTML (`index.html`).
  - Mengabaikan direktori build internal, cache bundler, artefak pengujian vitest, dan berkas data lokal SQLite dari siklus pemantauan server pengembangan.
- **Konsekuensi Positif**: Waktu kompilasi aset menjadi sangat cepat (**~0,82 detik**) dengan waktu muat ulang modul (*Hot Module Replacement* / HMR) yang instan.
