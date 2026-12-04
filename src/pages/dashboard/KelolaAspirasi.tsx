import { useBahasa } from '../../lib/bahasa'
import { useState } from 'react'
import { ErrorBox } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { isKategoriAspirasiPrivat, kategoriAspirasiLabel, statusAspirasiLabel, type Aspirasi, type StatusAspirasi } from '../../lib/komunitas'
import { useApi } from '../../lib/useApi'

const tone: Record<StatusAspirasi, 'red' | 'blue' | 'green' | 'gray'> = { baru: 'red', diteruskan: 'blue', ditanggapi: 'green', ditolak: 'gray' }

function Baris({ a, onDone }: { a: Aspirasi; onDone: (m: string) => void }) {
  const { t } = useBahasa()
  const [status, setStatus] = useState<StatusAspirasi>(a.status)
  const [tanggapan, setTanggapan] = useState(a.tanggapan)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [konfirmasi, setKonfirmasi] = useState(false)

  async function simpan() {
    setBusy(true)
    setError('')
    const r = await api(`/kelola/aspirasi/${a.id}`, { method: 'PATCH', body: { status, tanggapan } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Gagal menyimpan.'))
    onDone('Aspirasi diperbarui.')
  }
  async function hapus() {
    const r = await api(`/kelola/aspirasi/${a.id}`, { method: 'DELETE' })
    if (!r.ok) return setError(r.data.error ?? t('Gagal menghapus.'))
    onDone('Aspirasi dihapus.')
  }
  const perluTanggapan = status === 'diteruskan' || status === 'ditanggapi'
  const privat = a.privat || isKategoriAspirasiPrivat(a.kategori)

  return (
    <article className="flex flex-col gap-3 border-b border-[#f1f2f5] py-5 last:border-0">
      <div className="flex flex-wrap items-center gap-2">
        <Chip tone={tone[a.status]}>{t(statusAspirasiLabel[a.status])}</Chip>
        {privat && <Chip tone="red">{t('Privat · Tidak tampil di publik')}</Chip>}
        <span className="text-xs text-fg-muted">{t(kategoriAspirasiLabel[a.kategori])} · {new Date(a.createdAt).toLocaleDateString('id-ID')}</span>
        <span className="text-xs text-fg-muted">
          {a.nama || a.email
            ? [a.nama ? `Nama: ${a.nama}` : null, a.email ? `Email: ${a.email}` : null].filter(Boolean).join(' · ')
            : t('Tanpa nama')}
        </span>
      </div>
      <h3 className="font-bold">{a.judul}</h3>
      <p className="text-sm">{a.isi}</p>
      {error && <ErrorBox>{error && t(error)}</ErrorBox>}
      <div className="grid gap-3 md:grid-cols-[220px_1fr]">
        <Select id={`s-${a.id}`} label={t("Status")} value={status} onChange={(e) => setStatus(e.target.value as StatusAspirasi)}>
          {(Object.keys(statusAspirasiLabel) as StatusAspirasi[]).map((k) => (
            <option key={k} value={k}>{t(statusAspirasiLabel[k])}</option>
          ))}
        </Select>
        <Textarea
          id={`t-${a.id}`}
          label={t("Tanggapan")}
          rows={2}
          value={tanggapan}
          onChange={(e) => setTanggapan(e.target.value)}
          hint={
            privat
              ? 'Bersifat privat. Tanggapan hanya tersimpan di dashboard BPH dan tidak ditampilkan di halaman publik BILAS.'
              : perluTanggapan
                ? 'Wajib diisi. Tanggapan tampil di halaman BILAS.'
                : 'Tidak ditampilkan di situs.'
          }
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy} onClick={simpan} className="min-h-11 cursor-pointer rounded-lg bg-brand-blue px-5 text-sm font-bold text-white disabled:opacity-60">{t("Simpan")}</button>
        {konfirmasi ? (
          <>
            <button type="button" onClick={hapus} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">{t("Ya, hapus")}</button>
            <button type="button" onClick={() => setKonfirmasi(false)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">{t("Batal")}</button>
          </>
        ) : (
          <button type="button" onClick={() => setKonfirmasi(true)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-[#a3162b]">{t("Hapus")}</button>
        )}
      </div>
    </article>
  )
}

export default function KelolaAspirasi() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Aspirasi[]>('/kelola/aspirasi')
  const [msg, setMsg] = useState('')
  const baru = data?.filter((a) => a.status === 'baru').length ?? 0

  return (
    <>
      <PageTitle title={t("Kelola BILAS")} text={`${t('Aspirasi dari mahasiswa.')} ${baru} ${t('belum diproses.')}`} />
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada aspirasi masuk.")}</p>
        ) : (
          data.map((a) => (
            <Baris
              key={`${a.id}-${a.updatedAt}`}
              a={a}
              onDone={(m) => {
                setMsg(m)
                reload()
              }}
            />
          ))
        )}
      </Card>
    </>
  )
}
