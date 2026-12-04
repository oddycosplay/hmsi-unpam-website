# Diagram Role & Hak Akses Portal HMSI UNPAM — Versi Pecahan Sub-Bab (Jurnal & Laporan)

Direktori ini berisi duplikat diagram role dan hak akses sistem Portal HMSI UNPAM yang dipecah berdasarkan **level otoritas dan sub-bab** agar mudah diimpor ke dalam laporan maupun naskah jurnal ilmiah dengan tingkat keterbacaan tinggi.

> **Referensi Utama (Read-Only):** Seluruh konten, nama role, bidang, departemen, dan rute fitur pada diagram di direktori ini diturunkan langsung dari [role-akses-diagram.drawio](../../role-akses-diagram.drawio) tanpa mengubah diagram utama.

---

## Daftar Diagram per Level & Sub-Bab

| No | File Diagram | Level / Sub-Bab | Cakupan Role & Unit | Rekomendasi Keterangan Gambar (Jurnal) |
| :-: | :--- | :--- | :--- | :--- |
| 0 | [00-semua-level-multitab.drawio](./00-semua-level-multitab.drawio) | **Master Pack (10 Tab)** | Gabungan seluruh diagram Level 0 s.d. Level 5 dalam satu berkas multi-halaman | Gunakan untuk *batch export* ke PDF/PNG/SVG sekaligus di Draw.io |
| 1 | [01-level-0-ringkasan-role-akses.drawio](./01-level-0-ringkasan-role-akses.drawio) | **Level 0 — Ringkasan** | Peta menyeluruh 5 level otoritas sistem (7 kelompok peran) | *Gambar 1. Arsitektur Hirarki Role dan Hak Akses Portal HMSI UNPAM* |
| 2 | [02-level-1-administrator-sistem.drawio](./02-level-1-administrator-sistem.drawio) | **Level 1 — Administrator Sistem** | `super_admin` (Super Admin) & `admin` (Admin) | *Gambar 2. Struktur Hak Akses Administrator Sistem (Super Admin dan Admin)* |
| 3 | [03-level-2-pembina-dan-kaprodi.drawio](./03-level-2-pembina-dan-kaprodi.drawio) | **Level 2 — Pengawas Akademik** | `pembina` (Pembina) & `kaprodi` (Kaprodi) | *Gambar 3. Struktur Hak Akses Pengawas dan Validasi Akademik (Pembina dan Kaprodi)* |
| 4 | [04-level-3-pengurus-bph-inti.drawio](./04-level-3-pengurus-bph-inti.drawio) | **Level 3 — Pengurus BPH Inti** | Ketua Umum (`ketum`), Sekretaris Umum (`sekum`), Bendahara Umum (`bendahara`) | *Gambar 4. Struktur Hak Akses Badan Pengurus Harian (BPH Inti)* |
| 5 | [05-level-4a-bidang-pa.drawio](./05-level-4a-bidang-pa.drawio) | **Level 4A — Bidang PA** | Kabid & Wasekbid PA, Dept. Riset & Teknologi, Kajian & Advokasi, Kemahasiswaan | *Gambar 5. Struktur Hak Akses Bidang Pengembangan Akademik (PA)* |
| 6 | [06-level-4b-bidang-pao.drawio](./06-level-4b-bidang-pao.drawio) | **Level 4B — Bidang PAO** | Kabid & Wasekbid PAO, Dept. Kaderisasi, Aparatur, SDM | *Gambar 6. Struktur Hak Akses Bidang Aparatur Organisasi (PAO)* |
| 7 | [07-level-4c-bidang-huminkom.drawio](./07-level-4c-bidang-huminkom.drawio) | **Level 4C — Bidang HUMINKOM** | Kabid & Wasekbid HUMINKOM, Dept. Humas, Eksjar, Inkom | *Gambar 7. Struktur Hak Akses Bidang Humas dan Informasi Komunikasi (HUMINKOM)* |
| 8 | [08-level-4d-bidang-kwh.drawio](./08-level-4d-bidang-kwh.drawio) | **Level 4D — Bidang KWH** | Kabid & Wasekbid KWH, Dept. Manajemen Produk (Produksi), Marketing | *Gambar 8. Struktur Hak Akses Bidang Kewirausahaan (KWH)* |
| 9 | [09-level-4e-bidang-mb.drawio](./09-level-4e-bidang-mb.drawio) | **Level 4E — Bidang MB** | Kabid & Wasekbid MB, Dept. Olahraga, Kesenian, Kerohanian | *Gambar 9. Struktur Hak Akses Bidang Minat dan Bakat (MB)* |
| 10 | [10-level-5-publik-dan-autentikasi.drawio](./10-level-5-publik-dan-autentikasi.drawio) | **Level 5 — Publik & Autentikasi** | Profil, Informasi & Kegiatan, Layanan & Interaksi, Autentikasi Akun (Tanpa Login) | *Gambar 10. Struktur Hak Akses Pengguna Publik dan Autentikasi Akun* |

---

## Panduan Ekspor untuk Laporan & Jurnal (Word / LaTeX)

1. **Untuk Microsoft Word / Google Docs (PNG Resolusi Tinggi):**
   - Buka file `.drawio` yang diinginkan di **diagrams.net / Draw.io Desktop**.
   - Pilih **File → Export as → PNG...**
   - Atur **Zoom: `300%`** (setara ~300 DPI untuk cetak jurnal), centang **Border Width: `10`**, dan **Background: White (`#ffffff`)**.
2. **Untuk LaTeX / Jurnal Vektor (PDF / SVG):**
   - Pilih **File → Export as → PDF...** (centang **Crop**) atau **SVG...** agar teks tetap tajam pada pembesaran berapa pun.
3. **Ekspor Sekaligus Semua Sub-Bab:**
   - Buka [00-semua-level-multitab.drawio](./00-semua-level-multitab.drawio) → **File → Export as → PDF...** → centang **All Pages** untuk menghasilkan 10 halaman gambar siap pakai sekaligus.
