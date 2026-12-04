# Skema Basis Data & Arsitektur: Voting Online Pemilihan Ketua Umum HMSI UNPAM

Dokumen ini mendefinisikan skema basis data, aturan integritas, prinsip kerahasiaan suara (*secret ballot*), kontrak API, dan alur bisnis untuk modul **Voting Online** Pemilihan Ketua Umum HMSI Universitas Pamulang (MUBES V dan periode berikutnya).

Seluruh desain mengikuti stack eksisting pada [docs/database.md](file:///d:/project%20website/hmsi-portal/docs/database.md):

- **RDBMS**: SQLite 3 via `better-sqlite3` (`journal_mode = WAL`, `foreign_keys = ON`)
- **Backend**: Express 5 + Zod + JWT/Cookie Auth
- **Frontend**: React + TypeScript
- **Konvensi**: Primary key `TEXT` (UUIDv4), timestamp ISO-8601 UTC (`created_at`, `updated_at`), evaluasi jadwal berbasis `Asia/Jakarta` (WIB).

---

## 1. Prinsip Arsitektur & Keamanan

| Prinsip | Implementasi |
| :--- | :--- |
| **Kerahasiaan Suara (*Secret Ballot*)** | Identitas pemilih (`voting_pemilih`) **dipisahkan total** dari kotak suara (`voting_suara`). Tabel `voting_suara` tidak memiliki kolom `pemilih_id`, `user_id`, `nim`, maupun `ip_address`. |
| **Satu Pemilih, Satu Suara (*One Person, One Vote*)** | Ditegakkan pada level basis data melalui `UNIQUE (sesi_id, nim COLLATE NOCASE)` pada `voting_pemilih` serta transaksi atomik `db.transaction()` yang memeriksa `status = 'belum_memilih'` sebelum memasukkan baris ke `voting_suara`. |
| **Sinkronisasi Online & Offline** | Kolom `kanal` (`'online'` atau `'offline'`) pada `voting_pemilih` memastikan mahasiswa yang sudah menggunakan hak pilih di TPS luring (*offline*) ditandai `sudah_memilih` sehingga tidak dapat memilih ulang secara daring (*online*), begitu pula sebaliknya. |
| **Verifikasi Tanpa Memecah Anonimitas** | Pemilih menerima kode tanda terima acak (`receipt_hash`) yang dapat dicek keberadaannya di `voting_suara` tanpa mengungkap identitas pemilih. |
| **Sinkronisasi Rekap Eksisting** | Hasil agregasi `COUNT(*)` per kandidat dari `voting_suara` disinkronkan ke kolom `suara_online` pada tabel eksisting `hasil_calon_pemilihan` setelah sesi voting ditutup dan disahkan panitia. |

---

## 2. Diagram Relasi Entitas (ERD)

```mermaid
erDiagram
    tahapan_pemilihan ||--o| voting_sesi : "mengatur jadwal"
    voting_sesi ||--o{ voting_kandidat : "memiliki calon"
    voting_sesi ||--o{ voting_pemilih : "daftar pemilih tetap"
    voting_sesi ||--o{ voting_suara : "kotak suara anonim"
    voting_sesi ||--o{ voting_audit_log : "riwayat operasional"

    voting_kandidat ||--o{ voting_suara : "menerima suara"
    voting_kandidat |o--o| hasil_calon_pemilihan : "sinkron rekap"

    voting_pemilih ||--o{ voting_otp : "verifikasi hak pilih"
    users ||--o{ voting_audit_log : "aktor panitia"
```

> [!IMPORTANT]
> Perhatikan bahwa **tidak ada relasi (*foreign key*)** antara `voting_pemilih` dan `voting_suara`. Pemisahan ini wajib dipertahankan agar tidak ada pihak (termasuk Super Admin) yang dapat melacak pilihan suara individu.

---

## 3. Skema DDL SQLite (`server/src/db.js`)

```sql
-- 1. Sesi Voting Online (per periode MUBES / pemilihan)
CREATE TABLE IF NOT EXISTS voting_sesi (
  id TEXT PRIMARY KEY,
  periode TEXT NOT NULL,                               -- Contoh: '2026-2027'
  judul TEXT NOT NULL,                                 -- Contoh: 'Pemilihan Ketua Umum HMSI MUBES V'
  tahapan_id TEXT REFERENCES tahapan_pemilihan(id) ON DELETE SET NULL,
  mulai_at TEXT NOT NULL,                              -- ISO-8601 (WIB/UTC) waktu buka bilik suara
  selesai_at TEXT NOT NULL,                            -- ISO-8601 waktu tutup bilik suara
  status TEXT NOT NULL DEFAULT 'draf'
    CHECK (status IN ('draf', 'dibuka', 'ditutup', 'disahkan')),
  catatan TEXT NOT NULL DEFAULT '',
  dibuat_oleh TEXT REFERENCES users(id) ON DELETE SET NULL,
  disahkan_oleh TEXT REFERENCES users(id) ON DELETE SET NULL,
  disahkan_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_voting_sesi_status ON voting_sesi(status);
CREATE INDEX IF NOT EXISTS idx_voting_sesi_periode ON voting_sesi(periode);

-- 2. Kandidat Calon Ketua Umum per Sesi Voting
CREATE TABLE IF NOT EXISTS voting_kandidat (
  id TEXT PRIMARY KEY,
  sesi_id TEXT NOT NULL REFERENCES voting_sesi(id) ON DELETE CASCADE,
  nomor_urut INTEGER NOT NULL CHECK (nomor_urut >= 1),
  nama TEXT NOT NULL,
  nim TEXT NOT NULL DEFAULT '',
  foto TEXT,                                           -- Nama berkas WebP di server/data/berkas/gambar
  visi TEXT NOT NULL DEFAULT '',
  misi TEXT NOT NULL DEFAULT '',
  program_unggulan TEXT NOT NULL DEFAULT '',
  hasil_calon_id TEXT REFERENCES hasil_calon_pemilihan(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'aktif'
    CHECK (status IN ('aktif', 'didiskualifikasi', 'mengundurkan_diri')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (sesi_id, nomor_urut)
);

CREATE INDEX IF NOT EXISTS idx_voting_kandidat_sesi ON voting_kandidat(sesi_id, nomor_urut);

-- 3. Daftar Pemilih Tetap (DPT) & Status Penggunaan Hak Pilih (Khusus Prodi Sistem Informasi: Mahasiswa Aktif & Alumni)
CREATE TABLE IF NOT EXISTS voting_pemilih (
  id TEXT PRIMARY KEY,
  sesi_id TEXT NOT NULL REFERENCES voting_sesi(id) ON DELETE CASCADE,
  nim TEXT NOT NULL,
  nama TEXT NOT NULL,
  prodi TEXT NOT NULL DEFAULT 'Sistem Informasi'
    CHECK (prodi = 'Sistem Informasi'),                -- Dikunci khusus Program Studi Sistem Informasi
  kategori_pemilih TEXT NOT NULL DEFAULT 'mahasiswa_aktif'
    CHECK (kategori_pemilih IN ('mahasiswa_aktif', 'alumni')),
  semester TEXT NOT NULL DEFAULT '',                   -- Diisi semester 1–8/9+ (mahasiswa aktif) atau tahun lulus (alumni)
  email TEXT NOT NULL DEFAULT '',
  angkatan TEXT NOT NULL DEFAULT '',
  user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'belum_memilih'
    CHECK (status IN ('belum_memilih', 'sudah_memilih', 'tidak_sah')),
  kanal TEXT CHECK (kanal IN ('online', 'offline')),
  waktu_memilih TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (sesi_id, nim COLLATE NOCASE)
);

CREATE INDEX IF NOT EXISTS idx_voting_pemilih_sesi_status ON voting_pemilih(sesi_id, status);
CREATE INDEX IF NOT EXISTS idx_voting_pemilih_email ON voting_pemilih(sesi_id, email COLLATE NOCASE);

-- 4. Token / OTP Verifikasi Pemilih (disimpan dalam bentuk hash SHA-256)
CREATE TABLE IF NOT EXISTS voting_otp (
  id TEXT PRIMARY KEY,
  sesi_id TEXT NOT NULL REFERENCES voting_sesi(id) ON DELETE CASCADE,
  pemilih_id TEXT NOT NULL REFERENCES voting_pemilih(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL,                            -- SHA-256 hex dari kode OTP / token sesi
  percobaan INTEGER NOT NULL DEFAULT 0,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_voting_otp_pemilih ON voting_otp(pemilih_id, expires_at);

-- 5. Kotak Suara Anonim (Secret Ballot Box — TANPA identitas pemilih)
CREATE TABLE IF NOT EXISTS voting_suara (
  id TEXT PRIMARY KEY,
  sesi_id TEXT NOT NULL REFERENCES voting_sesi(id) ON DELETE CASCADE,
  kandidat_id TEXT NOT NULL REFERENCES voting_kandidat(id) ON DELETE RESTRICT,
  receipt_hash TEXT NOT NULL UNIQUE,                   -- Hash tanda terima untuk verifikasi pascavoting
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_voting_suara_sesi_kandidat ON voting_suara(sesi_id, kandidat_id);

-- 6. Log Audit Operasional Panitia (tanpa mencatat pilihan suara individu)
CREATE TABLE IF NOT EXISTS voting_audit_log (
  id TEXT PRIMARY KEY,
  sesi_id TEXT NOT NULL REFERENCES voting_sesi(id) ON DELETE CASCADE,
  aktor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  aktor_nama TEXT NOT NULL,
  aksi TEXT NOT NULL,                                  -- Contoh: 'BUKA_SESI', 'IMPOR_DPT', 'TANDAI_OFFLINE', 'TUTUP_SESI', 'SAHKAN_HASIL'
  detail TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_voting_audit_sesi ON voting_audit_log(sesi_id, created_at DESC);
```

---

## 4. Kamus Data Ringkas

| Tabel | Peran Utama | Sensitivitas |
| :--- | :--- | :--- |
| `voting_sesi` | Konfigurasi jadwal, status buka/tutup, dan pengesahan sesi pemilihan. | Publik (ringkasan), Kelola oleh PAO/Super Admin |
| `voting_kandidat` | Daftar calon sah yang dapat dipilih pada bilik suara online. | Publik (saat sesi aktif/diumumkan) |
| `voting_pemilih` | Daftar Pemilih Tetap (DPT) mahasiswa SI UNPAM dan status sudah/belum memilih. | Internal Panitia (PAO, Sekum, Super Admin) |
| `voting_otp` | Kode verifikasi sekali pakai (hash SHA-256) sebelum surat suara dibuka. | Rahasia (hanya server) |
| `voting_suara` | Penyimpanan surat suara anonim; tidak pernah di-JOIN dengan identitas pemilih. | Agregat only (per kandidat) |
| `voting_audit_log` | Jejak akuntabilitas operasional panitia MUBES. | Internal Panitia, Pembina, Kaprodi, Super Admin |

---

## 5. Alur Transaksi Atomik Pemungutan Suara

Untuk mencegah *double voting* dan *race condition*, pengiriman suara wajib dijalankan dalam satu transaksi `better-sqlite3` (`db.transaction()`):

```mermaid
sequenceDiagram
    actor Pemilih as Mahasiswa (DPT)
    participant API as Express API (/api/voting)
    participant DB as SQLite (WAL Transaction)

    Pemilih->>API: 1. Minta verifikasi (NIM + Email)
    API->>DB: Cek sesi 'dibuka' & pemilih 'belum_memilih'
    DB-->>API: Valid
    API->>DB: Simpan hash OTP di voting_otp (TTL 10 menit)
    API-->>Pemilih: Kirim OTP / Token Verifikasi

    Pemilih->>API: 2. Kirim suara (kandidat_id + token verifikasi)
    API->>DB: BEGIN IMMEDIATE TRANSACTION
    DB->>DB: Validasi sesi = 'dibuka' & waktu sekarang ∈ [mulai_at, selesai_at]
    DB->>DB: Validasi kandidat_id aktif di sesi_id
    DB->>DB: UPDATE voting_pemilih SET status='sudah_memilih', kanal='online', waktu_memilih=now WHERE id=? AND status='belum_memilih'
    Note over DB: Jika changes !== 1 -> ROLLBACK (409 Sudah Memilih)
    DB->>DB: UPDATE voting_otp SET used_at=now WHERE id=?
    DB->>DB: INSERT INTO voting_suara (id, sesi_id, kandidat_id, receipt_hash)
    DB-->>API: COMMIT + receipt_hash
    API-->>Pemilih: 201 Suara Tercatat (tampilkan receipt_hash)
```

---

## 6. Kontrak Endpoint API & Hak Akses

### 6.1 Endpoint Publik & Pemilih (`/api/voting`)

| Metode | Endpoint | Akses | Fungsi |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/voting/aktif` | Publik | Mengambil metadata sesi voting aktif (`judul`, `mulaiAt`, `selesaiAt`, `status`) dan daftar `voting_kandidat` aktif. |
| `POST` | `/api/voting/verifikasi/minta` | Publik (Rate-limited) | Memverifikasi NIM & email pada `voting_pemilih`, lalu menerbitkan OTP/token verifikasi. |
| `POST` | `/api/voting/suara` | Pemilih terverifikasi | Menjalankan transaksi atomik pencatatan suara anonim dan mengembalikan `receiptHash`. |
| `GET` | `/api/voting/tanda-terima/:receiptHash` | Publik | Memverifikasi bahwa `receipt_hash` tercatat di `voting_suara` (mengembalikan status valid & timestamp, tanpa nama calon/pemilih). |

### 6.2 Endpoint Pengelolaan Panitia (`/api/kelola/voting`)

| Metode | Endpoint | Akses | Fungsi |
| :---: | :--- | :--- | :--- |
| `GET` / `POST` / `PATCH` | `/api/kelola/voting/sesi` | PAO, Super Admin | Membuat, mengubah jadwal, membuka, atau menutup sesi voting. |
| `POST` / `PATCH` / `DELETE` | `/api/kelola/voting/sesi/:id/kandidat` | PAO, Super Admin | Mengelola daftar kandidat resmi hasil verifikasi berkas. |
| `GET` / `POST` | `/api/kelola/voting/sesi/:id/dpt` | PAO, Sekum, Super Admin | Melihat ringkasan partisipasi dan mengimpor Daftar Pemilih Tetap (DPT). |
| `PATCH` | `/api/kelola/voting/sesi/:id/dpt/:pid/offline` | PAO, Sekum, Super Admin | Menandai pemilih yang mencoblos di TPS luring (`kanal = 'offline'`, `status = 'sudah_memilih'`). |
| `POST` | `/api/kelola/voting/sesi/:id/sahkan` | PAO, Super Admin | Menutup sesi, menghitung rekap `COUNT(*)` dari `voting_suara`, dan menyinkronkan `suara_online` ke `hasil_calon_pemilihan`. |
| `GET` | `/api/kelola/voting/sesi/:id/audit` | PAO, Sekum, Pembina, Kaprodi, Super Admin | Melihat log operasional panitia (`voting_audit_log`). |

---

## 7. Hal yang Belum Ditentukan pada Requirement

Sesuai aturan proyek, beberapa keputusan bisnis berikut **belum ditentukan pada requirement** dan perlu disepakati pengurus/panitia MUBES sebelum implementasi penuh ke kode produksi:

1. **Mekanisme Autentikasi Pemilih**: Belum ditentukan pada requirement apakah pemilih diverifikasi melalui OTP ke email mahasiswa, login akun anggota portal (`users`), atau kode token cetak/digital yang dibagikan panitia MUBES.
2. **Sumber Data DPT**: Belum ditentukan pada requirement apakah Daftar Pemilih Tetap (DPT) diimpor dari berkas CSV/Excel resmi Prodi Sistem Informasi atau diambil dari tabel `users` / `users_cms`.
3. **Visibilitas Perolehan Suara (*Live Count* vs *Sealed*)**: Belum ditentukan pada requirement apakah total suara sementara ditampilkan saat sesi berlangsung atau tetap tertutup hingga sesi ditutup dan disahkan ke `hasil_calon_pemilihan`.
4. **Ambang Batas Kuorum MUBES**: Belum ditentukan pada requirement mengenai persentase kuorum minimum agar hasil voting dinyatakan sah.
