# Arsitektur Sistem — HMSI Portal UNPAM

Dokumen ini mendeskripsikan arsitektur teknis aktual dari repositori `hmsi-portal` berdasarkan struktur kode sumber pada `src/` (frontend) dan `server/src/` (backend).

---

## 1. Ringkasan Eksekutif & Gaya Arsitektur

`hmsi-portal` mengadopsi pola **Modular Monolith** dengan pemisahan tegas antara lapisan presentasi (Single Page Application berbasis React) dan lapisan layanan/data (REST API berbasis Express 5 dengan basis data tertanam SQLite).

* **Pengembangan (Development):** Vite dev server berjalan pada port `5176` dan meneruskan (*proxy*) seluruh permintaan `/api` ke server Express pada port `3001` (`npm run dev` via `concurrently`).
* **Produksi (Production):** Hasil build statis frontend (`dist/`) beserta halaman hasil *prerender* (`scripts/prerender.mjs`) disajikan langsung oleh Express 5 di balik Phusion Passenger (cPanel) pada satu origin yang sama.

---

## 2. Stack Teknologi

| Lapisan | Teknologi & Versi (dari `package.json`) | Peran |
| :--- | :--- | :--- |
| **Frontend UI** | React `19.3.1`, TypeScript `7.0.2`, Vite `8.3.8` | Antarmuka publik & dashboard pengurus berbasis komponen |
| **Styling & UI Primitives** | Tailwind CSS `4.3.5` (`@tailwindcss/vite`), Radix UI, Base UI, Lucide React, Framer Motion | Desain responsif, aksesibilitas komponen, dan animasi |
| **Routing Frontend** | React Router DOM `7.18.6` | Routing SPA publik, autentikasi, dan dashboard terproteksi |
| **Backend Runtime** | Node.js ESM (`"type": "module"`), Express `5.3.0` | REST API, middleware keamanan, dan penyajian aset produksi |
| **Database** | SQLite via `better-sqlite3` `13.2.0` (mode WAL) | Penyimpanan data relasional lokal tanpa daemon terpisah |
| **Keamanan & Validasi** | `helmet`, `express-rate-limit`, `jsonwebtoken`, `bcryptjs`, `cookie-parser`, `zod` | Header CSP/HSTS, pembatasan trafik, JWT cookie, hash password, validasi skema |
| **Media & Email** | `sharp`, `nodemailer` | Pemrosesan gambar unggahan dan notifikasi email SMTP |
| **Pengujian** | Vitest `5.1.1`, Testing Library, jsdom | Unit & integration test frontend/backend |

---

## 3. Diagram Arsitektur Sistem

```mermaid
flowchart TD
    User["Pengguna (Publik / Pengurus / Pembina / Kaprodi / Admin)"]
    CF["Cloudflare Proxy & Load Balancer (SSL, WAF, Health Monitor /api/health)"]
    Google["Google OAuth 2.0"]
    SMTP["SMTP Mailer (Nodemailer)"]

    subgraph ProdServer["Single-Origin Server (Express 5 + Phusion Passenger)"]
        subgraph SecurityLayer["Middleware Keamanan & Sesi"]
            Helmet["Helmet (CSP, HSTS, Referrer-Policy)"]
            IPBlock["blockBlockedIp & ddosLimiter (200 req/menit)"]
            CSRF["Origin Check (Mutasi Produksi)"]
            AuthLoad["loadUser (JWT HttpOnly Cookie + token_version)"]
            Audit["auditMutasi & Log Trafik"]
        end

        subgraph APILayer["Modular Route Handlers (/api/*)"]
            AuthRoutes["auth.js & google.js"]
            AdminRoutes["admin.js, roleAkses.js, logSesi.js"]
            KontenRoutes["konten.js, pengumuman.js, galeri.js, publikasi.js"]
            OrgRoutes["proposals.js, proker.js, beritaAcara.js, dokumen.js, notulensi.js"]
            BidangRoutes["surat.js, kas.js, dana.js, bisnis.js, pemilihan.js, rekrutmenPendaftar.js"]
            PublikRoutes["profil.js, komunitas.js, kontak.js, tambahan.js, dashboardKetum.js"]
        end

        StaticDist["Express Static & SPA Fallback (dist/ + prerender HTML)"]
        Cron["Background Timer (Pengingat Proposal)"]
    end

    subgraph DataLayer["Persistensi Lokal (server/data/)"]
        SQLite[("SQLite WAL (hmsi.db)")]
        Uploads["Berkas & Gambar Unggahan (data/berkas/)"]
    end

    User -->|"HTTPS"| CF
    CF -->|"HTTPS + CF-Connecting-IP"| Helmet
    Helmet -->|"Permintaan /api/*"| IPBlock
    Helmet -->|"Permintaan Halaman / Aset"| StaticDist
    IPBlock --> CSRF --> AuthLoad --> Audit --> APILayer

    AuthRoutes <-->|"OAuth Callback"| Google
    AuthRoutes -->|"Verifikasi & Reset Password"| SMTP
    APILayer -->|"SQL Query & Transaksi"| SQLite
    APILayer -->|"Sharp & File I/O"| Uploads
    Cron -->|"Cek Periodik Tiap Jam"| SQLite
```

---

## 4. Struktur Direktori Proyek

```text
hmsi-portal/
├── src/                        # Kode sumber Frontend (React + TypeScript)
│   ├── App.tsx                 # Definisi rute publik, auth, dan dashboard (lazy-loaded)
│   ├── main.tsx                # Entry point React
│   ├── components/             # Komponen UI reusable, PublicLayout, Navbar, dan dashboard/guards
│   ├── pages/                  # Halaman publik (Landing, Berita, Agenda, Profil, Pemilihan, dll.)
│   │   ├── auth/               # Masuk, Daftar, Verifikasi, LupaPassword, ResetPassword
│   │   └── dashboard/          # Halaman panel internal per peran & bidang
│   ├── lib/                    # API client (api.ts), auth context (auth.tsx), i18n, SEO, types
│   ├── data/                   # Konten statis & struktur navigasi (content.ts)
│   └── test/                   # Setup & unit test frontend
├── server/                     # Kode sumber Backend (Express 5 + SQLite)
│   ├── src/
│   │   ├── index.js            # Bootstrap Express, sinkronisasi startup, SEO (/robots.txt, /sitemap.xml), static dist
│   │   ├── config.js           # Konfigurasi environment (.env, port, JWT, upload limits, SMTP, Google)
│   │   ├── db.js               # Inisialisasi SQLite WAL, migrasi skema inti, & ensureAdmin()
│   │   ├── tabel-tambahan.js   # Skema tabel modul tambahan
│   │   ├── auth.js             # JWT session cookie, token_version, loadUser, catatTrafik, catatSesi
│   │   ├── akses.js            # Normalisasi bidang baku (PA, PAO, HUMINKOM, KWH, MB, BPH) & jabatan
│   │   ├── roleAksesCatalog.js # Matriks DEFAULT_AKSES & resolver hak akses fitur dinamis per role/bidang
│   │   ├── keamanan.js         # Pemblokiran IP (blocked_ips) & rate limiter anti-DDoS
│   │   ├── upload.js           # Manajemen penyimpanan file & optimasi gambar (sharp)
│   │   ├── mailer.js           # Pengiriman email SMTP
│   │   ├── sync-*.js           # Skrip sinkronisasi startup idempoten (Ketum 2027, Role Akses, LPJ Sekum/Bendahara)
│   │   └── routes/             # 28 modul router domain API
│   ├── data/                   # Lokasi runtime hmsi.db dan berkas unggahan
│   └── test/                   # Pengujian backend (hak-akses.test.js, skema-fitur.test.js)
├── scripts/                    # Skrip build & utilitas (termasuk prerender.mjs)
├── public/                     # Aset statis publik
├── docs/                       # Dokumentasi PRD, database, API, diagram (.drawio), dan QA
└── dist/                       # Output build produksi Vite + prerender
```

---

## 5. Arsitektur Frontend

1. **Routing & Code Splitting (`src/App.tsx`):**
   * Halaman `Landing` dan `NotFound` dimuat secara *eager*, sedangkan seluruh halaman publik lain, halaman autentikasi, dan seluruh modul `dashboard/` dimuat secara `lazy()` dengan `Suspense`. Pengunjung publik tidak perlu mengunduh bundle kode dashboard internal.
2. **Penjaga Rute (`src/components/dashboard/guards.tsx`):**
   * `RequireAuth` memastikan sesi pengguna aktif sebelum merender `DashboardLayout`.
   * `RequireRole` memvalidasi kesesuaian peran, bidang, dan izin fitur dinamis terhadap katalog akses backend.
3. **Komunikasi API & Konteks Global (`src/lib/`):**
   * `api.ts` & `useApi.ts` membungkus panggilan `fetch` ke `/api/*` dengan kredensial cookie sesi.
   * `auth.tsx`, `bahasa.tsx` (`ID`/`EN`), `tema.ts`, dan `seo.ts` menyediakan konteks autentikasi, lokalisasi dwibahasa, tema tampilan, dan metadata SEO.
4. **Optimasi Produksi (`vite.config.ts` & `scripts/prerender.mjs`):**
   * Proses `npm run build` menjalankan `tsc -b`, `vite build`, lalu `node scripts/prerender.mjs` untuk menghasilkan berkas HTML statis rute publik agar dapat diindeks mesin pencari dan disajikan cepat oleh Express.

---

## 6. Arsitektur Backend & Alur Request

### 6.1 Urutan Middleware (`server/src/index.js`)

1. **Security Headers (`helmet`):** Mengatur Content Security Policy (CSP) ketat (`script-src 'self'`), `Referrer-Policy`, `Permissions-Policy`, dan HSTS di produksi.
2. **Body & Cookie Parser:** `express.json({ limit: '100kb' })` dan `cookieParser()`.
3. **Proteksi `/api` (`keamanan.js`):** `blockBlockedIp` menolak IP dalam daftar blokir Super Admin, diikuti `ddosLimiter` (maksimal `200` permintaan per menit per IP).
4. **Validasi Origin CSRF:** Di produksi (`NODE_ENV=production`), permintaan mutasi (`POST`, `PUT`, `PATCH`, `DELETE`) dengan header `Origin` yang tidak cocok dengan `APP_URL` ditolak (`403`).
5. **Resolusi Sesi & Audit (`auth.js`):** `loadUser` membaca cookie `hmsi_session`, memverifikasi JWT `HS256`, mencocokkan `token_version`, memeriksa status akun (`approved`, `login_aktif !== 0`), dan mencatat trafik harian WIB (`catatTrafik`). `auditMutasi` merekam jejak perubahan data.

### 6.2 Pengelompokan Router Domain (`server/src/routes/`)

* **Autentikasi & Akses:** `auth.js`, `google.js`, `admin.js`, `roleAkses.js`, `logSesi.js`, `fitur.js`.
* **Konten & Informasi Publik:** `konten.js` (berita & agenda), `pengumuman.js`, `galeri.js`, `publikasi.js`, `komunitas.js` (FAQ, prestasi, BILAS), `kontak.js`, `profil.js`.
* **Tata Kelola & Kesekretariatan:** `proposals.js` (persetujuan berjenjang + *background reminder* per jam), `beritaAcara.js`, `dokumen.js`, `notulensi.js`, `surat.js`, `proker.js`, `todo.js`, `kendala.js`, `dashboardKetum.js`.
* **Keuangan, Usaha, Pemilihan & Rekrutmen:** `dana.js`, `kas.js`, `bisnis.js`, `pemilihan.js`, `rekrutmenPendaftar.js`, `tambahan.js`.

### 6.3 Sinkronisasi Startup

Saat server menyala, `index.js` menjalankan inisialisasi berurutan di dalam transaksi SQLite:

* `ensureAdmin()` (`db.js`)
* `syncKetum2027(db)` (`sync-ketum-2027.js`)
* `syncRoleAksesOverrides(db)` (`sync-role-akses.js`)
* `syncLpjSekum(db)` (`sync-lpj-sekum.js`)
* `syncLpjBendahara(db)` (`sync-lpj-bendahara.js`)

---

## 7. Arsitektur Autentikasi & Otorisasi (RBAC Dinamis)

* **Mekanisme Sesi:** JWT (`HS256`, masa berlaku 7 hari) disimpan pada cookie `HttpOnly`, `SameSite=Lax`, dan `Secure` (di produksi). Karena `loadUser` selalu membaca baris terbaru dari tabel `users` dan membandingkan `token_version`, pencabutan sesi (*revoke*) atau perubahan peran berlaku seketika tanpa menunggu token kedaluwarsa.
* **Hierarki Peran & Bidang (`akses.js` & `roleAksesCatalog.js`):**
  * **Peran Utama:** `super_admin`, `admin`, `pengurus`, `pembina`, `kaprodi`, serta `anggota` (atau pendaftar terverifikasi).
  * **Bidang Baku Pengurus:** `PA`, `PAO`, `HUMINKOM`, `KWH`, `MB`, dan `BPH` (mencakup jabatan `ketum`, `sekum`, `bendahara`, `kepala_bidang`, `wakil_kabid`, `anggota`).
  * **Katalog Fitur Dinamis (`DEFAULT_AKSES` + `role_akses_overrides`):** Hak akses setiap rute dashboard dan endpoint API dikontrol melalui `roleAksesCatalog.js` dan dapat disesuaikan oleh admin melalui `/api/admin/akses-fitur`.

---

## 8. Arsitektur Data & Persistensi

* **Mesin Database:** SQLite tunggal (`server/data/hmsi.db`) melalui `better-sqlite3` dengan `PRAGMA journal_mode = WAL` (mendukung pembacaan konkuren bersamaan dengan penulisan) dan `PRAGMA foreign_keys = ON`.
* **Penyimpanan Berkas:** File dokumen dan media diunggah ke direktori `server/data/berkas` (`config.uploadDir`) dengan batas unggahan umum `10 MB` (`maxUploadBytes`) dan batas gambar `1 MB` (`maxImageBytes`), diproses menggunakan `sharp` serta disajikan melalui endpoint terkontrol `/api/gambar/*` dan `/api/dokumen/*`.
* **SEO Dinamis:** Server menyediakan `/robots.txt` (memblokir indeks `/dashboard`, `/masuk`, `/daftar`, `/cari`) dan `/sitemap.xml` dinamis yang menggabungkan rute statis dengan konten `terbit` dari tabel `berita`, `agenda`, `album`, dan `dana`.

---

## 9. Arsitektur Deployment & Produksi

* **Edge & Load Balancing:** Cloudflare Proxy & Load Balancer di depan origin (`TRUST_CLOUDFLARE=1` pada `server/.env` agar `getClientIp()` membaca `CF-Connecting-IP`, dengan health monitor ke `GET /api/health`). Karena SQLite (`hmsi.db`) bersifat lokal, pola yang dipakai adalah *active-passive failover* dengan *session affinity* ke origin utama. Lihat [cloudflare-load-balancer.md](../deploy/cloudflare-load-balancer.md).
* **Target Hosting:** cPanel dengan Phusion Passenger Node.js (`NODE_ENV=production`).
* **Pertimbangan Kompatibilitas Passenger:** Passenger memuat modul entry ESM melalui `require()` sinkron; oleh karena itu seluruh modul dalam graf impor `server/src/index.js` tidak boleh menggunakan *top-level `await`* (sudah diterapkan pada `sync-ketum-2027.js`).
* **Kebijakan Cache Produksi (`server/src/index.js`):**
  * Aset ber-hash di `dist/assets/` dikirim dengan `Cache-Control: public, max-age=31536000, immutable`.
  * Berkas `.html` dikirim dengan `Cache-Control: no-cache` agar pembaruan rilis langsung diterima browser.
  * Seluruh rute non-`/api/` fallback ke `dist/index.html` atau berkas `.html` hasil prerender.

---

## 10. Ringkasan Keputusan Arsitektur (ADR)

| Keputusan | Pilihan | Alasan & Trade-Off |
| :--- | :--- | :--- |
| **Gaya Aplikasi** | Modular Monolith (React SPA + Express 5) | Sederhana dideploy pada shared hosting cPanel/Passenger dengan satu origin; trade-off: skalabilitas horizontal terbatas pada satu node proses. |
| **Database** | SQLite (`better-sqlite3` + WAL) | Nol konfigurasi server DB eksternal, latensi baca sangat rendah, cocok untuk portal organisasi; trade-off: penulisan terserialisasi pada satu file lokal. |
| **Autentikasi** | JWT Cookie `HttpOnly` + `token_version` DB | Aman dari pencurian token via XSS (tidak disimpan di `localStorage`) sekaligus mendukung pencabutan sesi instan lewat validasi DB di setiap request. |
| **Otorisasi** | RBAC + Katalog Fitur Dinamis (`roleAksesCatalog.js`) | Memisahkan struktur peran organisasi dari izin per fitur/halaman sehingga perubahan wewenang tidak selalu menuntut perubahan kode. |
