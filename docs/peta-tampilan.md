# Peta tampilan: website dan canvas Claude Design

Canvas: <https://claude.ai/artifact/UGydQYxnwVYn8tiV8ZLD1U> (judul "Portal HMSI UNPAM")

Aturan: setiap perubahan tampilan yang terlihat pengguna di `src/pages` atau `src/components` harus diikuti pembaruan artboard yang terkait di canvas, lalu status di peta ini diperbarui.

Status: `sinkron` (artboard sudah sesuai kode), `perlu update` (kode berubah, artboard belum), `belum ada` (rute belum punya artboard).

Catatan: artboard yang baru dibuat memakai placeholder [..] untuk teks dan gambar. Artboard itu belum dicocokkan dengan data nyata.

## Publik

| Rute | Komponen sumber | Artboard (file) | Status |
| :--- | :--- | :--- | :--- |
| `/` | `pages/Landing.tsx` | `Main.dc.html`, `LandingMobile.dc.html` | sinkron (beranda fokus pengguna, v266; LandingMobile belum) |
| `/berita` | `pages/BeritaList.tsx` | `PageBerita.dc.html` | sinkron (navbar dropdown) |
| `/berita/:id` | `pages/BeritaBaca.tsx` | `PageBeritaDetail.dc.html` | sinkron (navbar dropdown) |
| `/agenda` | `pages/AgendaList.tsx` | `PageAgenda.dc.html` | sinkron (navbar dropdown) |
| `/pengumuman` | `pages/Pengumuman.tsx` | `Pengumuman.dc.html` | sinkron (baru dibuat) |
| `/arsip` | `pages/ArsipPublik.tsx` | `Arsip.dc.html` | sinkron (baru dibuat) |
| `/cari` | `pages/Cari.tsx` | `Cari.dc.html` | sinkron (baru dibuat) |
| `/profil` | `pages/Halaman.tsx` (ProfilPage) | `PageProfil.dc.html` | sinkron (navbar dropdown) |
| `/profil/sejarah` | `pages/Subhalaman.tsx` (ProfilSejarahPage) | `ProfilSejarah.dc.html` | sinkron (baru dibuat) |
| `/profil/sejarah/angkatan` | `pages/Subhalaman.tsx` (SejarahAngkatanPage) | `ProfilSejarahAngkatan.dc.html` | sinkron (baru dibuat) |
| `/profil/sejarah/angkatan/:slug` | `pages/Subhalaman.tsx` (SejarahAngkatanDetailPage) | ProfilSejarahAngkatanDetail.dc.html | sinkron (baru dibuat) |
| `/profil/visi-misi` | `pages/Subhalaman.tsx` (ProfilVisiMisiPage) | `ProfilVisiMisi.dc.html` | sinkron (baru dibuat) |
| `/profil/filosofi-logo` | `pages/Subhalaman.tsx` (ProfilFilosofiLogoPage) | `ProfilFilosofiLogo.dc.html` | sinkron (baru dibuat) |
| `/profil/filosofi-logo/:logo` | `pages/Subhalaman.tsx` (FilosofiLogoDetailPage) | ProfilFilosofiLogoDetail.dc.html | sinkron (baru dibuat) |
| `/profil/struktur` | `pages/Subhalaman.tsx` (ProfilStrukturPage) | `ProfilStruktur.dc.html` | sinkron (baru dibuat) |
| `/profil/struktur/:periode` | `pages/Subhalaman.tsx` (StrukturPeriodePage) | `StrukturPeriode.dc.html` | sinkron (baru dibuat, data kosong) |
| `/pemilihan` | `pages/Halaman.tsx` (PemilihanPage) | `PagePemilihan.dc.html` | sinkron (navbar dropdown) |
| `/pemilihan/tahapan` | `pages/Subhalaman.tsx` (PemilihanTahapanPage) | PemilihanTahapan.dc.html | sinkron (baru dibuat) |
| `/pemilihan/hasil` | `pages/Subhalaman.tsx` (PemilihanHasilPage) | PemilihanHasil.dc.html | sinkron (baru dibuat) |
| `/kewirausahaan` | `pages/Halaman.tsx` (KewirausahaanPage) | `PageKewirausahaan.dc.html` | sinkron (navbar dropdown) |
| `/kewirausahaan/katalog` | `pages/Subhalaman.tsx` (KewirausahaanKatalogPage) | KewirausahaanKatalog.dc.html | sinkron (baru dibuat) |
| `/kewirausahaan/ajuan` | (disembunyikan dari publik, rute dihapus) | KewirausahaanAjuan.dc.html | perlu update: artboard dihapus dari canvas |
| `/partnership` | `pages/Halaman.tsx` (PartnershipPage) | `PagePartnership.dc.html` | sinkron (navbar dropdown) |
| `/partnership/mitra` | `pages/Subhalaman.tsx` (PartnershipMitraPage) | PartnershipMitra.dc.html | sinkron (baru dibuat) |
| `/partnership/jadi-mitra` | `pages/Subhalaman.tsx` (PartnershipJadiMitraPage) | PartnershipJadiMitra.dc.html | sinkron (baru dibuat) |
| `/galeri` | `pages/Galeri.tsx` | `Galeri.dc.html` | sinkron (baru dibuat) |
| `/galeri/:id` | `pages/GaleriAlbum.tsx` | GaleriAlbum.dc.html | sinkron (baru dibuat) |
| `/bilas` | `pages/Bilas.tsx` | `Bilas.dc.html` | sinkron (baru dibuat) |
| `/rekrutmen` | `pages/Rekrutmen.tsx` | `Rekrutmen.dc.html` | sinkron (baru dibuat) |
| `/prestasi` | `pages/Prestasi.tsx` | `Prestasi.dc.html` | sinkron (baru dibuat) |
| `/program-kerja` | `pages/ProgramKerja.tsx` | `ProgramKerja.dc.html` | perlu update (2026-12-08: jadwal, lokasi, panitia, atau arsip dokumen berubah di kode) |
| `/publikasi` | `pages/Publikasi.tsx` | `Publikasi.dc.html` | sinkron (baru dibuat) |
| `/transparansi-dana` | `pages/Dana.tsx` (DanaList) | `TransparansiDana.dc.html` | sinkron (baru dibuat) |
| `/kontak` | `pages/Kontak.tsx` | `Kontak.dc.html` | sinkron (baru dibuat) |
| `/profil/ad-art` | `pages/Subhalaman.tsx` (ProfilAdArtPage) | `ProfilAdArt.dc.html` | sinkron (v267: tujuan dan misi, kewajiban, kelembagaan, forum dan rapat) |
| `/transparansi-dana/:id` | `pages/Dana.tsx` (DanaRincian) | TransparansiDanaRincian.dc.html | sinkron (baru dibuat) |

## Masuk dan daftar

| Rute | Komponen sumber | Artboard (file) | Status |
| :--- | :--- | :--- | :--- |
| `/masuk` | `pages/auth/Masuk.tsx` | `LoginMasuk.dc.html` | sinkron |
| `/daftar` | `pages/auth/Daftar.tsx` | `LoginDaftar.dc.html` | sinkron |
| `/daftar/verifikasi` | `pages/auth/Verifikasi.tsx` | `LoginVerifikasi.dc.html` | sinkron |
| `/lupa-password` | `pages/auth/LupaPassword.tsx` | `LoginLupa.dc.html`, `LoginLupaTerkirim.dc.html` | sinkron |
| `/reset` | `pages/auth/ResetPassword.tsx` | `LoginReset.dc.html`, `LoginResetSukses.dc.html` | sinkron |

## Dashboard

| Rute | Komponen sumber | Artboard (file) | Status |
| :--- | :--- | :--- | :--- |
| `/dashboard` (admin) | `pages/dashboard/Admin.tsx` | `DashboardAdmin-uizf.dc.html` | sinkron |
| `/dashboard/admin/anggota` | `pages/dashboard/DaftarAnggota.tsx` | `DaftarAnggota.dc.html` | artboard dibuat 2026-11-20, belum ada di canvas (publish terblokir izin baca) |
| `/dashboard/admin/peran` | `pages/dashboard/PeranAkun.tsx` | PeranAkun.dc.html | sinkron (baru dibuat, dashboard) |
| `/dashboard/admin/log` | `pages/dashboard/LogLogin.tsx` | `LogLogin.dc.html` | artboard dibuat 2026-11-20, belum ada di canvas (publish terblokir izin baca) |
| `/dashboard/anggota/publikasi` | `pages/dashboard/AnggotaPublikasi.tsx` | `AnggotaPublikasi.dc.html` | artboard dibuat 2026-11-20, belum ada di canvas (publish terblokir izin baca) |
| `/dashboard/admin/data` | `pages/dashboard/DataAdmin.tsx` | `DataAdmin.dc.html` | artboard dibuat 2026-11-20, belum ada di canvas (publish terblokir izin baca) |
| `/dashboard/admin/faq` | `pages/dashboard/KelolaFaq.tsx` | `KelolaFaq.dc.html` | artboard dibuat 2026-11-20, belum ada di canvas (publish terblokir izin baca) |
| `/dashboard/pengurus/todo` | `pages/dashboard/TodoBidangPage.tsx`, `components/dashboard/TodoBidang.tsx` | `TodoBidang.dc.html` | artboard dibuat 2026-11-20, belum ada di canvas (publish terblokir izin baca) |
| `/dashboard` (pengurus) | `pages/dashboard/Proposals.tsx` (Pengurus) + `components/dashboard/DashboardKetum.tsx` (khusus jabatan ketum) | `DashboardPengurus-ve4g.dc.html` | perlu update (ringkasan Ketua Umum sudah diedit di salinan lokal, belum dipublish ke canvas karena izin publish) |
| `/dashboard` (pembina) | `pages/dashboard/Proposals.tsx` (Pembina) | `DashboardPembina-0ig8.dc.html` | sinkron |
| `/dashboard` (kaprodi) | `pages/dashboard/Proposals.tsx` (Kaprodi) | `DashboardKaprodi-z0g1.dc.html` | sinkron |
| `/dashboard/proposal/:id` | `pages/dashboard/ProposalDetail.tsx` | ProposalDetail.dc.html | perlu update (2026-12-08: jadwal, lokasi, panitia, atau arsip dokumen berubah di kode) |
| `/dashboard/proposal/:id/pengesahan` | `pages/dashboard/Pengesahan.tsx` | Pengesahan.dc.html | perlu update (2026-12-08: jadwal, lokasi, panitia, atau arsip dokumen berubah di kode) |
| `/dashboard/bidang` | `pages/dashboard/DashboardBidang.tsx` | DashboardBidang.dc.html | sinkron (baru dibuat, dashboard) |
| `/dashboard/laporan` | `pages/dashboard/LaporanBerkala.tsx` | Laporan.dc.html | sinkron (baru dibuat, dashboard) |
| `/dashboard/notulensi` | `pages/dashboard/Notulensi.tsx` | Notulensi.dc.html | perlu update (2026-12-08: isian baru di kode) |
| `/dashboard/rencana-proker` | `components/dashboard/RencanaProker.tsx` | RencanaProker.dc.html | perlu update (2026-12-08: jadwal, lokasi, panitia, atau arsip dokumen berubah di kode) |
| `/dashboard/kalender-proker` | `pages/dashboard/KalenderProker.tsx` | `KalenderProker.dc.html` | artboard dibuat 2026-11-20, belum ada di canvas (publish terblokir izin baca) |
| `/dashboard/kendala` | `pages/dashboard/LaporanKendala.tsx` | Kendala.dc.html | sinkron (dibuat 2026-11-16) |
| `/dashboard/arsip-dokumen` | `pages/dashboard/ArsipDokumen.tsx` | ArsipDokumen.dc.html | perlu update (2026-12-08: jadwal, lokasi, panitia, atau arsip dokumen berubah di kode) |
| `/dashboard/arsip-berita-acara` | `pages/dashboard/ArsipBeritaAcara.tsx` | ArsipBeritaAcara.dc.html | perlu update (2026-12-08: jadwal, lokasi, panitia, atau arsip dokumen berubah di kode) |
| `pengurus/berita-acara` | `pages/dashboard/BeritaAcara.tsx` | BeritaAcara.dc.html | sinkron (baru dibuat, menggantikan artboard sebagian) |
| `pengurus/dokumentasi` | `pages/dashboard/DokumentasiKegiatan.tsx` | `KbHumDokumentasi.dc.html` | perlu update (2026-12-08: isian baru di kode) |
| `pengurus/aset` | `pages/dashboard/AsetMedia.tsx` | `KbHumAsset.dc.html` | sinkron |
| `pengurus/sosmed` | `pages/dashboard/KontenSosmed.tsx` | `KbHumSosmed.dc.html` | perlu update (2026-12-08: isian baru di kode) |
| `pengurus/keuangan` | `pages/dashboard/KeuanganKegiatan.tsx` | KeuanganKegiatan.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/bakat` | `pages/dashboard/DataBakat.tsx` | `KbMinatBakat.dc.html`, `KbMBData.dc.html` | sinkron |
| `pengurus/berita` | `pages/dashboard/KelolaBerita.tsx` | KelolaBerita.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/agenda` | `pages/dashboard/KelolaAgenda.tsx` | KelolaAgenda.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/profil` | `pages/dashboard/KelolaProfil.tsx` | KelolaProfil.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/struktur` | `pages/dashboard/KelolaStruktur.tsx` | KelolaStruktur.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/pemilihan` | `pages/dashboard/KelolaPemilihan.tsx` | `KbPAOPemilihan.dc.html` | sinkron |
| `pengurus/mitra` | `pages/dashboard/KelolaMitra.tsx` | `KbHumMitra.dc.html` | sinkron |
| `pengurus/usaha` | `pages/dashboard/KelolaUsaha.tsx` | `KbKwhProduk.dc.html` | sinkron |
| `pengurus/galeri` | `pages/dashboard/KelolaGaleri.tsx` | KelolaGaleri.dc.html | perlu update (2026-12-08: isian baru di kode) |
| `pengurus/aspirasi` | `pages/dashboard/KelolaAspirasi.tsx` | KelolaAspirasi.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/pesan-kontak` | `pages/dashboard/KelolaPesanKontak.tsx` | `KelolaPesanKontak.dc.html` | artboard dibuat 2026-11-20, belum ada di canvas (publish terblokir izin baca) |
| `pengurus/prestasi` | `pages/dashboard/KelolaPrestasi.tsx` | KelolaPrestasi.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/proker` | `pages/dashboard/KelolaProker.tsx` | `KbPAProker.dc.html`, `KbBphPantau.dc.html` | perlu update (2026-12-08: jadwal, lokasi, panitia, atau arsip dokumen berubah di kode) |
| `pengurus/dana` | `pages/dashboard/KelolaDana.tsx` | KelolaDana.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/dana/:id` | `pages/dashboard/KelolaDanaCatatan.tsx` | KelolaDanaCatatan.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/pengumuman` | `pages/dashboard/KelolaPengumuman.tsx` | KelolaPengumuman.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/publikasi` | `pages/dashboard/KelolaPublikasi.tsx` | KelolaPublikasi.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/rekrutmen` | `pages/dashboard/KelolaRekrutmen.tsx` | `KbPAORekrutmen.dc.html` | sinkron |
| `pengurus/pendaftar-rekrutmen` | `pages/dashboard/KelolaPendaftarRekrutmen.tsx` | KelolaPendaftarRekrutmen.dc.html | sinkron (baru dibuat, dashboard) |
| `pengurus/ajuan` | `pages/dashboard/AjuanKerjasama.tsx` | AjuanKerjasama.dc.html | sinkron (baru dibuat, menggantikan artboard sebagian) |
| `pemeriksaan` | `pages/dashboard/Pembina.tsx` | `DashboardPembina-0ig8.dc.html` | sinkron |
| `kaprodi` | `pages/dashboard/Kaprodi.tsx` | `DashboardKaprodi-z0g1.dc.html` | sinkron |

## Duplikat di canvas (belum dihapus)

Sebagian besar artboard punya salinan dengan kata "copy" di judulnya, dan nama file yang berakhiran kode acak (contoh: `KbBph.dc.html` dan `KbBph-ocdq.dc.html`). Penghapusan menunggu persetujuan.

## Catatan pembaruan

- 2026-11-16: laporan kendala dibagi dua jenis. Kendala HIMA dilaporkan Ketum, Sekum, Kepala Bidang, dan Wakil Sekretaris Bidang ke Pembimbing. Kendala website dilaporkan semua role ke Super Admin, dapat kode tiket testcase (TC-0001, dst.), dan Super Admin membalas pelapor lewat pesan. Artboard `Kendala.dc.html` sudah dipublish ke canvas (v268) dan terdaftar di `canvas.json`.
- 2026-11-10: navbar di `Main`, `LandingMobile`, dan semua halaman publik diganti ke dropdown sesuai `navLinks`. Di mobile, tombol menu membuka daftar bertingkat.
- 2026-11-10: 16 artboard halaman publik baru dibuat (lihat tabel di atas).
- 2026-11-10: batch 2 (10 artboard rute publik yang masih kosong) dan batch 3 (19 artboard dashboard) dibuat dan terdaftar.
- Belum dikerjakan: artboard "perlu update" (Pengesahan, arsip dokumen, arsip berita acara, berita acara, ajuan kerja sama), duplikat "copy" di canvas, dan pemeriksaan data nyata pada semua artboard baru.
- Folder kerja sementara: `.canvas-sinkron/` berisi salinan artboard yang dipublish. Boleh dihapus setelah sinkron selesai.
- 2026-11-10: halaman Kontak dibuat (`/kontak`) dan artboard `Kontak.dc.html` ditambahkan ke canvas. Chip RAKUSO di AD/ART dirapikan jadi kartu; artboard AD/ART belum ada.
- 2026-11-11: dashboard Ketua Umum di `/dashboard/pengurus`: KPI pengurus per bidang, analisis kinerja (proposal diajukan vs disetujui, proker rencana vs terlaksana), dan jadwal proker per bidang. Data dari `GET /api/kelola/dashboard-ketum` (hanya ketum dan super admin, read-only). Sidebar kini menampilkan "Panel Ketua Umum" dan nama akun. Artboard `DashboardPengurus-ve4g.dc.html` sudah diedit di salinan lokal; publish ke canvas tertahan izin, perlu disetujui untuk memperbarui canvas.
- 2026-11-10: formulir Kontak kami sekarang menyimpan pesan ke tabel `pesan_kontak` (lewat `POST /api/kontak`). Pengurus membacanya di menu Pesan kontak (`pengurus/pesan-kontak`). Artboard AD/ART dibuat dan kartu RAKUSO sudah dirapikan.
