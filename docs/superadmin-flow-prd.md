# Product Requirements Document (PRD) & User Flow: Super Admin (`super_admin`) — Portal HMSI UNPAM

> **Status Dokumen:** Production-Ready (Berdasarkan Implementasi Aktual)  
> **Target Peran:** `super_admin` (Administrator Teknis Tertinggi)  
> **Rute Utama:** `/dashboard/admin` (redirect default dari `/dashboard`)  
> **Referensi Kode:** [App.tsx](file:///d:/project%20website/hmsi-portal/src/App.tsx), [DashboardLayout.tsx](file:///d:/project%20website/hmsi-portal/src/components/dashboard/DashboardLayout.tsx), [guards.tsx](file:///d:/project%20website/hmsi-portal/src/components/dashboard/guards.tsx), [akses.js](file:///d:/project%20website/hmsi-portal/server/src/akses.js), [admin.js](file:///d:/project%20website/hmsi-portal/server/src/routes/admin.js), [roleAkses.js](file:///d:/project%20website/hmsi-portal/server/src/routes/roleAkses.js), [logSesi.js](file:///d:/project%20website/hmsi-portal/server/src/routes/logSesi.js)

---

## 1. Ringkasan Eksekutif & Tujuan

Peran **Super Admin (`super_admin`)** adalah tingkat otoritas teknis tertinggi pada Portal Web HMSI Universitas Pamulang. Peran ini dirancang untuk:

1. Mengelola tata kelola akun, peran (`role`), jabatan, bidang/divisi, serta matriks hak akses fitur (`role_akses_fitur`).
2. Memantau keamanan dan audit sistem melalui log sesi login/logout, trafik aktivitas harian, serta memblokir/mengaktifkan akses masuk akun.
3. Menangani laporan kendala teknis website (`jenis === 'website'`) secara eksklusif.
4. Menjalankan operasional administrasi inti (persetujuan akun, data admin, FAQ, pendaftaran anggota, struktur pengurus lintas periode, berita, agenda, galeri, dan laporan berkala) tanpa mencampuri wewenang fungsional khusus tertentu (seperti **Pesan Kontak** dan **Verifikasi Berkas Calon Ketum**).

---

## 2. Batasan Hak Akses (RBAC Matrix)

### 2.1 Yang Diizinkan untuk `super_admin`

| Grup Menu Sidebar | Menu | Rute Frontend | Endpoint Backend Utama |
| :--- | :--- | :--- | :--- |
| **Role** | Peran akun | `/dashboard/admin/peran` | `GET/PATCH /api/admin/users/*` |
| **Role** | Akses fitur | `/dashboard/admin/role` | `GET/PUT/POST /api/admin/akses-fitur/*` |
| **Akun, Sistem & Laporan** | Persetujuan akun | `/dashboard/admin` | `GET/PATCH/DELETE /api/admin/users*` |
| **Akun, Sistem & Laporan** | Data admin | `/dashboard/admin/data` | `GET /api/admin/data` |
| **Akun, Sistem & Laporan** | FAQ | `/dashboard/admin/faq` | `/api/kelola/faq*` |
| **Akun, Sistem & Laporan** | Daftarkan anggota | `/dashboard/admin/anggota` | `/api/admin/anggota*` |
| **Akun, Sistem & Laporan** | Struktur pengurus | `/dashboard/pengurus/struktur` | `/api/kelola/struktur*` (lintas periode) |
| **Akun, Sistem & Laporan** | Berita | `/dashboard/pengurus/berita` | `/api/kelola/berita*` |
| **Akun, Sistem & Laporan** | Agenda | `/dashboard/pengurus/agenda` | `/api/kelola/agenda*` |
| **Akun, Sistem & Laporan** | Galeri | `/dashboard/pengurus/galeri` | `/api/kelola/galeri*` |
| **Akun, Sistem & Laporan** | Log login & akses | `/dashboard/admin/log` | `GET/PATCH /api/admin/log-sesi*` |
| **Akun, Sistem & Laporan** | Laporan berkala | `/dashboard/laporan` | `GET /api/laporan*` |
| **Akun, Sistem & Laporan** | Laporan kendala | `/dashboard/kendala` | `/api/kendala*` (termasuk `jenis = 'website'`) |

### 2.2 Batasan Eksplisit (Ditolak untuk `super_admin`)

1. **Pesan Kontak (`/dashboard/pengurus/pesan-kontak`, `/api/kelola/pesan-kontak`)**
   - Tidak ditampilkan di sidebar `super_admin`, diblokir oleh `<RequireRole role="pengurus" strict />`, dan ditolak `403` oleh `bolehBacaPesanKontak(user)` (`akses.js`). Hanya untuk **BPH** serta **Ketua Bidang & Wakil Sekretaris Bidang PAO**.
2. **Verifikasi Berkas Calon Ketum (`POST /api/kelola/pemilihan/kandidat/:id/berkas`)**
   - Ditolak `403` untuk `super_admin`. Wewenang eksklusif **Bidang PAO** dan **Admin**.
3. **Perlindungan Anti-Lockout**
   - `super_admin` tidak dapat menurunkan perannya sendiri.
   - `super_admin` tidak dapat menurunkan atau menonaktifkan login akun `super_admin` terakhir yang aktif di sistem.
   - Akun `super_admin` tidak dapat dihapus melalui panel `/dashboard/admin`.

---

## 3. Alur Utama Super Admin (*User Flow*)

```mermaid
flowchart TD
    Start([Login via /masuk]) --> AuthCheck{Status approved & login_aktif?}
    AuthCheck -- Tidak --> Reject([401 / Ditolak])
    AuthCheck -- Ya --> Home["Redirect /dashboard -> /dashboard/admin"]

    Home --> RoleGroup["Grup Role"]
    Home --> SysGroup["Grup Akun, Sistem & Laporan"]

    RoleGroup --> Peran["Peran Akun (/dashboard/admin/peran)"]
    Peran --> PeranAct["Ubah role, jabatan, bidang, status keanggotaan, reset password"]
    PeranAct --> LockoutGuard{"Self-demote atau super_admin terakhir?"}
    LockoutGuard -- Ya --> Err400["Tolak 400 (Anti-Lockout)"]
    LockoutGuard -- Tidak --> SaveRole["Simpan ke tabel users & bump token_version"]

    RoleGroup --> Akses["Akses Fitur (/dashboard/admin/role)"]
    Akses --> AksesAct["Atur matriks fitur per role/bidang"]
    AksesAct --> SaveAkses["Simpan override ke role_akses_fitur"]

    SysGroup --> Log["Log Login & Akses (/dashboard/admin/log)"]
    Log --> LogAct["Pantau log_sesi & trafik; blokir/aktifkan login_aktif"]

    SysGroup --> Kendala["Laporan Kendala (/dashboard/kendala)"]
    Kendala --> KendalaAct["Tinjau, balas, & ubah status kendala website"]

    SysGroup --> Ops["Operasional: Persetujuan Akun, Data Admin, FAQ, Anggota, Struktur, Berita, Agenda, Galeri, Laporan"]
```

---

## 4. Kebutuhan Fungsional (*Functional Requirements*)

### FR-SA-01: Autentikasi & Pengalihan Awal
- **Trigger:** Pengguna login dengan `role = 'super_admin'`.
- **Perilaku:** `DashboardHome` mengarahkan ke `/dashboard/admin`. Sidebar merender `grupSuperAdmin` (`Role` dan `Akun, Sistem & Laporan`) tanpa grup menu pengurus umum.

### FR-SA-02: Manajemen Peran Akun (`/dashboard/admin/peran`)
- **Aktor:** `super_admin` (dilindungi `eSuperAdmin`).
- **Aksi:**
  - Mengubah `role` pengguna (`super_admin`, `admin`, `pengurus`, `pembina`, `kaprodi`).
  - Mengubah `jabatan` (`ketum`, `sekum`, `bendahara`, `wakil_kabid`, `kepala_bidang`, `anggota`).
  - Mengubah `bidang`/`divisi` dan status keanggotaan.
  - Mereset kata sandi akun pengguna.
  - Menghapus akun non-`super_admin`.
- **Validasi:** Menolak penurunan peran diri sendiri dan menolak penurunan `super_admin` terakhir yang berstatus `approved`.

### FR-SA-03: Manajemen Matriks Akses Fitur (`/dashboard/admin/role`)
- **Aktor:** `super_admin` (`requireRole('super_admin')` pada `roleAkses.js`).
- **Aksi:** Mengaktifkan/menonaktifkan fitur per target role/bidang dan mereset ke `DEFAULT_AKSES`.
- **Sinkronisasi:** Perubahan di `role_akses_fitur` langsung memengaruhi `aksesFitur` pada `/api/auth/me`, sidebar dinamis `DashboardLayout`, dan middleware `requireFitur` di server.

### FR-SA-04: Audit Log Sesi & Kontrol Akses Masuk (`/dashboard/admin/log`)
- **Aktor:** `super_admin` (`requireRole('super_admin')` pada `logSesi.js`).
- **Aksi:** Melihat riwayat login/logout (`log_sesi`), statistik trafik harian (`trafik`), serta mengubah status `login_aktif` pengguna.
- **Validasi:** Tidak boleh menonaktifkan `login_aktif` pada `super_admin` aktif terakhir.

### FR-SA-05: Pengelolaan Struktur Lintas Periode (`/dashboard/pengurus/struktur`)
- **Perilaku:** `bolehKelolaStruktur` mengizinkan `super_admin` mengelola seluruh baris periode kepengurusan (berbeda dengan Ketua Umum yang dibatasi pada periode berjalan).

### FR-SA-06: Penanganan Kendala Teknis Website (`/dashboard/kendala`)
- **Perilaku:** Laporan dengan `jenis === 'website'` hanya dapat dibaca, dibalas, dan diubah statusnya oleh `super_admin`.

---

## 5. Kriteria Penerimaan (*Acceptance Criteria*)

1. `super_admin` hanya melihat 2 grup menu (`Role` dan `Akun, Sistem & Laporan`) tanpa menu `Pesan kontak`.
2. Akses langsung ke `/dashboard/pengurus/pesan-kontak` oleh `super_admin` dialihkan ke `/dashboard`, dan API `/api/kelola/pesan-kontak` mengembalikan `403`.
3. `super_admin` tidak dapat menurunkan perannya sendiri, menghapus akun `super_admin`, atau menonaktifkan `super_admin` aktif terakhir.
4. Perubahan pada `/dashboard/admin/role` langsung tercermin pada menu sidebar dan proteksi API role target.
