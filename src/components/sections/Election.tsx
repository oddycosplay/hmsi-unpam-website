import { faseLabel, rentang, type Tahap } from '../../lib/pemilihan'
import { useApi } from '../../lib/useApi'
import SectionHeading from '../SectionHeading'
import SyaratCalonKetum from './SyaratCalonKetum'
import { useBahasa } from '../../lib/bahasa'

const lencana = { belum: 'bg-slate-600', akan: 'bg-brand-blue', berlangsung: 'bg-brand-red', selesai: 'bg-slate-500' } as const

export default function Election() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Tahap[]>('/pemilihan')
  const daftar = data ?? []
  return (
    <section id="pemilihan" className="bg-ink text-white">
      <div className="mx-auto max-w-[1280px] px-5 py-20 md:px-10">
        <SectionHeading
          dark
          eyebrow={t("PEMILIHAN")}
          title={t("Pemilihan Calon Ketua Umum")}
          description={t("Tahapan pemilihan disampaikan terbuka dan terdokumentasi. Setiap tahap punya tanggal dan status yang jelas.")}
        />
        {loading ? (
          <p className="text-slate-300">{t("Memuat...")}</p>
        ) : error ? (
          <p className="text-slate-300">{t("Tahapan belum dapat dimuat.")}</p>
        ) : !daftar.length ? (
          <p className="rounded-2xl border border-dashed border-slate-600 p-5 text-slate-300">{t("Tahapan pemilihan belum diumumkan.")}</p>
        ) : (
          <ol className="flex flex-wrap gap-4">
            {daftar.map((t, i) => (
              <li key={t.id} aria-current={t.fase === 'berlangsung' ? 'step' : undefined} className={`flex min-w-[200px] flex-1 flex-col gap-2 rounded-2xl border p-5 ${t.fase === 'berlangsung' ? 'border-brand-red' : 'border-slate-600'}`}>
                <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${lencana[t.fase]}`}>{i + 1}</span>
                <span className="font-bold">{t.nama}</span>
                <span className="text-[13px] text-slate-300">{rentang(t)}</span>
                <span className="text-xs font-bold tracking-wide text-slate-200">{faseLabel[t.fase]}</span>
                {t.keterangan && <span className="text-[13px] text-slate-300">{t.keterangan}</span>}
              </li>
            ))}
          </ol>
        )}
        <SyaratCalonKetum />
      </div>
    </section>
  )
}
