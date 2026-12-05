# PRD: Super Admin (`super_admin`) — Portal HMSI UNPAM

> **Target Peran:** `super_admin` (Administrator Teknis Tertinggi)  
> **Rute Utama:** `/dashboard/admin` (redirect default dari `/dashboard`)  
<!-- markdownlint-disable-next-line MD051 -->
> **Lihat Diagram Alir:** [Super Admin Flow](#/f/flows/superadmin-flow.canvas.json)

---

## 1\. Ringkasan Eksekutif

Peran **Super Admin (**`super_admin`**)** adalah tingkat otoritas teknis tertinggi pada Portal Web HMSI Universitas Pamulang. Peran ini mengelola tata kelola akun & peran, matriks hak akses fitur (`role_akses_fitur`), audit log sesi & trafik, penanganan kendala teknis website, serta operasional inti organisasi tanpa mencampuri wewenang fungsional khusus (**Pesan Kontak** dan **Verifikasi Berkas Calon Ketum**).

---

## 2\. Diagram Alir (*User Flow*)

```embed
doc: flows/superadmin-flow.canvas.json
```

---

## 3\. Batasan Hak Akses (RBAC Matrix)

### 3.1 Menu & Rute yang Diizinkan

| Grup Menu | Menu | Rute Frontend | Endpoint Backend |
| --- | --- | --- | --- |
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

### 3.2 Batasan Eksplisit (Ditolak)

- **Pesan Kontak (**`/dashboard/pengurus/pesan-kontak`**,** `/api/kelola/pesan-kontak`**)**: Tidak ada di sidebar `super_admin`, diblokir oleh `<RequireRole role="pengurus" strict />`, dan ditolak `403` oleh `bolehBacaPesanKontak(user)`. Hanya untuk **BPH** serta **Ketua Bidang & Wakil Sekretaris Bidang PAO**.
- **Verifikasi Berkas Calon Ketum (**`POST /api/kelola/pemilihan/kandidat/:id/berkas`**)**: Ditolak `403` untuk `super_admin` (khusus **Bidang PAO** dan **Admin**).
- **Perlindungan Anti-Lockout**: Tidak dapat menurunkan peran sendiri, menonaktifkan `login_aktif` pada `super_admin` aktif terakhir, atau menghapus akun `super_admin` dari panel.

---

## 4\. Kebutuhan Fungsional

- **FR-SA-01 Autentikasi & Redirect**: Login `super_admin` diarahkan ke `/dashboard/admin` dengan sidebar `grupSuperAdmin` (`Role` dan `Akun, Sistem & Laporan`).
- **FR-SA-02 Manajemen Peran Akun**: Mengubah `role`, `jabatan`, `bidang`, status keanggotaan, reset kata sandi, dan menghapus akun non-`super_admin`.
- **FR-SA-03 Manajemen Akses Fitur**: Mengatur matriks fitur per role/bidang di `role_akses_fitur` yang langsung menyinkronkan menu sidebar & proteksi API.
- **FR-SA-04 Audit Log & Kontrol Sesi**: Memantau `log_sesi` & `trafik`, serta mengaktifkan/menonaktifkan `login_aktif` pengguna.
- **FR-SA-05 Struktur Lintas Periode**: Mengelola seluruh periode struktur pengurus tanpa batasan periode berjalan.
- **FR-SA-06 Kendala Teknis Website**: Menangani laporan kendala dengan `jenis === 'website'` secara eksklusif.

---

## 5\. Kriteria Penerimaan

- [ ] `super_admin` hanya melihat 2 grup menu (`Role` dan `Akun, Sistem & Laporan`) tanpa `Pesan kontak`.
- [ ] Akses langsung `/dashboard/pengurus/pesan-kontak` dialihkan ke `/dashboard` dan API mengembalikan `403`.
- [ ] Self-demote dan penghapusan/penonaktifan `super_admin` terakhir ditolak.
- [ ] Perubahan matriks di `/dashboard/admin/role` langsung berlaku pada role target.
