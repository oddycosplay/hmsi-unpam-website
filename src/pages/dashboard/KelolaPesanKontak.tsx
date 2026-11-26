import { useBahasa } from '../../lib/bahasa'
import { useCallback, useEffect, useState } from 'react'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { api } from '../../lib/api'

interface PesanKontak {
  id: string
  nama: string
  email: string
  telepon: string
  subjek: string
  pesan: string
  status: 'baru' | 'dibaca' | 'dibalas'
  createdAt: string
}

const statusLabel = { baru: 'Baru', dibaca: 'Sudah dibaca', dibalas: 'Sudah dibalas' } as const
const statusTone = { baru: 'blue', dibaca: 'gray', dibalas: 'green' } as const

const waktu = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })

export default function KelolaPesanKontak() {
  const { t } = useBahasa()
  const [rows, setRows] = useState<PesanKontak[]>([])
  const [memuat, setMemuat] = useState(true)
  const [msg, setMsg] = useState('')

  const muat = useCallback(async () => {
    const res = await api<PesanKontak[]>('/kelola/pesan-kontak')
    if (!res.ok) setMsg(res.data.error ?? t('Pesan kontak tidak dapat dimuat.'))
    else setRows(res.data as unknown as PesanKontak[])
    setMemuat(false)
  }, [])

  useEffect(() => {
    void muat()
  }, [muat])

  async function ubahStatus(p: PesanKontak, status: PesanKontak['status']) {
    const res = await api<PesanKontak>(`/kelola/pesan-kontak/${p.id}`, { method: 'PATCH', body: { status } })
    setMsg(res.ok ? `Pesan dari ${p.nama} ditandai ${statusLabel[status].toLowerCase()}.` : (res.data.error ?? t('Status tidak dapat diubah.')))
    if (res.ok) await muat()
  }

  return (
    <>
      <PageTitle title={t("Pesan Kontak")} text={t("Pesan yang dikirim pengunjung lewat halaman Kontak kami. Balas lewat email, lalu tandai statusnya.")} />
      {msg && (
        <div role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg && t(msg)}
        </div>
      )}
      <Card>
        {memuat ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : rows.length === 0 ? (
          <p className="py-8 text-center text-fg-muted">{t("Belum ada pesan masuk.")}</p>
        ) : (
          <div className="flex flex-col gap-4">
            {rows.map((p) => (
              <article key={p.id} className="flex flex-col gap-3 rounded-xl border border-edge p-5 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold">{p.nama}</span>
                      <Chip tone={statusTone[p.status]}>{t(statusLabel[p.status])}</Chip>
                    </div>
                    <a href={`mailto:${p.email}`} className="text-brand-blue">{p.email}</a>
                    {p.telepon && <span className="text-fg-muted">{t('Telepon:')}{' '}{p.telepon}</span>}
                  </div>
                  <span className="text-xs text-fg-muted">{waktu(p.createdAt)}</span>
                </div>
                {p.subjek && <div className="font-semibold">{p.subjek}</div>}
                <p className="whitespace-pre-line text-fg-muted">{p.pesan}</p>
                <div className="flex flex-wrap gap-2 border-t border-edge pt-3">
                  {p.status === 'baru' && (
                    <button type="button" onClick={() => void ubahStatus(p, 'dibaca')} className="min-h-11 cursor-pointer rounded-xl border-2 border-ink bg-surface px-4 font-bold text-fg">
                      {t('Tandai dibaca')}
                    </button>
                  )}
                  {p.status !== 'dibalas' && (
                    <button type="button" onClick={() => void ubahStatus(p, 'dibalas')} className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-4 font-bold text-white">
                      {t('Tandai sudah dibalas')}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>
    </>
  )
}
