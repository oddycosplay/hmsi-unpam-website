import { Link } from 'react-router-dom'
import { useBahasa } from '../../lib/bahasa'

export type ItemWarisan = { id: string; tahun?: string; judul: string; isi?: string; href?: string }

// Linimasa bergantian kiri-kanan dengan garis tengah. Pada layar kecil semua kartu berada di kanan garis.
export function LinimasaWarisan({ items, kosong = 'Belum ada data.' }: { items: ItemWarisan[]; kosong?: string }) {
  const { t } = useBahasa()
  if (!items.length) return <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{kosong}</p>

  return (
    <ol className="relative flex flex-col gap-8" aria-label={t('Linimasa warisan')}>
      <span className="absolute bottom-2 left-4 top-2 w-px bg-line md:left-1/2 md:-translate-x-1/2" aria-hidden="true" />
      {items.map((item, i) => {
        const kanan = i % 2 === 1
        return (
          <li
            key={item.id}
            className={`relative flex pl-12 md:w-1/2 md:pl-0 ${kanan ? 'md:ml-auto md:pl-10' : 'md:justify-end md:pr-10'}`}
          >
            <span
              className={`absolute left-[8px] top-6 h-4 w-4 rounded-full border-2 border-white bg-brand-red ${kanan ? 'md:left-[-8px]' : 'md:left-auto md:right-[-8px]'}`}
              aria-hidden="true"
            />
            <div className="flex w-full flex-col gap-2 rounded-2xl border border-edge bg-surface p-5">
              {item.tahun && <span className="text-[13px] font-bold tracking-[0.06em] text-brand-red">{item.tahun}</span>}
              <h3 className="font-display text-xl font-extrabold leading-snug">{item.href ? <Link to={item.href} className="text-fg no-underline hover:text-brand-blue">{item.judul}</Link> : item.judul}</h3>
              {item.isi ? (
                <p className="text-[15px] leading-relaxed text-fg-muted">{item.isi}</p>
              ) : (
                <p className="text-[14px] text-fg-muted">{t('Keterangan belum diisi pengurus.')}</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
