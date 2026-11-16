# Klasifikasi & Hirarki Peran Akun: Portal HMSI UNPAM

Dokumen ini mendefinisikan urutan hirarki peran akun, wewenang akses, dan batas tanggung jawab fungsional pada Portal Web Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang.

---

## 1. Hirarki Tingkatan Peran (*Role Hierarchy*)

Urutan peran akun dari tingkat tertinggi hingga pengguna publik:

| No | Peran (`role`) | Target Pengguna | Tanggung Jawab & Hak Akses Utama |
| :---: | :--- | :--- | :--- |
| **1** | **Super Admin** (`super_admin`) | Administrator Teknis Tertinggi | Memiliki kendali menyeluruh atas seluruh modul sistem; mengelola peran pengguna di panel khusus (`/dashboard/admin/peran`), audit log masuk (`/dashboard/admin/log`), mereset kata sandi akun, serta menghapus akun nonaktif. |
| **2** | **Admin** (`admin`) | Koordinator Bidang HUMINKOM | Memverifikasi dan menyetujui/menolak pendaftaran akun baru (`/dashboard/admin`), mendaftarkan akun anggota manual (`/dashboard/admin/anggota`), serta memiliki akses pengelolaan penuh atas seluruh modul konten (CMS). |
| **3** | **Pembina** (`pembina`) | Dosen Pembina Organisasi | Memeriksa proposal kegiatan tahap ke-4 (menyetujui ke Kaprodi, mengembalikan dengan catatan evaluasi, atau menolak permanen), mengunggah berkas template dokumen pengesahan, dan mengakses laporan berkala analitis. |
| **4** | **Kaprodi** (`kaprodi`) | Ketua Program Studi Sistem Informasi | Melakukan validasi akhir proposal kegiatan tahap ke-5 (satu-satunya tahap penentu terbitnya lembar pengesahan), memiliki hak tolak permanen, memantau seluruh program kerja dan berita acara via dashboard eksekutif dan kalender proker. |
| **5** | **Pengurus** (`pengurus`) | Fungsionaris & Anggota Pengurus Aktif | Mengajukan proposal kegiatan bidang, mengelola rencana program kerja, menyusun berita acara kegiatan, mengunggah arsip dokumen, serta mengelola modul fungsional sesuai pembagian bidang dan jabatan struktural. |
| **6** | **Anggota** (`anggota`) | Mahasiswa Anggota Terdaftar HMSI | Akun khusus mahasiswa terdaftar (didaftarkan oleh Admin) dengan hak akses terbatas pada dashboard pengajuan dan pengelolaan karya publikasi ilmiah mandiri (`/dashboard/anggota/publikasi`). |
| **-** | **Publik / Mahasiswa Umum** | Pengunjung Umum (Tanpa Akun) | Membaca seluruh konten terbit (berita, agenda, profil, pengumuman, katalog usaha, arsip kegiatan, transparansi dana); mendaftar kegiatan seminar/workshop; mengirimkan aspirasi mahasiswa (BILAS); mendaftar seleksi rekrutmen pengurus dan mengecek status kelulusan mandiri. |

---

## 2. Ketentuan & Aturan Keamanan Akun

1. **Inisialisasi Akun Pertama**: Akun Super Admin pertama dibuat secara otomatis oleh server saat inisialisasi awal basis data menggunakan variabel lingkungan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang tertera pada berkas konfigurasi `server/.env`.
2. **Perlindungan Akun Super Admin**:
   - Super Admin tidak dapat menurunkan atau mencabut perannya sendiri di sistem.
   - Sistem mewajibkan minimal tersisa satu akun berstatus `super_admin` aktif di basis data untuk mencegah kebuntuan administrasi (*lockout*).
   - Akun Super Admin yang sedang aktif masuk tidak dapat dihapus dari panel pengguna.
3. **Pemisahan Hak Administrator**:
   - Menu pengaturan peran pengguna (`/dashboard/admin/peran`) dan log aktivitas (`/dashboard/admin/log`) bersifat eksklusif untuk peran `super_admin`.
   - Modul persetujuan akun pendaftar (`/dashboard/admin`) dapat diakses setara oleh peran `admin` maupun `super_admin` melalui proteksi server `eAdmin`.
4. **Kebijakan Mahasiswa Umum**: Mahasiswa umum tidak memerlukan akun login untuk mengakses layanan publik portal, pendaftaran kegiatan, maupun pengiriman aspirasi demi kemudahan partisipasi.
