import { useBahasa } from '../../lib/bahasa'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import DashboardBidangAnalytics from '../../components/dashboard/DashboardBidangAnalytics'
import TodoBidang from '../../components/dashboard/TodoBidang'
import { useAuth } from '../../lib/auth'
import { BIDANG_BAKU, DEPARTEMEN_PER_BIDANG, eAdminUser, normKodeBidang, type KodeBidang } from '../../lib/types'

interface ModulBidang {
  judul: string
  deskripsi: string
  to: string
  wewenang: string
  jabatanKhusus?: readonly string[]
}

const MODUL_PER_BIDANG: Record<KodeBidang, ModulBidang[]> = {
  PA: [
    {
      judul: 'Proposal Workshop & Seminar',
      deskripsi: 'Satu-satunya bidang yang memiliki hak eksklusif mengajukan proposal kegiatan Workshop & Seminar akademik.',
      to: '/dashboard/pengurus',
      wewenang: 'Hak Eksklusif PA',
    },
    {
      judul: 'Publikasi Ilmiah & Karya',
      deskripsi: 'Kelola jurnal, prosiding, artikel ilmiah, dan karya mahasiswa Sistem Informasi.',
      to: '/dashboard/pengurus/publikasi',
      wewenang: 'Pengelola Utama',
    },
    {
      judul: 'Program Kerja & Berita Acara',
      deskripsi: 'Rencana program kerja bidang PA dan pelaporan berita acara pascakegiatan.',
      to: '/dashboard/pengurus/proker',
      wewenang: 'Bidang PA',
    },
  ],
  PAO: [
    {
      judul: 'Open Recruitment Pengurus',
      deskripsi: 'Buka/tutup periode rekrutmen, kelola kuota bidang, dan umumkan hasil akhir.',
      to: '/dashboard/pengurus/rekrutmen',
      wewenang: 'Pengelola Utama PAO',
    },
    {
      judul: 'Pemeriksaan Berkas & Wawancara Rekrutmen',
      deskripsi: 'Periksa kelengkapan CV, Portofolio, dan Bukti SKS, serta laksanakan wawancara bersama Panel 5 Peran.',
      to: '/dashboard/pengurus/pendaftar-rekrutmen',
      wewenang: 'Verifikator & Panel',
    },
    {
      judul: 'Pemilihan Ketua Umum HMSI',
      deskripsi: 'Kelola tahapan pemilihan Ketua Umum serta seleksi berkas dan wawancara kandidat.',
      to: '/dashboard/pengurus/pemilihan',
      wewenang: 'Pengelola Utama PAO',
    },
    {
      judul: 'Struktur Pengurus & Departemen',
      deskripsi: 'Pemetaan pengurus per bidang, departemen, dan periode kepengurusan.',
      to: '/dashboard/pengurus/struktur',
      wewenang: 'PAO & HUMINKOM',
    },
  ],
  HUMINKOM: [
    {
      judul: 'Validasi Folder Dokumentasi Kegiatan',
      deskripsi: 'Periksa checklist 5 item dokumentasi kegiatan dari seluruh bidang sebelum masuk ke Pustaka Aset.',
      to: '/dashboard/pengurus/dokumentasi',
      wewenang: 'Validator HUMINKOM',
    },
    {
      judul: 'Manajemen Konten Sosial Media',
      deskripsi: 'Kelola jadwal tayang Instagram, TikTok, YouTube, dan validasi permintaan publikasi dari bidang lain.',
      to: '/dashboard/pengurus/sosmed',
      wewenang: 'Validator HUMINKOM',
    },
    {
      judul: 'Pustaka Aset Media & Permintaan Aset',
      deskripsi: 'Kelola template desain, logo, dokumentasi resmi, dan proses permintaan aset dari bidang lain.',
      to: '/dashboard/pengurus/aset',
      wewenang: 'Pengelola Utama HUMINKOM',
    },
    {
      judul: 'Berita, Pengumuman & Galeri',
      deskripsi: 'Akses penuh pengelolaan berita portal, banner pengumuman, galeri, mitra, dan validasi produk kewirausahaan.',
      to: '/dashboard/pengurus/berita',
      wewenang: 'Akses Penuh CMS',
    },
  ],
  KWH: [
    {
      judul: 'Katalog Produk Kewirausahaan',
      deskripsi: 'Tambahkan produk/usaha baru dan ajukan perubahan atau penghapusan produk untuk divalidasi HUMINKOM.',
      to: '/dashboard/pengurus/usaha',
      wewenang: 'Pengelola Produk KWH',
    },
    {
      judul: 'Sponsor, Mitra & Ajuan Kerja Sama',
      deskripsi: 'Kelola daftar sponsor, mitra kegiatan, dan tindak lanjuti ajuan kerja sama yang masuk.',
      to: '/dashboard/pengurus/mitra',
      wewenang: 'KWH & HUMINKOM',
    },
    {
      judul: 'Proposal & Program Kerja KWH',
      deskripsi: 'Ajukan proposal kegiatan kewirausahaan dan pantau program kerja bidang.',
      to: '/dashboard/pengurus',
      wewenang: 'Bidang KWH',
    },
  ],
  MB: [
    {
      judul: 'Basis Data Bakat Mahasiswa',
      deskripsi: 'Himpun otomatis data mahasiswa berdasarkan NIM dari pendaftaran kegiatan berlabel bakat dan unduh CSV.',
      to: '/dashboard/pengurus/bakat',
      wewenang: 'Pengelola Utama MB',
    },
    {
      judul: 'Prestasi Mahasiswa',
      deskripsi: 'Catat dan publikasikan capaian prestasi akademik maupun non-akademik mahasiswa Sistem Informasi.',
      to: '/dashboard/pengurus/prestasi',
      wewenang: 'MB & HUMINKOM',
    },
    {
      judul: 'Agenda Kegiatan & Kompetisi',
      deskripsi: 'Jadwalkan kegiatan seni, olahraga, dan pengembangan minat bakat dengan penanda label bakat.',
      to: '/dashboard/pengurus/agenda',
      wewenang: 'Bidang MB',
    },
  ],
  BPH: [
    {
      judul: 'Pemeriksaan Proposal Berjenjang',
      deskripsi: 'Periksa proposal kegiatan sesuai urutan Sekretaris Umum, Bendahara, dan Ketua Umum.',
      to: '/dashboard/pemeriksaan',
      wewenang: 'Sekum · Bendahara · Ketum',
    },
    {
      judul: 'Keuangan Kegiatan & Transparansi Dana',
      deskripsi: 'Verifikasi pelunasan peserta kegiatan, catat pengeluaran kegiatan (Bendahara), dan kelola penggalangan dana.',
      to: '/dashboard/pengurus/keuangan',
      wewenang: 'Khusus Bendahara',
      jabatanKhusus: ['bendahara'],
    },
    {
      judul: 'Arsip Dokumen, Notulensi & Template Pengesahan',
      deskripsi: 'Kelola surat-menyurat, AD/ART, LPJ, notulensi rapat, dan template lembar pengesahan resmi (Sekum).',
      to: '/dashboard/arsip-dokumen',
      wewenang: 'Sekretaris Umum',
      jabatanKhusus: ['sekum'],
    },
  ],
}

export default function DashboardBidang() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const jabatan = user?.jabatan ?? ''
  const kodeUser: KodeBidang =
    normKodeBidang(user?.bidang) || (['ketum', 'sekum', 'bendahara'].includes(jabatan) ? 'BPH' : 'HUMINKOM')
  // Hanya Ketua Umum, admin, dan super_admin yang dapat berpindah antar semua bidang; pengurus bidang, Sekum, dan Bendahara terkunci pada bidangnya.
  const lihatSemua = eAdminUser(user?.role) || user?.role !== 'pengurus' || jabatan === 'ketum'
  const [aktif, setAktif] = useState<KodeBidang>(kodeUser)
  const aktifEfektif: KodeBidang = lihatSemua ? aktif : kodeUser

  const infoBidang = BIDANG_BAKU.find((b) => b.kode === aktifEfektif) ?? BIDANG_BAKU[0]
  const departemenBaku = DEPARTEMEN_PER_BIDANG[aktifEfektif] ?? []
  const departemenList =
    aktifEfektif === 'BPH' && !lihatSemua
      ? jabatan === 'sekum'
        ? ['Sekretariat']
        : jabatan === 'bendahara'
          ? ['Kebendaharaan']
          : departemenBaku
      : departemenBaku

  const modulList = (MODUL_PER_BIDANG[aktifEfektif] ?? []).filter(
    (m) => !m.jabatanKhusus || lihatSemua || m.jabatanKhusus.includes(jabatan),
  )
  const bidangTampil = lihatSemua ? BIDANG_BAKU : BIDANG_BAKU.filter((b) => b.kode === kodeUser)

  return (
    <>
      <PageTitle
        title={t("Dashboard Bidang & Departemen")}
        text={
          lihatSemua
            ? t("Ruang kerja terstruktur untuk setiap bidang kepengurusan HMSI sesuai pembagian wewenang pada PRD & MVP.")
            : t("Ruang kerja, KPI kinerja, dan departemen sesuai akun bidang Anda.")
        }
      />

      {lihatSemua && (
        <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label={t("Pilih bidang HMSI")}>
          {bidangTampil.map((b) => {
            const isSaya = b.kode === kodeUser
            const selected = b.kode === aktifEfektif
            return (
              <button
                key={b.kode}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setAktif(b.kode)}
                className={`min-h-11 cursor-pointer rounded-full border-2 px-4 text-sm font-bold ${
                  selected ? 'border-brand-blue bg-[#e8eefb] text-[#1e3a8a]' : 'border-edge bg-surface text-fg'
                }`}
              >
                {b.singkat} - {t(b.nama)}
                {isSaya && <span className="ml-2 rounded-full bg-brand-blue px-2 py-0.5 text-[10px] text-white">{t("Bidang saya")}</span>}
              </button>
            )
          })}
        </div>
      )}

      <Card className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="blue">{infoBidang.singkat}</Chip>
              <h2 className="font-display text-xl font-extrabold">{t(infoBidang.nama)}</h2>
            </div>
            <p className="mt-2 text-sm text-fg-muted">
              {t('Departemen di bawah bidang ini:')}{' '}
              {departemenList.map((d, i) => (
                <span key={d} className="font-semibold text-fg">
                  {i > 0 ? ' · ' : ''}
                  {t(d)}
                </span>
              ))}
            </p>
          </div>
          {(user?.bidang || jabatan) && (
            <div className="rounded-xl bg-subtle px-4 py-2.5 text-xs">
              <div>
                {t('Bidang akun kamu:')}{' '}<b>{t(user?.bidang || kodeUser)}</b>
              </div>
              {user?.departemen && (
                <div>
                  {t('Departemen:')}{' '}<b>{user.departemen}</b>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>

      <DashboardBidangAnalytics kode={aktifEfektif} />

      <div className="grid gap-5 md:grid-cols-2">
        <TodoBidang kode={aktifEfektif} namaBidang={t(infoBidang.nama)} />
        {modulList.map((m) => (
          <Card key={m.judul} className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-extrabold">{t(m.judul)}</h3>
                <Chip tone="gray">{m.wewenang}</Chip>
              </div>
              <p className="mt-2 text-sm text-fg-muted">{t(m.deskripsi)}</p>
            </div>
            <div>
              <Link
                to={m.to}
                className="inline-flex min-h-11 items-center rounded-xl bg-brand-blue px-5 text-sm font-bold text-white no-underline"
              >
                {t('Buka modul')}
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </>
  )
}
