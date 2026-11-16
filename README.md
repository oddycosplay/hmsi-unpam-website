# Portal HMSI Universitas Pamulang

Portal digital Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang untuk menyampaikan informasi organisasi dan mendukung pengelolaan kegiatan.

## Tampilan website

Berikut tangkapan layar halaman beranda portal:

![Screenshot halaman beranda Portal HMSI UNPAM](docs/revisi-review/beranda-sesudah-penuh.png)

## Fitur utama

- Informasi publik: berita, agenda, pengumuman, galeri, prestasi, publikasi, dan program kerja.
- Profil organisasi, sejarah HMSI, struktur kepengurusan, pemilihan, dan rekrutmen.
- Transparansi dana, kemitraan, kewirausahaan, serta kanal aspirasi dan kontak.
- Dashboard internal untuk pengurus, pembina, kaprodi, admin, dan anggota dengan akses sesuai peran.
- Pengelolaan proposal, dokumen, berita acara, notulensi, dan laporan kegiatan.

## Teknologi

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, dan React Router.
- **Backend:** Express 5, SQLite (`better-sqlite3`), dan Node.js.
- **Validasi dan keamanan:** Zod, bcrypt, cookie httpOnly, JWT, dan pembatasan laju permintaan.

## Persyaratan

- Node.js 22 atau lebih baru.
- npm.

## Menjalankan secara lokal

Dari direktori proyek:

```bash
npm run setup
cp server/.env.example server/.env
```

Sunting `server/.env` sebelum menjalankan aplikasi. Ganti `JWT_SECRET`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` dengan nilai unik dan aman. Jangan gunakan kredensial contoh untuk lingkungan bersama atau produksi, dan jangan commit file `server/.env`.

Kemudian jalankan frontend dan backend:

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- API: <http://localhost:3001>

Server membuat akun admin pertama secara otomatis dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD` ketika belum ada akun admin.

## Perintah yang tersedia

| Perintah | Keterangan |
| --- | --- |
| `npm run setup` | Memasang dependensi frontend dan backend. |
| `npm run dev` | Menjalankan Vite dan server Express dalam mode pengembangan. |
| `npm run dev:client` | Menjalankan frontend saja; endpoint API tetap memerlukan backend. |
| `npm run build` | Memeriksa TypeScript, membangun frontend, dan melakukan prerender. |
| `npm run typecheck` | Memeriksa tipe TypeScript. |
| `npm run test` | Menjalankan pengujian frontend dengan Vitest. |
| `npm --prefix server run dev` | Menjalankan backend saja. |
| `npm --prefix server start` | Menjalankan backend tanpa mode watch. |

## Struktur proyek

```text
src/                 Aplikasi frontend React dan TypeScript
  components/        Komponen antarmuka dan bagian halaman
  data/              Data dan konten statis
  lib/               Klien API, autentikasi, dan utilitas
  pages/             Halaman publik, autentikasi, dan dashboard
server/              API Express dan database SQLite
public/              Aset statis yang disajikan frontend
scripts/             Skrip build dan prerender
docs/                Dokumentasi teknis dan panduan proyek
```

## Konfigurasi email

Email verifikasi dan reset kata sandi bersifat opsional. Konfigurasikan variabel `SMTP_*` di `server/.env` untuk mengirim email. Tanpa SMTP, tautan terkait ditampilkan di log server dalam mode pengembangan.

## Dokumentasi

- [Dokumentasi API](docs/api.md)
- [Dokumentasi database](docs/database.md)
- [Peran dan akses akun](docs/peran-akun.md)
- [Peta tampilan](docs/peta-tampilan.md)

## Lisensi

Proyek ini menggunakan [Apache License 2.0](LICENSE).
