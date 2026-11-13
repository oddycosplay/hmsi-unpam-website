# Peran akun portal HMSI

Urutan peran, dari yang paling tinggi:

| No | Peran | Fungsi | Hak utama |
| --- | --- | --- | --- |
| 1 | Super admin | Mengelola website dan mengatur akses serta peran akun | Semua hak admin, plus mengubah peran setiap akun di halaman Peran akun |
| 2 | Admin | Mengelola tampilan website | Menyetujui pendaftar akun, mengelola konten yang diizinkan admin |
| 3 | Pembina | Memeriksa proposal dan memberi catatan | Antrean pemeriksaan, pratinjau dokumen, dan catatan |
| 4 | Kaprodi | Memantau dan memvalidasi kegiatan | Pemantauan (baca saja), laporan berkala |
| 5 | Pengurus | Menjalankan kegiatan dan konten sesuai bidang | Dashboard bidang, proposal, berita acara, dan konten sesuai bidang |
| - | Mahasiswa tanpa login | Pengunjung publik | Membaca landing dan halaman publik |

## Catatan

- Akun pertama dibuat dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `server/.env` dengan peran super admin.
- Super admin tidak bisa menurunkan perannya sendiri, dan sistem selalu menyisakan minimal satu super admin.
- Halaman Peran akun hanya muncul untuk super admin (`/dashboard/admin/peran`).
- Admin dan super admin sama-sama bisa mengakses halaman yang diizinkan untuk admin. Di kode, pengecekan dilakukan lewat `eAdmin` (server) dan `eAdminUser` (frontend).
- Mahasiswa tidak punya akun dan tidak bisa login. Mereka hanya membaca halaman publik.
