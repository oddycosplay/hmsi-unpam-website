import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../lib/api'
import { useBahasa } from '../lib/bahasa'

type AlbumRingkas = { id: string; nama: string }
type Foto = { id: string; url: string; keterangan?: string }
type AlbumDetail = { foto: Foto[] }

const JEDA_OTOMATIS_MS = 3500

const tombolBulat =
  'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-edge bg-surface text-fg shadow-md hover:bg-ink hover:text-white'

// Deretan foto kegiatan dari semua album galeri yang sudah terbit.
// Bergeser sendiri tiap beberapa detik, bisa digeser dengan tombol kiri dan kanan, dan bisa dijeda.
export default function StripFoto({ maks = 12 }: { maks?: number }) {
  const { t } = useBahasa()
  const [foto, setFoto] = useState<Foto[]>([])
  const [dijeda, setDijeda] = useState(false)
  const [disorot, setDisorot] = useState(false)
  const [kurangGerak] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const jalur = useRef<HTMLUListElement>(null)

  useEffect(() => {
    let batal = false
    ;(async () => {
      const daftar = await api<AlbumRingkas[]>('/galeri')
      if (!daftar.ok || !Array.isArray(daftar.data)) return
      const detail = await Promise.all(daftar.data.map((a) => api<AlbumDetail>(`/galeri/${a.id}`)))
      const semua = detail.flatMap((d) => (d.ok ? d.data.foto ?? [] : []))
      if (!batal) setFoto(semua.slice(0, maks))
    })().catch(() => {})
    return () => {
      batal = true
    }
  }, [maks])

  // arah 1 = ke kanan, -1 = ke kiri. Di ujung, kembali ke sisi lain supaya tidak buntu.
  const geser = useCallback(
    (arah: 1 | -1) => {
      const el = jalur.current
      if (!el) return
      const kartu = el.firstElementChild as HTMLElement | null
      const langkah = kartu ? kartu.offsetWidth + 12 : el.clientWidth * 0.8
      const perilaku: ScrollBehavior = kurangGerak ? 'auto' : 'smooth'
      const diUjungKanan = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
      const diUjungKiri = el.scrollLeft <= 4
      if (arah === 1 && diUjungKanan) el.scrollTo({ left: 0, behavior: perilaku })
      else if (arah === -1 && diUjungKiri) el.scrollTo({ left: el.scrollWidth, behavior: perilaku })
      else el.scrollBy({ left: arah * langkah, behavior: perilaku })
    },
    [kurangGerak],
  )

  useEffect(() => {
    if (!foto.length || dijeda || disorot || kurangGerak) return
    const id = window.setInterval(() => geser(1), JEDA_OTOMATIS_MS)
    return () => window.clearInterval(id)
  }, [foto.length, dijeda, disorot, kurangGerak, geser])

  if (!foto.length) return null
  return (
    <section
      aria-label={t('Foto kegiatan')}
      aria-roledescription="carousel"
      className="relative bg-subtle py-4"
      onPointerEnter={() => setDisorot(true)}
      onPointerLeave={() => setDisorot(false)}
      onFocusCapture={() => setDisorot(true)}
      onBlurCapture={() => setDisorot(false)}
    >
      <ul
        ref={jalur}
        className="flex snap-x gap-3 overflow-x-auto px-5 md:px-10 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {foto.map((f) => (
          <li key={f.id} className="h-40 w-64 flex-none snap-start overflow-hidden rounded-2xl border border-edge md:h-48 md:w-80">
            <img src={f.url} alt={f.keterangan || t('Dokumentasi kegiatan HMSI')} className="h-full w-full object-cover" loading="lazy" />
          </li>
        ))}
      </ul>
      <button type="button" aria-label={t('Geser foto ke kiri')} onClick={() => geser(-1)} className={`${tombolBulat} left-2 md:left-4`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>
      <button type="button" aria-label={t('Geser foto ke kanan')} onClick={() => geser(1)} className={`${tombolBulat} right-2 md:right-4`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>
      {!kurangGerak && (
        <button
          type="button"
          aria-pressed={dijeda}
          onClick={() => setDijeda((v) => !v)}
          className="absolute bottom-6 right-4 z-10 flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-edge bg-surface px-4 text-sm font-bold text-fg shadow-md hover:bg-ink hover:text-white md:right-10"
        >
          {dijeda ? t('Putar galeri') : t('Jeda galeri')}
        </button>
      )}
    </section>
  )
}
