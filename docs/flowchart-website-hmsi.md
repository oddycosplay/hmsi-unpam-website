# Flowchart Website Portal HMSI UNPAM

Dokumen ini memetakan alur navigasi, autentikasi, pembagian rute berdasarkan *role*, dan alur persetujuan proposal pada aplikasi **Portal HMSI Universitas Pamulang** berdasarkan implementasi kode aktual pada [App.tsx](file:///d:/project%20website/hmsi-portal/src/App.tsx), [guards.tsx](file:///d:/project%20website/hmsi-portal/src/components/dashboard/guards.tsx), [DashboardLayout.tsx](file:///d:/project%20website/hmsi-portal/src/components/dashboard/DashboardLayout.tsx), [content.ts](file:///d:/project%20website/hmsi-portal/src/data/content.ts), dan [proposals.js](file:///d:/project%20website/hmsi-portal/server/src/routes/proposals.js).

---

## 1. Flowchart Alur Utama Website (Publik, Autentikasi, & Dashboard)

```mermaid
flowchart TD
    Start(["Pengunjung Membuka Portal HMSI"]) --> CheckArea{"Pilih Area Akses"}

    CheckArea -->|"Halaman Publik"| PublicLayout["PublicLayout (Navbar, Footer, Bahasa ID/EN, Tema)"]
    CheckArea -->|"Masuk / Daftar"| AuthFlow["Halaman Autentikasi"]

    subgraph Publik["Portal Publik (Tanpa Login)"]
        PublicLayout --> Landing["Beranda (/): Pengumuman, Hero, Pita Visi, Quick Access, Berita, Agenda"]
        PublicLayout --> InfoMenu["Informasi: /berita, /agenda, /pengumuman, /galeri, /prestasi, /publikasi"]
        PublicLayout --> ProfilMenu["Tentang Kami: /profil, /profil/sejarah, /profil/filosofi-logo, /profil/visi-misi, /profil/ad-art, /profil/struktur"]
        PublicLayout --> PilihMenu["Pemilihan Ketum: /pemilihan/informasi, /timeline, /persyaratan, /voting-online, /hasil"]
        PublicLayout --> BisnisMenu["Kewirausahaan & Kemitraan: /kewirausahaan, /partnership"]
        PublicLayout --> LaporanMenu["Laporan & Layanan: /program-kerja, /arsip, /bilas, /transparansi-dana, /rekrutmen, /faq, /kontak, /cari"]
        PublicLayout --> Pub404["Rute tidak dikenal -> NotFound (404)"]
    end

    subgraph Auth["Alur Autentikasi (/masuk, /daftar, /lupa-password)"]
        AuthFlow --> HasAcc{"Sudah Punya Akun?"}
        HasAcc -->|"Belum"| Register["Daftar (/daftar -> /daftar/verifikasi)"]
        Register --> WaitApprove["Status Akun: pending (Menunggu Persetujuan Admin/Super Admin)"]
        HasAcc -->|"Lupa Sandi"| Forgot["Lupa Password (/lupa-password -> /reset)"]
        HasAcc -->|"Sudah"| Login["Masuk (/masuk): Email/Password atau Google OAuth (/api/auth/google)"]
        Login --> GuardCheck{"RequireAuth: user ada & status === 'approved' & role ada?"}
        GuardCheck -->|"Tidak"| Login
        GuardCheck -->|"Ya"| DashHome["DashboardHome (/dashboard)"]
    end

    DashHome --> RoleSwitch{"Arahkan Sesuai Role (RequireRole)"}
    RoleSwitch -->|"super_admin"| RSuper["/dashboard/admin + Menu Super Admin (Peran, Akses Fitur, Data Admin, Log Login)"]
    RoleSwitch -->|"admin"| RAdmin["/dashboard/admin (Persetujuan Akun, Daftar Anggota, FAQ, Pendaftar Rekrutmen)"]
    RoleSwitch -->|"pengurus"| RPengurus["/dashboard/pengurus & /dashboard/bidang (CMS, Proker, Proposal, Keuangan, Pemilihan)"]
    RoleSwitch -->|"pembina"| RPembina["/dashboard/pembina (Antrean Pemeriksaan Proposal, Arsip, Notulensi, Proker)"]
    RoleSwitch -->|"kaprodi"| RKaprodi["/dashboard/kaprodi (Pemantauan & Validasi Akhir Proposal, Kalender Proker, Arsip)"]
    RoleSwitch -->|"anggota"| RAnggota["/dashboard/anggota/publikasi (Publikasi Saya & Laporan Kendala)"]
```

---

## 2. Flowchart Matriks Menu Dashboard per Role & RBAC Dinamis

Hak akses menu di sidebar [DashboardLayout.tsx](file:///d:/project%20website/hmsi-portal/src/components/dashboard/DashboardLayout.tsx) disaring oleh tabel `role_akses_fitur` (dikelola `super_admin` di `/dashboard/admin/role`) serta atribut jabatan/bidang untuk `pengurus`.

```mermaid
flowchart LR
    LoginOK["Login Disetujui (/dashboard)"] --> CheckRole{"Peran Akun"}

    CheckRole -->|"super_admin"| SAdmin["grupSuperAdmin: Peran Akun, Akses Fitur, Persetujuan Akun, Data Admin, FAQ, Daftarkan Anggota, Struktur, Pesan Kontak, Berita, Agenda, Galeri, Log Login, Laporan Berkala, Laporan Kendala"]
    CheckRole -->|"admin"| AdminMenu["Admin: Persetujuan Akun, FAQ, Daftarkan Anggota, Pendaftar Rekrutmen, Laporan Berkala, Laporan Kendala"]
    CheckRole -->|"anggota"| AnggotaMenu["Anggota: Publikasi Saya, Laporan Kendala"]
    CheckRole -->|"pembina"| PembinaMenu["Pembina: Antrean Pemeriksaan, Laporan Berkala, Kendala, Rencana Proker, Arsip Berita Acara, Arsip Dokumen, Notulensi"]
    CheckRole -->|"kaprodi"| KaprodiMenu["Kaprodi: Pemantauan & Validasi, Laporan Berkala, Kendala, Rencana Proker, Kalender Proker, Arsip Berita Acara, Arsip Dokumen, Notulensi"]

    CheckRole -->|"pengurus"| CheckJabatan{"Punya aksesFitur dari /api/auth/me?"}
    CheckJabatan -->|"Ada array aksesFitur"| FilterDynamic["saringGrupPengurus(): Filter menu dari DB role_akses_fitur"]
    CheckJabatan -->|"Fallback Jabatan/Bidang"| JabatanMenu["bangunGrupPengurus(): BPH (Ketum, Sekum, Bendahara), HUMINKOM, MB, PAO, KWH, PA"]
```

---

## 3. Flowchart Alur Persetujuan Proposal 5 Tahap

Berdasarkan [server/src/routes/proposals.js](file:///d:/project%20website/hmsi-portal/server/src/routes/proposals.js), setiap proposal harus melewati **5 tahap berurutan** tanpa melewati tahap mana pun, dan pengusul tidak dapat menyetujui tahapnya sendiri:

```mermaid
flowchart TD
    Draft["Pengurus Membuat Proposal (/dashboard/pengurus -> /api/proposals)"] --> Submit["Ajukan Proposal (status: menunggu)"]
    Submit --> T1{"Tahap 1: Sekretaris Umum (sekum)"}

    T1 -->|"Revisi"| NeedRev["Status: revisi -> Pengusul Perbaiki & Ajukan Ulang"]
    T1 -->|"Tolak"| Rejected["Status: ditolak (Selesai)"]
    T1 -->|"Setuju"| T2{"Tahap 2: Bendahara (bendahara)"}

    NeedRev --> T1

    T2 -->|"Revisi"| NeedRev
    T2 -->|"Tolak"| Rejected
    T2 -->|"Setuju"| T3{"Tahap 3: Ketua Umum (ketum)"}

    T3 -->|"Revisi"| NeedRev
    T3 -->|"Tolak"| Rejected
    T3 -->|"Setuju"| T4{"Tahap 4: Pembimbing / Pembina (pembina)"}

    T4 -->|"Revisi"| NeedRev
    T4 -->|"Tolak"| Rejected
    T4 -->|"Setuju"| T5{"Tahap 5: Kaprodi / Validasi Akhir (kaprodi)"}

    T5 -->|"Revisi"| NeedRev
    T5 -->|"Tolak"| Rejected
    T5 -->|"Setuju"| Approved["Status: disetujui -> Pengesahan (/dashboard/proposal/:id/pengesahan)"]
```

---

## 4. Ringkasan Endpoint Utama Backend (`server/src/index.js`)

| Prefix API | Modul / Tanggung Jawab | Sumber |
| :--- | :--- | :--- |
| `/api/auth`, `/api/auth/google` | Login, registrasi, verifikasi, lupa password, Google OAuth, profil sesi `/me` | [auth.js](file:///d:/project%20website/hmsi-portal/server/src/routes/auth.js), [google.js](file:///d:/project%20website/hmsi-portal/server/src/routes/google.js) |
| `/api/admin`, `/api/admin/akses-fitur`, `/api/super` | Manajemen akun, persetujuan user, RBAC `role_akses_fitur`, log sesi | [admin.js](file:///d:/project%20website/hmsi-portal/server/src/routes/admin.js), [roleAkses.js](file:///d:/project%20website/hmsi-portal/server/src/routes/roleAkses.js), [logSesi.js](file:///d:/project%20website/hmsi-portal/server/src/routes/logSesi.js) |
| `/api/proposals`, `/api/berita-acara`, `/api/dokumen`, `/api/notulensi`, `/api/proker-pantau` | Proposal 5 tahap, berita acara, arsip dokumen, notulensi, monitoring proker | [proposals.js](file:///d:/project%20website/hmsi-portal/server/src/routes/proposals.js), [dokumen.js](file:///d:/project%20website/hmsi-portal/server/src/routes/dokumen.js) |
| `/api/kelola/*` & `/api/*` | CMS & layanan publik (berita, agenda, galeri, pengumuman, publikasi, pemilihan ketum, rekrutmen, dana, proker, kontak, bilas) | [index.js](file:///d:/project%20website/hmsi-portal/server/src/index.js) |
| `/robots.txt` & `/sitemap.xml` | Indeksasi SEO dinamis dari SQLite + daftar rute publik | [index.js](file:///d:/project%20website/hmsi-portal/server/src/index.js) |
