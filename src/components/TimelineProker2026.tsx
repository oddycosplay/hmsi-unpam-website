import { useMemo, useState } from 'react'
import {
  ANGGARAN_PROKER_2026,
  BIDANG_TIMELINE_2026,
  BULAN_TIMELINE_2026,
  TIMELINE_PROKER_2026,
  TOTAL_ANGGARAN_PROKER_2026,
  URUTAN_BIDANG_TIMELINE,
  WARNA_PENYESUAIAN,
  type KodeBidangTimeline,
} from '../data/timeline-proker-2026'
import { useBahasa } from '../lib/bahasa'

const fmtRupiah = (n: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n)

export default function TimelineProker2026({ showAnggaran = false }: { showAnggaran?: boolean }) {
  const { t } = useBahasa()
  const [bidangAktif, setBidangAktif] = useState<'SEMUA' | KodeBidangTimeline>('SEMUA')

  const items = useMemo(
    () => (bidangAktif === 'SEMUA' ? TIMELINE_PROKER_2026 : TIMELINE_PROKER_2026.filter((i) => i.bidang === bidangAktif)),
    [bidangAktif],
  )

  const anggaranTampil = useMemo(
    () => (bidangAktif === 'SEMUA' ? ANGGARAN_PROKER_2026 : ANGGARAN_PROKER_2026.filter((g) => g.bidang === bidangAktif)),
    [bidangAktif],
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-ink">{t('Timeline Program Kerja HMSI 2026/2027')}</h2>
          <p className="text-sm text-fg-muted">{t('Pemetaan jadwal mingguan lintas bidang (Maret – Desember 2026).')}</p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('Saring bidang timeline')}>
          <button
            type="button"
            aria-pressed={bidangAktif === 'SEMUA'}
            onClick={() => setBidangAktif('SEMUA')}
            className={`min-h-10 cursor-pointer rounded-full border px-4 text-xs font-bold transition ${
              bidangAktif === 'SEMUA' ? 'border-ink bg-ink text-white' : 'border-edge bg-surface text-fg hover:border-ink'
            }`}
          >
            {t('Semua')} ({TIMELINE_PROKER_2026.length})
          </button>
          {URUTAN_BIDANG_TIMELINE.map((kode) => {
            const meta = BIDANG_TIMELINE_2026[kode]
            const aktif = bidangAktif === kode
            return (
              <button
                key={kode}
                type="button"
                aria-pressed={aktif}
                onClick={() => setBidangAktif(kode)}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-xs font-bold transition ${
                  aktif ? 'border-ink bg-ink text-white' : 'border-edge bg-surface text-fg hover:border-ink'
                }`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: meta.warna }} aria-hidden="true" />
                {kode}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-edge bg-surface px-4 py-2.5 text-xs text-fg-muted">
        {URUTAN_BIDANG_TIMELINE.map((kode) => (
          <span key={kode} className="inline-flex items-center gap-1.5 font-semibold text-fg">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: BIDANG_TIMELINE_2026[kode].warna }} aria-hidden="true" />
            {kode}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5 font-semibold text-fg">
          <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: WARNA_PENYESUAIAN }} aria-hidden="true" />
          {t('Penyesuaian / Jadwal Lanjutan')}
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-edge bg-surface shadow-xs">
        <table className="w-full min-w-[1080px] border-collapse text-xs">
          <thead>
            <tr className="bg-[#f1f2f5] text-ink">
              <th rowSpan={2} className="sticky left-0 z-20 w-10 border-b border-r border-edge bg-[#f1f2f5] px-2 py-2 text-center font-bold">
                No
              </th>
              <th rowSpan={2} className="sticky left-10 z-20 w-24 border-b border-r border-edge bg-[#f1f2f5] px-2 py-2 text-left font-bold">
                {t('Bidang')}
              </th>
              <th rowSpan={2} className="sticky left-[136px] z-20 min-w-[210px] border-b border-r border-edge bg-[#f1f2f5] px-3 py-2 text-left font-bold shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]">
                {t('Program / Agenda')}
              </th>
              {BULAN_TIMELINE_2026.map((bulan) => (
                <th key={bulan} colSpan={4} className="border-b border-r border-edge px-1 py-2 text-center font-bold last:border-r-0">
                  {t(bulan)}
                </th>
              ))}
            </tr>
            <tr className="bg-[#f8f9fb] text-[11px] text-fg-muted">
              {BULAN_TIMELINE_2026.flatMap((bulan) =>
                [1, 2, 3, 4].map((m) => (
                  <th key={`${bulan}-${m}`} className="w-6 border-b border-r border-edge py-1 text-center font-semibold last:border-r-0">
                    {m}
                  </th>
                )),
              )}
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const meta = BIDANG_TIMELINE_2026[item.bidang]
              const setUtama = new Set(item.utama)
              const setPenyesuaian = new Set(item.penyesuaian)
              return (
                <tr key={item.no} className="border-b border-edge/70 hover:bg-[#f8f9fb]/70 last:border-b-0">
                  <td className="sticky left-0 z-10 border-r border-edge bg-surface px-2 py-2 text-center font-semibold text-fg-muted">
                    {item.no}
                  </td>
                  <td className="sticky left-10 z-10 border-r border-edge bg-surface px-2 py-2 font-bold">
                    <span
                      className="inline-block rounded-md px-2 py-0.5 text-[11px] font-bold"
                      style={{ backgroundColor: meta.warna, color: meta.teksGelap ? '#111827' : '#ffffff' }}
                    >
                      {item.bidang}
                    </span>
                  </td>
                  <td className="sticky left-[136px] z-10 border-r border-edge bg-surface px-3 py-2 font-semibold text-ink shadow-[2px_0_4px_-2px_rgba(0,0,0,0.08)]">
                    <div>{item.nama}</div>
                    <div className="text-[11px] font-normal text-fg-muted">{item.jadwalTeks}</div>
                  </td>
                  {Array.from({ length: 40 }, (_, idx) => {
                    const isPenyesuaian = setPenyesuaian.has(idx)
                    const isUtama = setUtama.has(idx)
                    const bulan = BULAN_TIMELINE_2026[Math.floor(idx / 4)]
                    const minggu = (idx % 4) + 1
                    const bg = isPenyesuaian ? WARNA_PENYESUAIAN : isUtama ? meta.warna : undefined
                    return (
                      <td
                        key={idx}
                        title={bg ? `${item.nama} — ${bulan} Minggu ${minggu}${isPenyesuaian ? ' (Penyesuaian)' : ''}` : undefined}
                        className="border-r border-edge/50 p-0.5 last:border-r-0"
                      >
                        {bg ? <div className="h-5 w-full rounded-[3px]" style={{ backgroundColor: bg }} /> : null}
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showAnggaran && (
        <div className="rounded-2xl border border-edge bg-surface p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-extrabold text-ink">{t('Rencana Anggaran Program Kerja 2026/2027')}</h3>
              <p className="text-xs text-fg-muted">{t('Estimasi biaya per bidang sesuai dokumen Rencana Anggaran HMSI.')}</p>
            </div>
            <div className="rounded-xl bg-[#e8eefb] px-4 py-2 text-sm font-extrabold text-[#1e3a8a]">
              {t('Total Keseluruhan')}: {fmtRupiah(TOTAL_ANGGARAN_PROKER_2026)}
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {anggaranTampil.map((kel) => {
              const meta = BIDANG_TIMELINE_2026[kel.bidang]
              return (
                <div key={kel.bidang} className="rounded-xl border border-edge p-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span
                      className="rounded-md px-2.5 py-1 text-xs font-bold"
                      style={{ backgroundColor: meta.warna, color: meta.teksGelap ? '#111827' : '#ffffff' }}
                    >
                      {meta.nama}
                    </span>
                    <span className="text-sm font-extrabold text-ink">{fmtRupiah(kel.subtotal)}</span>
                  </div>
                  <ul className="flex list-none flex-col gap-1.5 p-0 text-xs">
                    {kel.items.map((it) => (
                      <li key={it.nama} className="flex items-center justify-between gap-2 border-b border-[#f1f2f5] py-1 last:border-b-0">
                        <span className="text-fg">{it.nama}</span>
                        <span className="font-semibold text-ink">{fmtRupiah(it.estimasiBiaya)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
