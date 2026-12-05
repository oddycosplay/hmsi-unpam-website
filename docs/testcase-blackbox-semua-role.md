# Dokumen Test Case Pengujian Black-Box — Semua Role (Portal HMSI UNPAM)

Dokumen ini berisi daftar lengkap **Test Case Pengujian Black-Box** untuk seluruh peran (*role* dan *sub-role*) pada **Portal Web HMSI Universitas Pamulang**. Seluruh skenario disusun berdasarkan implementasi aktual pada rute frontend, endpoint backend, matriks hak akses ([server/src/roleAksesCatalog.js](file:///d:/project%20website/hmsi-portal/server/src/roleAksesCatalog.js) & [server/src/akses.js](file:///d:/project%20website/hmsi-portal/server/src/akses.js)), serta skema basis data ([docs/database.md](file:///d:/project%20website/hmsi-portal/docs/database.md)).

---

## 1. Informasi Pengujian & Akun Uji Lokal

- **URL Aplikasi (Dev)**: `http://localhost:5176` (API proxy `http://localhost:3001`)
- **Metode Pengujian**: Black-Box Testing (*Functional*, *Boundary*, *Negative*, *Role-Based Access Control*)
- **Keterangan Status**: `[ ]` Belum diuji · `PASS` Sesuai · `FAIL` Tidak sesuai

| Grup | Role / Sub-Role | Contoh Akun Uji Lokal (`seed-akun-uji.mjs` / DB) |
| :--- | :--- | :--- |
| Publik | Pengunjung / Mahasiswa SI / Alumni SI | Tanpa login |
| Sistem | Super Admin (`super_admin`) | `superadmin.uji@hmsi.local` / `superadmin.uji@hmsi.local` |
| Sistem | Admin (`admin`) | `admin.uji@hmsi.local` |
| Akademik | Pembina (`pembina`) | `pembina.uji@hmsi.local` |
| Akademik | Kaprodi (`kaprodi`) | `kaprodi.uji@hmsi.local` |
| Keanggotaan | Anggota (`anggota`) | Akun terdaftar berstatus `approved` dengan role `anggota` |
| BPH (Inti) | Ketua Umum (`pengurus` · `ketum`) | `ketum.uji@hmsi.local` / `ketum.uji@hmsi.local` |
| BPH (Inti) | Sekretaris Umum (`pengurus` · `sekum`) | `sekum.uji@hmsi.local` / `sekum.uji@hmsi.local` |
| BPH (Inti) | Bendahara Umum (`pengurus` · `bendahara`) | `bendum.uji@hmsi.local` |
| Bidang | Bidang PA (`pengurus` · `PA`) | `kabid-pa.uji@hmsi.local` |
| Bidang | Bidang PAO (`pengurus` · `PAO`) | `kabid-pao.uji@hmsi.local` / `kabid-pao.uji@hmsi.local` |
| Bidang | Bidang HUMINKOM (`pengurus` · `HUMINKOM`) | `kabid-huminkom.uji@hmsi.local` / `kabid-huminkom.uji@hmsi.local` |
| Bidang | Bidang KWH (`pengurus` · `KWH`) | `kabid-kwh.uji@hmsi.local` |
| Bidang | Bidang MB (`pengurus` · `MB`) | `kabid-mb.uji@hmsi.local` |

---

## 2. Pengunjung Publik (Guest / Mahasiswa SI / Alumni SI)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-PUB-01** | Beranda (`/`) | Memuat beranda publik & navigasi | Buka `/`, cek banner pengumuman, hero, pita visi, berita, agenda, dan navbar pada layar `1280×800` & mobile. | Seluruh bagian tampil utuh, tombol `Masuk Pengurus` tidak terpotong di `1280px`, tanpa error konsol. | Positif | `[ ]` |
| **BB-PUB-02** | Profil & Visi Misi (`/profil/visi-misi`, `/profil/sejarah/angkatan`) | Membaca Visi-Misi & daftar angkatan | Buka `/profil/visi-misi` lalu `/profil/sejarah/angkatan`. | Kartu Visi, grid Misi bernomor, RAKUSO, serta urutan angkatan (`Lebah`, `Golden`, `Sirius`, `Jati`, `Pokel`) tampil benar. | Positif | `[ ]` |
| **BB-PUB-03** | Struktur Pengurus (`/profil/struktur/2026-2027`) | Melihat struktur periode berjalan | Buka `/profil/struktur`, klik `Periode 2026-2027`. | Halaman terbuka (tidak terkunci), menampilkan 13 pengurus HUMINKOM 2026–2027 dan 3 program kerja HUMINKOM. | Positif | `[ ]` |
| **BB-PUB-04** | Galeri (`/galeri`) | Filter foto & putar video Google Drive | Pilih tab **Foto kegiatan** → buka album **Pleno 2026**; lalu pilih tab **Video kegiatan** + filter Bidang **HUMINKOM** → klik 1 video. | Seluruh 8 foto WebP Pleno 2026 tampil; 6 video Dies Natalis ke-5 + 9 video Pleno 2026 tampil; modal pemutar Drive terbuka & dapat ditutup. | Positif | `[ ]` |
| **BB-PUB-05** | Berita (`/berita`) | Memeriksa berita & urutan tanggal terbit | Buka `/berita`, filter kategori, klik artikel **Rapat Pleno Tengah Tahun HMSI UNPAM 2026**. | Artikel tampil dengan tanggal `17 September 2026` (bukan hari ini), sampul otomatis dari album Pleno 2026, detail berita terbaca utuh. | Positif | `[ ]` |
| **BB-PUB-06** | Program Kerja (`/program-kerja`) | Melihat proker periode berjalan | Buka `/program-kerja`, pilih periode `2026/2027`. | Menampilkan 3 proker HUMINKOM (`HMSI Media Exposure`, `HMSI Strategic Partnership`, `HMSI Interhima Connect`). | Positif | `[ ]` |
| **BB-PUB-07** | Pemilihan — Timeline & Persyaratan (`/pemilihan/timeline`, `/pemilihan/persyaratan`) | Melihat timeline MUBES V & mengunduh SK | Buka `/pemilihan/timeline` lalu klik kartu navigasi ke `/pemilihan/persyaratan` → klik **Unduh SK Persyaratan (PDF)**. | Banner MUBES V & 6 tahapan (25 Nov – 6 Des 2026) tampil; SK `ISTIMEWA/KPTS/MUBES-V/HMSI/XI/2026` tampil lengkap dan PDF berhasil diunduh. | Positif | `[ ]` |
| **BB-PUB-08** | Pendaftaran Calon Ketum (`/pemilihan/persyaratan`) | Daftar calon Ketua Umum via popup | Klik **Daftar Sekarang Calon Ketua Umum**, isi seluruh kolom valid (`semester` 3–6, `ipk` ≥ 3.00, centang pernyataan SK), kirim. | Respons `201`, muncul pesan sukses + **Kode Pendaftaran** unik, data tersimpan di `pemilihan_kandidat`. | Positif | `[ ]` |
| **BB-PUB-09** | Pendaftaran Calon Ketum (`/pemilihan/persyaratan`) | Validasi syarat IPK < 3.00 atau NIM duplikat | Isi `ipk = 2.80` atau kirim ulang NIM yang sudah terdaftar. | Form ditolak dengan pesan error validasi (`400` untuk IPK < 3.00 / `409` untuk NIM duplikat). | Negatif | `[ ]` |
| **BB-PUB-10** | Voting Online (`/pemilihan/voting-online`) | Alur penuh voting online (Mahasiswa Aktif SI & Alumni SI) | Pilih **Mahasiswa Aktif SI** / **Alumni SI**, isi Nama, NIM, Semester/Tahun Lulus, Email (*Prodi terkunci `Sistem Informasi`*) → minta OTP → geser carousel & pilih calon → masukkan OTP → klik **Kirim Suara Rahasia**. | Suara tercatat anonim, muncul `receiptHash` (`rcpt_...`), nama muncul di **Daftar yang Sudah Voting** tanpa pilihan calon, dan cek tanda terima menampilkan **TERVERIFIKASI**. | Positif | `[ ]` |
| **BB-PUB-11** | Voting Online (`/pemilihan/voting-online`) | Pencegahan pemilihan ganda (*double voting*) | Minta OTP ulang menggunakan NIM yang sudah memilih (online atau offline TPS). | Ditolak dengan HTTP `409` dan pesan *"NIM ... sudah menggunakan hak pilih"*. | Negatif | `[ ]` |
| **BB-PUB-12** | Voting Online (`/pemilihan/voting-online`) | Keterbukaan hasil setelah waktu voting selesai | Saat voting berjalan cek kotak **Hasil Voting Online**; lalu uji kondisi `sesiSelesai = true`. | Saat berjalan: hasil terkunci/tersembunyi. Setelah selesai: perolehan suara online, persentase, dan *progress bar* otomatis tampil. | Positif | `[ ]` |
| **BB-PUB-13** | Pengajuan Aspirasi / Kontak (`/bilas`, `/kontak`) | Kirim aspirasi & pesan kontak publik | Isi formulir aspirasi di `/bilas` dan formulir kontak di `/kontak` dengan data valid lalu kirim. | Muncul notifikasi sukses; data masuk ke antrean dashboard pengurus. | Positif | `[ ]` |
| **BB-PUB-14** | Proteksi Dashboard (`/dashboard/pengurus`) | Akses dashboard tanpa login | Buka langsung `/dashboard/pengurus` atau `/dashboard/admin` tanpa sesi login. | Otomatis dialihkan ke `/masuk`; API `/api/kelola/*` mengembalikan `401 Unauthorized`. | Negatif | `[ ]` |

---

## 3. Super Admin (`super_admin`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-SA-01** | Login (`/masuk`) | Masuk sebagai Super Admin | Login dengan akun `super_admin` valid. | Berhasil masuk dan diarahkan ke dashboard dengan seluruh menu manajemen sistem. | Positif | `[ ]` |
| **BB-SA-02** | Peran Akun (`/dashboard/admin/peran`) | Mengubah peran/jabatan akun | Pilih satu akun pengurus, ubah bidang/jabatan, klik Simpan. | Perubahan tersimpan dan hak akses akun target langsung mengikuti peran baru. | Positif | `[ ]` |
| **BB-SA-03** | Akses Fitur (`/dashboard/admin/akses-fitur`) | Mengatur matriks hak akses per role | Aktif/nonaktifkan satu fitur pada target role tertentu, simpan. | Override tersimpan di `role_akses_fitur` dan langsung memengaruhi menu & proteksi API role target. | Positif | `[ ]` |
| **BB-SA-04** | Log Login (`/dashboard/admin/log-login`) | Memantau riwayat sesi login | Buka halaman Log Login. | Tabel riwayat login/logout pengguna tampil lengkap dengan waktu dan status. | Positif | `[ ]` |
| **BB-SA-05** | Struktur Pengurus (`/dashboard/pengurus/struktur`) | Kelola struktur lintas periode | Tambah/ubah pengurus pada periode lama (`2025-2026`) maupun berjalan (`2026-2027`). | Diizinkan untuk semua periode (berbeda dengan Ketum yang hanya periode berjalan). | Positif | `[ ]` |
| **BB-SA-06** | Pemilihan — Verifikasi Berkas Kandidat | Pembatasan wewenang verifikasi berkas Ketum | Kirim `POST /api/kelola/pemilihan/kandidat/:id/berkas` menggunakan sesi `super_admin`. | Ditolak dengan HTTP `403` (*"Hanya Bidang PAO atau Admin yang berwenang memverifikasi berkas bakal calon Ketua Umum."*). | Negatif | `[ ]` |

---

## 4. Admin (`admin`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-ADM-01** | Persetujuan Akun (`/dashboard/admin`) | Menyetujui / menolak pendaftaran akun baru | Buka antrean akun `pending`, klik Setujui pada 1 akun dan Tolak dengan alasan pada 1 akun. | Status akun berubah ke `approved` / `rejected`; akun `approved` dapat login. | Positif | `[ ]` |
| **BB-ADM-02** | Daftarkan Anggota (`/dashboard/admin/anggota`) | Mendaftarkan anggota baru | Isi form pendaftaran anggota valid lalu simpan. | Akun anggota tercatat dan muncul di daftar anggota. | Positif | `[ ]` |
| **BB-ADM-03** | FAQ (`/dashboard/admin/faq`) | CRUD FAQ publik | Tambah, ubah, dan hapus 1 item FAQ berstatus `terbit`. | Perubahan langsung sinkron pada halaman publik `/faq`. | Positif | `[ ]` |
| **BB-ADM-04** | Pemilihan — Verifikasi Berkas Kandidat | Memverifikasi berkas bakal calon Ketum | Kirim `POST /api/kelola/pemilihan/kandidat/:id/berkas` dengan `statusBerkas: 'terima'`. | Berhasil (`200`), status berkas kandidat berubah menjadi `terima` dan nama pemeriksa tercatat. | Positif | `[ ]` |
| **BB-ADM-05** | Akses Fitur Khusus Super Admin | Mencoba mengubah matriks peran/akses | Buka `/dashboard/admin/peran` atau `/dashboard/admin/akses-fitur` / panggil API terkait. | Ditolak (`403 Forbidden`) karena hanya untuk `super_admin`. | Negatif | `[ ]` |

---

## 5. Pembina (`pembina`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-PBN-01** | Antrean Pemeriksaan (`/dashboard/pembina`) | Menyetujui proposal tahap `pembina` | Buka proposal berstatus `menunggu` pada tahap `pembina`, klik Setujui. | Proposal berpindah ke tahap `kaprodi` dan riwayat persetujuan tercatat di `proposal_events`. | Positif | `[ ]` |
| **BB-PBN-02** | Antrean Pemeriksaan (`/dashboard/pembina`) | Mengembalikan proposal untuk revisi | Klik Kembalikan tanpa catatan, lalu ulangi dengan catatan revisi. | Tanpa catatan ditolak validasi; dengan catatan status berubah ke `revisi` dan kembali ke pengusul. | Positif / Negatif | `[ ]` |
| **BB-PBN-03** | Laporan Berkala (`/dashboard/laporan`) | Melihat laporan berkala lengkap | Buka `/dashboard/laporan`, filter periode/bulan. | Menampilkan ringkasan status, total peserta, total biaya, dan rincian per bidang. | Positif | `[ ]` |
| **BB-PBN-04** | Arsip Dokumen (`/dashboard/arsip-dokumen`) | Melihat & mengunduh dokumen internal | Buka Arsip Dokumen, unduh dokumen internal HUMINKOM dan SK MUBES V. | Semua dokumen internal terlihat dan dapat diunduh; tombol unggah/hapus milik pengurus tidak tersedia. | Positif | `[ ]` |
| **BB-PBN-05** | Akses Pengelolaan CMS | Mencoba membuat berita/galeri/proposal | Panggil `POST /api/kelola/berita` atau `POST /api/dokumen`. | Ditolak (`403 Forbidden`). | Negatif | `[ ]` |

---

## 6. Kaprodi (`kaprodi`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-KPR-01** | Pemantauan & Validasi (`/dashboard/kaprodi`) | Validasi akhir proposal tahap `kaprodi` | Buka proposal tahap `kaprodi`, klik Setujui / Sahkan. | Status proposal berubah menjadi `disetujui` (final) dan siap dilaksanakan. | Positif | `[ ]` |
| **BB-KPR-02** | Laporan Berkala (`/dashboard/laporan`) | Pembatasan rincian biaya pada Kaprodi | Buka `/dashboard/laporan` sebagai `kaprodi`. | Hanya menampilkan ringkasan status proposal & berita acara; kolom rincian biaya & total peserta disembunyikan sesuai aturan akses. | Positif | `[ ]` |
| **BB-KPR-03** | Arsip Dokumen & Kendala (`/dashboard/arsip-dokumen`, `/dashboard/kendala`) | Membaca dokumen & memantau laporan kendala | Buka kedua halaman dan unduh 1 dokumen. | Dokumen dapat diunduh dan daftar laporan kendala tampil. | Positif | `[ ]` |
| **BB-KPR-04** | Akses Pengelolaan Keuangan | Mencoba mengakses `/api/kelola/keuangan` | Kirim `GET /api/kelola/keuangan` dengan sesi `kaprodi`. | Ditolak (`403 Forbidden`). | Negatif | `[ ]` |

---

## 7. Anggota (`anggota`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-ANG-01** | Publikasi Anggota (`/dashboard/anggota/publikasi`) | Mengajukan karya/publikasi mahasiswa | Isi form judul, penulis, tautan/abstrak karya lalu kirim. | Data tersimpan sebagai pengajuan publikasi dan menunggu review Bidang PA. | Positif | `[ ]` |
| **BB-ANG-02** | Laporan Kendala (`/dashboard/kendala`) | Melaporkan kendala | Isi judul, kategori, dan deskripsi kendala lalu kirim. | Laporan kendala tersimpan dan muncul pada daftar kendala milik pengguna. | Positif | `[ ]` |
| **BB-ANG-03** | Pembatasan Akses Pengurus/Admin | Mencoba membuka `/dashboard/pengurus` atau `/dashboard/arsip-dokumen` | Akses langsung URL dashboard pengurus/admin atau panggil `/api/dokumen`. | Ditolak (`403` / redirect); anggota tidak dapat melihat arsip internal pengurus. | Negatif | `[ ]` |

---

## 8. Ketua Umum (`pengurus` · `ketum` · `BPH`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-KTM-01** | Pemeriksaan Proposal (`/dashboard/pemeriksaan`) | Menyetujui proposal tahap `ketum` | Buka proposal tahap `ketum`, klik Setujui. | Proposal berpindah ke tahap `pembina`. | Positif | `[ ]` |
| **BB-KTM-02** | Struktur Pengurus (`/dashboard/pengurus/struktur`) | Mengubah struktur periode berjalan (`2026-2027`) | Tambah atau ubah 1 pengurus pada periode `2026-2027`. | Berhasil disimpan (`200`/`201`). | Positif | `[ ]` |
| **BB-KTM-03** | Struktur Pengurus (`/dashboard/pengurus/struktur`) | Mencoba mengubah struktur periode lalu (`2025-2026`) | Kirim ubah/hapus pada baris periode `2025-2026`. | Ditolak (`403`) dengan pesan *"Ketua Umum hanya dapat mengelola pengurus periode berjalan"*. | Negatif | `[ ]` |
| **BB-KTM-04** | Profil HMSI (`/dashboard/pengurus/profil`) | Memperbarui profil/visi-misi HMSI | Ubah teks pengantar/visi lalu simpan. | Berhasil tersimpan dan tampil pada halaman publik `/profil`. | Positif | `[ ]` |
| **BB-KTM-05** | Wawancara Kandidat & Keuangan | Memberi keputusan wawancara & memantau keuangan | Buka `/dashboard/pengurus/keuangan` dan kirim `POST /api/kelola/pemilihan/kandidat/:id/wawancara`. | Akses diizinkan karena `ketum` termasuk panel pewawancara dan berhak memantau keuangan. | Positif | `[ ]` |

---

## 9. Sekretaris Umum (`pengurus` · `sekum` · `BPH`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-SKM-01** | Pemeriksaan Proposal (`/dashboard/pemeriksaan`) | Menyetujui proposal tahap pertama (`sekum`) | Buka proposal yang baru diajukan (`tahap = sekum`), klik Setujui. | Proposal maju ke tahap `bendahara`. | Positif | `[ ]` |
| **BB-SKM-02** | Arsip Dokumen (`/dashboard/arsip-dokumen`) | Akses arsip internal lintas bidang (termasuk SK MUBES V & dokumen HUMINKOM) | Buka `/dashboard/arsip-dokumen`, cari `SK_Persyaratan_Calon_Ketum_MUBES-V_HMSI_2026.pdf` lalu klik **Unduh**. | Dokumen internal tampil untuk `sekum` (arsiparis resmi) dan berkas PDF terunduh utuh. | Positif | `[ ]` |
| **BB-SKM-03** | Notulensi & Pengesahan (`/dashboard/notulensi`, `/dashboard/pengurus/pengesahan`) | Membuat notulensi rapat & mengelola template pengesahan | Buat 1 notulensi dengan butir tugas, lalu periksa halaman Pengesahan. | Notulensi tersimpan beserta tugasnya; lembar pengesahan menampilkan nama pejabat aktif tanpa placeholder `[...]`. | Positif | `[ ]` |
| **BB-SKM-04** | Pembatasan Akses Bendahara | Mencoba mencatat pengeluaran kegiatan di `/api/kelola/keuangan` | Kirim permintaan pencatatan pengeluaran kegiatan sebagai `sekum`. | Ditolak (`403`) karena hanya Bendahara yang berwenang mencatat pengeluaran. | Negatif | `[ ]` |

---

## 10. Bendahara Umum (`pengurus` · `bendahara` · `BPH`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-BND-01** | Pemeriksaan Proposal (`/dashboard/pemeriksaan`) | Menyetujui proposal tahap `bendahara` | Buka proposal pada tahap `bendahara`, klik Setujui. | Proposal maju ke tahap `ketum`. | Positif | `[ ]` |
| **BB-BND-02** | Keuangan Kegiatan (`/dashboard/pengurus/keuangan`) | Mencatat pengeluaran & verifikasi pelunasan peserta | Tambahkan 1 pengeluaran kegiatan dengan nominal valid dan tandai peserta lunas. | Pengeluaran tercatat, ringkasan saldo/biaya terbarui. | Positif | `[ ]` |
| **BB-BND-03** | Transparansi Dana (`/dashboard/pengurus/dana`) | Mengelola program penggalangan dana & mutasi | Tambah mutasi dana masuk/keluar berstatus `terbit`. | Mutasi tersimpan dan langsung tampil pada halaman publik `/dana`. | Positif | `[ ]` |
| **BB-BND-04** | Validasi Input Nominal Negatif | Input pengeluaran bernilai negatif | Masukkan nominal `-50000` pada form pengeluaran kegiatan. | Ditolak validasi (`400`) dengan pesan nominal tidak boleh negatif. | Negatif | `[ ]` |

---

## 11. Bidang PA (`pengurus` · `PA`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-PA-01** | Proposal (`/dashboard/pengurus`) | Mengajukan proposal Workshop/Seminar (Hak Eksklusif PA) | Buat proposal baru dengan jenis `workshop` atau `seminar`, lalu kirim ke pemeriksaan. | Proposal berhasil dibuat dan masuk antrean tahap `sekum`. | Positif | `[ ]` |
| **BB-PA-02** | Publikasi Ilmiah (`/dashboard/pengurus/publikasi`) | Memverifikasi & menerbitkan karya mahasiswa | Buka pengajuan publikasi, ubah status menjadi `terbit`. | Publikasi tampil pada halaman publik `/publikasi`. | Positif | `[ ]` |
| **BB-PA-03** | Program Kerja (`/dashboard/pengurus/proker`) | Mengelola proker bidang PA saja | Tambah proker bidang `PA`; lalu coba ubah proker milik bidang `HUMINKOM`. | Proker `PA` berhasil disimpan; ubah proker bidang lain ditolak (`403`). | Positif / Negatif | `[ ]` |

---

## 12. Bidang PAO (`pengurus` · `PAO`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-PAO-01** | Open Recruitment (`/dashboard/pengurus/rekrutmen`, `/dashboard/pengurus/pendaftar-rekrutmen`) | Mengelola jadwal rekrutmen & memeriksa berkas pendaftar | Buka/tutup rekrutmen, ubah kuota bidang, dan periksa berkas pendaftar. | Perubahan langsung tampil di halaman publik `/rekrutmen` dan status berkas pendaftar tersimpan. | Positif | `[ ]` |
| **BB-PAO-02** | Kelola Pemilihan (`/dashboard/pengurus/pemilihan`) | Mengelola tahapan, tautan GForm, & unggah barcode | Ubah 1 tahapan MUBES V, simpan tautan GForm, unggah gambar barcode (PNG/JPG < 1 MB). | Tahapan tampil di `/pemilihan/timeline`; tautan & barcode tampil di `/pemilihan/persyaratan`. | Positif | `[ ]` |
| **BB-PAO-03** | Verifikasi & Wawancara Calon Ketum (`/dashboard/pengurus/pemilihan`) | Melihat pendaftar, verifikasi berkas, & keputusan wawancara | Lihat kartu **Pendaftar bakal calon Ketua Umum**, verifikasi berkas (`terima`), dan beri keputusan wawancara (`terima`). | Kandidat otomatis muncul pada `GET /api/pemilihan/kandidat-lolos` dan bilik suara `/pemilihan/voting-online`. | Positif | `[ ]` |
| **BB-PAO-04** | Dashboard Voting Online & TPS Offline (`/dashboard/pengurus/pemilihan`) | Catat pemilih TPS offline & sinkronkan hasil online | Klik **Catat Pemilih TPS Offline** (isi NIM & Nama SI) → cek NIM terkunci di voting online → klik **Sinkronkan ke Hasil Pemilihan**. | Pemilih tercatat berstatus `Sudah (Offline TPS)`, tidak bisa memilih online (`409`), dan `suara_online` tersinkron ke kartu **Hasil pemilihan** tanpa menimpa `suara_offline`. | Positif | `[ ]` |
| **BB-PAO-05** | Arsip Dokumen (`/dashboard/arsip-dokumen`) | Mengakses SK MUBES V & isolasi dokumen bidang lain | Buka `/dashboard/arsip-dokumen` sebagai akun PAO. | `SK_Persyaratan_Calon_Ketum_MUBES-V_HMSI_2026.pdf` terlihat & dapat diunduh; dokumen internal HUMINKOM **tidak** terlihat. | Positif / Negatif | `[ ]` |

---

## 13. Bidang HUMINKOM (`pengurus` · `HUMINKOM`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-HMK-01** | Kelola Galeri (`/dashboard/pengurus/galeri`) | Mengelola album foto & video Google Drive | Cek tab **Album foto** (Pleno 2026, MUBES II) dan tab **Video Google Drive** (6 Dies Natalis + 9 Pleno 2026), coba tambah 1 video Drive valid. | Data tersimpan dan langsung muncul di halaman publik `/galeri`. | Positif | `[ ]` |
| **BB-HMK-02** | Arsip Dokumen (`/dashboard/arsip-dokumen`) | Mengakses 3 dokumen internal HUMINKOM | Buka `/dashboard/arsip-dokumen` sebagai `kabid-huminkom.uji@hmsi.local` atau `kabid-huminkom.uji@hmsi.local`. | `LPJ_HUMINKOM_TengahTahun_2026-2027.pdf`, `Planning Huminkom 2026.pdf`, dan `Program_Kerja_Huminkom_2026.pptx` tampil tanpa *horizontal scroll* di `1280px` dan dapat diunduh utuh; SK internal PAO tidak tampil. | Positif / Negatif | `[ ]` |
| **BB-HMK-03** | Dokumentasi & Aset Media (`/dashboard/pengurus/dokumentasi`, `/dashboard/pengurus/aset`) | Validasi checklist 5 item folder dokumentasi | Validasi 1 folder dokumentasi dengan kelima checklist terpenuhi (`status = valid`). | Folder otomatis dipublikasikan ke **Pustaka Aset Media**. | Positif | `[ ]` |
| **BB-HMK-04** | Berita, Pengumuman & Sosmed (`/dashboard/pengurus/berita`, `/dashboard/pengurus/sosmed`) | Menerbitkan berita & menjadwalkan konten sosmed | Buat/ubah berita berstatus `terbit` dan validasi permintaan konten sosmed. | Berita langsung tampil di `/berita` dan jadwal sosmed terbarui. | Positif | `[ ]` |
| **BB-HMK-05** | Pembatasan Akses Bidang Lain | Mencoba verifikasi berkas calon Ketum atau proposal Workshop | Kirim `POST /api/kelola/pemilihan/kandidat/:id/berkas` atau ajukan proposal jenis `workshop` sebagai `HUMINKOM`. | Ditolak (`403 Forbidden`). | Negatif | `[ ]` |

---

## 14. Bidang KWH (`pengurus` · `KWH`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-KWH-01** | Kelola Usaha (`/dashboard/pengurus/usaha`) | Menambah produk & mengajukan perubahan produk | Tambah produk kewirausahaan baru lalu ajukan perubahan/penghapusan produk. | Produk tercatat; ajuan perubahan masuk antrean validasi HUMINKOM. | Positif | `[ ]` |
| **BB-KWH-02** | Pesanan Usaha (`/dashboard/pengurus/pesanan-usaha`) | Mengelola status pesanan/pre-order | Buka daftar pesanan masuk, perbarui status pesanan. | Status pesanan tersimpan dan terbarui di tabel. | Positif | `[ ]` |
| **BB-KWH-03** | Mitra & Ajuan Kerja Sama (`/dashboard/pengurus/mitra`, `/dashboard/pengurus/ajuan`) | Menambah sponsor/mitra & menindaklanjuti ajuan | Tambah 1 mitra berstatus `terbit` dan ubah status 1 ajuan kerja sama. | Mitra tampil pada halaman publik `/partnership/mitra`. | Positif | `[ ]` |
| **BB-KWH-04** | Pembatasan Akses Data Bakat & Pemilihan | Mencoba mengakses `/api/kelola/bakat` atau `/api/kelola/pemilihan/kandidat` | Kirim request dengan sesi `KWH`. | Ditolak (`403 Forbidden`). | Negatif | `[ ]` |

---

## 15. Bidang MB (`pengurus` · `MB`)

| ID | Modul / Rute | Skenario Pengujian | Langkah / Input Uji | Hasil yang Diharapkan | Jenis | Status |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: |
| **BB-MB-01** | Data Bakat (`/dashboard/pengurus/bakat`) | Memantau basis data bakat & ekspor CSV | Filter kategori bakat, cari NIM/nama, lalu klik ekspor CSV (`/api/kelola/bakat.csv`). | Data mahasiswa dari agenda berlabel bakat tampil akurat dan berkas `data_bakat_mahasiswa.csv` terunduh. | Positif | `[ ]` |
| **BB-MB-02** | Kelola Prestasi (`/dashboard/pengurus/prestasi`) | Menambah & menerbitkan prestasi mahasiswa | Tambah 1 data prestasi akademik/non-akademik berstatus `terbit`. | Prestasi langsung tampil pada halaman publik `/prestasi`. | Positif | `[ ]` |
| **BB-MB-03** | Agenda Kompetisi (`/dashboard/pengurus/agenda`) | Membuat agenda dengan label bakat | Buat agenda baru dengan mengisi kolom `labelBakat` dan status `terbit`. | Agenda tampil di `/agenda` dan pendaftarnya otomatis terhimpun di Data Bakat. | Positif | `[ ]` |
| **BB-MB-04** | Pembatasan Akses Proposal Workshop & Keuangan | Mencoba mengajukan proposal `workshop` atau melihat `/api/kelola/keuangan` | Kirim request dengan sesi `MB`. | Ditolak (`403 Forbidden`). | Negatif | `[ ]` |

---

## 16. Ringkasan Cakupan Pengujian

| Kategori | Jumlah Test Case | Fokus Utama |
| :--- | :---: | :--- |
| Pengunjung Publik (Mahasiswa & Alumni SI) | 14 | Informasi publik, galeri foto/video, pendaftaran Ketum MUBES V, voting online & anti *double-voting* |
| Super Admin & Admin | 11 | RBAC, persetujuan akun, FAQ, verifikasi berkas kandidat (Admin ✓, Super Admin ✗) |
| Pembina & Kaprodi | 9 | Persetujuan berjenjang proposal, laporan berkala, pemisahan akses rincian biaya |
| Anggota | 3 | Publikasi karya, laporan kendala, isolasi modul pengurus |
| BPH Inti (Ketum, Sekum, Bendahara) | 13 | Alur proposal 3 tahap, struktur periode berjalan, arsiparis Sekum, keuangan & transparansi dana |
| 5 Bidang (PA, PAO, HUMINKOM, KWH, MB) | 21 | Wewenang eksklusif tiap bidang, validasi dokumentasi, voting TPS offline, isolasi dokumen internal |
| **Total** | **71 Test Case** | **End-to-end Functional, Boundary, Negative, & RBAC** |
