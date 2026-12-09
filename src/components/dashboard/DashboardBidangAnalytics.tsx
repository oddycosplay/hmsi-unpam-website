import { useState } from 'react'
import { Card, Chip } from './bits'
import { periodeLabel } from '../../lib/proker'
import { useApi } from '../../lib/useApi'
import { useBahasa } from '../../lib/bahasa'
import type { KodeBidang } from '../../lib/types'

interface DashboardBidangData {
  hariIni: string
  periode: string
  periodeTersedia: string[]
  jabatan: string
  bidang: {
    kode: string
    nama: string
    kpi: { pengurusAkun: number; anggotaStruktur: number; todo: { selesai: number; total: number } }
    proposal: { draf: number; menunggu: number; revisi: number; ditolak: number; disetujui: number; diajukan: number }
    proker: { rencana: number; terlaksana: number; terjadwal: number; batal: number }
  }
  khusus: {
    sekum?: {
      dokumen: number
      notulensi: number
      beritaAcara: number
      agenda: number
      proposalMenunggu: number
      proposalRevisi: number
      prokerSemuaBidang: { rencana: number; terlaksana: number }
    }
    bendahara?: {
      proposalMenunggu: number
      proposalRevisi: number
      danaKampanye: number
      danaMasuk: number
      danaKeluar: number
      pengeluaranKegiatan: number
      transaksiPengeluaran: number
    }
    huminkom?: { berita: number; pengumuman: number; album: number; video: number; sosmed: number }
    pa?: { publikasi: number }
    pao?: { pendaftarRekrutmen: number; kandidatKetum: number }
    kwh?: { usaha: number; mitra: number; ajuanKerjasama: number }
    mb?: { prestasi: number; agendaBakat: number }
  }
}

function BatangKinerja({ label, nilai, maks, warna, tampilNilai }: { label: string; nilai: number; maks: number; warna: string; tampilNilai?: string }) {
  const persen = maks > 0 ? Math.min(100, Math.round((nilai / maks) * 100)) : 0
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="w-44 shrink-0 text-fg-muted">{label}</span>
      <div className="h-4 flex-1 overflow-hidden rounded-md border border-edge bg-subtle" role="presentation">
        <div className="h-full rounded-md transition-all" style={{ width: `${persen}%`, background: warna }} />
      </div>
      <span className="w-24 shrink-0 text-right font-bold tabular-nums">{tampilNilai ?? nilai}</span>
    </div>
  )
}

const rp = (n: number) => `Rp ${Math.round(n).toLocaleString('id-ID')}`

export default function DashboardBidangAnalytics({ kode }: { kode: KodeBidang }) {
  const { t } = useBahasa()
  const [periodePilih, setPeriodePilih] = useState('')
  const q = new URLSearchParams({ bidang: kode })
  if (periodePilih) q.set('periode', periodePilih)
  const { data, loading, error } = useApi<DashboardBidangData>(`/kelola/dashboard-bidang?${q.toString()}`)

  if (loading) return <p className="mb-6 text-sm text-fg-muted">{t('Memuat analitik dan KPI...')}</p>
  if (error || !data) return null

  const { bidang: b, khusus, periode, periodeTersedia } = data
  const todoPersen = b.kpi.todo.total > 0 ? Math.round((b.kpi.todo.selesai / b.kpi.todo.total) * 100) : 0
  const prokerPersen = b.proker.rencana > 0 ? Math.round((b.proker.terlaksana / b.proker.rencana) * 100) : 0
  const maksKinerja = Math.max(1, b.proposal.diajukan, b.proposal.disetujui, b.proker.rencana, b.proker.terlaksana, b.kpi.todo.total)

  const sekum = khusus.sekum
  const bendahara = khusus.bendahara
  const maksSekum = sekum
    ? Math.max(1, sekum.dokumen, sekum.notulensi, sekum.beritaAcara, sekum.agenda, sekum.proposalMenunggu, sekum.prokerSemuaBidang.rencana)
    : 1
  const maksBendaharaDana = bendahara ? Math.max(1, bendahara.danaMasuk, bendahara.danaKeluar, bendahara.pengeluaranKegiatan) : 1

  return (
    <section aria-label={t('Analitik dan KPI Bidang')} className="mb-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-lg font-extrabold">{t('Analitik & KPI Kinerja')}</h2>
          <Chip tone="blue">{kode}</Chip>
        </div>
        {periodeTersedia.length > 0 && (
          <div role="group" aria-label={t('Pilih periode')} className="flex flex-wrap gap-2">
            {periodeTersedia.map((p) => (
              <button
                key={p}
                type="button"
                aria-pressed={periode === p}
                onClick={() => setPeriodePilih(p)}
                className={`min-h-10 cursor-pointer rounded-full border px-3.5 text-xs font-semibold ${
                  periode === p ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'
                }`}
              >
                {periodeLabel(p)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Ringkasan KPI Bidang */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="text-xs font-bold text-fg-muted">{t('Pengurus aktif')}</div>
          <div className="mt-1 font-display text-3xl font-extrabold tabular-nums">{b.kpi.pengurusAkun}</div>
          <div className="mt-1 text-xs text-fg-muted">{t('Akun terverifikasi di bidang ini')}</div>
        </Card>
        <Card>
          <div className="text-xs font-bold text-fg-muted">{t('Anggota struktur')}</div>
          <div className="mt-1 font-display text-3xl font-extrabold tabular-nums">{b.kpi.anggotaStruktur}</div>
          <div className="mt-1 text-xs text-fg-muted">{t('Periode')} {periodeLabel(periode)}</div>
        </Card>
        <Card>
          <div className="text-xs font-bold text-fg-muted">{t('Capaian to-do')}</div>
          <div className="mt-1 font-display text-3xl font-extrabold tabular-nums">
            {b.kpi.todo.selesai}/{b.kpi.todo.total}
          </div>
          <div className="mt-1 text-xs text-fg-muted">{todoPersen}% {t('selesai')}</div>
        </Card>
        <Card>
          <div className="text-xs font-bold text-fg-muted">{t('Realisasi proker')}</div>
          <div className="mt-1 font-display text-3xl font-extrabold tabular-nums">
            {b.proker.terlaksana}/{b.proker.rencana}
          </div>
          <div className="mt-1 text-xs text-fg-muted">{prokerPersen}% {t('terlaksana')}</div>
        </Card>
      </div>

      {/* Grafik Kinerja Khusus Sekum / Bendahara / Bidang */}
      <div className="grid gap-5 lg:grid-cols-2">
        {sekum && (
          <Card>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-extrabold">{t('Grafik Kinerja Sekretaris Umum')}</h3>
              <Chip tone="blue">{t('Sekretariat')}</Chip>
            </div>
            <div className="flex flex-col gap-3">
              <BatangKinerja label={t('Arsip dokumen')} nilai={sekum.dokumen} maks={maksSekum} warna="#2453b6" />
              <BatangKinerja label={t('Notulensi rapat')} nilai={sekum.notulensi} maks={maksSekum} warna="#1d4ed8" />
              <BatangKinerja label={t('Berita acara')} nilai={sekum.beritaAcara} maks={maksSekum} warna="#0f766e" />
              <BatangKinerja label={t('Agenda terbit')} nilai={sekum.agenda} maks={maksSekum} warna="#047857" />
              <BatangKinerja label={t('Menunggu periksa Sekum')} nilai={sekum.proposalMenunggu} maks={maksSekum} warna="#c81e2c" />
              <BatangKinerja
                label={t('Proker lintas bidang')}
                nilai={sekum.prokerSemuaBidang.terlaksana}
                maks={Math.max(1, sekum.prokerSemuaBidang.rencana)}
                warna="#0f172a"
                tampilNilai={`${sekum.prokerSemuaBidang.terlaksana}/${sekum.prokerSemuaBidang.rencana}`}
              />
            </div>
          </Card>
        )}

        {bendahara && (
          <Card>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-extrabold">{t('Grafik Kinerja & Keuangan Bendahara')}</h3>
              <Chip tone="blue">{t('Kebendaharaan')}</Chip>
            </div>
            <div className="flex flex-col gap-3">
              <BatangKinerja label={t('Dana masuk (donasi)')} nilai={bendahara.danaMasuk} maks={maksBendaharaDana} warna="#0f766e" tampilNilai={rp(bendahara.danaMasuk)} />
              <BatangKinerja label={t('Dana keluar (donasi)')} nilai={bendahara.danaKeluar} maks={maksBendaharaDana} warna="#b45309" tampilNilai={rp(bendahara.danaKeluar)} />
              <BatangKinerja label={t('Pengeluaran kegiatan')} nilai={bendahara.pengeluaranKegiatan} maks={maksBendaharaDana} warna="#c81e2c" tampilNilai={rp(bendahara.pengeluaranKegiatan)} />
              <BatangKinerja label={t('Menunggu periksa Bendahara')} nilai={bendahara.proposalMenunggu} maks={Math.max(1, bendahara.proposalMenunggu, bendahara.danaKampanye, bendahara.transaksiPengeluaran)} warna="#2453b6" />
              <BatangKinerja label={t('Kampanye dana aktif')} nilai={bendahara.danaKampanye} maks={Math.max(1, bendahara.proposalMenunggu, bendahara.danaKampanye, bendahara.transaksiPengeluaran)} warna="#0f172a" />
            </div>
          </Card>
        )}

        {khusus.huminkom && (
          <Card>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-extrabold">{t('Grafik Publikasi & Media HUMINKOM')}</h3>
              <Chip tone="blue">HUMINKOM</Chip>
            </div>
            <div className="flex flex-col gap-3">
              {(() => {
                const h = khusus.huminkom
                const maksH = Math.max(1, h.berita, h.pengumuman, h.album, h.video, h.sosmed)
                return (
                  <>
                    <BatangKinerja label={t('Berita terbit')} nilai={h.berita} maks={maksH} warna="#2453b6" />
                    <BatangKinerja label={t('Pengumuman terbit')} nilai={h.pengumuman} maks={maksH} warna="#c81e2c" />
                    <BatangKinerja label={t('Album galeri')} nilai={h.album} maks={maksH} warna="#0f766e" />
                    <BatangKinerja label={t('Video galeri')} nilai={h.video} maks={maksH} warna="#0f172a" />
                    <BatangKinerja label={t('Konten sosmed')} nilai={h.sosmed} maks={maksH} warna="#b45309" />
                  </>
                )
              })()}
            </div>
          </Card>
        )}

        {khusus.pa && (
          <Card>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-extrabold">{t('KPI Khusus Pengembang Akademik')}</h3>
              <Chip tone="blue">PA</Chip>
            </div>
            <div className="flex flex-col gap-3">
              <BatangKinerja label={t('Publikasi ilmiah terbit')} nilai={khusus.pa.publikasi} maks={Math.max(1, khusus.pa.publikasi)} warna="#2453b6" />
            </div>
          </Card>
        )}

        {khusus.pao && (
          <Card>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-extrabold">{t('KPI Khusus Aparatur & Kaderisasi')}</h3>
              <Chip tone="blue">PAO</Chip>
            </div>
            <div className="flex flex-col gap-3">
              <BatangKinerja label={t('Pendaftar rekrutmen')} nilai={khusus.pao.pendaftarRekrutmen} maks={Math.max(1, khusus.pao.pendaftarRekrutmen, khusus.pao.kandidatKetum)} warna="#2453b6" />
              <BatangKinerja label={t('Kandidat pemilihan Ketum')} nilai={khusus.pao.kandidatKetum} maks={Math.max(1, khusus.pao.pendaftarRekrutmen, khusus.pao.kandidatKetum)} warna="#c81e2c" />
            </div>
          </Card>
        )}

        {khusus.kwh && (
          <Card>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-extrabold">{t('KPI Kewirausahaan & Kemitraan')}</h3>
              <Chip tone="blue">KWH</Chip>
            </div>
            <div className="flex flex-col gap-3">
              {(() => {
                const k = khusus.kwh
                const maksK = Math.max(1, k.usaha, k.mitra, k.ajuanKerjasama)
                return (
                  <>
                    <BatangKinerja label={t('Produk usaha terbit')} nilai={k.usaha} maks={maksK} warna="#2453b6" />
                    <BatangKinerja label={t('Mitra & sponsor terbit')} nilai={k.mitra} maks={maksK} warna="#0f766e" />
                    <BatangKinerja label={t('Ajuan kerja sama masuk')} nilai={k.ajuanKerjasama} maks={maksK} warna="#c81e2c" />
                  </>
                )
              })()}
            </div>
          </Card>
        )}

        {khusus.mb && (
          <Card>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="font-display text-base font-extrabold">{t('KPI Minat dan Bakat')}</h3>
              <Chip tone="blue">MB</Chip>
            </div>
            <div className="flex flex-col gap-3">
              <BatangKinerja label={t('Prestasi mahasiswa terbit')} nilai={khusus.mb.prestasi} maks={Math.max(1, khusus.mb.prestasi, khusus.mb.agendaBakat)} warna="#2453b6" />
              <BatangKinerja label={t('Agenda berlabel bakat')} nilai={khusus.mb.agendaBakat} maks={Math.max(1, khusus.mb.prestasi, khusus.mb.agendaBakat)} warna="#0f766e" />
            </div>
          </Card>
        )}

        {/* Grafik Kinerja Proposal & Program Kerja Bidang */}
        <Card>
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-base font-extrabold">{t('Grafik Kinerja Proposal & Proker Bidang')}</h3>
            <Chip tone="gray">{periodeLabel(periode)}</Chip>
          </div>
          <div className="flex flex-col gap-3">
            <BatangKinerja label={t('Proposal diajukan')} nilai={b.proposal.diajukan} maks={maksKinerja} warna="#2453b6" />
            <BatangKinerja label={t('Proposal disetujui')} nilai={b.proposal.disetujui} maks={maksKinerja} warna="#0f766e" />
            <BatangKinerja label={t('Proposal menunggu/revisi')} nilai={b.proposal.menunggu + b.proposal.revisi} maks={maksKinerja} warna="#b45309" />
            <BatangKinerja label={t('Proker direncanakan')} nilai={b.proker.rencana} maks={maksKinerja} warna="#0f172a" />
            <BatangKinerja label={t('Proker terjadwal')} nilai={b.proker.terjadwal} maks={maksKinerja} warna="#1d4ed8" />
            <BatangKinerja label={t('Proker terlaksana')} nilai={b.proker.terlaksana} maks={maksKinerja} warna="#047857" />
          </div>
        </Card>
      </div>
    </section>
  )
}
