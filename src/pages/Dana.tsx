import { Link, useParams } from 'react-router-dom'
import SectionHeading from '../components/SectionHeading'
import { faseDanaLabel, persen, rp, type Dana, type DanaDetail } from '../lib/dana'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

function Progres({ d }: { d: Dana }) {
  const { t } = useBahasa()
  if (!d.target) return null
  const p = persen(d.terkumpul, d.target)
  return (
    <div className="flex flex-col gap-1">
      <div role="progressbar" aria-valuenow={p} aria-valuemin={0} aria-valuemax={100} aria-label={t('Dana terkumpul dibanding target')} className="h-3 overflow-hidden rounded-full bg-[#e3e6ed]">
        <div className="h-full rounded-full bg-brand-blue" style={{ width: `${p}%` }} />
      </div>
      <span className="text-xs text-fg-muted">{p}{t('% dari target')}{' '}{rp(d.target)}</span>
    </div>
  )
}
function Angka({ d }: { d: Dana }) {
  const item = [['Terkumpul', d.terkumpul], ['Terpakai', d.terpakai], ['Sisa dana', d.sisa]] as const
  return (
    <dl className="grid grid-cols-3 gap-3">
      {item.map(([k, v]) => (
        <div key={k} className="flex flex-col">
          <dt className="text-xs font-bold text-fg-muted">{k}</dt>
          <dd className="text-[15px] font-extrabold md:text-lg">{rp(v)}</dd>
        </div>
      ))}
    </dl>
  )
}

export function DanaList() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Dana[]>('/dana')
  const daftarPublik = (data ?? []).filter((d) => d.lingkup !== 'internal')
  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading eyebrow={t('TRANSPARANSI DANA')} title={t('Penggalangan dana HMSI')} description={t('Berapa dana yang terkumpul, dari mana, dan dipakai untuk apa. Nama penyumbang hanya tampil bila penyumbang mengizinkan.')} />
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : error ? (
        <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
      ) : !daftarPublik.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Belum ada penggalangan dana yang dipublikasikan.')}</p>
      ) : (
        <ul className="grid gap-5 md:grid-cols-2">
          {daftarPublik.map((d) => (
            <li key={d.id} className="flex flex-col gap-4 rounded-2xl border border-edge bg-surface p-6">
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-fg-muted">
                <span className="rounded-full bg-[#e6f0ff] px-3 py-0.5 text-xs font-bold text-brand-blue">{t(faseDanaLabel[d.fase])}</span>
                <span>{t('Mulai')}{' '}{fmtTanggal(d.mulai)}</span>
              </div>
              <h2 className="text-xl font-bold leading-snug">{d.judul}</h2>
              <Progres d={d} />
              <Angka d={d} />
              <Link to={`/transparansi-dana/${d.id}`} className="flex min-h-11 items-center font-bold text-brand-blue">{t('Lihat rincian')}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function DanaRincian() {
  const { t } = useBahasa()
  const { id } = useParams()
  const { data: d, loading, error } = useApi<DanaDetail>(`/dana/${id}`)
  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <Link to="/transparansi-dana" className="mb-6 inline-flex min-h-11 items-center font-bold text-brand-blue">{t('← Semua penggalangan dana')}</Link>
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : error || !d ? (
        <p role="alert" className="text-[#a3162b]">{error || t('Penggalangan dana tidak ditemukan.')}</p>
      ) : (
        <div className="flex flex-col gap-8">
          <header className="flex max-w-3xl flex-col gap-3">
            <span className="text-[13px] font-bold tracking-[0.08em] text-brand-blue">{t(faseDanaLabel[d.fase]).toUpperCase()}</span>
            <h1 className="font-display text-[34px] font-extrabold tracking-tight">{d.judul}</h1>
            {d.deskripsi && <p className="whitespace-pre-line text-fg-muted">{d.deskripsi}</p>}
            <span className="text-sm text-fg-muted">{fmtTanggal(d.mulai)}{d.selesai ? ` sampai ${fmtTanggal(d.selesai)}` : ''}</span>
          </header>
          <div className="flex max-w-3xl flex-col gap-4 rounded-2xl border border-edge bg-surface p-6">
            <Progres d={d} />
            <Angka d={d} />
            <span className="text-sm text-fg-muted">{d.jumlahDonasi}{' '}{t('donasi tercatat')}</span>
          </div>
          {d.infoRekening && d.fase !== 'selesai' && (
            <div className="max-w-3xl rounded-2xl bg-[#e8eefb] p-5">
              <strong className="block text-sm">{t('Cara menyumbang')}</strong>
              <p className="mt-1 whitespace-pre-line text-sm">{d.infoRekening}</p>
            </div>
          )}
          <section aria-labelledby="dana-catatan" className="max-w-3xl">
            <h2 id="dana-catatan" className="mb-3 font-display text-2xl font-extrabold">{t('Catatan dana')}</h2>
            {!d.mutasi.length ? (
              <p className="rounded-2xl border border-dashed border-edge p-6 text-fg-muted">{t('Belum ada catatan.')}</p>
            ) : (
              <div className="relative overflow-x-auto rounded-2xl border border-edge bg-surface">
                <table className="w-full min-w-120 border-collapse text-sm">
                  <caption className="sr-only">{t('Pemasukan dan penggunaan dana')}</caption>
                  <thead>
                    <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                      <th scope="col" className="p-3 font-semibold">{t('Tanggal')}</th>
                      <th scope="col" className="p-3 font-semibold">{t('Keterangan')}</th>
                      <th scope="col" className="p-3 text-right font-semibold">{t('Jumlah')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {d.mutasi.map((m) => (
                      <tr key={m.id} className="border-t border-[#f1f2f5]">
                        <td className="whitespace-nowrap p-3">{fmtTanggal(m.tanggal)}</td>
                        <td className="p-3">
                          <strong>{m.jenis === 'masuk' ? `${t('Donasi dari')} ${m.pihak || t('Anonim')}` : m.keterangan}</strong>
                          {m.jenis === 'keluar' && m.pihak && <><br /><span className="text-xs text-fg-muted">{t('Kepada')}{' '}{m.pihak}</span></>}
                          {m.jenis === 'masuk' && m.keterangan && <><br /><span className="text-xs text-fg-muted">{m.keterangan}</span></>}
                        </td>
                        <td className={`whitespace-nowrap p-3 text-right font-bold ${m.jenis === 'masuk' ? 'text-[#1c6b34]' : 'text-[#a3162b]'}`}>
                          <span className="sr-only">{m.jenis === 'masuk' ? t('Masuk ') : t('Keluar ')}</span>{m.jenis === 'masuk' ? '+' : '−'} {rp(m.jumlah)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
