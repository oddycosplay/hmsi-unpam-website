import { useBahasa } from '../../lib/bahasa'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBox } from '../../components/auth/ui'
import { Card, Chip, PageTitle, Stat } from '../../components/dashboard/bits'
import { rupiah } from '../../lib/bisnis'
import { useAuth } from '../../lib/auth'
import { fmtTanggal, statusInfo, type ProposalStatus } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

interface LaporanBidang {
  bidang: string
  totalProposal: number
  disetujui: number
  terlaksana: number
  totalPeserta: number
  totalBiaya: number
}

interface LaporanKegiatan {
  id: string
  judul: string
  namaKegiatan: string
  jenis: string
  bidang: string
  tanggal: string
  periode: string
  statusProposal: ProposalStatus
  statusBeritaAcara: string
  jumlahPeserta: number
  totalBiaya: number
}

interface DataLaporan {
  ringkasan: {
    total: number
    disetujui: number
    menunggu: number
    revisi: number
    ditolak: number
    terlaksanaLengkap: number
    totalPeserta: number
    totalBiaya: number
  }
  perBidang: LaporanBidang[]
  kegiatan: LaporanKegiatan[]
}

const input = 'h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'

export default function LaporanBerkala() {
  const { t } = useBahasa()
  const [periode, setPeriode] = useState('')
  const [bulan, setBulan] = useState('')
  const { user } = useAuth()
  // Kaprodi hanya melihat status proposal dan berita acara, tanpa peserta, biaya, dan rincian bidang.
  const statusSaja = user?.role === 'kaprodi'

  const qs = new URLSearchParams({
    ...(periode ? { periode } : {}),
    ...(bulan ? { bulan } : {}),
  }).toString()

  const { data, loading, error } = useApi<DataLaporan>(`/kelola/laporan${qs ? `?${qs}` : ''}`)

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <PageTitle
          title={t("Laporan Berkala Kegiatan & Program Kerja")}
          text={t("Ringkasan capaian proposal, pelaksanaan kegiatan, jumlah peserta, dan realisasi anggaran per periode/bulan untuk Pembina & Kaprodi.")}
        />
        <button type="button" onClick={() => window.print()} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {t('Cetak laporan')}
        </button>
      </div>

      <Card className="mb-6 print:hidden">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="lp-periode" className="text-[13px] font-bold">
              {t('Periode kepengurusan')}
            </label>
            <select id="lp-periode" value={periode} onChange={(e) => setPeriode(e.target.value)} className={input}>
              <option value="">{t("Semua periode")}</option>
              <option value="2026-2027">{t("Periode 2026-2027")}</option>
              <option value="2025-2026">{t("Periode 2025-2026")}</option>
              <option value="2024-2025">{t("Periode 2024-2025")}</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="lp-bulan" className="text-[13px] font-bold">
              {t('Bulan pelaksanaan (opsional)')}
            </label>
            <input id="lp-bulan" type="month" value={bulan} onChange={(e) => setBulan(e.target.value)} className={input} />
          </div>
        </div>
      </Card>

      {error && (
        <div className="mb-4">
          <ErrorBox>{error && t(error)}</ErrorBox>
        </div>
      )}

      {loading ? (
        <p className="text-fg-muted">{t("Memuat laporan...")}</p>
      ) : (
        data && (
          <>
            {!statusSaja && (
            <div className="mb-6 flex flex-wrap gap-4">
              <Stat label={t("Total proposal diajukan")} value={data.ringkasan.total} note={`${data.ringkasan.disetujui} disetujui`} color="#1e40af" />
              <Stat label={t("Kegiatan terlaksana (BA lengkap)")} value={data.ringkasan.terlaksanaLengkap} note="Berita acara selesai" color="#14532d" />
              <Stat label={t("Total peserta hadir")} value={data.ringkasan.totalPeserta} note="Akumulasi berita acara" color="#0e1116" />
              <Stat label={t("Realisasi biaya kegiatan")} value={rupiah(data.ringkasan.totalBiaya)} note="Berdasarkan berita acara" color="#b45309" />
            </div>
            )}

            {!statusSaja && (
            <Card className="mb-6">
              <h2 className="mb-3 text-lg font-bold">{t("Rekapitulasi Capaian per Bidang")}</h2>
              {!data.perBidang.length ? (
                <p className="py-4 text-fg-muted">{t("Belum ada data kegiatan pada periode yang dipilih.")}</p>
              ) : (
                <div className="relative overflow-x-auto">
                  <table className="w-full min-w-150 border-collapse text-sm">
                    <caption className="sr-only">{t("Rekapitulasi capaian per bidang")}</caption>
                    <thead>
                      <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                        <th scope="col" className="p-3 font-semibold">{t("Bidang")}</th>
                        <th scope="col" className="p-3 font-semibold">{t("Proposal")}</th>
                        <th scope="col" className="p-3 font-semibold">{t("Disetujui")}</th>
                        <th scope="col" className="p-3 font-semibold">{t("BA Lengkap")}</th>
                        <th scope="col" className="p-3 font-semibold">{t("Total Peserta")}</th>
                        <th scope="col" className="p-3 text-right font-semibold">{t("Total Biaya")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.perBidang.map((b) => (
                        <tr key={b.bidang} className="border-t border-[#f1f2f5]">
                          <td className="p-3 font-bold">{b.bidang}</td>
                          <td className="p-3">{b.totalProposal}</td>
                          <td className="p-3">{b.disetujui}</td>
                          <td className="p-3">{b.terlaksana}</td>
                          <td className="p-3">{b.totalPeserta}</td>
                          <td className="p-3 text-right tabular-nums">{rupiah(b.totalBiaya)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>

            )}
            <Card>
              <h2 className="mb-3 text-lg font-bold">{t("Daftar Rinci Proposal & Kegiatan")}</h2>
              {!data.kegiatan.length ? (
                <p className="py-4 text-fg-muted">{t("Tidak ada kegiatan pada rentang waktu ini.")}</p>
              ) : (
                <div className="relative overflow-x-auto">
                  <table className="w-full min-w-170 border-collapse text-sm">
                    <caption className="sr-only">{t("Daftar rinci proposal dan kegiatan")}</caption>
                    <thead>
                      <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                        <th scope="col" className="p-3 font-semibold">{t("Kegiatan")}</th>
                        <th scope="col" className="p-3 font-semibold">{t("Bidang")}</th>
                        <th scope="col" className="p-3 font-semibold">{t("Tanggal")}</th>
                        <th scope="col" className="p-3 font-semibold">{t("Status Proposal")}</th>
                        <th scope="col" className="p-3 font-semibold">{t("Berita Acara")}</th>
                        {!statusSaja && <th scope="col" className="p-3 text-right font-semibold">{t("Peserta")}</th>}
                        {!statusSaja && <th scope="col" className="p-3 print:hidden"><span className="sr-only">{t("Aksi")}</span></th>}
                      </tr>
                    </thead>
                    <tbody>
                      {data.kegiatan.map((k) => {
                        const info = statusInfo[k.statusProposal] ?? { label: k.statusProposal, tone: 'gray' as const }
                        return (
                          <tr key={k.id} className="border-t border-[#f1f2f5]">
                            <td className="p-3 font-bold">{k.namaKegiatan}</td>
                            <td className="p-3">{k.bidang}</td>
                            <td className="whitespace-nowrap p-3">{fmtTanggal(k.tanggal)}</td>
                            <td className="p-3">
                              <Chip tone={info.tone}>{info.label}</Chip>
                            </td>
                            <td className="p-3">
                              <Chip tone={k.statusBeritaAcara === 'lengkap' ? 'green' : 'gray'}>
                                {k.statusBeritaAcara === 'lengkap' ? t('Lengkap') : t('Belum lengkap')}
                              </Chip>
                            </td>
                            {!statusSaja && <td className="p-3 text-right">{k.jumlahPeserta}</td>}
                            {!statusSaja && (
                            <td className="p-3 text-right print:hidden">
                              <Link to={`/dashboard/proposal/${k.id}`} className="font-bold text-brand-blue no-underline">
                                {t('Lihat')}
                              </Link>
                            </td>
                            )}
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </>
        )
      )}
    </>
  )
}
