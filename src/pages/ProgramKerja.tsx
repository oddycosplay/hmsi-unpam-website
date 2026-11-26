import { useState } from 'react'
import SectionHeading from '../components/SectionHeading'
import { kelompokBidang, periodeLabel, statusProkerLabel, statusProkerTone, type ProkerPublik } from '../lib/proker'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

const chip = { gray: 'bg-[#f1f2f5] text-[#3a4152]', blue: 'bg-[#e6f0ff] text-brand-blue', green: 'bg-[#e3f6e8] text-[#1c6b34]', red: 'bg-[#fde8ea] text-[#a3162b]' }

export default function ProgramKerja() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<ProkerPublik>('/proker')
  const [pilih, setPilih] = useState('')
  const periode = pilih || (data?.periode.includes(data.sekarang) ? data.sekarang : data?.periode[0]) || ''
  const daftar = (data?.items ?? []).filter((i) => i.periode === periode)

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading eyebrow={t('PROGRAM KERJA')} title={t('Program kerja HMSI')} description={t('Rencana kegiatan tiap bidang pada satu periode kepengurusan dan perkembangannya.')} />
      {loading ? (
        <p className="text-fg-muted">{t('Memuat program kerja...')}</p>
      ) : error ? (
        <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
      ) : !data?.periode.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Program kerja belum dipublikasikan.')}</p>
      ) : (
        <>
          <div className="mb-8 flex max-w-xs flex-col gap-1.5">
            <label htmlFor="pk-periode" className="text-[13px] font-bold">{t('Periode kepengurusan')}</label>
            <select id="pk-periode" value={periode} onChange={(e) => setPilih(e.target.value)} className="h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25">
              {data.periode.map((p) => (
                <option key={p} value={p}>{periodeLabel(p)}{p === data.sekarang ? t(' (berjalan)') : ''}</option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-8">
            {kelompokBidang(daftar).map(([bidang, items]) => (
              <section key={bidang} aria-labelledby={`pk-${bidang}`}>
                <h2 id={`pk-${bidang}`} className="mb-3 font-display text-2xl font-extrabold">{t('Bidang')}{' '}{bidang}</h2>
                <ul className="grid gap-3 md:grid-cols-2">
                  {items.map((i) => (
                    <li key={i.id} className="flex flex-col gap-2 rounded-2xl border border-edge bg-surface p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${chip[statusProkerTone[i.status]]}`}>{t(statusProkerLabel[i.status])}</span>
                        <span className="text-[13px] text-fg-muted">{i.tanggal ? fmtTanggal(i.tanggal) : t('Jadwal belum ditentukan')}</span>
                      </div>
                      <h3 className="text-[17px] font-bold leading-snug">{i.nama}</h3>
                      {i.deskripsi && <p className="text-sm text-fg-muted">{i.deskripsi}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
