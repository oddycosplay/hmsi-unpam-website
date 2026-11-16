# Matriks Peran, Wewenang, & Otorisasi: Portal HMSI UNPAM

Dokumen ini mendokumentasikan model kontrol akses (*Access Control Model*) pada Portal Web Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang. Sistem menerapkan kombinasi kontrol akses berbasis peran (*Role-Based Access Control* - RBAC) dan kontrol akses berbasis atribut organisasi (*Attribute-Based Access Control* - ABAC) yang ditegakkan langsung pada [server/src/akses.js](file:///d:/project%20website/hmsi-portal/server/src/akses.js) dan rute server.

---

## 1. Taksonomi Identitas Pengguna

Pengguna dalam sistem dibedakan berdasarkan tiga dimensi identitas:

1. **Peran Utama (`role`)**: Hak akses tingkat makro pada portal.
2. **Bidang Organisasi (`bidang`)**: Kewenangan fungsional pengurus atas modul CMS dan pengajuan proposal.
3. **Jabatan Struktural (`jabatan`)**: Tanggung jawab khusus dalam rantai pemeriksaan persetujuan dan panel wawancara.

```mermaid
graph TD
    User([Pengguna Terdaftar]) --> Role{Peran Utama / Role}

    Role -->|super_admin| SA[Super Admin: Kelola Akun, Peran, & Database]
    Role -->|admin| AD[Admin HUMINKOM: Persetujuan Akun & Kendali Penuh CMS]
    Role -->|pembina| PB[Pembina Organisasi: Verifikasi Proposal & Laporan]
    Role -->|kaprodi| KP[Ketua Program Studi: Validasi Akhir & Pemantauan]
    Role -->|pengurus| PG[Pengurus Organisasi]
    Role -->|anggota| AG[Anggota Terdaftar: Pengajuan Draf Publikasi Ilmiah]

    PG --> Bidang{Bidang Baku}
    Bidang -->|PA| B_PA[Pengembang Akademik: Hak Eksklusif Workshop/Seminar]
    Bidang -->|PAO| B_PAO[Pengembang Aparatur Organisasi: Open Recruitment & Pemilihan Ketum]
    Bidang -->|HUMINKOM| B_HUM[Humas, Info, & Komunikasi: Konten Web, Media Sosial, Aset, Validasi]
    Bidang -->|KWH| B_KWH[Kewirausahaan: Etalase Usaha & Usulan Perubahan Produk]
    Bidang -->|MB| B_MB[Minat dan Bakat: Proposal Kegiatan Bakat & Database Bakat]
    Bidang -->|BPH| B_BPH[Badan Pengurus Harian: Pengawasan Lintas Bidang]

    PG --> Jabatan{Jabatan Struktural}
    Jabatan -->|sekum| J_SEK[Sekretaris Umum: Pemeriksa Tahap 1, Notulensi, Panel Wawancara]
    Jabatan -->|bendahara| J_BEN[Bendahara: Pemeriksa Tahap 2, Tanda Lunas, Keuangan Kegiatan, Panel Wawancara]
    Jabatan -->|ketum| J_KET[Ketua Umum: Pemeriksa Tahap 3, Monitoring Eksekutif, Panel Wawancara]
    Jabatan -->|wakil_kabid| J_WAK[Wakil Kepala Bidang: Pendamping Bidang & Panel Wawancara PAO]
```

---

## 2. Klasifikasi Peran Utama (`role`)

| Peran (`role`) | Pemegang Peran | Deskripsi Tanggung Jawab Utama |
| :--- | :--- | :--- |
| **`publik`** | Mahasiswa SI & Umum (Tanpa Login) | Membaca berita, agenda terbit, profil, mitra, etalase usaha; mendaftar kegiatan; mengirim aspirasi; mendaftar rekrutmen dan cek status mandiri. |
| **`anggota`** | Mahasiswa Anggota Terdaftar | Mengakses dashboard publikasi mandiri (`/dashboard/anggota/publikasi`) untuk mengunggah draf karya ilmiah mahasiswa. |
| **`pengurus`** | Anggota & Fungsionaris HMSI | Mengajukan proposal kegiatan bidang, merencanakan proker, mengisi berita acara, mengirim folder dokumentasi, mengelola modul sesuai bidang akun. |
| **`pembina`** | Dosen Pembina HMSI | Meninjau proposal tahap ke-4 (setujui ke Kaprodi, kembalikan dengan catatan, atau tolak permanen), mengunggah template pengesahan, memantau laporan analitis berkala. |
| **`kaprodi`** | Ketua Program Studi Sistem Informasi | Validasi akhir proposal tahap ke-5 (penentu terbitnya lembar pengesahan), berhak menolak permanen, memantau seluruh program kerja dan berita acara, mengakses kalender proker dan laporan berkala. |
| **`admin`** | Kepala Bidang HUMINKOM | Memverifikasi akun baru (menyetujui/menolak), mendaftarkan akun anggota langsung, menetapkan bidang/jabatan, memiliki hak kelola penuh atas seluruh konten CMS website. |
| **`super_admin`** | Administrator Teknis Tertinggi | Memiliki seluruh hak akses `admin`, ditambah wewenang mengubah peran pengguna, mereset kata sandi paksa, melihat audit log sesi, dan menghapus akun pengguna. |

---

## 3. Matriks Bidang Organisasi & Hak Akses Modul CMS

Dalam peran `pengurus`, wewenang operasional dibatasi ketat oleh kode bidang akun:

| Kode Bidang | Nama Lengkap Bidang | Modul yang Dapat Dikelola (Tulis/Ubah/Hapus) | Hak Eksklusif / Khusus |
| :--- | :--- | :--- | :--- |
| **`PA`** | Pengembang Akademik | Program kerja Bidang PA; Berita acara kegiatan PA; Dokumen arsip akademik | **Satu-satunya bidang** yang diizinkan membuat proposal bertipe `workshop_seminar`. |
| **`PAO`** | Pengembang Aparatur Organisasi | Periode, tahap, dan formasi Open Recruitment; Linimasa tahapan pemilihan Ketua Umum; Pemeriksaan berkas seleksi pendaftar (CV, portofolio, SKS) | Mengelola kaderisasi dan suksesi organisasi; menjadi bagian dari Panel Pewawancara. |
| **`HUMINKOM`** | Humas, Informasi, dan Komunikasi | Berita, agenda, pengumuman, profil, struktur; Galeri kegiatan, prestasi, publikasi mahasiswa; Mitra kemitraan & tindak lanjut ajuan kerja sama; Tanggapan resmi bilik aspirasi (BILAS); Kalender & draf postingan media sosial; Pustaka aset media & kurasi berkas | Memvalidasi folder dokumentasi dari semua bidang; Menyetujui/menolak usulan perubahan produk KWH; Menjadi Administrator pengelola akun portal. |
| **`KWH`** | Kewirausahaan | Menambah produk merchandise/usaha baru HMSI; Mengajukan permohonan ubah/hapus produk | Menambah produk secara langsung; perubahan/penghapusan produk wajib divalidasi HUMINKOM. |
| **`MB`** | Minat dan Bakat | Proposal kegiatan bakat (olahraga, seni, dll.); Program kerja Bidang Minat dan Bakat; Berita acara kegiatan bakat | **Satu-satunya bidang** yang dapat mengakses menu dan mengunduh rekapan CSV **Data Bakat Mahasiswa**. |
| **`BPH`** | Badan Pengurus Harian | Pemantauan program kerja seluruh bidang; Arsip dokumen & notulensi rapat organisasi | Pengawasan lintas bidang (*cross-department monitoring*); tidak mengelola konten publik harian. |

---

## 4. Matriks Jabatan Khusus & Otorisasi Transaksional

Jabatan struktural memberikan hak istimewa di luar kewenangan bidang:

| Jabatan (`jabatan`) | Pemegang Jabatan | Kewenangan Fungsional & Hak Transaksional |
| :--- | :--- | :--- |
| **`sekum`** | Sekretaris Umum | **Pemeriksa Tahap 1 Proposal** (verifikasi kelengkapan format proposal); Menulis dan memfinalisasi notulensi rapat organisasi; Anggota tetap Panel Pewawancara seleksi rekrutmen dan pemilihan Ketum. |
| **`bendahara`** | Bendahara Umum | **Pemeriksa Tahap 2 Proposal** (verifikasi pos anggaran biaya kegiatan); **Hak Eksklusif Keuangan** (menandai status lunas pendaftaran peserta berbayar); Mencatat pos pengeluaran riil kegiatan pada tabel `agenda_pengeluaran`; Anggota tetap Panel Pewawancara seleksi rekrutmen dan pemilihan Ketum. |
| **`ketum`** | Ketua Umum | **Pemeriksa Tahap 3 Proposal** (persetujuan organisasi sebelum ke Pembina); Mengakses Dashboard Eksekutif Ketua Umum (`/api/kelola/dashboard-ketum`); Pimpinan tertinggi Panel Pewawancara seleksi rekrutmen dan pemilihan Ketum. |
| **`wakil_kabid`** | Wakil Kepala Bidang | Mendampingi operasional Kepala Bidang di masing-masing bidang; Khusus Wakil Kabid PAO: Menjadi anggota resmi Panel Pewawancara 5 Peran. |

---

## 5. Matriks Hak Akses Fitur Terperinci

Keterangan simbol:

- **L**: Lihat / Baca data publik terbit
- **B**: Baca data internal / draf
- **T**: Tambah / Buat data baru
- **U**: Ubah / Perbarui data
- **H**: Hapus data
- **–**: Tidak memiliki akses

| Modul / Fitur Sistem | Publik | Pengurus (Umum) | Pengurus (Bidang Terkait) | Bendahara | Sekum / Ketum | Pembina | Kaprodi | Admin | Super Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Membaca Berita, Agenda, Profil** | L | L | L | L | L | L | L | L | L |
| **Daftar Kegiatan & Cek Status** | T | T | T | T | T | – | – | – | – |
| **Kirim Aspirasi Mahasiswa** | T | T | T | T | T | – | – | – | – |
| **CMS Berita, Agenda, Profil** | – | – | T/U/H (HUMINKOM) | – | – | – | – | T/U/H | T/U/H |
| **Tanda Lunas Pembayaran Peserta** | – | – | – | **U (Eksklusif)** | – | – | – | – | – |
| **Catat Pengeluaran Riil Kegiatan** | – | – | – | **T/U/H** | – | – | – | – | – |
| **Buat Proposal Workshop/Seminar** | – | – | **T (Khusus PA)** | – | – | – | – | – | – |
| **Buat Proposal Kegiatan Lain** | – | T | T | T | T | – | – | – | – |
| **Pemeriksaan Proposal Tahap 1** | – | – | – | – | **U (Sekum)** | – | – | – | – |
| **Pemeriksaan Proposal Tahap 2** | – | – | – | **U (Bendum)** | – | – | – | – | – |
| **Pemeriksaan Proposal Tahap 3** | – | – | – | – | **U (Ketum)** | – | – | – | – |
| **Pemeriksaan Proposal Tahap 4** | – | – | – | – | – | **U (Pembina)** | – | – | – |
| **Validasi Akhir Proposal Tahap 5** | – | – | – | – | – | – | **U (Kaprodi)** | – | – |
| **Penolakan Permanen Proposal** | – | – | – | – | – | **U (Pembina)** | **U (Kaprodi)** | **U (Admin)** | **U (Super)** |
| **Cetak Lembar Pengesahan** | – | B (Bidangnya) | B (Bidangnya) | B | B | B | B | B | B |
| **Kelola To-Do Per Bidang** | – | B | B | **T/U/H** | **T/U/H (Sekum)** | – | – | – | **T/U/H** |
| **Kotak Masuk Pesan Kontak** | – | B/U | B/U | B/U | B/U | – | – | B/U | B/U |
| **Pengajuan Publikasi Anggota** | – | – | – | – | – | – | – | – | – |
| **Daftarkan Akun Anggota Langsung** | – | – | – | – | – | – | – | **T** | **T** |
| **Lihat Audit Log Masuk** | – | – | – | – | – | – | – | – | **B** |
| **Kelola Rekrutmen & Pemilihan** | – | – | T/U/H (PAO) | – | – | – | – | T/U/H | T/U/H |
| **Wawancara Panel Rekrutmen** | – | – | U (PAO/Wakil) | **U** | **U** | – | – | – | – |
| **Akses Data Bakat Mahasiswa** | – | – | **B/Unduh (MB)** | – | – | – | – | B | B |
| **Kirim Folder Dokumentasi** | – | T (Pengusul) | T (Pengusul) | T | T | – | – | – | – |
| **Validasi Folder Dokumentasi** | – | – | **U (HUMINKOM)** | – | – | – | – | U | U |
| **Tambah Produk Usaha HMSI** | – | – | T (KWH/HUMINKOM) | – | – | – | – | T/U/H | T/U/H |
| **Usulkan Perubahan Produk** | – | – | **T (KWH)** | – | – | – | – | – | – |
| **Persetujuan Perubahan Produk** | – | – | **U (HUMINKOM)** | – | – | – | – | U | U |
| **Laporan Analitis Eksekutif** | – | – | – | – | – | **B/Cetak** | **B/Cetak** | B | B |
| **Persetujuan Akun Pengguna Baru** | – | – | – | – | – | – | – | **U** | **U** |
| **Ubah Peran & Hak Akses Akun** | – | – | – | – | – | – | – | – | **U (Super)** |
| **Hapus Akun Pengguna** | – | – | – | – | – | – | – | – | **H (Super)** |
