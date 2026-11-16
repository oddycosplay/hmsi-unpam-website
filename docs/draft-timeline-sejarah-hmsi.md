# Linimasa Sejarah Organisasi & Pengembangan Portal HMSI UNPAM

Dokumen ini mendokumentasikan linimasa sejarah Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang beserta kronologi perancangan dan implementasi Portal Web HMSI.

---

## 1. Sejarah Organisasi HMSI

Data pendirian resmi diselaraskan langsung dengan [Anggaran Dasar HMSI UNPAM](file:///d:/project%20website/hmsi-portal/docs/ad_art_hmsi_universitas_pamulang.md) Bab I Pasal 2 dan Mukadimah.

| Periode / Tanggal | Peristiwa | Keterangan & Rincian | Sumber Acuan |
| :--- | :--- | :--- | :--- |
| **24 Maret 2021** | Pendirian Resmi HMSI Universitas Pamulang | Didirikan di Kota Tangerang Selatan untuk waktu yang tidak ditentukan, berazaskan Pancasila dan berpedoman pada nilai Tri Dharma Perguruan Tinggi serta karakter RAKUSO. | AD/ART HMSI (Bab I Pasal 2 & Bab II Pasal 3) |
| **2021–2024** | Periode Kepengurusan Awal | Belum ditentukan pada requirement. | Belum ditentukan pada requirement. |
| **2024** | Pembaruan AD/ART HMSI Tahun 2024 | Penetapan struktur konstitusi organisasi, sifat RAKUSO, pembagian Badan Pengurus Harian dan Bidang fungsional. | AD/ART HMSI UNPAM Tahun 2024 |
| **2025–2026** | Periode Kepengurusan 2025–2026 | Periode kepengurusan aktif pada basis data portal saat ini. Terdiri dari BPH, Bidang PA, PAO, HUMINKOM, KWH, dan Minat & Bakat. | Data Kepengurusan Portal HMSI |
| **2026–2027** | Periode Kepengurusan Mendatang | Penyelarasan format departemen dan pemilihan calon Ketua Umum baru melalui sistem portal. | PRD.md & Alur Suksesi Organisasi |

---

## 2. Linimasa Pengembangan Portal Web

| Tanggal | Tahapan Pengembangan | Hasil & Dampak Sistem | Sumber Acuan |
| :--- | :--- | :--- | :--- |
| **23 September 2026** | Analisis Kebutuhan Sistem | Berita acara wawancara bersama program studi yang menjadi landasan penetapan kebutuhan fungsional portal. | DESIGN.md & PRD.md |
| **20 Oktober 2026** | Perancangan Fondasi & Skema Basis Data | Penetapan mesin SQLite mode WAL, struktur tabel relasional, serta pengamanan sesi berbasis cookie HttpOnly. | ADR-001 & ADR-002 |
| **26 Oktober 2026** | Finalisasi Kebutuhan Alur Proposal | Penetapan alur pemeriksaan 5 tahap (Sekum -> Bendahara -> Ketum -> Pembina -> Kaprodi) dan isolasi hak kelola per bidang. | ADR-003 & ADR-004 |
| **28 Oktober 2026** | Perancangan Antarmuka & Modul Lanjutan | Pembaruan prototipe 28 layar dashboard per bidang, pembentukan panel pewawancara 5 peran, dan alur validasi folder dokumentasi. | ADR-005 & ADR-006 |
| **09 November 2026** | Optimasi Lingkungan Bundler Vite | Optimasi pemindaian direktori bundler Vite dan konfigurasi Tailwind CSS v4, memangkas durasi kompilasi aset menjadi 0,82 detik. | ADR-008 |
| **10 November 2026** | Integrasi Konstitusi AD/ART & Subhalaman | Penambahan rute profil publik `/profil/ad-art`, visualisasi tonggak sejarah, dan penyesuaian dropdown navigasi. | Peta Tampilan & AD/ART |
| **13 November 2026** | Penyempurnaan Sinkronisasi Dokumen & API | Audit dan perbaikan menyeluruh sinkronisasi modul database, REST API, matriks wewenang, dan dokumentasi arsitektur enterprise. | Log Revisi & Spesifikasi Sistem |
| **Peluncuran Publik** | Rilis Produksi Resmi Portal | Belum ditentukan pada requirement. | Belum ditentukan pada requirement. |

---

## 3. Data yang Memerlukan Konfirmasi Lanjutan

Sesuai aturan dokumentasi, poin-poin yang belum memiliki data resmi ditandai secara baku:

1. **Daftar Ketua Umum Demisioner**: Belum ditentukan pada requirement.
2. **Dokumentasi Arsip Foto Pendirian 2021**: Belum ditentukan pada requirement.
3. **Tanggal Serah Terima Jabatan Periode 2026–2027**: Belum ditentukan pada requirement.
