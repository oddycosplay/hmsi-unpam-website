import { useState } from 'react'
import { ErrorBox } from '../auth/ui'
import { kelompokBidang, periodeLabel, periodeSekarang, statusProkerLabel, statusProkerTone, type Proker } from '../../lib/proker'
import { fmtJadwal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'
import { Card, Chip, PageTitle, Stat } from './bits'
import { useBahasa } from '../../lib/bahasa'

// Tampilan baca saja untuk Pembina, Kaprodi, dan pengurus: semua rencana, termasuk yang belum terbit.
export default function RencanaProker() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Proker[]>('/proker-pantau')
  const rows = data ?? []
  const periodeAda = [...new Set(rows.map((r) => r.periode))]
  const sekarang = periodeSekarang()
  const [pilih, setPilih] = useState('')
  const periode = pilih || (periodeAda.includes(sekarang) ? sekarang : periodeAda[0]) || ''
  const daftar = rows.filter((r) => r.periode === periode)
  const n = (f: (r: Proker) => boolean) => daftar.filter(f).length

  return (
    <>
      <PageTitle title={t('Rencana program kerja')} text={t('Rencana tiap bidang dan perkembangannya. Status mengikuti proposal yang terhubung. Tampilan baca saja.')} />
      {error && <ErrorBox>{error && t(error)}</ErrorBox>}
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : !periodeAda.length ? (
        <Card><p className="py-4 text-fg-muted">{t('Belum ada rencana program kerja.')}</p></Card>
      ) : (
        <>
          <div className="mb-6 flex max-w-xs flex-col gap-1.5">
            <label htmlFor="rp-periode" className="text-[13px] font-bold">{t('Periode')}</label>
            <select id="rp-periode" value={periode} onChange={(e) => setPilih(e.target.value)} className="h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25">
              {periodeAda.map((p) => (
                <option key={p} value={p}>{periodeLabel(p)}{p === sekarang ? t(' (berjalan)') : ''}</option>
              ))}
            </select>
          </div>
          <div className="mb-6 flex flex-wrap gap-4">
            <Stat label={t('Seluruh rencana')} value={daftar.length} note="Pada periode ini" color="#0e1116" />
            <Stat label={t('Belum ada proposal')} value={n((r) => r.status === 'rencana')} note="Masih berupa rencana" color="#7a5b00" />
            <Stat label={t('Dalam persiapan')} value={n((r) => ['proposal_disusun', 'diperiksa', 'revisi', 'terjadwal'].includes(r.status))} note="Proposal disusun sampai terjadwal" color="#1e40af" />
            <Stat label={t('Terlaksana')} value={n((r) => r.status === 'terlaksana')} note="Kegiatan sudah lewat" color="#1c6b34" />
          </div>
          <div className="flex flex-col gap-5">
            {kelompokBidang(daftar).map(([bidang, items]) => (
              <Card key={bidang}>
                <h2 className="mb-3 text-lg font-bold">{t('Bidang')}{' '}{bidang}</h2>
                <div className="relative overflow-x-auto">
                  <table className="w-full min-w-150 border-collapse text-sm">
                    <caption className="sr-only">{t('Rencana program kerja bidang')}{' '}{bidang}</caption>
                    <thead>
                      <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                        <th scope="col" className="p-3 font-semibold">{t('Program kerja')}</th>
                        <th scope="col" className="p-3 font-semibold">{t('Jadwal')}</th>
                        <th scope="col" className="p-3 font-semibold">{t('Status')}</th>
                        <th scope="col" className="p-3 font-semibold">{t('Di situs')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((i) => (
                        <tr key={i.id} className="border-t border-[#f1f2f5]">
                          <td className="p-3"><strong>{i.nama}</strong>{i.deskripsi && <><br /><span className="text-xs text-fg-muted">{i.deskripsi}</span></>}</td>
                          <td className="whitespace-nowrap p-3">{i.tanggal ? fmtJadwal(i.tanggal, i.tanggalSelesai) : t('Belum ditentukan')}</td>
                          <td className="p-3"><Chip tone={statusProkerTone[i.status]}>{t(statusProkerLabel[i.status])}</Chip></td>
                          <td className="p-3"><Chip tone={i.terbit === 'terbit' ? 'green' : 'gray'}>{i.terbit === 'terbit' ? t('Tampil') : t('Draf')}</Chip></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </>
  )
}
