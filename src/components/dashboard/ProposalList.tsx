import { Link } from 'react-router-dom'
import type { Proposal } from '../../lib/proposals'
import { fmtTanggal, statusInfo } from '../../lib/proposals'
import { Card, Chip } from './bits'
import { useBahasa } from '../../lib/bahasa'

export default function ProposalList({
  title,
  items,
  loading,
  error,
  actionLabel,
  empty,
}: {
  title: string
  items: Proposal[]
  loading: boolean
  error?: string
  actionLabel: (p: Proposal) => string
  empty: string
}) {
  const { t } = useBahasa()
  return (
    <Card>
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      {error && (
        <p role="alert" className="mb-3 rounded-xl bg-[#fdecef] px-4 py-3 text-sm font-semibold text-[#7a0f20]">
          {error && t(error)}
        </p>
      )}
      {loading ? (
        <p className="py-4 text-fg-muted">{t("Memuat...")}</p>
      ) : items.length === 0 ? (
        <p className="py-4 text-fg-muted">{empty}</p>
      ) : (
        items.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
            <span className="flex min-w-44 flex-[2] flex-col">
              <span className="font-bold">{p.namaKegiatan}</span>
              <span className="text-xs text-fg-muted">
                {p.bidang} · {fmtTanggal(p.tanggalPelaksanaan)}
              </span>
            </span>
            <span className="flex-[1.4]">
              <Chip tone={statusInfo[p.status].tone}>{t(statusInfo[p.status].label)}</Chip>
              {p.status !== 'draf' && p.status !== 'disetujui' && p.tahapLabel && <span className="mt-1 block text-xs text-fg-muted">{p.status === 'revisi' ? t("Dikembalikan oleh") : t("Di tahap")} {p.tahapLabel}</span>}
              {p.status === 'menunggu' && (p.menungguHari ?? 0) > 0 && (
                <span className={`block text-xs ${p.terlambat ? 'font-bold text-[#a3162b]' : 'text-fg-muted'}`}>
                  {t("Menunggu")} {p.menungguHari} {t("hari")}{p.terlambat ? ` (${t("Melewati batas")})` : ''}
                </span>
              )}
            </span>
            <Link to={`/dashboard/proposal/${p.id}`} className="flex min-h-11 flex-1 items-center font-bold text-brand-blue no-underline">
              {actionLabel(p)}
            </Link>
          </div>
        ))
      )}
    </Card>
  )
}
