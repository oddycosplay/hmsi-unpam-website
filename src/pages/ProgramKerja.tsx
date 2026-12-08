import { useState } from 'react'
import { Link } from 'react-router-dom'
import SectionHeading from '../components/SectionHeading'
import { kelompokBidang, periodeLabel, statusProkerLabel, statusProkerTone, type ProkerPublik } from '../lib/proker'
import { fmtJadwal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'
import TimelineProker2026 from '../components/TimelineProker2026'

const chip = { gray: 'bg-[#f1f2f5] text-[#3a4152]', blue: 'bg-[#e6f0ff] text-brand-blue', green: 'bg-[#e3f6e8] text-[#1c6b34]', red: 'bg-[#fde8ea] text-[#a3162b]' }

export default function ProgramKerja() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<ProkerPublik>('/proker')
  const [pilih, setPilih] = useState('')
  const [tampilan, setTampilan] = useState<'daftar' | 'timeline'>('daftar')
  const periode = pilih || (data?.periode.includes(data.sekarang) ? data.sekarang : data?.periode[0]) || ''
  const daftar = (data?.items ?? []).filter((i) => i.periode === periode)
  const jumlahArsip = data?.jumlahDiarsipkan?.[periode] ?? 0

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading eyebrow={t('PROGRAM KERJA')} title={t('Program kerja HMSI')} description={t('Rencana kegiatan tiap bidang pada satu periode kepengurusan. Program kerja yang telah terlaksana dan terdokumentasi di Galeri atau Berita otomatis masuk ke Arsip Kegiatan.')} />
      {loading ? (
        <p className="text-fg-muted">{t('Memuat program kerja...')}</p>
      ) : error ? (
        <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
      ) : !data?.periode.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Program kerja belum dipublikasikan.')}</p>
      ) : (
        <>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="flex w-full max-w-xs flex-col gap-1.5">
              <label htmlFor="pk-periode" className="text-[13px] font-bold">{t('Periode kepengurusan')}</label>
              <select id="pk-periode" value={periode} onChange={(e) => setPilih(e.target.value)} className="h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25">
                {data.periode.map((p) => (
                  <option key={p} value={p}>{periodeLabel(p)}{p === data.sekarang ? t(' (berjalan)') : ''}</option>
                ))}
              </select>
            </div>
            {periode === '2026-2027' && (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Tampilan program kerja')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tampilan === 'daftar'}
                  onClick={() => setTampilan('daftar')}
                  className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold ${tampilan === 'daftar' ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
                >
                  {t('Daftar Program Kerja')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tampilan === 'timeline'}
                  onClick={() => setTampilan('timeline')}
                  className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold ${tampilan === 'timeline' ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
                >
                  {t('Timeline Proker 2026/2027')}
                </button>
              </div>
            )}
            {jumlahArsip > 0 && (
              <Link
                to={`/arsip?periode=${encodeURIComponent(periode)}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-brand-blue/30 bg-[#e8eefb] px-4 py-2 text-sm font-bold text-brand-blue transition hover:bg-[#dce6fb]"
              >
                {jumlahArsip} {t('program kerja terlaksana di Arsip Kegiatan →')}
              </Link>
            )}
          </div>
          {periode === '2026-2027' && tampilan === 'timeline' ? (
            <TimelineProker2026 showAnggaran={false} />
          ) : daftar.length === 0 ? (
            <div className="rounded-2xl border border-edge bg-surface p-8 text-center">
              <p className="font-semibold text-fg-muted">
                {jumlahArsip > 0
                  ? t('Seluruh program kerja pada periode ini telah terlaksana dan dipindahkan ke Arsip Kegiatan.')
                  : t('Belum ada program kerja aktif pada periode ini.')}
              </p>
              {periode === '2026-2027' && (
              <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('Tampilan program kerja')}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tampilan === 'daftar'}
                  onClick={() => setTampilan('daftar')}
                  className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold ${tampilan === 'daftar' ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
                >
                  {t('Daftar Program Kerja')}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tampilan === 'timeline'}
                  onClick={() => setTampilan('timeline')}
                  className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold ${tampilan === 'timeline' ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
                >
                  {t('Timeline Proker 2026/2027')}
                </button>
              </div>
            )}
            {jumlahArsip > 0 && (
                <Link
                  to={`/arsip?periode=${encodeURIComponent(periode)}`}
                  className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-brand-blue px-5 text-sm font-bold text-white"
                >
                  {t('Lihat di Arsip Kegiatan →')}
                </Link>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {kelompokBidang(daftar).map(([bidang, items]) => (
                <section key={bidang} aria-labelledby={`pk-${bidang}`}>
                  <h2 id={`pk-${bidang}`} className="mb-3 font-display text-2xl font-extrabold">{t('Bidang')}{' '}{bidang}</h2>
                  <ul className="grid gap-3 md:grid-cols-2">
                    {items.map((i) => (
                      <li key={i.id} className="flex flex-col gap-2 rounded-2xl border border-edge bg-surface p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${chip[statusProkerTone[i.status]]}`}>{t(statusProkerLabel[i.status])}</span>
                          <span className="text-[13px] text-fg-muted">{i.tanggal ? fmtJadwal(i.tanggal, i.tanggalSelesai) : t('Jadwal belum ditentukan')}{i.lokasi ? ` · ${i.lokasi}` : ''}</span>
                        </div>
                        <h3 className="text-[17px] font-bold leading-snug">{i.nama}</h3>
                        {i.deskripsi && <p className="text-sm text-fg-muted">{i.deskripsi}</p>}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
