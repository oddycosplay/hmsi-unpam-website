import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useBahasa } from '../lib/bahasa'

// Pembagian halaman untuk daftar berita dan agenda: 3 kolom x 10 baris = 30 kartu per halaman.
export const PER_HALAMAN = 30

export function gulirKeAtas(el: HTMLElement | null) {
  if (!el) return
  const hemat = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ behavior: hemat ? 'auto' : 'smooth', block: 'start' })
}

// Nomor yang ditampilkan: halaman pertama, terakhir, dan tetangga halaman aktif; celah ditandai titik tiga.
function daftarNomor(aktif: number, jumlah: number): (number | null)[] {
  const pilih = new Set([1, jumlah, aktif - 1, aktif, aktif + 1].filter((n) => n >= 1 && n <= jumlah))
  const urut = [...pilih].sort((a, b) => a - b)
  const hasil: (number | null)[] = []
  urut.forEach((n, i) => {
    if (i > 0 && n - urut[i - 1] > 1) hasil.push(null)
    hasil.push(n)
  })
  return hasil
}

const dasar = 'flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-[13px] font-semibold'

export default function NavigasiHalaman({
  halaman,
  jumlahHalaman,
  onGanti,
  label = 'Halaman daftar',
}: {
  halaman: number
  jumlahHalaman: number
  onGanti: (halaman: number) => void
  label?: string
}) {
  const { t } = useBahasa()
  const total = Math.max(1, jumlahHalaman)
  return (
    <nav aria-label={label} className="mt-10 flex flex-col items-center gap-3">
      <div className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onGanti(halaman - 1)}
        disabled={halaman <= 1}
        aria-label={t('Halaman sebelumnya')}
        className={`${dasar} bg-subtle text-slate-700 enabled:cursor-pointer disabled:opacity-40`}
      >
        <ChevronLeft aria-hidden="true" size={18} />
      </button>
      {daftarNomor(halaman, total).map((n, i) =>
        n === null ? (
          <span key={`celah-${i}`} aria-hidden="true" className="px-1 text-slate-500">
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            onClick={() => onGanti(n)}
            aria-label={`${t('Halaman')} ${n}`}
            aria-current={n === halaman ? 'page' : undefined}
            className={`${dasar} cursor-pointer ${n === halaman ? 'bg-ink text-white' : 'bg-subtle text-slate-700'}`}
          >
            {n}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onGanti(halaman + 1)}
        disabled={halaman >= total}
        aria-label={t('Halaman berikutnya')}
        className={`${dasar} bg-subtle text-slate-700 enabled:cursor-pointer disabled:opacity-40`}
      >
        <ChevronRight aria-hidden="true" size={18} />
      </button>
      </div>
      <p className="text-[13px] text-fg-muted">
        {t('Halaman')}{' '}{halaman}{' '}{t('dari')}{' '}{total}
      </p>
    </nav>
  )
}
