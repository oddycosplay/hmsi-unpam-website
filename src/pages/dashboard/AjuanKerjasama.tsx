import { useBahasa } from '../../lib/bahasa'
import { useState } from 'react'
import { ErrorBox } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { api } from '../../lib/api'
import { ajuanLabel, bentukLabel, type Ajuan, type StatusAjuan } from '../../lib/bisnis'
import { fmtWaktu } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

const tone = { baru: 'red', dihubungi: 'blue', selesai: 'green' } as const

export default function AjuanKerjasama() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Ajuan[]>('/kelola/ajuan')
  const [err, setErr] = useState('')
  const [hapus, setHapus] = useState<string | null>(null)

  async function ubah(id: string, status: StatusAjuan) {
    setErr('')
    const r = await api(`/kelola/ajuan/${id}`, { method: 'PATCH', body: { status } })
    if (!r.ok) return setErr(r.data.error ?? t('Status gagal diubah.'))
    reload()
  }
  async function hapusAjuan(id: string) {
    const r = await api(`/kelola/ajuan/${id}`, { method: 'DELETE' })
    setHapus(null)
    if (!r.ok) return setErr(r.data.error ?? t('Ajuan gagal dihapus.'))
    reload()
  }

  return (
    <>
      <PageTitle title={t("Ajuan Kerja Sama")} text={t("Ajuan dari instansi atau perusahaan lewat landing. Hubungi lewat email atau telepon, lalu tandai statusnya.")} />
      {(error || err) && <div className="mb-4"><ErrorBox>{error || err}</ErrorBox></div>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada ajuan.")}</p>
        ) : (
          data.map((a) => (
            <div key={a.id} className="flex flex-col gap-2 border-b border-[#f1f2f5] py-4 text-sm last:border-0">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-bold">{a.instansi}</span>
                <Chip tone={tone[a.status]}>{t(ajuanLabel[a.status])}</Chip>
                <span className="text-xs text-fg-muted">
                  {t(bentukLabel[a.bentuk])} · {fmtWaktu(a.createdAt)}
                </span>
              </div>
              <div className="text-fg-muted">
                {a.kontak} ·{' '}
                <a href={`mailto:${a.email}`} className="font-semibold text-brand-blue">
                  {a.email}
                </a>
                {a.telepon ? ` · ${a.telepon}` : ''}
              </div>
              <p className="whitespace-pre-wrap">{a.pesan}</p>
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor={`st-${a.id}`} className="text-xs font-bold">
                  {t('Status')}
                </label>
                <select
                  id={`st-${a.id}`}
                  value={a.status}
                  onChange={(e) => ubah(a.id, e.target.value as StatusAjuan)}
                  className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-sm"
                >
                  {(Object.keys(ajuanLabel) as StatusAjuan[]).map((k) => (
                    <option key={k} value={k}>
                      {t(ajuanLabel[k])}
                    </option>
                  ))}
                </select>
                {hapus === a.id ? (
                  <>
                    <button type="button" onClick={() => hapusAjuan(a.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                      {t('Ya, hapus')}
                    </button>
                    <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                      {t('Batal')}
                    </button>
                  </>
                ) : (
                  <button type="button" onClick={() => setHapus(a.id)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-[#a3162b]">
                    {t('Hapus')}
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </Card>
    </>
  )
}
