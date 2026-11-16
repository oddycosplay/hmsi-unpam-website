<div align="center">

# Portal HMSI Universitas Pamulang

Portal digital Himpunan Mahasiswa Sistem Informasi (HMSI) Universitas Pamulang untuk informasi organisasi dan pengelolaan kegiatan.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22%2B-5FA04E?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)
[![Status](https://img.shields.io/badge/status-in%20development-blue)](#project-status)

[English](README.en.md) · [Dokumentasi API](docs/api.md) · [Laporkan masalah](https://github.com/oddycosplay/hmsi-unpam-website/issues)

</div>

---

## Tentang proyek

Portal HMSI UNPAM menggabungkan situs informasi publik dan dashboard internal dalam satu aplikasi. Mahasiswa dapat menemukan berita, agenda, pengumuman, galeri, profil organisasi, dan informasi kegiatan; pengurus serta pemangku kepentingan mengelola pekerjaan sesuai peran aksesnya.

## Pratinjau produk

### Beranda

<p align="center">
  <img src="docs/revisi-review/beranda-sesudah-penuh.png" alt="Tangkapan layar halaman beranda Portal HMSI UNPAM" width="100%">
</p>

### Halaman berita dan masuk

<table>
  <tr>
    <td align="center" width="50%"><strong>Berita</strong><br><br><img src="docs/revisi-review/berita-atas.png" alt="Tangkapan layar halaman berita Portal HMSI" width="100%"></td>
    <td align="center" width="50%"><strong>Masuk</strong><br><br><img src="docs/revisi-review/login-sesudah.png" alt="Tangkapan layar halaman masuk Portal HMSI" width="100%"></td>
  </tr>
</table>

### Dashboard internal

<p align="center">
  <img src="docs/mockups/Pemantauan%20program%20kerja,%20Kaprodi%20(PRO-7,%20PRO-8)@2x.png" alt="Mockup dashboard pemantauan program kerja untuk Kaprodi" width="82%">
</p>

> **Catatan:** Gambar dashboard adalah mockup desain, bukan screenshot aplikasi yang sedang berjalan. Screenshot berita dan masuk berasal dari dokumentasi revisi proyek.

## Fitur utama

- **Informasi publik:** berita, agenda, pengumuman, galeri, prestasi, publikasi, dan program kerja.
- **Profil organisasi:** sejarah HMSI, visi dan misi, filosofi logo, struktur kepengurusan, pemilihan, dan rekrutmen.
- **Layanan mahasiswa:** aspirasi, kontak, pendaftaran kegiatan, kewirausahaan, kemitraan, dan transparansi dana.
- **Dashboard internal:** fitur pengelolaan untuk pengurus, pembina, kaprodi, admin, dan anggota dengan akses berbasis peran.
- **Administrasi kegiatan:** proposal, berita acara, dokumen, notulensi, laporan, dan pemantauan program kerja.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router |
| Backend | Node.js, Express 5 |
| Database | SQLite melalui `better-sqlite3` |
| Validasi dan keamanan | Zod, bcrypt, cookie httpOnly, JWT, pembatasan laju permintaan |

## Mulai cepat

**Persyaratan:** Node.js 22 atau lebih baru dan npm.

```bash
npm run setup
cp server/.env.example server/.env
```

Sunting `server/.env` sebelum menjalankan aplikasi. Ganti `JWT_SECRET`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD` dengan nilai unik dan aman. Jangan gunakan kredensial contoh untuk lingkungan bersama atau produksi, dan jangan commit file `server/.env`.

Jalankan frontend dan backend bersama-sama:

```bash
npm run dev
```

- Frontend: <http://localhost:5173>
- API: <http://localhost:3001>

Akun admin pertama dibuat otomatis dari `ADMIN_EMAIL` dan `ADMIN_PASSWORD` ketika belum ada akun admin.

## Perintah pengembangan

| Perintah | Keterangan |
| --- | --- |
| `npm run setup` | Memasang dependensi frontend dan backend. |
| `npm run dev` | Menjalankan Vite dan Express untuk pengembangan. |
| `npm run dev:client` | Menjalankan frontend saja; API tetap memerlukan backend. |
| `npm run build` | Memeriksa TypeScript, membangun frontend, dan melakukan prerender. |
| `npm run typecheck` | Memeriksa tipe TypeScript. |
| `npm run test` | Menjalankan pengujian frontend dengan Vitest. |
| `npm --prefix server run dev` | Menjalankan backend saja dalam mode watch. |
| `npm --prefix server start` | Menjalankan backend tanpa mode watch. |

## Struktur proyek

```text
src/
  components/    Komponen antarmuka dan bagian halaman
  data/          Data dan konten statis
  lib/           Klien API, autentikasi, dan utilitas
  pages/         Halaman publik, autentikasi, dan dashboard
server/          API Express dan database SQLite
public/          Aset statis
scripts/         Skrip build dan prerender
docs/            Dokumentasi teknis, mockup, dan tangkapan layar
```

## Dokumentasi

- [Dokumentasi API](docs/api.md)
- [Dokumentasi database](docs/database.md)
- [Peran dan akses akun](docs/peran-akun.md)
- [Peta tampilan](docs/peta-tampilan.md)

Email verifikasi dan reset kata sandi bersifat opsional. Konfigurasikan variabel `SMTP_*` di `server/.env` untuk mengirim email. Tanpa SMTP, tautan terkait ditampilkan di log server dalam mode pengembangan.

## Status proyek

Proyek ini masih dalam pengembangan. Fitur dan dokumentasi dapat berubah; integrasi serta alur kerja perlu divalidasi pada lingkungan penerapan yang dituju.

## Lisensi

Proyek ini menggunakan [Apache License 2.0](LICENSE).
