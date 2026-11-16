import { useState, type FormEvent } from 'react'
import { useBahasa } from '../../lib/bahasa'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { ErrorBox, Field } from '../../components/auth/ui'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { useApi } from '../../lib/useApi'
import { normKodeBidang } from '../../lib/types'

interface Kendala {
  id: string
  bidang: string
  judul: string
  isi: string
  pelaporNama: string
  status: 'baru' | 'ditindaklanjuti' | 'selesai'
  createdAt: string
}

const statusLabel = { baru: 'Baru', ditindaklanjuti: 'Ditindaklanjuti', selesai: 'Selesai' } as const

// Kendala per bidang: pengurus bidang melapor untuk bidangnya ke Ketua Umum dan Pembimbing.
export default function LaporanKendala() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<Kendala[]>('/kendala')
  const [judul, setJudul] = useState('')
  const [isi, setIsi] = useState('')
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const bisaLapor = user?.role === 'pengurus' && normKodeBidang(user?.bidang) !== ''
  const ketum = user?.role === 'pengurus' && user?.jabatan === 'ketum'

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    setMsg('')
    const r = await api<Kendala>('/kendala', { method: 'POST', body: { judul, isi } })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Kendala gagal dikirim.'))
    setMsg(t('Kendala sudah dilaporkan ke Ketua Umum dan Pembimbing.'))
    setJudul('')
    setIsi('')
    reload()
  }

  async function ubahStatus(id: string, status: Kendala['status']) {
    const r = await api<Kendala>(`/kendala/${id}/status`, { method: 'PATCH', body: { status } })
    if (!r.ok) return setErr(r.data.error ?? t('Status gagal diubah.'))
    reload()
  }

  return (
    <>
      <PageTitle title={t('Laporan kendala')} text={t('Laporkan kendala bidang Anda kepada Ketua Umum dan Pembimbing.')} />
      {bisaLapor && (
        <Card className="mb-6">
          <h2 className="mb-3 text-lg font-bold">{t('Lapor kendala baru')}</h2>
          <form onSubmit={kirim} className="flex flex-col gap-4">
            {err && <ErrorBox>{err}</ErrorBox>}
            {msg && <p className="text-sm font-semibold text-[#14532d]">{msg}</p>}
            <Field id="kd-judul" label={t('Judul kendala')} value={judul} onChange={(e) => setJudul(e.target.value)} required />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="kd-isi" className="text-[13px] font-bold">{t('Uraian kendala')}</label>
              <textarea
                id="kd-isi"
                value={isi}
                onChange={(e) => setIsi(e.target.value)}
                required
                rows={4}
                className="rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 py-2.5 text-[15px]"
              />
            </div>
            <button type="submit" disabled={busy} className="min-h-12 w-fit cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-50">
              {t('Kirim laporan')}
            </button>
          </form>
        </Card>
      )}
      <Card>
        <h2 className="mb-3 text-lg font-bold">{t('Daftar kendala')}</h2>
        {error && <ErrorBox>{error}</ErrorBox>}
        {loading ? (
          <p className="py-4 text-fg-muted">{t('Memuat...')}</p>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t('Belum ada kendala yang dilaporkan.')}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-[#f1f2f5]">
            {data.map((k) => (
              <li key={k.id} className="flex flex-col gap-2 py-4 text-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{k.judul}</span>
                  <span className="text-xs text-fg-muted">· {k.bidang} · {k.pelaporNama}</span>
                </div>
                <p className="whitespace-pre-line text-fg-muted">{k.isi}</p>
                <div className="flex flex-wrap items-center gap-3">
                  {ketum ? (
                    <select
                      aria-label={t('Status tindak lanjut')}
                      value={k.status}
                      onChange={(e) => ubahStatus(k.id, e.target.value as Kendala['status'])}
                      className="h-10 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                    >
                      {(Object.keys(statusLabel) as Kendala['status'][]).map((s) => (
                        <option key={s} value={s}>{t(statusLabel[s])}</option>
                      ))}
                    </select>
                  ) : (
                    <span className="text-xs font-semibold">{t(statusLabel[k.status])}</span>
                  )}
                  <span className="text-xs text-fg-muted">{new Date(k.createdAt).toLocaleDateString('id-ID')}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  )
}
