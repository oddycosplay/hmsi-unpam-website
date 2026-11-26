import { useEffect, useRef, useState } from 'react'
import { useBahasa } from '../lib/bahasa'

const KUNCI = 'hmsi-sambutan-dilihat'

// Ucapan terima kasih yang muncul sekali saat pengunjung pertama kali membuka beranda.
// Setelah ditutup, tidak muncul lagi di peramban yang sama.
export default function SambutanPopup() {
  const { t } = useBahasa()
  const [buka, setBuka] = useState(false)
  const tombolTutup = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    try {
      if (localStorage.getItem(KUNCI)) return
    } catch {
      // penyimpanan peramban tidak tersedia: tetap tampilkan sekali per muat halaman
    }
    setBuka(true)
  }, [])

  const tutup = () => {
    try {
      localStorage.setItem(KUNCI, '1')
    } catch {
      // abaikan
    }
    setBuka(false)
  }

  useEffect(() => {
    if (!buka) return
    tombolTutup.current?.focus()
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') tutup()
    }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [buka])

  if (!buka) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-5" onMouseDown={(e) => e.target === e.currentTarget && tutup()}>
      <div role="dialog" aria-modal="true" aria-labelledby="sambutan-judul" className="relative flex w-full max-w-md flex-col items-center gap-4 rounded-3xl bg-surface p-8 text-center shadow-2xl">
        <button
          ref={tombolTutup}
          type="button"
          aria-label={t('Tutup')}
          onClick={tutup}
          className="absolute right-3 top-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-subtle text-fg hover:bg-ink hover:text-white"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <img src="/hmsi-logo.png" alt={t('Logo HMSI')} width="72" height="72" className="h-[72px] w-[72px] object-contain" />
        <h2 id="sambutan-judul" className="font-display text-2xl font-extrabold leading-tight text-fg">
          {t('Terima kasih telah mengunjungi situs web kami')}
        </h2>
        <p className="text-fg-muted">{t('Selamat datang di situs web resmi HMSI UNPAM. Temukan agenda, berita, dan dokumentasi kegiatan terbaru.')}</p>
        <button type="button" onClick={tutup} className="mt-2 min-h-12 cursor-pointer rounded-xl border-0 bg-brand-blue px-8 font-bold text-white hover:bg-ink">
          {t('Lanjut ke beranda')}
        </button>
      </div>
    </div>
  )
}
