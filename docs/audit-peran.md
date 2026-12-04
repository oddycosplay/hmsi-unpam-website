| 6 Arsip internal terbaca anggota | Ditutup. Dokumentasi, aset, sosmed hanya pengurus dan Admin. || 5 Peserta kegiatan, pesan kontak | Ditutup. Pesan kontak: BPH, Ketua Bidang dan Wakil Sekretaris Bidang PAO, Super Admin. || 2 Pendaftar rekrutmen | Ditutup. Dilihat PAO, BPH, Admin; diubah PAO, Admin, panel; dihapus PAO/Admin. |# Audit hak akses per peran

26 November 2026. **Jangan di-commit ke repositori publik sebelum celahnya ditutup.**

## Status setelah perbaikan (26 November 2026)

| Temuan | Status |
|---|---|
| 1 Dana | Ditutup. Menulis hanya Bendahara dan Super Admin; membaca mengikuti Akses fitur (Ketua Umum, Bendahara). |
| 2 Pendaftar rekrutmen | Ditutup. PAO, Admin, panel pewawancara; hapus hanya PAO/Admin. Pengurus BPH tanpa jabatan masih melihat menunya tetapi ditolak. |
| 3 Berita, pengumuman, profil, hasil pemilihan | Ditutup. Berita dan hasil pemilihan mengikuti Akses fitur; profil hanya Ketum, Sekum, Bendahara, Super Admin. Pengumuman memang diizinkan matriks untuk hampir semua bidang. |
| 4 Data bakat | Ditutup. MB, HUMINKOM, Admin. |
| 5 Peserta kegiatan, pesan kontak | Sebagian. Data peserta mengikuti Akses fitur. **Pesan kontak masih terbuka untuk semua pengurus.** |
| 6 Arsip internal terbaca anggota | **Masih terbuka.** |
| 7 Admin ditolak | Diperbaiki. |
| 8 Akses fitur hanya menu | Sebagian ditegakkan di server: berita/agenda, galeri, pemilihan, mitra/usaha, dana. Fitur lain belum. |

Dana: Ketua Umum dan Bendahara menerima laporan; hanya Bendahara dan Super Admin yang mengubah.

Tabel dan penjelasan di bawah ini adalah kondisi **sebelum** perbaikan.

## Aturan tambahan

- Open Recruitment: diubah hanya BPH, PAO, Super Admin.
- BILAS: dibaca dan diubah hanya BPH, Super Admin.
- Prestasi: diubah bidang Minat dan Bakat, Ketum, Sekum, Bendahara, Super Admin.

## Uji lanjutan (26 November 2026, sore)

Pada database uji kosong: kepemilikan proposal, dokumen, notulensi, to-do, program kerja, publikasi anggota, dan laporan kendala; unggah logo mitra dan foto produk; login, sesi, daftar akun, dan reset kata sandi. Tidak ditemukan celah. Catatan kecil: pengurus bidang lain masih bisa membaca daftar to-do bidang lain.

Belum diuji: login Google (belum dikonfigurasi), pengiriman email, dan perilaku di server produksi.

## Cara pengujian

- 232 rute API (di luar `/api/auth`) dipanggil sebagai 15 peran pada database uji kosong, dengan ID palsu dan isian kosong.
- Temuan penting dibuktikan lagi dengan data uji yang sah. Data asli tidak disentuh.
- Belum diuji: jabatan `kepala_bidang` dan `wakil_kabid`, kepemilikan per data (misalnya membuka proposal orang lain, hanya dibaca kodenya), rute unggah logo/foto produk, `/api/auth`, dan tampilan menu di browser.

## Temuan

| # | Tingkat | Temuan | Terbukti |
|---|---|---|---|
| 1 | Tinggi | Pengurus bidang mana pun (diuji: staf PA) bisa membuat penggalangan dana berstatus terbit dengan **nomor rekening sendiri**; langsung tampil di halaman publik. Ubah dan hapus dana juga tanpa pemeriksaan bidang atau jabatan. | 201, rekening tampil publik |
| 2 | Tinggi | Staf bidang mana pun bisa membaca (termasuk email), **mengubah status, dan menghapus** pendaftar Open Recruitment. | 200, 200, 204 |
| 3 | Tinggi | Staf bidang mana pun bisa menerbitkan berita, pengumuman penting, **profil HMSI**, dan **hasil pemilihan Ketum**. | 201 / 200 |
| 4 | Sedang | Akun **anggota** (juga pembina, kaprodi) bisa membaca data bakat mahasiswa: NIM, nama, email. Ekspor CSV-nya dibatasi, tampilan datanya tidak. | 200 dengan email |
| 5 | Sedang | Staf bidang mana pun bisa mengunduh data peserta kegiatan (CSV) dan membaca pesan kontak publik. | 200 |
| 6 | Sedang | Akun anggota bisa membaca folder dokumentasi, pustaka aset, permintaan aset, dan konten sosmed (termasuk draf), serta membuat permintaan aset. | 200 |
| 7 | Bug | **Admin ditolak (403)** saat membuka Pendaftar rekrutmen, padahal ada di menunya. Sebabnya urutan router: pemeriksaan `pengurus` di router sebelumnya berlaku untuk semua `/api/kelola` yang lewat. | 403 |
| 8 | Desain | Halaman **Akses fitur** hanya mengatur menu. Server tidak memakainya, jadi mematikan fitur tidak mencabut akses. Ini akar temuan 1, 2, 3, dan 5. | dari kode |

## Per peran

| Peran | Yang bisa dilakukan | Kesimpulan |
|---|---|---|
| Tamu | Hanya rute publik (baca konten, kirim formulir). Semua rute pengelolaan menolak. | Aman |
| Anggota | Publikasi sendiri, laporan kendala; **ditambah** data bakat dan arsip internal. | Berlebih (4, 6) |
| Staf bidang (PA, PAO, HUMINKOM, KWH, MB, BPH) | Hampir seluruh CMS: baca, tulis, hapus, tanpa melihat bidang. Dibatasi dengan benar: keuangan kegiatan, validasi dokumentasi/aset/sosmed (HUMINKOM), pesanan usaha, wawancara dan berkas. | Terlalu luas (1, 2, 3, 5) |
| Ketua Umum | Seperti staf, ditambah dashboard Ketum, keuangan, prestasi, panel wawancara. | Terlalu luas seperti staf |
| Sekretaris Umum | Seperti staf, ditambah template/pemeriksaan sesuai tahap dan panel wawancara. | Sama |
| Bendahara | Seperti staf, ditambah pengeluaran kegiatan dan panel wawancara. | Sama |
| Pembina, Kaprodi | Pemantauan, proposal, arsip, laporan, kendala. Ditolak dari CMS. Bisa membaca data bakat. | Hampir sesuai (4) |
| Admin | Persetujuan akun, daftarkan anggota, FAQ, laporan. Ditolak dari CMS. | Sesuai menu, kecuali bug 7 |
| Super Admin | Hampir semua, termasuk akses fitur, log, peran akun. | Sesuai |

Sudah aman: rute super admin (akses fitur, log sesi, peran, jabatan, kata sandi) hanya untuk Super Admin; daftar calon Ketum sudah dibatasi (perbaikan hari ini).

## Urutan perbaikan yang disarankan

1. Dana: batasi tulis ke Bendahara (dan Super Admin).
2. Pendaftar rekrutmen: baca dan ubah hanya PAO, Admin, panel; hapus hanya PAO/Admin. Sekaligus perbaiki urutan router (temuan 7).
3. Hasil pemilihan, profil, berita, pengumuman: tentukan bidang yang berwenang, lalu terapkan di server.
4. Data bakat: samakan dengan pembatasan ekspor CSV-nya.
5. Putuskan apakah Akses fitur ditegakkan di server (menutup sebagian besar sekaligus) atau diberi keterangan "hanya mengatur menu".

Poin 3 dan 5 butuh keputusan organisasi: siapa yang memang berhak.
