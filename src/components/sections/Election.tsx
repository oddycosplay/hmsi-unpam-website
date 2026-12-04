import { useEffect, useState } from 'react'
import { cn } from 'cn'
import { CheckIcon, CircleIcon, PlayIcon } from 'lucide-react'
import { pendaftaranDibuka, rentang, type Tahap } from '../../lib/pemilihan'
import { useApi } from '../../lib/useApi'
import SectionHeading from '../SectionHeading'
import SyaratCalonKetum from './SyaratCalonKetum'
import { KetumSaatIni, PendaftaranBanner } from './PemilihanPublik'
import { useBahasa } from '../../lib/bahasa'
import { Badge } from '@/components/reui/badge'
import {
  Timeline,
  TimelineContent,
  TimelineDate,
  TimelineHeader,
  TimelineIndicator,
  TimelineItem,
  TimelineSeparator,
  TimelineTitle,
} from '@/components/reui/timeline'

// Timeline pemilihan.
// - Ketika pendaftaran dibuka: memakai desain ReUI Release Timeline (CheckIcon, PlayIcon + Badge, CircleIcon).
// - Ketika pendaftaran belum dibuka: memakai desain ReUI Cycle Timeline (indikator lingkaran berongga minimalis).
export default function Election({ sertakanSyarat = true }: { sertakanSyarat?: boolean }) {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Tahap[]>('/pemilihan')
  const daftar = data ?? []
  const dibuka = pendaftaranDibuka(daftar)
  const [isDesktop, setIsDesktop] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setIsDesktop(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  let activeStep = 0
  daftar.forEach((item, idx) => {
    if (item.fase === 'berlangsung' || item.fase === 'selesai') {
      activeStep = idx + 1
    }
  })

  return (
    <section id="pemilihan" className="bg-ink text-white">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-10">
        <SectionHeading
          dark
          eyebrow={t("MUBES V · PEMILIHAN")}
          title={t("Timeline Mubes V & Pemilihan Calon Ketua Umum")}
          description={t("Tahapan Musyawarah Besar V dan pemilihan Calon Ketua Umum HMSI Periode 2027-2028 disampaikan terbuka dan terdokumentasi.")}
        />
        <figure className="mb-8 overflow-hidden rounded-2xl border border-slate-700 bg-slate-900/60">
          <img
            src="/pemilihan/mubes-v-banner.jpg"
            alt={t("Poster dan Timeline Mubes V Himpunan Mahasiswa Sistem Informasi Periode 2027-2028")}
            className="hidden w-full object-cover md:block"
            loading="lazy"
          />
          <div className="grid gap-3 p-3 md:hidden">
            <img
              src="/pemilihan/mubes-v-poster.jpg"
              alt={t("Poster Mubes V Himpunan Mahasiswa Sistem Informasi Periode 2027-2028")}
              className="w-full rounded-xl object-cover"
              loading="lazy"
            />
            <img
              src="/pemilihan/mubes-v-timeline.jpg"
              alt={t("Timeline Mubes V dan Pemilihan Calon Ketua Umum HMSI Periode 2027-2028")}
              className="w-full rounded-xl object-cover"
              loading="lazy"
            />
          </div>
          <figcaption className="border-t border-slate-700/80 px-4 py-3 text-xs text-slate-300">
            {t("Musyawarah Besar V Himpunan Mahasiswa Sistem Informasi — Periode 2027-2028")}
          </figcaption>
        </figure>
        {!loading && !error && daftar.length > 0 && <PendaftaranBanner daftar={daftar} />}
        {loading ? (
          <p className="text-slate-300">{t("Memuat...")}</p>
        ) : error ? (
          <p className="text-slate-300">{t("Tahapan belum dapat dimuat.")}</p>
        ) : !daftar.length ? (
          <p className="rounded-2xl border border-dashed border-slate-600 p-5 text-slate-300">{t("Tahapan pemilihan belum diumumkan.")}</p>
        ) : dibuka ? (
          <Timeline
            value={activeStep || 1}
            orientation={isDesktop ? 'horizontal' : 'vertical'}
            className="mb-12 mt-4 w-full"
          >
            {daftar.map((x, i) => (
              <TimelineItem
                key={x.id}
                step={i + 1}
                aria-current={x.fase === 'berlangsung' ? 'step' : undefined}
                className={isDesktop ? 'mt-8 not-last:pe-6' : 'ms-10 not-last:pb-8'}
              >
                <TimelineHeader>
                  <TimelineSeparator
                    className={cn(
                      'bg-slate-700!',
                      isDesktop
                        ? '-top-6 left-2.5 w-[calc(100%-2.25rem)]'
                        : '-left-6 top-1 h-[calc(100%-2rem)]'
                    )}
                  />
                  <TimelineDate className="text-slate-400">{t(rentang(x))}</TimelineDate>
                  <TimelineTitle className="flex flex-wrap items-center gap-2 text-base font-bold text-white">
                    <span>{x.nama}</span>
                    {x.fase === 'berlangsung' && (
                      <Badge variant="primary-light" size="sm">
                        {t("Berlangsung")}
                      </Badge>
                    )}
                  </TimelineTitle>
                  <TimelineIndicator
                    className={cn(
                      'flex size-6 items-center justify-center border-none',
                      x.fase === 'selesai' && 'bg-emerald-500 text-white',
                      x.fase === 'berlangsung' && 'bg-white text-ink',
                      (x.fase === 'akan' || x.fase === 'belum') && 'bg-slate-800 text-slate-400'
                    )}
                  >
                    {x.fase === 'selesai' ? (
                      <CheckIcon className="size-3.5" />
                    ) : x.fase === 'berlangsung' ? (
                      <PlayIcon className="size-3" />
                    ) : (
                      <CircleIcon className="size-3" />
                    )}
                  </TimelineIndicator>
                </TimelineHeader>
                {x.keterangan && (
                  <TimelineContent className="mt-1 text-xs leading-relaxed text-slate-400">
                    {x.keterangan}
                  </TimelineContent>
                )}
              </TimelineItem>
            ))}
          </Timeline>
        ) : (
          <Timeline
            value={activeStep}
            orientation={isDesktop ? 'horizontal' : 'vertical'}
            className="mb-12 mt-4 w-full"
          >
            {daftar.map((x, i) => (
              <TimelineItem
                key={x.id}
                step={i + 1}
                aria-current={x.fase === 'berlangsung' ? 'step' : undefined}
                className={cn(
                  isDesktop ? 'mt-8 not-last:pe-6' : 'ms-8 not-last:pb-8',
                  'has-[+[data-completed]]:**:data-[slot=timeline-separator]:bg-white'
                )}
              >
                <TimelineHeader>
                  <TimelineSeparator className="bg-slate-700" />
                  <TimelineDate className="text-slate-400">{t(rentang(x))}</TimelineDate>
                  <TimelineTitle className="text-base font-bold text-white">{x.nama}</TimelineTitle>
                  <TimelineIndicator className="border-slate-600 bg-ink group-data-completed/timeline-item:border-white" />
                </TimelineHeader>
                {x.keterangan && (
                  <TimelineContent className="mt-1 text-sm leading-relaxed text-slate-400">
                    {x.keterangan}
                  </TimelineContent>
                )}
              </TimelineItem>
            ))}
          </Timeline>
        )}
        {dibuka && <KetumSaatIni />}
        {sertakanSyarat && <SyaratCalonKetum />}
      </div>
    </section>
  )
}
