import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './components/PublicLayout'
import DashboardLayout from './components/dashboard/DashboardLayout'
import { DashboardHome, RequireAuth, RequireRole } from './components/dashboard/guards'
import Landing from './pages/Landing'
import Daftar from './pages/auth/Daftar'
import LupaPassword from './pages/auth/LupaPassword'
import Masuk from './pages/auth/Masuk'
import ResetPassword from './pages/auth/ResetPassword'
import Verifikasi from './pages/auth/Verifikasi'
import BeritaBaca from './pages/BeritaBaca'
import Cari from './pages/Cari'
import Kontak from './pages/Kontak'
import BeritaList from './pages/BeritaList'
import AgendaList from './pages/AgendaList'
import ArsipPublik from './pages/ArsipPublik'
import { KewirausahaanPage, PartnershipPage, PemilihanPage, ProfilPage } from './pages/Halaman'
import {
  FilosofiLogoDetailPage,
  StrukturPeriodePage,
  KewirausahaanAjuanPage,
  KewirausahaanKatalogPage,
  PartnershipJadiMitraPage,
  PartnershipMitraPage,
  PemilihanHasilPage,
  PemilihanInformasiPage,
  PemilihanPersyaratanPage,
  PemilihanTahapanRedirect,
  PemilihanTimelinePage,
  PemilihanVotingPage,
  ProfilAdArtPage,
  ProfilFilosofiLogoPage,
  ProfilSejarahPage,
  SejarahAngkatanDetailPage,
  SejarahAngkatanPage,
  ProfilStrukturPage,
  ProfilVisiMisiPage,
} from './pages/Subhalaman'
import ArsipDokumen from './pages/dashboard/ArsipDokumen'
import Notulensi from './pages/dashboard/Notulensi'
import ArsipBeritaAcara from './pages/dashboard/ArsipBeritaAcara'
import Admin from './pages/dashboard/Admin'
import PeranAkun from './pages/dashboard/PeranAkun'
import AksesFitur from './pages/dashboard/AksesFitur'
import LogLogin from './pages/dashboard/LogLogin'
import DataAdmin from './pages/dashboard/DataAdmin'
import KelolaFaq from './pages/dashboard/KelolaFaq'
import Faq from './pages/Faq'
import AgendaDetail from './pages/AgendaDetail'
import AjuanKerjasama from './pages/dashboard/AjuanKerjasama'
import Bilas from './pages/Bilas'
import Galeri from './pages/Galeri'
import GaleriAlbum from './pages/GaleriAlbum'
import Prestasi from './pages/Prestasi'
import ProgramKerja from './pages/ProgramKerja'
import Pengumuman from './pages/Pengumuman'
import Publikasi from './pages/Publikasi'
import { DanaList, DanaRincian } from './pages/Dana'
import KelolaDana from './pages/dashboard/KelolaDana'
import KelolaDanaCatatan from './pages/dashboard/KelolaDanaCatatan'
import KelolaPengumuman from './pages/dashboard/KelolaPengumuman'
import KelolaPublikasi from './pages/dashboard/KelolaPublikasi'
import KelolaPendaftarRekrutmen from './pages/dashboard/KelolaPendaftarRekrutmen'
import Rekrutmen from './pages/Rekrutmen'
import KelolaAgenda from './pages/dashboard/KelolaAgenda'
import KelolaBerita from './pages/dashboard/KelolaBerita'
import KelolaAspirasi from './pages/dashboard/KelolaAspirasi'
import KelolaPesanKontak from './pages/dashboard/KelolaPesanKontak'
import KelolaGaleri from './pages/dashboard/KelolaGaleri'
import KelolaPrestasi from './pages/dashboard/KelolaPrestasi'
import KelolaProker from './pages/dashboard/KelolaProker'
import RencanaProker from './components/dashboard/RencanaProker'
import KalenderProker from './pages/dashboard/KalenderProker'
import KelolaRekrutmen from './pages/dashboard/KelolaRekrutmen'
import KelolaPemilihan from './pages/dashboard/KelolaPemilihan'
import KelolaProfil from './pages/dashboard/KelolaProfil'
import KelolaStruktur from './pages/dashboard/KelolaStruktur'
import KelolaMitra from './pages/dashboard/KelolaMitra'
import KelolaUsaha from './pages/dashboard/KelolaUsaha'
import { BeritaAcara } from './pages/dashboard/BeritaAcara'
import Pengesahan from './pages/dashboard/Pengesahan'
import AnggotaPublikasi from './pages/dashboard/AnggotaPublikasi'
import DaftarAnggota from './pages/dashboard/DaftarAnggota'
import ProposalDetail from './pages/dashboard/ProposalDetail'
import { Kaprodi, Pembina, Pengurus } from './pages/dashboard/Proposals'
import DashboardBidang from './pages/dashboard/DashboardBidang'
import DokumentasiKegiatan from './pages/dashboard/DokumentasiKegiatan'
import AsetMedia from './pages/dashboard/AsetMedia'
import KontenSosmed from './pages/dashboard/KontenSosmed'
import KeuanganKegiatan from './pages/dashboard/KeuanganKegiatan'
import DataBakat from './pages/dashboard/DataBakat'
import LaporanBerkala from './pages/dashboard/LaporanBerkala'
import LaporanKendala from './pages/dashboard/LaporanKendala'
import TodoBidangPage from './pages/dashboard/TodoBidangPage'
import NotFound from './pages/NotFound'

export default function App() {
  return (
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
        <Route path="kewirausahaan/ajuan" element={<KewirausahaanAjuanPage />} />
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
          <Route element={<RequireRole role={['pengurus', 'super_admin']} />}>
            <Route path="pengurus/struktur" element={<KelolaStruktur />} />
          </Route>
          <Route element={<RequireRole role="pengurus" strict />}>
            <Route path="pengurus/pesan-kontak" element={<KelolaPesanKontak />} />
          </Route>
          <Route element={<RequireRole role="pengurus" />}>
            <Route path="bidang" element={<DashboardBidang />} />
            <Route path="pengurus" element={<Pengurus />} />
            <Route path="pengurus/berita-acara" element={<BeritaAcara />} />
            <Route path="pengurus/dokumentasi" element={<DokumentasiKegiatan />} />
            <Route path="pengurus/aset" element={<AsetMedia />} />
            <Route path="pengurus/sosmed" element={<KontenSosmed />} />
            <Route path="pengurus/keuangan" element={<KeuanganKegiatan />} />
            <Route path="pengurus/bakat" element={<DataBakat />} />
            <Route path="pengurus/berita" element={<KelolaBerita />} />
            <Route path="pengurus/agenda" element={<KelolaAgenda />} />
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
  )
}
