import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Footer from './Footer'
import Navbar from './Navbar'
import ruteData from '../data/rute-publik.json'
import { useBahasa } from '../lib/bahasa'

const NAMA_SITUS = 'HMSI Portal UNPAM'
const DESKRIPSI = 'Portal resmi Himpunan Mahasiswa Sistem Informasi Universitas Pamulang: berita, agenda, profil pengurus, dan kegiatan HMSI.'

// Judul dan deskripsi per halaman publik. Sumbernya sama dengan yang dipakai saat prerender (scripts/prerender.mjs).
type RutePublik = { path: string; judul: string; deskripsi: string; awalan?: boolean }
const RUTE = ruteData as RutePublik[]

// Halaman dengan "awalan" juga berlaku untuk sub-halaman (misalnya /berita/:id).
function cariRute(pathname: string) {
  return RUTE.find((r) => pathname === r.path || (r.awalan === true && pathname.startsWith(`${r.path}/`)))
}

export default function PublicLayout() {
  const { t } = useBahasa()
  const { pathname } = useLocation()

  // Judul dan deskripsi mengikuti halaman yang sedang dibuka.
  useEffect(() => {
    const rute = cariRute(pathname)
    document.title = rute ? `${rute.judul} | ${NAMA_SITUS}` : NAMA_SITUS
    document.querySelector('meta[name="description"]')?.setAttribute('content', rute?.deskripsi ?? DESKRIPSI)
  }, [pathname])

  return (
    <>
      <a
        href="#isi"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-ink focus:px-5 focus:py-3 focus:font-bold focus:text-white"
      >
        {t('Lewati ke konten')}
      </a>
      <Navbar />
      <main id="isi" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
