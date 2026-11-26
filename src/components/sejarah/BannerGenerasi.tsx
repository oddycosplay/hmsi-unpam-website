import { useBahasa } from '../../lib/bahasa'
// Banner hero untuk satu angkatan: foto dengan lapisan warna biru di atasnya dan judul besar.
// Tanpa foto, banner memakai warna biru polos.
export function BannerGenerasi({ judul, periode, foto }: { judul: string; periode?: string; foto?: string }) {
  const { t } = useBahasa()
  return (
    <section className="relative -mx-5 overflow-hidden rounded-2xl md:-mx-10" aria-label={`Banner ${judul}`}>
      <div className="relative flex min-h-[260px] items-end bg-brand-blue md:min-h-[340px]">
        {foto && <img src={foto} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />}
        <div className="absolute inset-0 bg-brand-blue/85" aria-hidden="true" />
        <div className="relative flex flex-col gap-2 p-6 text-white md:p-10">
          <span className="text-[13px] font-bold tracking-[0.12em]">{t('ANGKATAN')}</span>
          <h2 className="font-display text-[44px] font-extrabold leading-none tracking-tight md:text-[64px]">{judul}</h2>
          {periode && <span className="text-base font-semibold text-white/90">{periode}</span>}
        </div>
      </div>
    </section>
  )
}
