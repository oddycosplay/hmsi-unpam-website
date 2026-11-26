import { useBahasa } from '../../lib/bahasa'
import { useState } from 'react'
import { Card, Chip } from '../../components/dashboard/bits'
import { api } from '../../lib/api'
import { useApi } from '../../lib/useApi'

type StatusPesanan = 'baru' | 'diproses' | 'selesai' | 'dibatalkan'
type Pesanan = {
  id: string
  produk: string
  namaPemesan: string
  kontak: string
  jumlah: number
  ukuran: string
  catatan: string
  status: StatusPesanan
  createdAt: string
}

const statusLabel: Record<StatusPesanan, string> = { baru: 'Baru', diproses: 'Diproses', selesai: 'Selesai', dibatalkan: 'Dibatalkan' }
const statusWarna: Record<StatusPesanan, 'gray' | 'green' | 'red' | 'blue'> = { baru: 'blue', diproses: 'gray', selesai: 'green', dibatalkan: 'red' }

// Daftar pre-order produk Kewirausahaan. Hanya bidang KWH dan HUMINKOM yang melihat dan mengubah statusnya.
export default function PesananUsaha() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Pesanan[]>('/kelola/pesanan-usaha')
  const [msg, setMsg] = useState('')

  async function ubahStatus(id: string, status: StatusPesanan) {
    const r = await api<Pesanan>(`/kelola/pesanan-usaha/${id}`, { method: 'PATCH', body: { status } })
    setMsg(r.ok ? t('Status pesanan diperbarui.') : (r.data.error ?? t('Status pesanan gagal diubah.')))
    if (r.ok) reload()
  }

  return (
    <div className="mb-8">
      <h2 className="mb-3 font-display text-2xl font-extrabold">{t("Pesanan pre-order")}</h2>
      {msg && <p role="status" className="mb-3 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada pesanan.")}</p>
        ) : (
          data.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">
                  {p.jumlah} × {p.produk}
                  {p.ukuran ? ` (${t('ukuran')} ${p.ukuran})` : ''}
                </span>
                <span className="text-xs text-fg-muted">
                  {p.namaPemesan} · {p.kontak}
                </span>
                {p.catatan && <span className="text-xs text-fg-muted">{t('Catatan:')}{' '}{p.catatan}</span>}
              </span>
              <span className="flex-1 text-xs text-fg-muted">{new Date(p.createdAt).toLocaleString('id-ID')}</span>
              <span className="flex-1">
                <Chip tone={statusWarna[p.status]}>{t(statusLabel[p.status])}</Chip>
              </span>
              <label htmlFor={`status-pesanan-${p.id}`} className="sr-only">
                {t('Status pesanan {produk} dari {nama}').replace('{produk}', p.produk).replace('{nama}', p.namaPemesan)}
              </label>
              <select
                id={`status-pesanan-${p.id}`}
                value={p.status}
                onChange={(e) => ubahStatus(p.id, e.target.value as StatusPesanan)}
                className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
              >
                {(Object.keys(statusLabel) as StatusPesanan[]).map((s) => (
                  <option key={s} value={s}>
                    {t(statusLabel[s])}
                  </option>
                ))}
              </select>
            </div>
          ))
        )}
      </Card>
    </div>
  )
}
