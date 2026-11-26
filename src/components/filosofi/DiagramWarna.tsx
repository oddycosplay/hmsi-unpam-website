// Diagram tiga lingkaran warna identitas HMSI, dengan makna di bawah setiap warna.
// Makna diisi pengurus lewat WARNA_IDENTITAS di src/data/content.ts.
import { WARNA_IDENTITAS } from '../../data/content'
import { useBahasa } from '../../lib/bahasa'

export function DiagramWarna() {
  const { t } = useBahasa()
  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
      <div className="relative mx-auto aspect-square w-full max-w-[320px]" role="img" aria-label={t('Diagram tiga warna identitas HMSI')}>
        {WARNA_IDENTITAS.map((w, i) => {
          const posisi = ['left-0 top-0', 'right-0 top-0', 'left-1/4 bottom-0'][i] ?? 'left-0 top-0'
          const gayaLingkaran = w.terang
            ? 'border-2 border-edge text-fg shadow-sm'
            : 'text-white mix-blend-multiply'
          return (
            <span
              key={t(w.nama)}
              className={`absolute ${posisi} flex h-[60%] w-[60%] items-end justify-center rounded-full p-4 text-center text-[13px] font-bold ${gayaLingkaran}`}
              style={{ backgroundColor: w.hex }}
            >
              {t(w.nama)}
            </span>
          )
        })}
      </div>
      <ul className="flex flex-col gap-4">
        {WARNA_IDENTITAS.map((w) => (
          <li key={t(w.nama)} className="flex items-start gap-4 rounded-2xl border border-edge p-5">
            <span
              className={`mt-1 h-5 w-5 flex-none rounded-full ${w.terang ? 'border border-edge' : ''}`}
              style={{ backgroundColor: w.hex }}
              aria-hidden="true"
            />
            <div className="flex flex-col gap-1">
              <span className="font-bold">{t(w.nama)}</span>
              <span className="text-[15px] text-fg-muted">{t(w.makna || 'Segera hadir')}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
