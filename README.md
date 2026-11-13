# Portal HMSI Universitas Pamulang

Portal web Himpunan Mahasiswa Sistem Informasi. Dibuat dari desain "Portal HMSI UNPAM" di Claude Design.

## Teknologi

React + TypeScript (Vite), Tailwind CSS v4, React Router, backend Express 5 dengan SQLite (`better-sqlite3`) untuk login, database, dan penyimpanan berkas.

## Menjalankan Frontend Saja

```bash
npm install
npm run dev
```

Buka alamat yang tampil di terminal (biasanya `http://localhost:5173`).

Perintah lain: `npm run build` (build produksi), `npm run typecheck`.

## Data landing

Berita, agenda, profil, dan struktur pengurus diambil dari API Express. Teks dalam `[kurung siku]` di `src/data/content.ts` adalah placeholder yang belum diisi.

## Struktur

- `src/pages` : halaman (Landing, Masuk)
- `src/components/sections` : bagian-bagian landing
- `src/data/content.ts` : data contoh dan placeholder `[seperti ini]`
- `src/lib/api.ts` : klien API Express
- `server/` : backend Express dan database SQLite

## Tahap

1. Kerangka proyek dan tema: selesai
2. Landing publik: selesai
3. Login, peran, dan dashboard Admin, Pengurus, Pembina, Kaprodi: selesai (diuji dengan data contoh)
4. Berita acara, arsip, dan dokumentasi: ada; pengujian dengan pengguna nyata belum

## Menjalankan Proyek (Fullstack)

Butuh Node.js 22 atau lebih baru.

```bash
npm run setup                  # pasang dependensi frontend dan server
cp server/.env.example server/.env   # lalu isi ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET
npm run dev                    # web di http://localhost:5173, API di http://localhost:3001
```

Admin pertama dibuat otomatis dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD` saat server pertama kali jalan. Masuk sebagai admin untuk menyetujui akun yang mendaftar.

Produksi: `npm run build`, lalu `NODE_ENV=production npm start`. Express menyajikan hasil build dan API dari satu alamat. `JWT_SECRET` wajib diisi string acak di produksi.

## Login, daftar, dan dashboard

Rute: `/masuk`, `/daftar`, `/daftar/verifikasi`, `/lupa-password`, `/reset`, lalu `/dashboard` (diarahkan sesuai peran: admin, pengurus, pembina, kaprodi).

**Backend** (`server/`): Express 5 + SQLite (`better-sqlite3`, file `server/data/hmsi.db`). Kata sandi di-hash dengan bcrypt, sesi memakai cookie httpOnly (JWT 7 hari), input divalidasi dengan zod, dan endpoint login/daftar/reset dibatasi laju.

| Endpoint | Fungsi |
| --- | --- |
| `POST /api/auth/register` | Daftar akun (status menunggu) |
| `POST /api/auth/login`, `/logout`, `GET /api/auth/me` | Sesi |
| `POST /api/auth/forgot`, `/reset` | Lupa dan atur ulang kata sandi |
| `GET /api/auth/verify` | Verifikasi email (aktif bila SMTP diisi) |
| `GET /api/admin/profiles?status=`, `POST /api/admin/profiles/:id/decide` | Persetujuan akun (khusus admin); body menerima `jabatan` (`sekum`, `bendahara`, `ketum`) untuk peran pengurus, dan bisa dipanggil lagi untuk mengubah peran atau jabatan |
| `GET /api/proposals`, `GET /api/proposals/ringkasan` | Daftar menurut peran, ringkasan (Pembina, Kaprodi) |
| `GET /api/berita-acara` (penyaring `q`, `bidang`, `luaran`, `status`, `arsip=1`), `GET /api/berita-acara/arsip.csv`, `GET /api/berita-acara/pemantauan` (Pembina dan Kaprodi), `GET` dan `PUT /api/berita-acara/proposal/:pid` | Berita acara kegiatan. Hanya untuk proposal disetujui yang tanggalnya sudah lewat. Pengurus (pengusul atau sebidang) mengisi; Pembina dan Kaprodi hanya membaca |
| `GET /api/dokumen/folder`, `GET /api/dokumen?proposalId=&jenis=&q=`, `POST /api/dokumen?proposalId=&jenis=&akses=` (isi mentah PDF/DOCX, maks 10 MB, nama di header `X-Nama-Berkas`), `GET /api/dokumen/:id/unduh`, `DELETE /api/dokumen/:id` | Arsip dokumen per kegiatan atau umum. Akses internal: pengusul dan sebidang, Pembina, Kaprodi; akses pengurus: seluruh pengurus. Hanya pengurus mengunggah; hanya pengunggah menghapus |
| `GET /api/dana`, `GET /api/dana/:id` (publik); `/api/kelola/dana` (CRUD), `POST /api/kelola/dana/:id/mutasi`, `PATCH`, `DELETE /api/kelola/dana/mutasi/:mid` | Transparansi penggalangan dana. Nama penyumbang tampil hanya bila diizinkan; saldo tidak boleh negatif |
| `GET /api/publikasi?q=&jenis=&tahun=` dan `GET /api/publikasi/:id` (publik), `GET`, `POST /api/kelola/publikasi`, `PATCH`, `DELETE /api/kelola/publikasi/:id` | Publikasi karya ilmiah mahasiswa (metadata, tautan luar, dan dokumen). `PUT`, `DELETE /api/kelola/publikasi/:id/berkas` (isi mentah PDF atau DOCX, header `X-Nama-Berkas`, maksimal 10 MB), `GET /api/publikasi/:id/berkas` (publik, hanya yang tampil) dan `GET /api/kelola/publikasi/:id/berkas`. `PUT /api/berita-acara/proposal/:pid` menerima `publikasiId` bila luaran publikasi atau karya. Publik hanya yang tampil; daftar mengembalikan `items` dan `tahun` yang tersedia. Tautan harus http atau https |
| `GET /api/pengumuman` (publik), `GET`, `POST /api/kelola/pengumuman`, `PATCH`, `DELETE /api/kelola/pengumuman/:id` | Pengumuman singkat dengan penanda penting dan tanggal berakhir. Publik hanya yang tampil dan belum berakhir, penting di atas |
| `GET /api/proker` (publik), `GET /api/proker-pantau` (pengurus, Pembina, Kaprodi), `GET`, `POST /api/kelola/proker`, `PATCH`, `DELETE /api/kelola/proker/:id` | Perencanaan program kerja per periode dan bidang. Publik hanya yang tampil dengan status ringkas; pantau menampilkan status rinci dan draf. Pengurus hanya mengelola bidangnya sendiri; satu proposal hanya untuk satu proker |
| `GET /api/notulensi?q=`, `GET`, `PUT`, `DELETE /api/notulensi/:id`, `POST /api/notulensi` | Notulensi rapat dengan tindak lanjut. Draf hanya terlihat penulis; final terlihat pengurus, Pembina, Kaprodi. Hanya penulis mengubah dan menghapus |
| `POST /api/proposals`, `PATCH /api/proposals/:id` | Buat dan ubah draf atau revisi (Pengurus pengusul) |
| `PUT /api/proposals/:id/berkas`, `GET /api/proposals/:id/berkas` | Unggah dan unduh PDF/DOCX (maks 10 MB, disimpan di `server/data/berkas`) |
| `POST /api/proposals/:id/kirim` | Kirim atau ajukan kembali ke Pembina |
| `POST /api/proposals/:id/keputusan` | Pemeriksa yang sedang giliran (Sekum, Bendahara, Ketua Umum, lalu Pembina) menyetujui atau mengembalikan (catatan wajib); 403 di luar giliran atau untuk proposal sendiri, 409 bila sudah diputuskan |
| `GET /api/proposals/:id`, `/pengesahan` | Detail dengan riwayat, data lembar pengesahan |
| `GET /api/berita`, `/api/berita/:id`, `GET /api/agenda` | Publik tanpa login. Hanya yang berstatus terbit. Agenda: `?waktu=lalu` untuk yang sudah lewat |
| `GET/POST/PATCH/DELETE /api/kelola/berita` dan `/api/kelola/agenda` | Kelola konten (khusus Pengurus), termasuk draf |
| `POST /api/agenda/:id/daftar` | Pendaftaran kegiatan oleh mahasiswa tanpa akun (nama, NIM, email). Batas 20 percobaan per 15 menit per IP. Email konfirmasi dikirim bila SMTP aktif; bila gagal, pendaftaran tetap tersimpan |
| `GET /api/cari?q=` | Pencarian publik atas berita dan agenda terbit (2 sampai 80 huruf, 60 permintaan per menit per IP) |
| `GET /api/galeri`, `/api/galeri/:id`; `/api/kelola/galeri` (CRUD), `POST /api/kelola/galeri/:id/foto?keterangan=` (isi mentah, PNG/JPEG/WebP, maks 1 MB, 60 foto per album), `DELETE /api/kelola/galeri/:id/foto/:fid` | Galeri dokumentasi. Publik hanya melihat album terbit |
| `POST /api/aspirasi` (10 per 15 menit per IP), `GET /api/aspirasi`; `/api/kelola/aspirasi` (daftar, PATCH status dan tanggapan, hapus) | BILAS. Email tidak disimpan bila anonim. Publik hanya melihat yang berstatus diteruskan atau ditanggapi dan punya tanggapan |
| `GET /api/prestasi`; `/api/kelola/prestasi` (CRUD) | Prestasi: lomba, karya, publikasi |
| `GET /api/rekrutmen`; `/api/kelola/rekrutmen` (PUT info), `/api/kelola/rekrutmen/tahap` dan `/bidang` (CRUD) | Open Recruitment. Tautan luar opsional; pendaftaran lewat formulir portal |
| `POST /api/rekrutmen/daftar`, `POST /api/rekrutmen/status` (publik, dibatasi laju) | Daftar dan cek status dengan NIM dan email. Hasil lulus atau tidak hanya tampil setelah diumumkan |
| `GET /api/kelola/rekrutmen/pendaftar` (+ `.csv`), `PATCH`, `DELETE /api/kelola/rekrutmen/pendaftar/:id` | Pendaftar untuk pengurus: cari, saring, ubah status seleksi dan catatan. Pengumuman hasil ditolak selama masih ada yang belum diputuskan; keputusan terkunci setelah diumumkan |
| `GET /api/pemilihan`; `/api/kelola/pemilihan` (CRUD) | Tahapan pemilihan Ketua Umum. Fase dihitung dari tanggal. Publik hanya membaca |
| `GET /api/profil`, `/api/struktur`; `PUT /api/kelola/profil`, `/api/kelola/struktur` (CRUD) | Profil HMSI dan struktur pengurus. Publik hanya membaca; kelola khusus Pengurus |
| `GET /api/mitra`, `/api/usaha`, `/api/gambar/:file`, `POST /api/ajuan-kerjasama` | Publik. Mitra (sponsor lebih dulu), produk usaha, gambar unggahan, dan ajuan kerja sama (10 percobaan per 15 menit per IP) |
| `/api/kelola/mitra`, `/api/kelola/usaha`, `PUT .../:id/logo` dan `.../:id/foto`, `/api/kelola/ajuan` | Kelola mitra, produk, gambar (PNG, JPEG, WebP, maks 1 MB), dan ajuan kerja sama (khusus Pengurus) |
| (agenda) `biaya`, `infoBayar` | Biaya dan cara bayar tampil ke mahasiswa. `PATCH .../pendaftar/:pid` menerima `hadir` dan/atau `lunas`. Kegiatan berbiaya wajib punya info pembayaran |
| `GET /api/kelola/agenda/:id/pendaftar`, `/pendaftar.csv`, `PATCH` dan `DELETE .../pendaftar/:pid` | Daftar peserta, unduh CSV, tandai hadir, hapus peserta (khusus Pengurus) |

**Email.** Tanpa SMTP, tautan verifikasi dan reset dicetak di konsol server, dan halaman Lupa kata sandi menampilkan tombol tautan (hanya di mode pengembangan). Isi `SMTP_*` di `server/.env` untuk mengirim email sungguhan. Verifikasi email baru diwajibkan saat SMTP aktif. Pemeriksaan proposal juga mengirim email (ke pemeriksa yang mendapat giliran, dan ke pengusul saat dikembalikan atau disetujui); gagal kirim hanya dicatat di log dan tidak menghalangi keputusan. Pengingat email untuk proposal yang menunggu lama mati bawaan (belum ada batas waktu pemeriksaan). Isi `PROPOSAL_REMINDER_DAYS` (misalnya 3) untuk menyalakannya: pemeriksa yang bergiliran diingatkan paling banyak 3 kali per tahap, pengecekan tiap jam di server.
