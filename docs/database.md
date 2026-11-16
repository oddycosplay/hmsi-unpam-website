# Dokumentasi Basis Data: Portal HMSI UNPAM

Dokumen ini mendokumentasikan arsitektur basis data, skema tabel, indeks, relasi, dan aturan integritas data pada sistem backend Portal Web Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang. Implementasi mengacu langsung pada berkas [server/src/db.js](file:///d:/project%20website/hmsi-portal/server/src/db.js) dan modul pendukung [server/src/tabel-tambahan.js](file:///d:/project%20website/hmsi-portal/server/src/tabel-tambahan.js).

---

## 1. Konfigurasi Mesin Basis Data

| Parameter | Spesifikasi | Keterangan |
| :--- | :--- | :--- |
| **RDBMS Engine** | SQLite 3 via `better-sqlite3` | Zero-configuration single-file database |
| **Lokasi File** | Ditentukan pada `config.dbFile` (`data/hmsi.db` / sesuai `.env`) | Direktori dipastikan otomatis via `mkdirSync(..., { recursive: true })` |
| **Journal Mode** | `WAL` (*Write-Ahead Logging*) | Meningkatkan konkurensi pembacaan & penulisan secara bersamaan |
| **Foreign Keys** | `ON` (`db.pragma('foreign_keys = ON')`) | Menegakkan integritas referensial dan aksi *cascade*/*set null* |
| **Karakter & Kolasi** | UTF-8, `NOCASE` untuk pencarian kebalikan huruf besar/kecil (email, NIM) | Menjamin keunikan data identitas mahasiswa |

---

## 2. Diagram Konseptual Relasi Entitas (ERD)

```mermaid
erDiagram
    users ||--o{ tokens : "memiliki"
    users ||--o{ proposals : "mengajukan"
    users ||--o{ proposal_events : "mencatat aksi"
    users ||--o{ berita : "menulis"
    users ||--o{ agenda : "membuat"
    users ||--o{ mitra : "mengelola"
    users ||--o{ usaha : "mengelola"
    users ||--o{ proker : "merencanakan"
    users ||--o{ dokumen : "mengunggah"
    users ||--o{ notulensi : "menulis"
    users ||--o{ rekrutmen_wawancara_panel : "pewawancara"

    proposals ||--o{ proposal_events : "riwayat status"
    proposals ||--o| berita_acara : "laporan kegiatan"
    proposals ||--o{ dokumen : "lampiran berkas"
    proposals ||--o{ folder_dokumentasi : "dokumentasi fisik"
    proposals ||--o| proker : "terkait program kerja"

    agenda ||--o{ pendaftar_agenda : "memiliki peserta"
    agenda ||--o{ agenda_pengeluaran : "catatan biaya"
    agenda ||--o{ konten_sosmed : "publikasi kegiatan"

    usaha ||--o{ usaha_perubahan : "permintaan perubahan"
    usaha ||--o{ pesanan_usaha : "pesanan produk"

    dana ||--o{ dana_mutasi : "riwayat transaksi"
    album ||--o{ foto_album : "berisi foto"
    notulensi ||--o{ notulensi_tugas : "butir tindak lanjut"

    rekrutmen ||--o{ rekrutmen_tahap : "jadwal seleksi"
    rekrutmen ||--o{ rekrutmen_bidang : "pilihan formasi"
    rekrutmen_bidang ||--o{ rekrutmen_pendaftar : "formasi pilihan"
    rekrutmen_pendaftar ||--o{ rekrutmen_wawancara_panel : "penilaian panel"

    folder_dokumentasi ||--o{ aset_media : "arsip kurasi"
    berita_acara ||--o| publikasi : "luaran ilmiah"
```

---

## 3. Kamus Data & Skema Tabel Operasional

### 3.1 Manajemen Pengguna & Autentikasi

#### Tabel: `users`

Menyimpan identitas akun, hak akses sistem, serta status persetujuan dari Admin.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `email` | `TEXT` | Tidak | - | Email unik (`COLLATE NOCASE`) |
| `nama` | `TEXT` | Tidak | `''` | Nama lengkap pengguna |
| `nim` | `TEXT` | Tidak | `''` | Nomor Induk Mahasiswa |
| `bidang` | `TEXT` | Tidak | `''` | Bidang organisasi (`PA`, `PAO`, `HUMINKOM`, `KWH`, `MB`, `BPH`) |
| `departemen` | `TEXT` | Tidak | `''` | Departemen di bawah bidang organisasi |
| `peran_diajukan` | `TEXT` | Tidak | `'pengurus'` | Nilai: `pengurus`, `pembina`, `kaprodi` |
| `role` | `TEXT` | Ya | `NULL` | Nilai: `super_admin`, `admin`, `pengurus`, `pembina`, `kaprodi` |
| `jabatan` | `TEXT` | Ya | `NULL` | Nilai: `sekum`, `bendahara`, `ketum`, `wakil_kabid` |
| `status` | `TEXT` | Tidak | `'pending'` | Status persetujuan: `pending`, `approved`, `rejected` |
| `alasan` | `TEXT` | Ya | `NULL` | Alasan penolakan akun oleh admin |
| `password_hash` | `TEXT` | Tidak | - | Hasil *hash* bcrypt salt round 12 |
| `email_verified` | `INTEGER` | Tidak | `0` | Flag verifikasi email (`1` = terverifikasi) |
| `status_anggota` | `TEXT` | Tidak | `'aktif'` | Status keanggotaan organisasi |
| `posisi` | `TEXT` | Tidak | `'Anggota'` | Posisi struktural |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu pendaftaran akun |

*Indeks*: `idx_users_status` (`status`).

#### Tabel: `tokens`

Token sementara untuk reset sandi dan verifikasi email.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `user_id` | `TEXT` | Tidak | - | *Foreign Key* ke `users(id)` ON DELETE CASCADE |
| `type` | `TEXT` | Tidak | - | Tipe: `reset` atau `verify` |
| `token_hash` | `TEXT` | Tidak | - | Hash SHA-256 token rahasia |
| `expires_at` | `INTEGER` | Tidak | - | Timestamp milidetik masa berlaku |
| `used` | `INTEGER` | Tidak | `0` | Status penggunaan token (`1` = sudah dipakai) |

---

### 3.2 Siklus Hidup Proposal & Program Kerja

#### Tabel: `proposals`

Pengajuan kegiatan berjenjang dari bidang pengusul hingga validasi Kaprodi.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `nama_kegiatan` | `TEXT` | Tidak | - | Nama kegiatan yang diajukan |
| `bidang` | `TEXT` | Tidak | - | Bidang pengusul |
| `jenis` | `TEXT` | Tidak | `'kegiatan_lain'` | `workshop_seminar` (khusus PA) atau `kegiatan_lain` |
| `tanggal_pelaksanaan` | `TEXT` | Tidak | - | Tanggal pelaksanaan kegiatan (YYYY-MM-DD) |
| `penanggung_jawab` | `TEXT` | Tidak | - | Nama penanggung jawab kegiatan |
| `deskripsi` | `TEXT` | Tidak | `''` | Ringkasan teknis kegiatan |
| `status` | `TEXT` | Tidak | `'draf'` | `draf`, `menunggu`, `revisi`, `disetujui`, `ditolak` |
| `tahap` | `TEXT` | Ya | `NULL` | Tahap verifikasi: `sekum`, `bendahara`, `ketum`, `pembina`, `kaprodi` |
| `catatan` | `TEXT` | Ya | `NULL` | Catatan revisi atau penolakan terakhir |
| `berkas_nama` | `TEXT` | Ya | `NULL` | Nama asli dokumen proposal |
| `berkas_file` | `TEXT` | Ya | `NULL` | Nama file privat di folder unggahan |
| `pengusul_id` | `TEXT` | Tidak | - | *Foreign Key* ke `users(id)` |
| `diajukan_at` | `TEXT` | Ya | `NULL` | Waktu pengajuan pertama kali |
| `diputuskan_at` | `TEXT` | Ya | `NULL` | Waktu keputusan pengesahan final |
| `pengingat_at` | `TEXT` | Ya | `NULL` | Waktu pengiriman pengingat email terakhir |
| `pengingat_n` | `INTEGER` | Tidak | `0` | Frekuensi pengingat pada tahap berjalan |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu pembuatan draf proposal |
| `updated_at` | `TEXT` | Tidak | ISO8601 | Waktu pembaruan data proposal |

*Indeks*: `idx_proposals_status` (`status`), `idx_proposals_pengusul` (`pengusul_id`).

#### Tabel: `proposal_events`

Audit trail lengkap riwayat persetujuan, revisi, dan peralihan status proposal.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Tidak | Auto | *Primary Key* |
| `proposal_id` | `TEXT` | Tidak | - | *Foreign Key* ke `proposals(id)` ON DELETE CASCADE |
| `actor_id` | `TEXT` | Tidak | - | *Foreign Key* ke `users(id)` |
| `actor_nama` | `TEXT` | Tidak | - | Nama aktor pengambil keputusan saat peristiwa terjadi |
| `aksi` | `TEXT` | Tidak | - | `dibuat`, `berkas_diganti`, `dikirim`, `dikembalikan`, `diajukan_kembali`, `disetujui`, `diteruskan`, `dilewati`, `divalidasi`, `ditolak_permanen` |
| `catatan` | `TEXT` | Ya | `NULL` | Catatan verifikasi atau alasan koreksi |
| `tahap` | `TEXT` | Ya | `NULL` | Tahapan yang bersangkutan saat aksi dieksekusi |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu peristiwa |

*Indeks*: `idx_events_proposal` (`proposal_id`).

#### Tabel: `template_pengesahan`

Template berkas kop dan pengesahan resmi yang diunggah oleh Pembina atau Kaprodi.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INTEGER` | Tidak | `1` | *Primary Key* tunggal (`CHECK (id = 1)`) |
| `nama` | `TEXT` | Tidak | - | Nama asli dokumen template |
| `file` | `TEXT` | Tidak | - | Nama file tersimpan di server |
| `tipe` | `TEXT` | Tidak | - | MIME type dokumen |
| `ukuran` | `INTEGER` | Tidak | - | Ukuran file dalam satuan byte |
| `uploader_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `users(id)` ON DELETE SET NULL |
| `uploader_nama` | `TEXT` | Tidak | `''` | Nama pengunggah |
| `updated_at` | `TEXT` | Tidak | ISO8601 | Waktu pembaruan template |

#### Tabel: `proker`

Rencana program kerja bidang per periode organisasi.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `periode` | `TEXT` | Tidak | - | Periode kepengurusan (mis. `2026-2027`) |
| `bidang` | `TEXT` | Tidak | - | Kode bidang penanggung jawab |
| `nama` | `TEXT` | Tidak | - | Nama program kerja |
| `deskripsi` | `TEXT` | Tidak | `''` | Deskripsi program kerja |
| `tanggal` | `TEXT` | Ya | `NULL` | Rencana tanggal pelaksanaan |
| `proposal_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `proposals(id)` ON DELETE SET NULL |
| `batal` | `INTEGER` | Tidak | `0` | Flag pembatalan program kerja |
| `status` | `TEXT` | Tidak | `'draf'` | `draf` atau `terbit` |
| `penulis_id` | `TEXT` | Tidak | - | *Foreign Key* ke `users(id)` |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu pencatatan |
| `updated_at` | `TEXT` | Tidak | ISO8601 | Waktu pembaruan |

*Indeks*: `idx_proker_periode` (`periode`, `bidang`).

---

### 3.3 Berita Acara, Pelaporan, & Dokumentasi Kegiatan

#### Tabel: `berita_acara`

Pelaporan pascakegiatan yang terikat pada proposal yang telah disetujui.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `proposal_id` | `TEXT` | Tidak | - | Unik, *Foreign Key* ke `proposals(id)` ON DELETE CASCADE |
| `jumlah_peserta` | `INTEGER` | Ya | `NULL` | Jumlah riil peserta yang hadir |
| `ringkasan` | `TEXT` | Tidak | `''` | Ringkasan pelaksanaan kegiatan |
| `luaran` | `TEXT` | Tidak | `'tidak_ada'` | `berita`, `opini`, `prestasi`, `karya`, `publikasi`, `tidak_ada` |
| `luaran_judul` | `TEXT` | Tidak | `''` | Judul luaran hasil kegiatan |
| `luaran_link` | `TEXT` | Ya | `NULL` | Tautan eksternal luaran |
| `publikasi_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `publikasi(id)` ON DELETE SET NULL |
| `total_biaya` | `INTEGER` | Ya | `NULL` | Realisasi total biaya yang digunakan |
| `catatan` | `TEXT` | Tidak | `''` | Catatan evaluasi internal |
| `status` | `TEXT` | Tidak | `'draf'` | `draf` atau `lengkap` (siap arsip publik) |
| `penulis_id` | `TEXT` | Tidak | - | *Foreign Key* ke `users(id)` |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu pengisian |
| `updated_at` | `TEXT` | Tidak | ISO8601 | Waktu pembaruan |

#### Tabel: `folder_dokumentasi`

Manajemen folder bukti dokumentasi kegiatan yang wajib divalidasi oleh HUMINKOM.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `proposal_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `proposals(id)` ON DELETE SET NULL |
| `nama_kegiatan` | `TEXT` | Tidak | - | Nama kegiatan |
| `bidang` | `TEXT` | Tidak | - | Bidang pelaksana |
| `tanggal_kegiatan` | `TEXT` | Tidak | - | Tanggal kegiatan |
| `nama_folder` | `TEXT` | Tidak | - | Standar: `[Bidang]_[Kegiatan]_[Tanggal]` |
| `tautan_folder` | `TEXT` | Ya | `NULL` | Tautan penyimpanan cloud |
| `jumlah_foto` | `INTEGER` | Tidak | `0` | Jumlah foto yang dikirim |
| `ada_video` | `INTEGER` | Tidak | `0` | Flag keberadaan video |
| `ada_daftar_hadir` | `INTEGER` | Tidak | `0` | Flag presensi peserta |
| `ada_berita_acara` | `INTEGER` | Tidak | `0` | Flag lampiran berita acara |
| `izin_wajah` | `INTEGER` | Tidak | `0` | Flag izin penayangan wajah peserta |
| `cek_nama` | `INTEGER` | Tidak | `0` | Validasi penamaan folder oleh HUMINKOM |
| `cek_foto` | `INTEGER` | Tidak | `0` | Validasi kualitas foto oleh HUMINKOM |
| `cek_video` | `INTEGER` | Tidak | `0` | Validasi video oleh HUMINKOM |
| `cek_dokumen` | `INTEGER` | Tidak | `0` | Validasi dokumen kelengkapan oleh HUMINKOM |
| `cek_izin_wajah` | `INTEGER` | Tidak | `0` | Validasi persetujuan etika privasi |
| `status` | `TEXT` | Tidak | `'menunggu'` | `belum_dikirim`, `menunggu`, `revisi`, `disetujui`, `ditolak` |
| `catatan_validasi` | `TEXT` | Tidak | `''` | Catatan revisi atau alasan penolakan |
| `pengirim_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `users(id)` ON DELETE SET NULL |
| `pengirim_nama` | `TEXT` | Tidak | `''` | Nama pengurus pengirim folder |
| `validator_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `users(id)` ON DELETE SET NULL |
| `validator_nama` | `TEXT` | Ya | `NULL` | Nama validator dari HUMINKOM |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu pembuatan |
| `updated_at` | `TEXT` | Tidak | ISO8601 | Waktu perubahan status validasi |

*Indeks*: `idx_folder_dok` (`status`, `bidang`).

#### Tabel: `dokumen`

Arsip berkas pendukung, LPJ, proposal, dan notulensi internal.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `proposal_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `proposals(id)` ON DELETE SET NULL |
| `nama` | `TEXT` | Tidak | - | Nama judul berkas |
| `file` | `TEXT` | Tidak | - | Nama fisik berkas tersimpan |
| `tipe` | `TEXT` | Tidak | - | MIME type (PDF, DOCX) |
| `ukuran` | `INTEGER` | Tidak | - | Ukuran dalam satuan byte |
| `jenis` | `TEXT` | Tidak | - | `proposal`, `lpj`, `notulensi`, `pendukung` |
| `akses` | `TEXT` | Tidak | `'internal'` | `internal` atau `pengurus` |
| `uploader_id` | `TEXT` | Tidak | - | *Foreign Key* ke `users(id)` |
| `uploader_nama` | `TEXT` | Tidak | - | Nama pengunggah |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu unggah |

*Indeks*: `idx_dokumen_proposal` (`proposal_id`).

#### Tabel: `notulensi` & `notulensi_tugas`

Pencatatan rapat organisasi dan pembagian tugas tindak lanjut.

- **`notulensi`**: `id`, `judul`, `tanggal`, `jam`, `lokasi`, `bidang`, `peserta`, `pembahasan`, `keputusan`, `status` (`draf`, `final`), `penulis_id`, `penulis_nama`, `created_at`, `updated_at`.
- **`notulensi_tugas`**: `id`, `notulensi_id` (*FK* `notulensi` ON DELETE CASCADE), `nama`, `pj`, `tenggat`, `status` (`belum`, `dikerjakan`, `selesai`), `urutan`.

---

### 3.4 Konten Publik, Agenda, & Data Bakat Mahasiswa

#### Tabel: `berita` & `pengumuman`

- **`berita`**: `id`, `judul`, `ringkasan`, `isi`, `kategori` (`kegiatan`, `prestasi`, `pengumuman`), `status` (`draf`, `terbit`), `penulis_id` (*FK* `users`), `terbit_at`, `album_id` (*FK* `album`), `created_at`, `updated_at`.
- **`pengumuman`**: `id`, `judul`, `isi`, `penting` (`0`/`1`), `berlaku_sampai`, `status` (`draf`, `terbit`), `terbit_at`, `penulis_id` (*FK* `users`), `updated_at`.

#### Tabel: `agenda` & `pendaftar_agenda`

- **`agenda`**: `id`, `nama`, `jenis` (`seminar`, `workshop`, `rekrutmen`, `lainnya`), `tanggal`, `jam`, `lokasi`, `deskripsi`, `pendaftaran` (`direncanakan`, `segera`, `dibuka`, `ditutup`), `link_daftar`, `kuota`, `biaya`, `info_bayar`, `label_bakat`, `status` (`draf`, `terbit`), `penulis_id`, `created_at`, `updated_at`.
- **`pendaftar_agenda`**: `id`, `agenda_id` (*FK* `agenda` ON DELETE CASCADE), `nama`, `nim` (`COLLATE NOCASE`), `email`, `lunas` (`0`/`1`), `lunas_at`, `hadir` (`0`/`1`), `hadir_at`, `created_at`. *Unique*: (`agenda_id`, `nim`).

#### Tabel: `agenda_pengeluaran`

Pencatatan pengeluaran riil kegiatan oleh pengurus berjabatan Bendahara.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `agenda_id` | `TEXT` | Tidak | - | *Foreign Key* ke `agenda(id)` ON DELETE CASCADE |
| `uraian` | `TEXT` | Tidak | - | Uraian pos belanja |
| `jumlah` | `INTEGER` | Tidak | - | Nominal pengeluaran (`CHECK (jumlah > 0)`) |
| `tanggal` | `TEXT` | Tidak | - | Tanggal transaksi pengeluaran |
| `catatan` | `TEXT` | Tidak | `''` | Keterangan pendukung |
| `pencatat_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `users(id)` ON DELETE SET NULL |
| `pencatat_nama` | `TEXT` | Tidak | `''` | Nama bendahara pencatat |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu pencatatan |
| `updated_at` | `TEXT` | Tidak | ISO8601 | Waktu pembaruan |

*Indeks*: `idx_agenda_pengeluaran` (`agenda_id`, `tanggal`).

---

### 3.5 Kewirausahaan & Kemitraan

#### Tabel: `mitra`, `usaha`, `usaha_perubahan`, & `pesanan_usaha`

- **`mitra`**: `id`, `nama`, `tipe` (`sponsor`, `mitra`, `media`), `bentuk_kerjasama`, `website`, `logo_file`, `status` (`draf`, `terbit`), `penulis_id`, `created_at`, `updated_at`.
- **`ajuan_kerjasama`**: `id`, `instansi`, `kontak`, `email`, `telepon`, `bentuk` (`sponsor`, `kolaborasi`, `media`, `lainnya`), `pesan`, `status` (`baru`, `dihubungi`, `selesai`), `created_at`.
- **`usaha`**: `id`, `nama`, `deskripsi`, `harga`, `link_pesan`, `foto_file`, `status` (`draf`, `terbit`), `penulis_id`, `created_at`, `updated_at`.
- **`usaha_perubahan`**: `id`, `usaha_id` (*FK* `usaha` ON DELETE CASCADE), `jenis` (`ubah`, `hapus`), `nama_baru`, `deskripsi_baru`, `harga_baru`, `link_pesan_baru`, `status_produk_baru`, `alasan`, `status` (`menunggu`, `disetujui`, `ditolak`), `catatan_validasi`, `pengaju_id`, `pengaju_nama`, `validator_id`, `validator_nama`, `created_at`, `updated_at`.
- **`pesanan_usaha`**: `id`, `usaha_id` (*FK* `usaha` ON DELETE CASCADE), `nama_pemesan`, `kontak`, `jumlah`, `catatan`, `status` (`baru`, `diproses`, `selesai`, `batal`), `created_at`.

---

### 3.6 Media Sosial & Manajemen Aset

#### Tabel: `aset_media` & `permintaan_aset`

- **`aset_media`**: `id`, `nama`, `jenis` (`foto`, `video`, `logo`, `template`, `dokumen`), `kegiatan`, `bidang`, `tag`, `akses` (`publik`, `internal`, `bidang`), `status` (`disetujui`, `menunggu_kurasi`, `aset_resmi`, `privat`, `arsip_tahunan`), `izin_wajah`, `ukuran`, `tautan`, `file`, `catatan_kurasi`, `folder_id` (*FK* `folder_dokumentasi`), `pengunggah_id`, `pengunggah_nama`, `created_at`, `updated_at`.
- **`permintaan_aset`**: `id`, `kebutuhan`, `jenis`, `bidang_peminta`, `peminta_id`, `peminta_nama`, `status` (`baru`, `diproses`, `selesai`, `ditolak`), `tautan_hasil`, `catatan`, `created_at`, `updated_at`.

#### Tabel: `konten_sosmed` & `permintaan_sosmed`

- **`konten_sosmed`**: `id`, `platform` (`instagram`, `tiktok`, `youtube`), `judul`, `caption`, `jadwal_tayang`, `jam_tayang`, `status` (`draf`, `terjadwal`, `terbit`), `tautan_lampiran`, `berita_id` (*FK* `berita`), `agenda_id` (*FK* `agenda`), `penulis_id`, `penulis_nama`, `created_at`, `updated_at`.
- **`permintaan_sosmed`**: `id`, `judul`, `platform`, `usulan_tanggal`, `keterangan`, `bidang_peminta`, `peminta_id`, `peminta_nama`, `status` (`baru`, `dijadwalkan`, `selesai`, `ditolak`), `catatan`, `created_at`, `updated_at`.

---

### 3.7 Seleksi Rekrutmen & Pemilihan Calon Ketua Umum

#### Tabel: `rekrutmen`, `rekrutmen_tahap`, `rekrutmen_bidang`, & `rekrutmen_pendaftar`

- **`rekrutmen`**: `id` (`1`), `judul`, `dibuka` (`0`/`1`), `tutup`, `syarat`, `link_daftar`, `hasil_umum` (`0`/`1`), `updated_at`.
- **`rekrutmen_tahap`**: `id`, `nama`, `urutan`, `mulai`, `selesai`, `status` (`draf`, `terbit`), `updated_at`.
- **`rekrutmen_bidang`**: `id`, `nama`, `tugas`, `kuota`, `urutan`, `status` (`draf`, `terbit`), `updated_at`.
- **`rekrutmen_pendaftar`**: `id`, `nama`, `nim` (`UNIQUE`), `email`, `bidang_id` (*FK* `rekrutmen_bidang`), `bidang_nama`, `alasan`, `link_gdrive`, `berkas_cv`, `berkas_portofolio`, `berkas_sks`, `cek_cv`, `cek_portofolio`, `cek_sks`, `status_berkas` (`menunggu`, `revisi`, `terima`, `tolak`), `catatan_berkas`, `pemeriksa_berkas_nama`, `status` (`baru`, `screening`, `wawancara`, `lulus`, `tidak_lulus`), `catatan`, `catatan_wawancara`, `pewawancara_nama`, `pewawancara_jabatan`, `wawancara_at`, `created_at`, `updated_at`.

#### Tabel: `rekrutmen_wawancara_panel`

Pemberian penilaian independen oleh 5 anggota Panel Pewawancara terhadap tiap kandidat pendaftar.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `pendaftar_id` | `TEXT` | Tidak | - | *Foreign Key* ke `rekrutmen_pendaftar(id)` ON DELETE CASCADE |
| `pewawancara_id` | `TEXT` | Tidak | - | *Foreign Key* ke `users(id)` ON DELETE CASCADE |
| `pewawancara_nama` | `TEXT` | Tidak | - | Nama anggota panel pewawancara |
| `jabatan_panel` | `TEXT` | Tidak | - | Jabatan panelis (`Ketua Umum`, `Sekum`, `Bendahara`, `Kabid PAO`, dll.) |
| `keputusan` | `TEXT` | Tidak | - | Pilihan hasil: `terima` atau `tolak` |
| `catatan` | `TEXT` | Tidak | `''` | Catatan penilaian kualitatif |
| `created_at` | `TEXT` | Tidak | ISO8601 | Waktu pencatatan hasil wawancara |

*Constraint Unik*: (`pendaftar_id`, `pewawancara_id`).

#### Tabel: `tahapan_pemilihan` & `pemilihan_kandidat`

- **`tahapan_pemilihan`**: `id`, `nama`, `urutan`, `mulai`, `selesai`, `keterangan`, `status` (`draf`, `terbit`), `updated_at`.
- **`pemilihan_kandidat`**: `id`, `nama`, `nim` (`UNIQUE`), `email`, `visi_misi`, `link_gdrive`, `berkas_cv`, `berkas_portofolio`, `berkas_sks`, `cek_cv`, `cek_portofolio`, `cek_sks`, `status_berkas`, `catatan_berkas`, `pemeriksa_berkas_nama`, `status` (`baru`, `screening`, `wawancara`, `lulus`, `tidak_lulus`), `catatan_wawancara`, `pewawancara_nama`, `pewawancara_jabatan`, `created_at`, `updated_at`.

---

### 3.8 Profil, Struktur, Galeri, Aspirasi, Prestasi, Publikasi, Dana, & Keamanan

#### Tabel: `profil` & `struktur`

- **`profil`**: `kunci` (*PK*: `tentang`, `visi`, `misi`, `sejarah`, `filosofi_logo`, `periode`), `isi` (`TEXT NOT NULL`), `updated_at` (`TEXT NOT NULL`).
- **`struktur`**: `id` (*PK*), `nama` (`TEXT`), `jabatan` (`TEXT`), `bidang` (`TEXT`), `departemen` (`TEXT DEFAULT ''`), `periode` (`TEXT`), `urutan` (`INTEGER DEFAULT 0`), `foto` (`TEXT`), `status` (`TEXT CHECK (status IN ('draf','terbit'))`), `updated_at` (`TEXT`).

#### Tabel: `album` & `foto_album`

- **`album`**: `id` (*PK*), `nama` (`TEXT`), `jenis` (`TEXT DEFAULT 'lainnya' CHECK (jenis IN ('seminar','workshop','rekrutmen','ldko','pkkmb','makrab','internal','mubes','minat_bakat','hima_excursion','rakasi','eksternal','lainnya'))`), `tanggal` (`TEXT`), `deskripsi` (`TEXT DEFAULT ''`), `status` (`TEXT DEFAULT 'draf' CHECK (status IN ('draf','terbit'))`), `penulis_id` (*FK* `users(id)`), `created_at` (`TEXT`), `updated_at` (`TEXT`).
- **`foto_album`**: `id` (*PK*), `album_id` (*FK* `album(id)` ON DELETE CASCADE), `file` (`TEXT`), `keterangan` (`TEXT DEFAULT ''`), `created_at` (`TEXT`).

#### Tabel: `aspirasi` (BILAS) & `prestasi`

- **`aspirasi`**: `id` (*PK*), `kategori` (`TEXT CHECK (kategori IN ('kegiatan','akademik','fasilitas','lainnya'))`), `judul` (`TEXT`), `isi` (`TEXT`), `email` (`TEXT NULL`), `status` (`TEXT DEFAULT 'baru' CHECK (status IN ('baru','diteruskan','ditanggapi','ditolak'))`), `tanggapan` (`TEXT DEFAULT ''`), `created_at` (`TEXT`), `updated_at` (`TEXT`).
- **`prestasi`**: `id` (*PK*), `jenis` (`TEXT CHECK (jenis IN ('lomba','karya','publikasi','mbkm','lainnya'))`), `tahun` (`INTEGER`), `peringkat` (`TEXT DEFAULT ''`), `judul` (`TEXT`), `siapa` (`TEXT DEFAULT ''`), `link` (`TEXT NULL`), `status` (`TEXT DEFAULT 'draf' CHECK (status IN ('draf','terbit'))`), `updated_at` (`TEXT`).

#### Tabel: `publikasi`

Menyimpan direktori karya ilmiah mahasiswa yang diajukan oleh pengurus atau anggota mandiri.

| Nama Kolom | Tipe Data | Nullable | Bawaan | Keterangan |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Tidak | - | *Primary Key* (UUIDv4) |
| `judul` | `TEXT` | Tidak | - | Judul karya ilmiah |
| `penulis` | `TEXT` | Tidak | - | Nama penulis karya |
| `jenis` | `TEXT` | Tidak | `'jurnal'` | `jurnal`, `prosiding`, `artikel`, `karya_tulis`, `laporan` |
| `tahun` | `INTEGER` | Tidak | - | Tahun publikasi |
| `abstrak` | `TEXT` | Tidak | - | Ringkasan isi naskah karya ilmiah |
| `kata_kunci` | `TEXT` | Tidak | `''` | Tag kata kunci dipisahkan koma |
| `tautan` | `TEXT` | Ya | `NULL` | Tautan DOI atau publikasi daring |
| `status` | `TEXT` | Tidak | `'draf'` | Visibilitas: `draf` atau `terbit` |
| `terbit_at` | `TEXT` | Ya | `NULL` | Waktu penerbitan |
| `penulis_id` | `TEXT` | Ya | `NULL` | *Foreign Key* ke `users(id)` ON DELETE SET NULL |
| `updated_at` | `TEXT` | Tidak | ISO8601 | Waktu pembaruan data |

#### Tabel: `dana` & `dana_mutasi`

Transparansi kampanye penggalangan dana sosial terbuka.

- **`dana`**: `id` (*PK*), `judul` (`TEXT`), `deskripsi` (`TEXT DEFAULT ''`), `target` (`INTEGER NULL`), `mulai` (`TEXT`), `selesai` (`TEXT NULL`), `info_rekening` (`TEXT DEFAULT ''`), `ditutup` (`INTEGER DEFAULT 0`), `status` (`TEXT DEFAULT 'draf' CHECK (status IN ('draf','terbit'))`), `penulis_id` (*FK* `users(id)` ON DELETE SET NULL), `created_at` (`TEXT`), `updated_at` (`TEXT`).
- **`dana_mutasi`**: `id` (*PK*), `dana_id` (*FK* `dana(id)` ON DELETE CASCADE), `jenis` (`TEXT CHECK (jenis IN ('masuk','keluar'))`), `tanggal` (`TEXT`), `pihak` (`TEXT DEFAULT ''`), `jumlah` (`INTEGER CHECK (jumlah > 0)`), `keterangan` (`TEXT DEFAULT ''`), `tampil_nama` (`INTEGER DEFAULT 0`), `created_at` (`TEXT`).

#### Tabel: `todo` & `pesan_kontak`

- **`todo`**: `id` (*PK*), `bidang` (`TEXT`), `judul` (`TEXT`), `pic` (`TEXT DEFAULT ''`), `tenggat` (`TEXT NULL`), `selesai` (`INTEGER DEFAULT 0`), `dibuat_oleh` (`TEXT NULL`), `created_at` (`TEXT`), `updated_at` (`TEXT`). *Indeks*: `idx_todo_bidang` (`bidang`).
- **`pesan_kontak`**: `id` (*PK*), `nama` (`TEXT`), `email` (`TEXT`), `telepon` (`TEXT DEFAULT ''`), `subjek` (`TEXT DEFAULT ''`), `pesan` (`TEXT`), `status` (`TEXT DEFAULT 'baru' CHECK (status IN ('baru','dibaca','dibalas'))`), `created_at` (`TEXT`), `updated_at` (`TEXT`). *Indeks*: `idx_pesan_kontak_status` (`status`, `created_at`).

#### Tabel: `log_sesi` & `trafik`

Audit jejak aktivitas masuk pengguna dan pemantauan trafik demi keamanan portal.

- **`log_sesi`**: `id` (*PK*), `user_id` (`TEXT NULL`), `email` (`TEXT DEFAULT ''`), `nama` (`TEXT DEFAULT ''`), `peristiwa` (`TEXT CHECK (peristiwa IN ('masuk','keluar','gagal'))`), `ip` (`TEXT DEFAULT ''`), `agen` (`TEXT DEFAULT ''`), `created_at` (`TEXT`). *Indeks*: `idx_log_sesi_waktu` (`created_at`).
- **`trafik`**: `user_id` (`TEXT`), `tanggal` (`TEXT`), `jumlah` (`INTEGER DEFAULT 0`), `terakhir_at` (`TEXT NULL`). *Primary Key*: (`user_id`, `tanggal`).

---

### 3.9 Tabel Pelengkap Skema Dokumentasi Organisasi

Tabel berikut disediakan di modul [server/src/tabel-tambahan.js](file:///d:/project%20website/hmsi-portal/server/src/tabel-tambahan.js) guna memenuhi kompatibilitas skema dokumentasi spesifikasi struktural organisasi:

- **`abouts`**: Profil pengenalan organisasi (`id`, `title`, `slug`, `description`, `image`, `created_at`, `updated_at`).
- **`archives`**: Arsip korespondensi surat dan dokumen fisik (`id`, `title`, `slug`, `perihal`, `nomor_surat`, `type`, `file`, `created_at`, `updated_at`).
- **`categories`**: Master kategori konten (`id`, `name`, `slug`, `created_at`, `updated_at`).
- **`fields`**: Master bidang organisasi (`id`, `name`, `slug`, `created_at`, `updated_at`).
- **`departments`**: Master departemen bidang (`id`, `name`, `slug`, `field_id`, `created_at`, `updated_at`).
- **`positions`**: Master posisi dan jabatan struktural (`id`, `name`, `slug`, `created_at`, `updated_at`).
- **`users_cms`**: Data anggota pengurus CMS (`id`, `user_id`, `name`, `email`, `nim`, `field_id`, `department_id`, `position_id`, `created_at`, `updated_at`).
- **`posts`**: Artikel dan publikasi tulisan (`id`, `title`, `slug`, `content`, `category_id`, `author_id`, `status`, `created_at`, `updated_at`).
- **`comments`**: Kolom tanggapan artikel (`id`, `post_id`, `name`, `email`, `comment`, `status`, `created_at`, `updated_at`).
- **`contacts`**: Direktori kontak narahubung (`id`, `name`, `email`, `phone`, `message`, `status`, `created_at`, `updated_at`).
- **`events`**: Agenda kegiatan organisasi (`id`, `title`, `slug`, `description`, `date`, `time`, `location`, `created_at`, `updated_at`).
- **`faqs`**: Tanya jawab umum seputar organisasi (`id`, `question`, `answer`, `order`, `created_at`, `updated_at`).

---

## 4. Mekanisme Migrasi & Integritas Non-Destruktif

Backend menerapkan pola migrasi berbasis pemeriksaan skema langsung pada saat aplikasi dijalankan (*runtime schema inspection*):

1. **Pemeriksaan Kolom**: Menggunakan kueri `PRAGMA table_info('nama_tabel')` sebelum mengeksekusi `ALTER TABLE ... ADD COLUMN`.
2. **Rekonstruksi Tabel untuk Perubahan Batasan (Constraint Replacement)**:
   Karena mesin SQLite tidak mendukung modifikasi `CHECK constraint` atau penghapusan kolom secara langsung pada tabel yang sudah terisi data, pembaruan skema dilakukan melalui transaksi atomik:
   - Membuat tabel baru `*_baru` dengan batasan validasi terkini.
   - Menyalin data menggunakan `INSERT INTO *_baru SELECT ... FROM *`.
   - Menghapus tabel lama (`DROP TABLE *`) dan mengubah nama tabel baru (`ALTER TABLE *_baru RENAME TO *`).
   - Mematikan dan menyalakan kembali penegakan *foreign key* (`PRAGMA foreign_keys = OFF / ON`) di dalam transaksi pembangun skema.
3. **Penyemaian Data Awal (Seeding)**:
   Fungsi `ensureAdmin()` mengecek ketiadaan akun berhak akses admin sebelum memasukkan akun administrator bawaan dari variabel lingkungan `.env`.
