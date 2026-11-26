import { useState } from 'react'
import { agendaMeta, bulanSingkat, daftarDiPortal, hari, kuotaPenuh, pendaftaranLabel, type Agenda as AgendaItem, type Pendaftaran } from '../../lib/konten'
import { useApi } from '../../lib/useApi'
import { CalendarIcon } from '../icons/CalendarIcon'
import DaftarModal from '../DaftarModal'
import SectionHeading from '../SectionHeading'
import { useBahasa } from '../../lib/bahasa'

const chip: Record<Pendaftaran, string> = {
  dibuka: 'bg-[#e8eefb] text-blue-900',
  segera: 'bg-[#f1f2f5] text-slate-700',
  direncanakan: 'bg-[#fdecef] text-[#a3162b]',
  ditutup: 'bg-[#f1f2f5] text-slate-700',
}

export default function Agenda() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<AgendaItem[]>('/agenda?limit=6')
  const [daftar, setDaftar] = useState<AgendaItem | null>(null)

  return (
    <section id="agenda" className="bg-subtle">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-10">
        <SectionHeading eyebrow={t('AGENDA')} title={t('Kegiatan yang akan datang')} icon={<CalendarIcon size={20} />} />
        {loading ? (
          <p className="text-fg-muted">{t('Memuat agenda...')}</p>
        ) : error ? (
          <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
        ) : !data?.length ? (
          <p className="rounded-2xl border border-dashed border-edge bg-surface p-8 text-fg-muted">{t('Belum ada kegiatan yang dijadwalkan.')}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {data.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl border border-edge bg-surface px-6 py-5">
                <div className="flex w-[72px] flex-none flex-col text-center leading-tight">
                  <span className="font-display text-3xl font-extrabold">{hari(a.tanggal)}</span>
                  <span className="text-xs font-bold text-fg-muted">{bulanSingkat(a.tanggal)}</span>
                </div>
                <div className="flex min-w-[240px] flex-1 flex-col">
                  <span className="text-lg font-bold">{a.nama}</span>
                  <span className="text-sm text-fg-muted">{agendaMeta(a)}</span>
                  {a.biaya != null && a.biaya > 0 && (
                    <span className="text-sm font-semibold">{t('Biaya Rp')}{' '}{a.biaya.toLocaleString('id-ID')}</span>
                  )}
                  {a.kuota != null && a.pendaftaran === 'dibuka' && (
                    <span className="text-sm font-semibold text-brand-blue">
                      {kuotaPenuh(a) ? t('Kuota penuh') : t('Sisa {sisa} dari {kuota} kursi').replace('{sisa}', String(a.kuota - a.terdaftar)).replace('{kuota}', String(a.kuota))}
                    </span>
                  )}
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${chip[a.pendaftaran]}`}>{t(pendaftaranLabel[a.pendaftaran])}</span>
                {daftarDiPortal(a) && !kuotaPenuh(a) && (
                  <button
                    type="button"
                    onClick={() => setDaftar(a)}
                    className="min-h-11 cursor-pointer rounded-[10px] bg-ink px-5 text-sm font-semibold text-white hover:bg-brand-blue"
                  >
                    {t('Daftar')}
                  </button>
                )}
                {a.pendaftaran === 'dibuka' && a.linkDaftar && (
                  <a
                    href={a.linkDaftar}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 items-center rounded-[10px] bg-ink px-5 text-sm font-semibold text-white no-underline hover:bg-brand-blue"
                  >
                    {t('Daftar')}
                  </a>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      {daftar && <DaftarModal agenda={daftar} onClose={() => setDaftar(null)} onDone={reload} />}
    </section>
  )
}
