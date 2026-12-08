import { useBahasa } from '../../lib/bahasa'
import { useMemo, useState } from 'react'
import { Card, PageTitle } from '../../components/dashboard/bits'
import type { Proker } from '../../lib/proker'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'
import TimelineProker2026 from '../../components/TimelineProker2026'

const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const kunci = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

// Kalender program kerja HIMA untuk Kaprodi: kegiatan dari seluruh bidang, diletakkan pada tanggal pelaksanaannya.
export default function KalenderProker() {
  const { t } = useBahasa()
  const [tab, setTab] = useState<'timeline' | 'kalender'>('timeline')
  const { data, loading, error } = useApi<Proker[]>('/proker-pantau')
  const [bulan, setBulan] = useState(() => {
    const h = new Date()
    return new Date(h.getFullYear(), h.getMonth(), 1)
  })
  const [pilih, setPilih] = useState<string | null>(null)

  // Kegiatan yang dibatalkan tidak ditampilkan di kalender.
  const aktif = useMemo(() => (data ?? []).filter((p) => p.tanggal && !p.batal), [data])
  const perHari = useMemo(() => {
    const m = new Map<string, Proker[]>()
    for (const p of aktif) {
      const k = p.tanggal!.slice(0, 10)
      m.set(k, [...(m.get(k) ?? []), p])
    }
    return m
  }, [aktif])

  const awal = new Date(bulan.getFullYear(), bulan.getMonth(), 1)
  const jumlahHari = new Date(bulan.getFullYear(), bulan.getMonth() + 1, 0).getDate()
  // Senin sebagai hari pertama minggu.
  const kosong = (awal.getDay() + 6) % 7
  const sel: (Date | null)[] = [...Array(kosong).fill(null), ...Array.from({ length: jumlahHari }, (_, i) => new Date(bulan.getFullYear(), bulan.getMonth(), i + 1))]
  while (sel.length % 7 !== 0) sel.push(null)

  const daftarBulan = aktif
    .filter((p) => p.tanggal!.slice(0, 7) === kunci(bulan).slice(0, 7))
    .sort((a, b) => a.tanggal!.localeCompare(b.tanggal!))
  const daftarTampil = pilih ? perHari.get(pilih) ?? [] : daftarBulan

  return (
    <>
      <PageTitle title={t("Kalender program kerja HIMA")} text={t("Kegiatan program kerja dari seluruh bidang, sesuai tanggal pelaksanaannya. Tampilan baca saja.")} />
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label={t("Mode kalender program kerja")}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'timeline'}
          onClick={() => setTab('timeline')}
          className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold ${tab === 'timeline' ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
        >
          {t('Timeline Proker 2026/2027')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'kalender'}
          onClick={() => setTab('kalender')}
          className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold ${tab === 'kalender' ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
        >
          {t('Kalender Bulanan')}
        </button>
      </div>
      {tab === 'timeline' ? (
        <TimelineProker2026 showAnggaran />
      ) : (
        <>
      {error && <p role="alert" className="mb-4 text-[#a3162b]">{error && t(error)}</p>}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setBulan(new Date(bulan.getFullYear(), bulan.getMonth() - 1, 1))}
            className="min-h-11 cursor-pointer rounded-xl border border-edge bg-surface px-4 font-bold"
          >
            {t('Sebelumnya')}
          </button>
          <h2 className="font-display text-xl font-extrabold">
            {t(BULAN[bulan.getMonth()])} {bulan.getFullYear()}
          </h2>
          <button
            type="button"
            onClick={() => setBulan(new Date(bulan.getFullYear(), bulan.getMonth() + 1, 1))}
            className="min-h-11 cursor-pointer rounded-xl border border-edge bg-surface px-4 font-bold"
          >
            {t('Berikutnya')}
          </button>
        </div>

        {loading ? (
          <p className="text-fg-muted">{t("Memuat kalender...")}</p>
        ) : (
          <div className="grid grid-cols-7 gap-1 text-center text-[13px]">
            {HARI.map((h) => (
              <div key={h} className="py-2 font-bold text-fg-muted">
                {t(h)}
              </div>
            ))}
            {sel.map((d, i) => {
              if (!d) return <div key={`k${i}`} />
              const k = kunci(d)
              const jumlah = perHari.get(k)?.length ?? 0
              const aktifHari = pilih === k
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setPilih(aktifHari ? null : k)}
                  aria-pressed={aktifHari}
                  className={`flex min-h-16 cursor-pointer flex-col items-center gap-1 rounded-xl border p-2 ${aktifHari ? 'border-brand-blue bg-[#e8eefb]' : 'border-edge bg-surface hover:border-ink'}`}
                >
                  <span className="font-bold">{d.getDate()}</span>
                  {jumlah > 0 && <span className="rounded-full bg-brand-blue px-2 text-[11px] font-bold text-white">{jumlah}</span>}
                </button>
              )
            })}
          </div>
        )}
      </Card>

      <Card className="mt-6">
        <h2 className="mb-3 text-lg font-bold">{pilih ? `${t('Kegiatan')} ${fmtTanggal(pilih)}` : `${t('Kegiatan bulan')} ${t(BULAN[bulan.getMonth()])}`}</h2>
        {daftarTampil.length === 0 ? (
          <p className="py-2 text-fg-muted">{t("Tidak ada kegiatan.")}</p>
        ) : (
          <ul className="flex list-none flex-col gap-3 p-0">
            {daftarTampil.map((p) => (
              <li key={p.id} className="rounded-xl border border-edge p-4">
                <div className="font-bold">{p.nama}</div>
                <div className="text-[13px] text-fg-muted">
                  {fmtTanggal(p.tanggal!)} · {p.bidang}{' '}{t('· Periode')}{' '}{p.periode}
                </div>
                {p.deskripsi && <p className="mt-2 text-[14px] text-fg">{p.deskripsi}</p>}
              </li>
            ))}
          </ul>
        )}
      </Card>
        </>
      )}
    </>
  )
}
