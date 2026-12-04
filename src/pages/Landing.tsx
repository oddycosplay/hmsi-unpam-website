import { Announcement, Hero, QuickAccess } from '../components/sections/Hero'
import News from '../components/sections/News'
import Agenda from '../components/sections/Agenda'
import { Link } from 'react-router-dom'
import StripFoto from '../components/StripFoto'
import SambutanPopup from '../components/SambutanPopup'
import { VISI_HMSI } from '../data/adart'
import { useBahasa } from '../lib/bahasa'

// Pita visi di bawah hero: potongan pertama visi HMSI, diberi label agar jelas bahwa ini visi organisasi.
const VISI_SINGKAT = VISI_HMSI.split(', serta')[0]
function PitaVisi() {
  const { t } = useBahasa()
  return (
    <div id="visi-hmsi" className="scroll-mt-[69px] bg-brand-blue text-white">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-center gap-x-4 gap-y-2 px-5 py-4 text-center md:px-10">
        <span className="rounded-full bg-surface px-3 py-1 text-xs font-extrabold tracking-[0.12em] text-brand-blue">{t('VISI HMSI')}</span>
        <p className="text-base font-bold md:text-lg">&ldquo;{VISI_SINGKAT}&rdquo;</p>
        <Link to="/profil/visi-misi" className="flex min-h-11 items-center text-sm font-bold text-white underline underline-offset-4">
          {t('Lihat visi dan misi')}
        </Link>
      </div>
    </div>
  )
}

// Beranda untuk pengunjung: informasi yang paling sering dicari, lalu jalan singkat ke halaman lain.
export default function Landing() {
  return (
    <>
      <SambutanPopup />
      <Announcement />
      <Hero />
      <PitaVisi />
      <QuickAccess />
      <StripFoto />
      <News />
      <Agenda />
    </>
  )
}
