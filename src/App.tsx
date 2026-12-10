import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './components/PublicLayout'
import { DashboardHome, RequireAuth, RequireRole } from './components/dashboard/guards'
import Landing from './pages/Landing'
import NotFound from './pages/NotFound'

// Halaman publik selain beranda juga dimuat saat dibuka.
const Daftar = lazy(() => import('./pages/auth/Daftar'))
const LupaPassword = lazy(() => import('./pages/auth/LupaPassword'))
const Masuk = lazy(() => import('./pages/auth/Masuk'))
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'))
const Verifikasi = lazy(() => import('./pages/auth/Verifikasi'))
const BeritaBaca = lazy(() => import('./pages/BeritaBaca'))
const Cari = lazy(() => import('./pages/Cari'))
const Kontak = lazy(() => import('./pages/Kontak'))
const BeritaList = lazy(() => import('./pages/BeritaList'))
const AgendaList = lazy(() => import('./pages/AgendaList'))
const ArsipPublik = lazy(() => import('./pages/ArsipPublik'))
const Faq = lazy(() => import('./pages/Faq'))
const AgendaDetail = lazy(() => import('./pages/AgendaDetail'))
const Bilas = lazy(() => import('./pages/Bilas'))
const Galeri = lazy(() => import('./pages/Galeri'))
const GaleriAlbum = lazy(() => import('./pages/GaleriAlbum'))
const Prestasi = lazy(() => import('./pages/Prestasi'))
const ProgramKerja = lazy(() => import('./pages/ProgramKerja'))
const Pengumuman = lazy(() => import('./pages/Pengumuman'))
const Publikasi = lazy(() => import('./pages/Publikasi'))
const Rekrutmen = lazy(() => import('./pages/Rekrutmen'))
const KewirausahaanPage = lazy(() => import('./pages/Halaman').then((m) => ({ default: m.KewirausahaanPage })))
const PartnershipPage = lazy(() => import('./pages/Halaman').then((m) => ({ default: m.PartnershipPage })))
const PemilihanPage = lazy(() => import('./pages/Halaman').then((m) => ({ default: m.PemilihanPage })))
const ProfilPage = lazy(() => import('./pages/Halaman').then((m) => ({ default: m.ProfilPage })))
const FilosofiLogoDetailPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.FilosofiLogoDetailPage })))
const StrukturPeriodePage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.StrukturPeriodePage })))
const KewirausahaanKatalogPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.KewirausahaanKatalogPage })))
const PartnershipJadiMitraPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.PartnershipJadiMitraPage })))
const PartnershipMitraPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.PartnershipMitraPage })))
const PemilihanHasilPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.PemilihanHasilPage })))
const PemilihanInformasiPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.PemilihanInformasiPage })))
const PemilihanPersyaratanPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.PemilihanPersyaratanPage })))
const PemilihanTahapanRedirect = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.PemilihanTahapanRedirect })))
const PemilihanTimelinePage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.PemilihanTimelinePage })))
const PemilihanVotingPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.PemilihanVotingPage })))
const ProfilAdArtPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.ProfilAdArtPage })))
const ProfilFilosofiLogoPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.ProfilFilosofiLogoPage })))
const ProfilSejarahPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.ProfilSejarahPage })))
const SejarahAngkatanDetailPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.SejarahAngkatanDetailPage })))
const SejarahAngkatanPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.SejarahAngkatanPage })))
const ProfilStrukturPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.ProfilStrukturPage })))
const ProfilVisiMisiPage = lazy(() => import('./pages/Subhalaman').then((m) => ({ default: m.ProfilVisiMisiPage })))
const DanaList = lazy(() => import('./pages/Dana').then((m) => ({ default: m.DanaList })))
const DanaRincian = lazy(() => import('./pages/Dana').then((m) => ({ default: m.DanaRincian })))

// Halaman dashboard dimuat saat dibuka saja, agar pengunjung publik tidak mengunduh seluruh dashboard.
const DashboardLayout = lazy(() => import('./components/dashboard/DashboardLayout'))
const ArsipDokumen = lazy(() => import('./pages/dashboard/ArsipDokumen'))
const Notulensi = lazy(() => import('./pages/dashboard/Notulensi'))
const ArsipBeritaAcara = lazy(() => import('./pages/dashboard/ArsipBeritaAcara'))
const Admin = lazy(() => import('./pages/dashboard/Admin'))
const PeranAkun = lazy(() => import('./pages/dashboard/PeranAkun'))
const AksesFitur = lazy(() => import('./pages/dashboard/AksesFitur'))
const LogLogin = lazy(() => import('./pages/dashboard/LogLogin'))
const DataAdmin = lazy(() => import('./pages/dashboard/DataAdmin'))
const PengaturanAkun = lazy(() => import('./pages/dashboard/PengaturanAkun'))
const KelolaFaq = lazy(() => import('./pages/dashboard/KelolaFaq'))
const AjuanKerjasama = lazy(() => import('./pages/dashboard/AjuanKerjasama'))
const KelolaDana = lazy(() => import('./pages/dashboard/KelolaDana'))
const KelolaDanaCatatan = lazy(() => import('./pages/dashboard/KelolaDanaCatatan'))
const KelolaPengumuman = lazy(() => import('./pages/dashboard/KelolaPengumuman'))
const KelolaPublikasi = lazy(() => import('./pages/dashboard/KelolaPublikasi'))
const KelolaPendaftarRekrutmen = lazy(() => import('./pages/dashboard/KelolaPendaftarRekrutmen'))
const KelolaAgenda = lazy(() => import('./pages/dashboard/KelolaAgenda'))
const KelolaBerita = lazy(() => import('./pages/dashboard/KelolaBerita'))
const KelolaAspirasi = lazy(() => import('./pages/dashboard/KelolaAspirasi'))
const KelolaPesanKontak = lazy(() => import('./pages/dashboard/KelolaPesanKontak'))
const KelolaGaleri = lazy(() => import('./pages/dashboard/KelolaGaleri'))
const KelolaPrestasi = lazy(() => import('./pages/dashboard/KelolaPrestasi'))
const KelolaProker = lazy(() => import('./pages/dashboard/KelolaProker'))
const RencanaProker = lazy(() => import('./components/dashboard/RencanaProker'))
const KalenderProker = lazy(() => import('./pages/dashboard/KalenderProker'))
const KelolaRekrutmen = lazy(() => import('./pages/dashboard/KelolaRekrutmen'))
const KelolaPemilihan = lazy(() => import('./pages/dashboard/KelolaPemilihan'))
const KelolaProfil = lazy(() => import('./pages/dashboard/KelolaProfil'))
const KelolaStruktur = lazy(() => import('./pages/dashboard/KelolaStruktur'))
const KelolaMitra = lazy(() => import('./pages/dashboard/KelolaMitra'))
const KelolaUsaha = lazy(() => import('./pages/dashboard/KelolaUsaha'))
const Pengesahan = lazy(() => import('./pages/dashboard/Pengesahan'))
const AnggotaPublikasi = lazy(() => import('./pages/dashboard/AnggotaPublikasi'))
const DaftarAnggota = lazy(() => import('./pages/dashboard/DaftarAnggota'))
const ProposalDetail = lazy(() => import('./pages/dashboard/ProposalDetail'))
const DashboardBidang = lazy(() => import('./pages/dashboard/DashboardBidang'))
const DokumentasiKegiatan = lazy(() => import('./pages/dashboard/DokumentasiKegiatan'))
const AsetMedia = lazy(() => import('./pages/dashboard/AsetMedia'))
const AssetManagement = lazy(() => import('./pages/dashboard/AssetManagement'))
const SuratMasukKeluar = lazy(() => import('./pages/dashboard/SuratMasukKeluar'))
const KontenSosmed = lazy(() => import('./pages/dashboard/KontenSosmed'))
const KeuanganKegiatan = lazy(() => import('./pages/dashboard/KeuanganKegiatan'))
const DataBakat = lazy(() => import('./pages/dashboard/DataBakat'))
const LaporanBerkala = lazy(() => import('./pages/dashboard/LaporanBerkala'))
const LaporanKendala = lazy(() => import('./pages/dashboard/LaporanKendala'))
const TodoBidangPage = lazy(() => import('./pages/dashboard/TodoBidangPage'))
const BeritaAcara = lazy(() => import('./pages/dashboard/BeritaAcara').then((m) => ({ default: m.BeritaAcara })))
const Kaprodi = lazy(() => import('./pages/dashboard/Proposals').then((m) => ({ default: m.Kaprodi })))
const Pembina = lazy(() => import('./pages/dashboard/Proposals').then((m) => ({ default: m.Pembina })))
const Pengurus = lazy(() => import('./pages/dashboard/Proposals').then((m) => ({ default: m.Pengurus })))

export default function App() {
  return (
    <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Landing />} />
        <Route path="cari" element={<Cari />} />
        <Route path="kontak" element={<Kontak />} />
        <Route path="berita" element={<BeritaList />} />
        <Route path="berita/:id" element={<BeritaBaca />} />
        <Route path="agenda" element={<AgendaList />} />
        <Route path="agenda/:id" element={<AgendaDetail />} />
        <Route path="faq" element={<Faq />} />
        <Route path="arsip" element={<ArsipPublik />} />
        <Route path="profil" element={<ProfilPage />} />
        <Route path="profil/sejarah" element={<ProfilSejarahPage />} />
        <Route path="profil/sejarah/angkatan" element={<SejarahAngkatanPage />} />
        <Route path="profil/sejarah/angkatan/:slug" element={<SejarahAngkatanDetailPage />} />
        <Route path="profil/filosofi-logo" element={<ProfilFilosofiLogoPage />} />
        <Route path="profil/visi-misi" element={<ProfilVisiMisiPage />} />
        <Route path="profil/ad-art" element={<ProfilAdArtPage />} />
        <Route path="profil/filosofi-logo/:logo" element={<FilosofiLogoDetailPage />} />
        <Route path="profil/struktur" element={<ProfilStrukturPage />} />
        <Route path="profil/struktur/:periode" element={<StrukturPeriodePage />} />
        <Route path="pemilihan" element={<PemilihanPage />} />
        <Route path="pemilihan/tahapan" element={<PemilihanTahapanRedirect />} />
        <Route path="pemilihan/informasi" element={<PemilihanInformasiPage />} />
        <Route path="pemilihan/timeline" element={<PemilihanTimelinePage />} />
        <Route path="pemilihan/persyaratan" element={<PemilihanPersyaratanPage />} />
        <Route path="pemilihan/voting-online" element={<PemilihanVotingPage />} />
        <Route path="pemilihan/hasil" element={<PemilihanHasilPage />} />
        <Route path="kewirausahaan" element={<KewirausahaanPage />} />
        <Route path="kewirausahaan/katalog" element={<KewirausahaanKatalogPage />} />
        <Route path="partnership" element={<PartnershipPage />} />
        <Route path="partnership/mitra" element={<PartnershipMitraPage />} />
        <Route path="partnership/jadi-mitra" element={<PartnershipJadiMitraPage />} />
        <Route path="galeri" element={<Galeri />} />
        <Route path="galeri/:id" element={<GaleriAlbum />} />
        <Route path="bilas" element={<Bilas />} />
        <Route path="rekrutmen" element={<Rekrutmen />} />
        <Route path="prestasi" element={<Prestasi />} />
        <Route path="program-kerja" element={<ProgramKerja />} />
        <Route path="pengumuman" element={<Pengumuman />} />
        <Route path="publikasi" element={<Publikasi />} />
        <Route path="transparansi-dana" element={<DanaList />} />
        <Route path="transparansi-dana/:id" element={<DanaRincian />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      <Route path="masuk" element={<Masuk />} />
      <Route path="daftar" element={<Daftar />} />
      <Route path="daftar/verifikasi" element={<Verifikasi />} />
      <Route path="lupa-password" element={<LupaPassword />} />
      <Route path="reset" element={<ResetPassword />} />

      <Route path="dashboard" element={<RequireAuth />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="pengaturan" element={<PengaturanAkun />} />
          <Route element={<RequireRole role="admin" />}>
            <Route path="admin" element={<Admin />} />
          </Route>
          <Route element={<RequireRole role={['admin', 'super_admin']} />}>
            <Route path="admin/anggota" element={<DaftarAnggota />} />
            <Route path="admin/faq" element={<KelolaFaq />} />
          </Route>
          <Route element={<RequireRole role="anggota" />}>
            <Route path="anggota/publikasi" element={<AnggotaPublikasi />} />
          </Route>
          <Route element={<RequireRole role="super_admin" />}>
            <Route path="admin/peran" element={<PeranAkun />} />
            <Route path="admin/role" element={<AksesFitur />} />
            <Route path="admin/log" element={<LogLogin />} />
            <Route path="admin/data" element={<DataAdmin />} />
          </Route>
          <Route element={<RequireRole role={['pengurus', 'pembina', 'kaprodi', 'admin', 'super_admin', 'anggota']} />}>
            <Route path="kendala" element={<LaporanKendala />} />
          </Route>
          <Route element={<RequireRole role={['pengurus', 'pembina', 'kaprodi', 'admin']} />}>
            <Route path="laporan" element={<LaporanBerkala />} />
            <Route path="pengurus/todo" element={<TodoBidangPage />} />
          </Route>
          <Route element={<RequireRole role={['pengurus', 'pembina', 'admin']} />}>
            <Route path="pengurus/pendaftar-rekrutmen" element={<KelolaPendaftarRekrutmen />} />
          </Route>
          <Route element={<RequireRole role={['pengurus', 'pembina', 'kaprodi']} />}>
            <Route path="arsip-berita-acara" element={<ArsipBeritaAcara />} />
            <Route path="arsip-dokumen" element={<ArsipDokumen />} />
            <Route path="notulensi" element={<Notulensi />} />
            <Route path="rencana-proker" element={<RencanaProker />} />
          </Route>
          <Route element={<RequireRole role={['pengurus', 'kaprodi']} />}>
            <Route path="kalender-proker" element={<KalenderProker />} />
          </Route>
          <Route path="proposal/:id" element={<ProposalDetail />} />
          <Route path="proposal/:id/pengesahan" element={<Pengesahan />} />
          <Route element={<RequireRole role={['pengurus', 'admin', 'super_admin']} />}>
            <Route path="pengurus/struktur" element={<KelolaStruktur />} />
            <Route path="pengurus/berita" element={<KelolaBerita />} />
            <Route path="pengurus/agenda" element={<KelolaAgenda />} />
          </Route>
          <Route element={<RequireRole role={['pengurus', 'admin']} strict />}>
            <Route path="pengurus/pesan-kontak" element={<KelolaPesanKontak />} />
          </Route>
          <Route element={<RequireRole role="pengurus" />}>
            <Route path="bidang" element={<DashboardBidang />} />
            <Route path="pengurus" element={<Pengurus />} />
            <Route path="pengurus/berita-acara" element={<BeritaAcara />} />
            <Route path="pengurus/dokumentasi" element={<DokumentasiKegiatan />} />
            <Route path="pengurus/aset" element={<AsetMedia />} />
            <Route path="pengurus/asset-management" element={<AssetManagement />} />
            <Route path="pengurus/surat" element={<SuratMasukKeluar />} />
            <Route path="pengurus/sosmed" element={<KontenSosmed />} />
            <Route path="pengurus/keuangan" element={<KeuanganKegiatan />} />
            <Route path="pengurus/bakat" element={<DataBakat />} />
            <Route path="pengurus/profil" element={<KelolaProfil />} />
            <Route path="pengurus/pemilihan" element={<KelolaPemilihan />} />
            <Route path="pengurus/mitra" element={<KelolaMitra />} />
            <Route path="pengurus/usaha" element={<KelolaUsaha />} />
            <Route path="pengurus/galeri" element={<KelolaGaleri />} />
            <Route path="pengurus/aspirasi" element={<KelolaAspirasi />} />
            <Route path="pengurus/prestasi" element={<KelolaPrestasi />} />
            <Route path="pengurus/proker" element={<KelolaProker />} />
            <Route path="pengurus/dana" element={<KelolaDana />} />
            <Route path="pengurus/dana/:id" element={<KelolaDanaCatatan />} />
            <Route path="pengurus/pengumuman" element={<KelolaPengumuman />} />
            <Route path="pengurus/publikasi" element={<KelolaPublikasi />} />
            <Route path="pengurus/rekrutmen" element={<KelolaRekrutmen />} />
            <Route path="pengurus/ajuan" element={<AjuanKerjasama />} />
          </Route>
          <Route element={<RequireRole role="pembina" />}>
            <Route path="pembina" element={<Pembina />} />
          </Route>
          <Route element={<RequireRole role="pengurus" />}>
            <Route path="pemeriksaan" element={<Pembina />} />
          </Route>
          <Route element={<RequireRole role="kaprodi" />}>
            <Route path="kaprodi" element={<Kaprodi />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  )
}
