import { useState } from 'react'
import { Card, Chip } from './bits'
import { periodeLabel, statusProkerLabel, statusProkerTone, type StatusProker } from '../../lib/proker'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

// Data dari GET /api/kelola/dashboard-ketum (hanya Ketua Umum dan Super Admin).
interface BidangKetum {
  kode: string
  nama: string
  bakuBidang: boolean
  kpi: { pengurusAkun: number; anggotaStruktur: number; todo: { selesai: number; total: number } }
  proposal: { draf: number; menunggu: number; revisi: number; ditolak: number; disetujui: number; diajukan: number }
  proker: { rencana: number; terlaksana: number; terjadwal: number; batal: number }
}

interface JadwalKetum {
  id: string
  bidang: string
  nama: string
  periode: string
  tanggal: string | null
  status: StatusProker
  terbit: boolean
}

interface DashboardKetumData {
  hariIni: string
  periode: string
  periodeTersedia: string[]
  bidang: BidangKetum[]
  jadwal: JadwalKetum[]
}

// Batang horizontal sederhana: lebar relatif terhadap nilai terbesar di grafik, tanpa bayangan.
function Batang({ label, nilai, maks, warna }: { label: string; nilai: number; maks: number; warna: string }) {
  const persen = maks > 0 ? Math.round((nilai / maks) * 100) : 0
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-28 shrink-0 text-muted">{label}</span>
      <div className="h-4 flex-1 overflow-hidden rounded-md border border-line bg-soft" role="presentation">
        <div className="h-full rounded-md" style={{ width: `${persen}%`, background: warna }} />
      </div>
      <span className="w-8 shrink-0 text-right font-bold tabular-nums">{nilai}</span>
    </div>
  )
}

function KartuBidang({ b }: { b: BidangKetum }) {
  const kosong = b.kpi.pengurusAkun + b.kpi.anggotaStruktur + b.proposal.diajukan + b.proker.rencana === 0
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-lg font-extrabold">{b.nama}</h3>
        {kosong && <Chip tone="gray">Belum ada data</Chip>}
      </div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
        <div>
          <dt className="text-muted">Pengurus aktif</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">{b.kpi.pengurusAkun}</dd>
        </div>
        <div>
          <dt className="text-muted">Anggota struktur</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">{b.kpi.anggotaStruktur}</dd>
        </div>
        <div>
          <dt className="text-muted">To-do selesai</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">
            {b.kpi.todo.selesai}/{b.kpi.todo.total}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Proposal diajukan</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">{b.proposal.diajukan}</dd>
        </div>
        <div>
          <dt className="text-muted">Proposal disetujui</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">{b.proposal.disetujui}</dd>
        </div>
        <div>
          <dt className="text-muted">Proker terlaksana</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">
            {b.proker.terlaksana}
            <span className="text-base text-muted"> / {b.proker.rencana}</span>
          </dd>
        </div>
        <div>
          <dt className="text-muted">Proker terjadwal</dt>
          <dd className="font-display text-2xl font-extrabold tabular-nums">{b.proker.terjadwal}</dd>
        </div>
      </dl>
    </div>
  )
}

export default function DashboardKetum() {
  const [periodePilih, setPeriodePilih] = useState('')
  const { data, loading, error } = useApi<DashboardKetumData>(`/kelola/dashboard-ketum${periodePilih ? `?periode=${encodeURIComponent(periodePilih)}` : ''}`)

  if (loading) return <p className="mb-6 text-muted">Memuat ringkasan Ketua Umum...</p>
  if (error) return <p role="alert" className="mb-6 rounded-xl bg-[#fdecef] px-4 py-3 text-sm font-semibold text-[#a3162b]">{error}</p>
  if (!data) return null

  const bidang = data.bidang
  const maksProposal = Math.max(0, ...bidang.map((b) => Math.max(b.proposal.diajukan, b.proposal.disetujui)))
  const maksProker = Math.max(0, ...bidang.map((b) => Math.max(b.proker.rencana, b.proker.terlaksana)))
  const adaProposal = bidang.some((b) => b.proposal.diajukan > 0)
  const adaProker = bidang.some((b) => b.proker.rencana > 0)

  // Jadwal dikelompokkan per bidang, sesuai urutan bidang baku dan bidang lain di belakang.
  const jadwalPerBidang = bidang
    .map((b) => ({ b, items: data.jadwal.filter((j) => j.bidang === b.kode) }))
    .filter((g) => g.items.length > 0)

  return (
    <section aria-label="Ringkasan Ketua Umum" className="mb-8 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-extrabold">Ringkasan kepengurusan</h2>
        <div role="group" aria-label="Pilih periode" className="flex flex-wrap gap-2">
          {data.periodeTersedia.length === 0 && <span className="text-sm text-muted">Belum ada periode tercatat.</span>}
          {data.periodeTersedia.map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={data.periode === p}
              onClick={() => setPeriodePilih(p)}
              className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold ${data.periode === p ? 'border-brand-blue bg-brand-blue text-white' : 'border-line bg-white text-ink'}`}
            >
              {periodeLabel(p)}
            </button>
          ))}
        </div>
      </div>

      <Card>
        <h3 className="mb-1 text-lg font-bold">KPI pengurus per bidang</h3>
        <p className="mb-4 text-sm text-muted">Pengurus aktif dari akun; anggota struktur dari periode {periodeLabel(data.periode)}; proposal dihitung sepanjang waktu.</p>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {bidang.map((b) => (
            <KartuBidang key={b.kode} b={b} />
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="mb-1 text-lg font-bold">Analisis kinerja per bidang</h3>
        <p className="mb-5 text-sm text-muted">Perbandingan proposal diajukan dengan disetujui, dan proker rencana dengan terlaksana.</p>
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-bold">Proposal</h4>
            {!adaProposal ? (
              <p className="text-sm text-muted">Belum ada proposal yang diajukan.</p>
            ) : (
              bidang.map((b) => (
                <div key={b.kode} className="flex flex-col gap-1.5">
                  <span className="text-sm font-bold">{b.nama}</span>
                  <Batang label="Diajukan" nilai={b.proposal.diajukan} maks={maksProposal} warna="#1E40AF" />
                  <Batang label="Disetujui" nilai={b.proposal.disetujui} maks={maksProposal} warna="#14532D" />
                </div>
              ))
            )}
          </div>
          <div className="flex flex-col gap-4">
            <h4 className="text-sm font-bold">Program kerja</h4>
            {!adaProker ? (
              <p className="text-sm text-muted">Belum ada program kerja di periode ini.</p>
            ) : (
              bidang.map((b) => (
                <div key={b.kode} className="flex flex-col gap-1.5">
                  <span className="text-sm font-bold">{b.nama}</span>
                  <Batang label="Rencana" nilai={b.proker.rencana} maks={maksProker} warna="#1E40AF" />
                  <Batang label="Terlaksana" nilai={b.proker.terlaksana} maks={maksProker} warna="#14532D" />
                </div>
              ))
            )}
          </div>
        </div>
      </Card>

      <Card>
        <h3 className="mb-1 text-lg font-bold">Jadwal program kerja</h3>
        <p className="mb-4 text-sm text-muted">Program kerja periode {periodeLabel(data.periode)} per bidang, diurutkan menurut tanggal.</p>
        {jadwalPerBidang.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-6 text-center text-muted">Belum ada program kerja tercatat untuk periode ini.</p>
        ) : (
          <div className="flex flex-col gap-6">
            {jadwalPerBidang.map(({ b, items }) => (
              <div key={b.kode}>
                <h4 className="mb-2 font-display text-base font-extrabold">{b.nama}</h4>
                <ul className="flex flex-col divide-y divide-[#f1f2f5] border-y border-line">
                  {items.map((j) => (
                    <li key={j.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
                      <span className="w-40 shrink-0 font-semibold text-muted">{j.tanggal ? fmtTanggal(j.tanggal) : 'Tanggal belum ditentukan'}</span>
                      <span className="min-w-48 flex-1 font-bold">{j.nama}</span>
                      <Chip tone={statusProkerTone[j.status]}>{statusProkerLabel[j.status]}</Chip>
                      {!j.terbit && <Chip tone="gray">Draf</Chip>}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>
    </section>
  )
}
