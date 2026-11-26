import { Link } from 'react-router-dom'
import { useBahasa } from '../lib/bahasa'

// Ikon resmi YouTube, Instagram, dan TikTok HMSI (putih, transparan) dari /public/sosmed.
const SOSIAL: { platform: string; akun: string; href: string; ikon: string }[] = [
  { platform: 'YouTube', akun: 'HMSI UNPAM', href: 'https://www.youtube.com/@hmsi_unpam', ikon: '/sosmed/youtube.png' },
  { platform: 'Instagram', akun: '@hmsi_unpam', href: 'https://www.instagram.com/hmsi_unpam', ikon: '/sosmed/instagram.png' },
  { platform: 'TikTok', akun: '@hmsi_unpam', href: 'https://www.tiktok.com/@hmsi_unpam', ikon: '/sosmed/tiktok.png' },
]

const col = 'flex flex-col gap-1 text-sm [&_a]:flex [&_a]:items-center [&_a]:py-1 [&_a]:text-slate-300 [&_a]:transition-colors [&_a:hover]:text-white'

export default function Footer() {
  const { t } = useBahasa()
  return (
    <footer className="bg-ink text-slate-300">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-x-8 gap-y-10 px-5 pb-10 pt-14 sm:grid-cols-2 md:px-10 lg:grid-cols-[1.5fr_0.9fr_1.1fr_0.9fr_1.2fr_1.5fr]">
        <div className="flex flex-col gap-4 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3 text-white">
            <img
              src="/hmsi-logo.png"
              alt={t('Logo HMSI')}
              width="48"
              height="48"
              className="h-12 w-12 flex-none rounded-xl bg-white/95 object-contain p-1 shadow-sm"
            />
            <div className="flex flex-col leading-tight">
              <span className="text-base font-bold tracking-tight">HMSI</span>
              <span className="text-xs font-medium text-slate-300">{t('Universitas Pamulang')}</span>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-unpam.png"
              alt={t('Logo Universitas Pamulang')}
              height="40"
              loading="lazy"
              className="h-10 w-auto rounded-lg bg-white/95 object-contain px-2 py-1 shadow-sm"
            />
            <img
              src="/logo-prodi-si.png"
              alt={t('Logo Program Studi Sistem Informasi')}
              height="40"
              loading="lazy"
              className="h-10 w-auto rounded-lg bg-white/95 object-contain px-2 py-1 shadow-sm"
            />
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-slate-400">
            {t("Pusat informasi dan layanan digital Himpunan Mahasiswa Sistem Informasi.")}
          </p>
        </div>

        <div className={col}>
          <span className="mb-2 text-sm font-bold text-white">{t("Jelajahi")}</span>
          <Link to="/berita">{t("Berita")}</Link>
          <Link to="/agenda">{t("Agenda")}</Link>
          <Link to="/faq">{t("FAQ")}</Link>
          <Link to="/profil">{t("Tentang Kami")}</Link>
        </div>

        <div className={col}>
          <span className="mb-2 text-sm font-bold text-white">{t("Tentang HMSI")}</span>
          <Link to="/profil/sejarah">{t("Sejarah HMSI")}</Link>
          <Link to="/profil/visi-misi">{t("Visi dan misi")}</Link>
          <Link to="/profil/ad-art">{t('AD/ART')}</Link>
          <Link to="/profil/struktur">{t("Struktur organisasi")}</Link>
          <Link to="/profil/filosofi-logo">{t("Filosofi logo")}</Link>
        </div>

        <div className={col}>
          <span className="mb-2 text-sm font-bold text-white">{t("Layanan")}</span>
          <Link to="/agenda?kategori=workshop">{t('Workshop')}</Link>
          <Link to="/bilas">BILAS</Link>
          <Link to="/kewirausahaan">{t("Kewirausahaan")}</Link>
          <Link to="/partnership">{t("Kemitraan")}</Link>
        </div>

        <div className="flex flex-col gap-3 text-sm">
          <span className="font-bold text-white">{t("Media sosial")}</span>
          <ul className="flex flex-col gap-2.5">
            {SOSIAL.map(({ platform, akun, href, ikon }) => (
              <li key={platform}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${platform} ${akun}`}
                  className="group flex items-center gap-3 text-slate-200 no-underline transition-colors hover:text-white"
                >
                  <img src={ikon} alt="" width="20" height="20" className="h-5 w-5 flex-none object-contain" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-xs text-slate-400 transition-colors group-hover:text-slate-300">{platform}</span>
                    <span className="font-semibold text-white group-hover:underline">{akun}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2 text-sm">
          <span className="mb-1 font-bold text-white">{t("Kontak kami")}</span>
          <a
            href="mailto:hmsi.unpam@gmail.com"
            className="w-fit font-medium text-slate-200 no-underline transition-colors hover:text-white hover:underline"
          >
            {t('hmsi.unpam@gmail.com')}
          </a>
          <p className="leading-relaxed text-slate-400">
            {t('Kampus 2 Universitas Pamulang Viktor, Gedung C Lantai 9, Jl. Raya Puspiptek, Buaran, Kec. Pamulang, Kota Tangerang Selatan, Banten 15310')}
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-[1280px] px-5 py-6 text-[13px] text-slate-400 md:px-10">
          {t('© 2026 HMSI Universitas Pamulang')}
        </div>
      </div>
    </footer>
  )
}
