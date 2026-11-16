import { Link } from 'react-router-dom'
import { useBahasa } from '../lib/bahasa'

// Ikon resmi YouTube, Instagram, dan TikTok HMSI (putih, transparan) dari /public/sosmed.
const SOSIAL: { platform: string; akun: string; href: string; ikon: string }[] = [
  { platform: 'YouTube', akun: 'HMSI UNPAM', href: 'https://www.youtube.com/@hmsi_unpam', ikon: '/sosmed/youtube.png' },
  { platform: 'Instagram', akun: '@hmsi_unpam', href: 'https://www.instagram.com/hmsi_unpam', ikon: '/sosmed/instagram.png' },
  { platform: 'TikTok', akun: '@hmsi_unpam', href: 'https://www.tiktok.com/@hmsi_unpam', ikon: '/sosmed/tiktok.png' },
]

const col = 'flex flex-col gap-1 text-sm [&_a]:flex [&_a]:items-center [&_a]:py-1.5'

export default function Footer() {
  const { t } = useBahasa()
  return (
    <footer className="bg-ink text-slate-300">
      <div className="mx-auto flex max-w-[1280px] flex-wrap gap-8 px-5 pb-8 pt-12 md:px-10">
        <div className="flex min-w-[240px] flex-[1.2] flex-col gap-3">
          <div className="flex items-center gap-3 text-white">
            <img src="/hmsi-logo.png" alt="Logo HMSI" width="44" height="44" className="h-11 w-11 flex-none object-contain" />
            <span className="font-bold">HMSI Universitas Pamulang</span>
          </div>
          <div className="flex items-center gap-3">
            <img src="/logo-unpam.png" alt="Logo Universitas Pamulang" height="40" loading="lazy" className="h-10 w-auto rounded-lg bg-surface p-1" />
            <img src="/logo-prodi-si.png" alt="Logo Program Studi Sistem Informasi" height="40" loading="lazy" className="h-10 w-auto rounded-lg bg-surface p-1" />
          </div>
          <p className="max-w-sm text-sm">{t("Pusat informasi dan layanan digital Himpunan Mahasiswa Sistem Informasi.")}</p>
        </div>
        <div className={`${col} min-w-[120px] flex-1`}>
          <span className="font-bold text-white">{t("Jelajahi")}</span>
          <Link to="/berita">{t("Berita")}</Link>
          <Link to="/agenda">{t("Agenda")}</Link>
          <Link to="/faq">{t("FAQ")}</Link>
          <Link to="/profil">{t("Tentang Kami")}</Link>
        </div>
        <div className={`${col} min-w-[120px] flex-1`}>
          <span className="font-bold text-white">{t("Tentang HMSI")}</span>
          <Link to="/profil/sejarah">{t("Sejarah HMSI")}</Link>
          <Link to="/profil/visi-misi">{t("Visi dan misi")}</Link>
          <Link to="/profil/ad-art">AD/ART</Link>
          <Link to="/profil/struktur">{t("Struktur organisasi")}</Link>
          <Link to="/profil/filosofi-logo">{t("Filosofi logo")}</Link>
        </div>
        <div className={`${col} min-w-[120px] flex-1`}>
          <span className="font-bold text-white">{t("Layanan")}</span>
          <Link to="/agenda?kategori=workshop">Workshop</Link>
          <Link to="/bilas">BILAS</Link>
          <Link to="/kewirausahaan">{t("Kewirausahaan")}</Link>
          <Link to="/partnership">{t("Kemitraan")}</Link>
        </div>
        <div className="flex min-w-[120px] flex-1 flex-col gap-3 text-sm">
          <span className="font-bold text-white">{t("Media sosial")}</span>
          <ul className="flex flex-col gap-2">
            {SOSIAL.map(({ platform, akun, href, ikon }) => (
              <li key={platform}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${platform} ${akun}`}
                  className="flex items-center gap-3 text-white no-underline hover:underline"
                >
                  <img src={ikon} alt="" width="20" height="20" className="h-5 w-5 flex-none object-contain" />
                  <span className="flex flex-col leading-tight">
                    <span className="text-xs text-slate-300">{platform}</span>
                    <span className="font-semibold">{akun}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${col} min-w-[260px] flex-[1.6]`}>
          <span className="font-bold text-white">{t("Kontak kami")}</span>
          <span>hmsi.unpam@gmail.com</span>
          <span>Kampus 2 Universitas Pamulang Viktor, Gedung C Lantai 9, Jl. Raya Puspiptek, Buaran, Kec. Pamulang, Kota Tangerang Selatan, Banten 15310</span>
        </div>
      </div>
      <div className="mx-auto max-w-[1280px] px-5 pb-8 text-[13px] md:px-10">© 2026 HMSI Universitas Pamulang</div>
    </footer>
  )
}
