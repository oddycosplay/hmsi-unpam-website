import { Link } from 'react-router-dom'
import { Marquee } from '../motion/marquee'
import { kategoriLabel, kategoriWarna, type Berita } from '../../lib/konten'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'
import SectionHeading from '../SectionHeading'
import { useBahasa } from '../../lib/bahasa'

export default function News() {
  const { pilih } = useBahasa()
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Berita[]>('/berita?limit=5')
  const [utama, ...lain] = data ?? []

  return (
    <section id="berita">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow={t("BERITA")} title={t("Kabar terbaru dari HMSI")} />
          <Link to="/berita" className="mb-8 flex min-h-11 items-center font-bold text-brand-blue">
            {t('Semua berita')}
          </Link>
        </div>
        {data && data.length > 0 && (
          <div className="mb-8 flex items-center overflow-hidden rounded-full border border-edge bg-subtle" aria-label={t("Judul berita terbaru")}>
            <span className="flex-none self-stretch bg-brand-red px-4 py-3 text-xs font-extrabold tracking-wider text-white">{t("TERKINI")}</span>
            <div className="min-w-0 flex-1 py-3">
              <Marquee speed={40} gap="2.5rem">
                {data.map((b) => (
                  <Link key={b.id} to={`/berita/${b.id}`} className="whitespace-nowrap text-[15px] font-semibold text-fg no-underline hover:text-brand-blue">
                    {pilih(b.judul, b.judulEn)}
                    <span aria-hidden className="ml-10 text-brand-red">•</span>
                  </Link>
                ))}
              </Marquee>
            </div>
          </div>
        )}
        {loading ? (
          <p className="text-fg-muted">{t("Memuat berita...")}</p>
        ) : error ? (
          <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
        ) : !utama ? (
          <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t("Belum ada berita yang diterbitkan.")}</p>
        ) : (
          <div className="flex flex-wrap gap-6">
            <Link to={`/berita/${utama.id}`} className="flex min-w-[280px] flex-[1.4_1_480px] flex-col gap-4 text-fg no-underline">
              <div className={`relative flex h-60 items-end overflow-hidden rounded-[20px] p-5 text-sm font-bold tracking-wider text-white md:h-80 ${kategoriWarna[utama.kategori]}`}>
                {utama.sampulUrl && <img src={utama.sampulUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
                {utama.sampulUrl && <span className="absolute inset-0 bg-ink/35" aria-hidden="true" />}
                <span className="relative">{t(kategoriLabel[utama.kategori]).toUpperCase()}</span>
              </div>
              <span className="text-xs font-bold tracking-wider text-brand-blue">
                {t(kategoriLabel[utama.kategori]).toUpperCase()} · {utama.terbitAt ? fmtTanggal(utama.terbitAt) : ''}
              </span>
              <h3 className="font-display text-2xl font-extrabold leading-tight md:text-3xl">{pilih(utama.judul, utama.judulEn)}</h3>
              {utama.ringkasan && <p className="text-fg-muted">{pilih(utama.ringkasan, utama.ringkasanEn)}</p>}
            </Link>
            <div className="flex min-w-[280px] flex-[1_1_340px] flex-col gap-4">
              {lain.map((b) => (
                <Link key={b.id} to={`/berita/${b.id}`} className="flex flex-1 items-center gap-4 rounded-2xl border border-edge p-4 text-fg no-underline hover:border-brand-blue">
                  <div className={`relative h-24 w-24 flex-none overflow-hidden rounded-xl ${kategoriWarna[b.kategori]}`}>
                    {b.sampulUrl && <img src={b.sampulUrl} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />}
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-bold tracking-wider text-fg-muted">
                      {t(kategoriLabel[b.kategori]).toUpperCase()} · {b.terbitAt ? fmtTanggal(b.terbitAt) : ''}
                    </span>
                    <h4 className="text-[17px] font-semibold leading-snug">{pilih(b.judul, b.judulEn)}</h4>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
