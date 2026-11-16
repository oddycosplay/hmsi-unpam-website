# Spesifikasi Antarmuka Pemrograman Aplikasi (REST API): Portal HMSI UNPAM

Dokumen ini mendokumentasikan spesifikasi antarmuka *Application Programming Interface* (API) berbasis RESTful HTTP JSON pada backend Portal Web Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang. Implementasi mengacu langsung pada router Express di [server/src/routes/](file:///d:/project%20website/hmsi-portal/server/src/routes) dan konfigurasi server di [server/src/index.js](file:///d:/project%20website/hmsi-portal/server/src/index.js).

---

## 1. Konvensi Umum API

- **Base URL**: `/api`
- **Format Pertukaran Data**: JSON (`Content-Type: application/json; charset=utf-8`)
- **Mekanisme Autentikasi**: Cookie sesi HTTP-Only (`token_sesi`) yang dimuat secara otomatis oleh peramban.
- **Konvensi Kode Status HTTP**:
  - `200 OK`: Permintaan berhasil dan data dikembalikan.
  - `201 Created`: Entitas baru berhasil dibuat.
  - `400 Bad Request`: Validasi data input gagal atau format permintaan tidak valid.
  - `401 Unauthorized`: Pengguna belum melakukan proses masuk (*login*).
  - `403 Forbidden`: Peran, bidang, atau jabatan akun tidak memiliki hak akses pada tindakan tersebut.
  - `404 Not Found`: Sumber daya yang diminta tidak ditemukan.
  - `409 Conflict`: Terjadi konflik konkurensi atau duplikasi data (misal: keputusan ganda, duplikasi NIM).
  - `429 Too Many Requests`: Melebihi ambang batas pembatasan laju (*rate limit*).
  - `500 Internal Server Error`: Kegagalan tak terduga pada server.
- **Format Respons Galat Standar**:

  ```json
  {
    "error": "Pesan deskripsi penyebab kegagalan dalam bahasa Indonesia."
  }
  ```

---

## 2. Katalog Endpoint API

### 2.1 Modul Autentikasi & Akun (`/api/auth`)

| Metode | Endpoint | Hak Akses | Deskripsi & Parameter Utama |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publik (*Limiter*) | Pendaftaran akun baru (`email`, `password`, `nama`, `nim`, `bidang`, `departemen`, `peranDiajukan`). |
| `POST` | `/api/auth/login` | Publik (*Limiter*) | Masuk sistem dengan email & password. Mengembalikan cookie HttpOnly dan profil user. |
| `POST` | `/api/auth/logout` | Terautentikasi | Mengakhiri sesi aktif dan menghapus cookie autentikasi di peramban. |
| `GET` | `/api/auth/me` | Terautentikasi | Mendapatkan informasi profil lengkap pengguna yang sedang aktif. |
| `POST` | `/api/auth/forgot` | Publik (*Limiter*) | Mengirimkan tautan reset kata sandi ke email pengguna. |
| `POST` | `/api/auth/reset` | Publik (*Limiter*) | Mengatur ulang kata sandi menggunakan token valid (`token`, `password`). |
| `GET` | `/api/auth/verify` | Publik | Memvalidasi tautan token verifikasi email pengguna. |
| `GET` | `/api/auth/google` | Publik | Memulai alur autentikasi OAuth Google. |
| `GET` | `/api/auth/google/callback` | Publik | Menerima pengalihan kode otorisasi dari Google. |

---

### 2.2 Modul Administrasi Akun (`/api/admin`)

*Catatan: Seluruh rute pada modul ini dilindungi middleware `requireRole('admin')` atau `super_admin`.*

| Metode | Endpoint | Hak Akses | Deskripsi & Parameter Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/profiles` | Admin | Mengambil daftar pendaftaran akun berstatus `pending`. |
| `POST` | `/api/admin/profiles/:id/decide` | Admin | Menyetujui atau menolak akun (`keputusan`: `'approve'`/`'reject'`, `alasan`, `role`, `bidang`, `departemen`, `jabatan`). |
| `GET` | `/api/admin/akun` | Admin | Mengambil seluruh akun pengguna yang telah aktif dan disetujui. |
| `DELETE` | `/api/admin/akun/:id` | Super Admin | Menghapus akun pengguna secara permanen. |
| `PATCH` | `/api/admin/akun/:id/peran` | Super Admin | Mengubah peran sistem akun (`role`, `bidang`, `departemen`). |
| `PATCH` | `/api/admin/akun/:id/jabatan` | Admin | Mengubah jabatan struktural (`sekum`, `bendahara`, `ketum`, `wakil_kabid`, atau `null`). |
| `PATCH` | `/api/admin/akun/:id/kata-sandi` | Super Admin | Melakukan *force reset* kata sandi pengguna oleh administrator. |
| `POST` | `/api/admin/anggota` | Admin | Menambahkan akun anggota langsung tanpa proses persetujuan. |

---

### 2.3 Modul Audit Sesi & Keamanan Super Admin (`/api/super`)

*Catatan: Seluruh rute dilindungi middleware `requireAuth` dan `requireRole('super_admin')`.*

| Metode | Endpoint | Hak Akses | Deskripsi & Parameter Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/super/log-sesi` | Super Admin | Mengambil rekapitulasi akun online, trafik aktivitas 7 hari, dan 200 riwayat log masuk/keluar terakhir. |
| `PATCH` | `/api/super/akun/:id/izin-masuk` | Super Admin | Mengaktifkan atau mencabut izin login akun (`bolehMasuk`: `true`/`false`). Super admin terakhir tidak dapat dinonaktifkan. |

---

### 2.4 Modul Proposal Kegiatan (`/api/proposals`)

| Metode | Endpoint | Hak Akses | Deskripsi & Parameter Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/proposals` | Pengurus/Pembina/Kaprodi | Mengambil daftar proposal sesuai hak lihat (bidang pengusul, antrean pemeriksa, atau seluruhnya). |
| `GET` | `/api/proposals/ringkasan` | Pengurus/Pembina/Kaprodi | Menghitung ringkasan jumlah proposal per status. |
| `POST` | `/api/proposals` | Pengurus (Khusus PA utk Workshop) | Membuat draf proposal baru (`namaKegiatan`, `bidang`, `jenis`, `tanggalPelaksanaan`, `penanggungJawab`, `deskripsi`). |
| `GET` | `/api/proposals/:id` | Pengurus/Pembina/Kaprodi | Mengambil rincian proposal, data berkas, dan linimasa peristiwa. |
| `PATCH` | `/api/proposals/:id` | Pengusul Proposal | Memperbarui data draf atau proposal yang dikembalikan untuk revisi. |
| `PUT` | `/api/proposals/:id/berkas` | Pengusul Proposal | Mengunggah/mengganti dokumen proposal (PDF/DOCX maks. 10 MB). |
| `GET` | `/api/proposals/:id/berkas` | Pengurus/Pembina/Kaprodi | Mengunduh berkas fisik proposal yang tersimpan privat di server. |
| `POST` | `/api/proposals/:id/kirim` | Pengusul Proposal | Mengirim draf/revisi ke antrean pemeriksaan (validasi min. 30 hari). |
| `POST` | `/api/proposals/:id/keputusan` | Pemeriksa Terkait | Memberikan keputusan persetujuan (`keputusan`: `'setujui'`, `'kembalikan'`, `'tolak_permanen'`, `catatan`). |
| `GET` | `/api/proposals/:id/pengesahan` | Pengurus/Pembina/Kaprodi | Menghasilkan data lembar pengesahan resmi setelah disetujui Kaprodi. |
| `GET` | `/api/proposals/template-pengesahan` | Pengurus/Pembina/Kaprodi | Mengambil metadata berkas template pengesahan aktif. |
| `PUT` | `/api/proposals/template-pengesahan` | Pembina / Kaprodi | Mengunggah berkas template dokumen pengesahan baru. |
| `GET` | `/api/proposals/template-pengesahan/unduh` | Pengurus/Pembina/Kaprodi | Mengunduh berkas template pengesahan resmi. |

---

### 2.5 Modul Berita Acara & Pelaporan (`/api/berita-acara`)

| Metode | Endpoint | Hak Akses | Deskripsi & Parameter Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/berita-acara` | Pengurus/Pembina/Kaprodi | Mengambil daftar berita acara kegiatan yang proposalnya telah disetujui. |
| `GET` | `/api/berita-acara/arsip.csv` | Pengurus/Pembina/Kaprodi | Mengekspor rekapitulasi data arsip berita acara ke file CSV. |
| `GET` | `/api/berita-acara/pemantauan` | Pembina / Kaprodi | Matriks pemantauan pelaksanaan kegiatan dan kelengkapan berita acara. |
| `GET` | `/api/berita-acara/proposal/:pid` | Pengurus/Pembina/Kaprodi | Mengambil rincian isi berita acara berdasarkan ID proposal. |
| `PUT` | `/api/berita-acara/proposal/:pid` | Pengurus Pengusul | Menyimpan/memperbarui isi berita acara (`jumlahPeserta`, `ringkasan`, `luaran`, `luaranJudul`, `totalBiaya`, `status`). |

---

### 2.6 Modul Konten Berita & Agenda Publik (`/api`)

| Metode | Endpoint | Hak Akses | Deskripsi & Parameter Utama |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/berita` | Publik | Mengambil daftar berita terbit (`limit`, `cursor`, `kategori`). |
| `GET` | `/api/berita/:id` | Publik | Mengambil rincian artikel berita berdasarkan ID. |
| `GET` | `/api/agenda` | Publik | Mengambil jadwal agenda kegiatan yang terbit. |
| `POST` | `/api/agenda/:id/daftar` | Publik (*Limiter*) | Mendaftar sebagai peserta kegiatan (`nama`, `nim`, `email`). |
| `GET` | `/api/cari` | Publik (*Limiter*) | Pencarian kata kunci lintas berita, agenda, dan kegiatan publik. |
| `GET` | `/api/pengumuman` | Publik | Mengambil daftar pengumuman penting yang masih aktif masa berlakunya. |
| `GET` | `/api/proker` | Publik | Mengambil daftar rencana program kerja bidang yang dipublikasikan. |
| `GET` | `/api/proker-pantau` | Pengurus/Pembina/Kaprodi | Mengambil daftar rinci seluruh program kerja, draf, dan progres pelaksanaan. |
| `GET` | `/api/profil` | Publik | Mengambil informasi tentang, visi, misi, sejarah, dan filosofi logo. |
| `GET` | `/api/struktur` | Publik | Mengambil susunan bagan pengurus organisasi per periode. |
| `GET` | `/api/galeri` | Publik | Mengambil album foto galeri kegiatan yang berstatus terbit. |
| `POST` | `/api/aspirasi` | Publik (*Limiter*) | Mengirim pesan aspirasi mahasiswa (opsi anonim). |
| `GET` | `/api/aspirasi` | Publik | Mengambil daftar aspirasi mahasiswa yang telah resmi ditanggapi pengurus. |
| `POST` | `/api/kontak` | Publik (*Limiter*) | Mengirimkan pesan melalui formulir kontak kami publik (`nama`, `email`, `telepon`, `subjek`, `pesan`). |
| `GET` | `/api/prestasi` | Publik | Mengambil catatan prestasi lomba dan karya mahasiswa. |
| `GET` | `/api/publikasi` | Publik | Mengambil daftar repositori publikasi ilmiah mahasiswa. |
| `GET` | `/api/dana` | Publik | Mengambil data transparansi penggalangan dana aktif. |
| `GET` | `/api/arsip` | Publik | Mengambil ringkasan arsip kegiatan publik yang berita acaranya lengkap. |

---

### 2.7 Modul Pengelolaan Konten (CMS) (`/api/kelola`)

*Catatan: Seluruh rute diawali proteksi `requireAuth` dan `requireRole('pengurus')`, dengan pembagian hak bidang spesifik.*

| Metode | Endpoint | Hak Bidang | Deskripsi & Tindakan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/kelola/berita` | HUMINKOM | Membuat artikel berita baru. |
| `PATCH` | `/api/kelola/berita/:id` | HUMINKOM | Memperbarui isi, kategori, atau status terbit berita. |
| `DELETE` | `/api/kelola/berita/:id` | HUMINKOM | Menghapus artikel berita. |
| `POST` | `/api/kelola/agenda` | HUMINKOM | Membuat jadwal kegiatan agenda baru (opsi `labelBakat`, `biaya`). |
| `PATCH` | `/api/kelola/agenda/:id` | HUMINKOM | Memperbarui informasi agenda kegiatan. |
| `DELETE` | `/api/kelola/agenda/:id` | HUMINKOM | Menghapus agenda kegiatan. |
| `GET` | `/api/kelola/agenda/:id/pendaftar` | HUMINKOM / Bendahara | Mengambil daftar pendaftar agenda dan status pembayarannya. |
| `GET` | `/api/kelola/agenda/:id/pendaftar.csv` | HUMINKOM / Bendahara | Mengunduh rekapan pendaftar kegiatan dalam format CSV. |
| `PATCH` | `/api/kelola/agenda/:id/pendaftar/:pid` | Bendahara (*Lunas*) / HUMINKOM (*Presensi*) | Mengubah status lunas pembayaran (khusus Bendahara) atau status hadir presensi. |
| `POST` | `/api/kelola/mitra` | HUMINKOM | Menambahkan mitra kerja sama baru dan mengunggah logo. |
| `PATCH` | `/api/kelola/mitra/:id` | HUMINKOM | Memperbarui status kemitraan. |
| `POST` | `/api/kelola/usaha` | KWH / HUMINKOM | Menambahkan produk kewirausahaan HMSI baru. |
| `POST` | `/api/kelola/usaha/:id/perubahan` | KWH | Mengajukan permohonan ubah atau hapus produk ke HUMINKOM. |
| `POST` | `/api/kelola/usaha-perubahan/:pid/keputusan` | HUMINKOM | Menyetujui atau menolak permohonan perubahan produk dari KWH. |
| `PATCH` | `/api/kelola/usaha/:id` | HUMINKOM | Mengubah produk secara langsung oleh HUMINKOM. |
| `DELETE` | `/api/kelola/usaha/:id` | HUMINKOM | Menghapus produk secara langsung oleh HUMINKOM. |
| `PUT` | `/api/kelola/profil` | HUMINKOM | Memperbarui narasi visi, misi, sejarah, atau filosofi logo. |
| `POST` | `/api/kelola/struktur` | HUMINKOM / Super Admin | Menambahkan personel bagan struktur kepengurusan. |
| `POST` | `/api/kelola/struktur/:id/foto` | HUMINKOM / Super Admin | Mengunggah foto formal pengurus. |
| `GET` | `/api/kelola/bakat` | Minat dan Bakat | Menampilkan himpunan mahasiswa berbakat berdasarkan pendaftar kegiatan. |
| `GET` | `/api/kelola/bakat.csv` | Minat dan Bakat | Mengunduh data bakat mahasiswa dalam format CSV. |
| `GET` | `/api/kelola/keuangan` | Bendahara | Mengambil rekapitulasi keuangan kegiatan organisasi. |
| `POST` | `/api/kelola/keuangan/:agendaId/pengeluaran` | Bendahara | Mencatat pos pengeluaran riil kegiatan. |
| `DELETE` | `/api/kelola/keuangan/pengeluaran/:id` | Bendahara | Menghapus catatan pos pengeluaran kegiatan. |
| `POST` | `/api/kelola/dokumentasi` | Semua Bidang Pengaju | Mengirimkan folder dokumentasi kegiatan untuk divalidasi. |
| `POST` | `/api/kelola/dokumentasi/:id/validasi` | HUMINKOM | Menyetujui, meminta revisi, atau menolak folder dokumentasi kegiatan. |
| `GET` | `/api/kelola/aset` | HUMINKOM | Mengambil daftar pustaka aset media dan kurasi berkas. |
| `POST` | `/api/kelola/aset` | HUMINKOM | Menambahkan aset foto/desain ke pustaka resmi. |
| `POST` | `/api/kelola/aset/permintaan` | Semua Bidang | Mengajukan permohonan kebutuhan aset desain ke HUMINKOM. |
| `PATCH` | `/api/kelola/aset/permintaan/:id` | HUMINKOM | Memperbarui status pengerjaan permintaan aset media. |
| `GET` | `/api/kelola/sosmed` | HUMINKOM | Mengambil kalender dan jadwal posting media sosial. |
| `POST` | `/api/kelola/sosmed` | HUMINKOM | Menjadwalkan konten media sosial baru. |
| `POST` | `/api/kelola/dana` | HUMINKOM | Membuat kampanye penggalangan dana sosial. |
| `POST` | `/api/kelola/dana/:id/mutasi` | HUMINKOM / Bendahara | Mencatat riwayat uang masuk/keluar pada kampanye dana. |
| `GET` | `/api/kelola/pesan-kontak` | Seluruh Pengurus | Mengambil daftar pesan yang dikirim melalui formulir kontak publik. |
| `PATCH` | `/api/kelola/pesan-kontak/:id` | Seluruh Pengurus | Memperbarui status tindak lanjut pesan kontak (`status`: `'baru'`, `'dibaca'`, `'dibalas'`). |
| `GET` | `/api/kelola/todo` | Pengurus / Super Admin | Mengambil daftar to-do menurut kode bidang (`?bidang=KODE`, pilihan: PA, PAO, HUMINKOM, KWH, MB, BPH). |
| `POST` | `/api/kelola/todo` | Sekum / Bendahara / Super Admin | Menambahkan butir to-do baru untuk bidang tertentu (`bidang`, `judul`, `pic`, `tenggat`). |
| `PATCH` | `/api/kelola/todo/:id` | Sekum / Bendahara / Super Admin | Mengubah status penyelesaian atau memperbarui butir to-do (`selesai`: `0`/`1`). |
| `DELETE` | `/api/kelola/todo/:id` | Sekum / Bendahara / Super Admin | Menghapus butir to-do dari sistem. |

---

### 2.8 Modul Pengajuan Publikasi Anggota Mahasiswa (`/api/anggota`)

*Catatan: Seluruh rute dilindungi middleware `requireAuth` dan `requireRole('anggota')`.*

| Metode | Endpoint | Hak Akses | Deskripsi & Tindakan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/anggota/publikasi-saya` | Anggota Terdaftar | Mengambil daftar draf dan riwayat naskah publikasi ilmiah yang diajukan oleh akun anggota sendiri. |
| `POST` | `/api/anggota/publikasi-saya` | Anggota Terdaftar | Mengajukan draf naskah publikasi ilmiah baru (`judul`, `penulis`, `jenis`, `tahun`, `abstrak`, `kataKunci`, `tautan`). |
| `PATCH` | `/api/anggota/publikasi-saya/:id` | Anggota Terdaftar | Memperbarui draf publikasi milik sendiri (hanya berlaku jika status masih `draf`). |

---

### 2.9 Modul Rekrutmen & Pemilihan Calon Ketum (`/api/rekrutmen` & `/api/pemilihan`)

| Metode | Endpoint | Hak Akses | Deskripsi & Tindakan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/rekrutmen` | Publik | Mengambil informasi periode, prasyarat, dan formasi bidang open recruitment. |
| `POST` | `/api/rekrutmen/daftar` | Publik (*Limiter*) | Pendaftaran online calon pengurus beserta tautan berkas CV, portofolio, dan SKS. |
| `POST` | `/api/rekrutmen/status` | Publik (*Limiter*) | Pengecekan mandiri status seleksi calon pengurus menggunakan NIM dan Email. |
| `PATCH` | `/api/rekrutmen/revisi` | Publik (*Limiter*) | Mengunggah ulang berkas perbaikan pendaftaran sesuai catatan verifikator. |
| `GET` | `/api/kelola/rekrutmen/pendaftar` | PAO / Admin | Mengambil seluruh data pelamar calon pengurus baru. |
| `GET` | `/api/kelola/rekrutmen/pendaftar.csv` | PAO / Admin | Mengunduh data seluruh pelamar rekrutmen dalam bentuk CSV. |
| `POST` | `/api/kelola/rekrutmen/pendaftar/:id/berkas` | PAO / Admin | Memvalidasi berkas pendaftar (`statusBerkas`: `'terima'`, `'revisi'`, `'tolak'`). |
| `POST` | `/api/kelola/rekrutmen/pendaftar/:id/wawancara` | Panel Pewawancara 5 Peran | Memberikan nilai/keputusan wawancara (`keputusan`: `'terima'`/`'tolak'`). |
| `PUT` | `/api/kelola/rekrutmen` | PAO | Membuka/menutup periode rekrutmen serta mengumumkan hasil akhir. |
| `POST` | `/api/pemilihan/daftar` | Publik (*Limiter*) | Mendaftar sebagai kandidat calon Ketua Umum HMSI. |
| `POST` | `/api/kelola/pemilihan/kandidat/:id/berkas` | PAO / Admin | Memeriksa berkas persyaratan kandidat calon Ketua Umum. |
| `POST` | `/api/kelola/pemilihan/kandidat/:id/wawancara` | Panel Pewawancara 5 Peran | Menilai wawancara kelayakan kepemimpinan calon Ketua Umum. |

---

### 2.10 Modul Dokumen, Notulensi, & Laporan Analitis

| Metode | Endpoint | Hak Akses | Deskripsi & Tindakan |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dokumen` | Pengurus / Pembina | Mengambil daftar arsip dokumen dan LPJ internal. |
| `POST` | `/api/dokumen` | Pengurus Bidang | Mengunggah dokumen baru (maksimal 10 MB). |
| `GET` | `/api/dokumen/:id/unduh` | Pengurus / Pembina | Mengunduh dokumen privat dari repositori server. |
| `DELETE` | `/api/dokumen/:id` | Pengunggah Dokumen | Menghapus dokumen yang diunggah sendiri. |
| `GET` | `/api/notulensi` | Pengurus/Pembina/Kaprodi | Mengambil daftar notulensi rapat organisasi. |
| `POST` | `/api/notulensi` | Pengurus (Sekretaris) | Mencatat notula rapat baru beserta pokok bahasan dan butir tugas. |
| `PUT` | `/api/notulensi/:id` | Penulis Notulensi | Memperbarui isi notula rapat atau menandai status final. |
| `GET` | `/api/kelola/laporan` | Kaprodi / Pembina | Menghasilkan rekapitulasi analitis kegiatan organisasi (siap cetak). |
| `GET` | `/api/kelola/dashboard-ketum` | Ketua Umum | Menampilkan ringkasan KPI kinerja seluruh bidang untuk Ketua Umum. |
