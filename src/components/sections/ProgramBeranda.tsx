import { Link } from 'react-router-dom'
import { periodeLabel, statusProkerLabel, type Proker, type ProkerPublik } from '../../lib/proker'
import { useApi } from '../../lib/useApi'
import { useBahasa } from '../../lib/bahasa'

// Tiga program kerja teratas dari periode yang sedang berjalan: satu kartu utama dan dua kartu kecil di kanan.
export default function ProgramBeranda() {
  const { t } = useBahasa()
  const { data, loading } = useApi<ProkerPublik>('/proker')
  const periode = data?.sekarang && data.periode.includes(data.sekarang) ? data.sekarang : data?.periode[0]
  const items: Proker[] = (data?.items ?? []).filter((i) => i.periode === periode).slice(0, 3)

  return (
    <section className="bg-subtle" aria-labelledby="program-beranda">
      <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[13px] font-bold tracking-[0.1em] text-brand-red">{t('PROGRAM KERJA')}</div>
            <h2 id="program-beranda" className="mt-1 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
              {t('Program kerja HMSI')}
            </h2>
            {periode && <p className="mt-2 text-[15px] text-fg-muted">{t('Periode')}{' '}{periodeLabel(periode)}</p>}
          </div>
          <Link to="/program-kerja" className="inline-flex min-h-11 items-center font-bold text-brand-blue">
            {t('Semua program kerja')}
          </Link>
        </div>

        {loading ? (
          <p className="text-fg-muted">{t('Memuat program kerja...')}</p>
        ) : !items.length ? (
          <p className="rounded-2xl border border-dashed border-edge bg-surface p-6 text-fg-muted">{t('Program kerja periode ini belum dipublikasikan.')}</p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-5">
            <KartuProker item={items[0]} utama className="lg:col-span-3" />
            <div className="flex flex-col gap-6 lg:col-span-2">
              {items.slice(1).map((i) => (
                <KartuProker key={i.id} item={i} className="flex-1" />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function KartuProker({ item, utama = false, className = '' }: { item: Proker; utama?: boolean; className?: string }) {
  const { t } = useBahasa()
  return (
    <article className={`flex flex-col gap-3 rounded-2xl border border-edge bg-surface p-6 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-lg bg-ink px-2.5 py-1 text-xs font-bold tracking-wider text-white">{item.bidang}</span>
        <span className="text-[13px] font-bold text-brand-blue">{t(statusProkerLabel[item.status])}</span>
      </div>
      <h3 className={`font-display font-extrabold leading-snug ${utama ? 'text-2xl md:text-3xl' : 'text-xl'}`}>{item.nama}</h3>
      {item.deskripsi && <p className={`text-[15px] leading-relaxed text-fg-muted ${utama ? '' : 'line-clamp-3'}`}>{item.deskripsi}</p>}
    </article>
  )
}
