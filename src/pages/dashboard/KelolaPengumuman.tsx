import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import type { Pengumuman } from '../../lib/pengumuman'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

function PengumumanForm({ item, onClose, onSaved }: { item: Pengumuman | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ judul: item?.judul ?? '', isi: item?.isi ?? '', penting: item?.penting ?? false, berlakuSampai: item?.berlakuSampai ?? '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const terbit = item?.status === 'terbit'

  async function simpan(target: 'draf' | 'terbit', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/pengumuman/${item.id}` : '/kelola/pengumuman', { method: item ? 'PATCH' : 'POST', body: { ...f, berlakuSampai: f.berlakuSampai || null, status: target } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Pengumuman gagal disimpan.'))
    onSaved()
  }

  return (
    <Modal title={item ? t('Ubah pengumuman') : t('Pengumuman baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="pg-judul" label={t("Judul")} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
        <Textarea id="pg-isi" label={t("Isi pengumuman")} rows={5} maxLength={3000} value={f.isi} onChange={(e) => setF({ ...f, isi: e.target.value })} required />
        <Field id="pg-sampai" type="date" label={t("Tampil sampai (opsional)")} value={f.berlakuSampai} onChange={(e) => setF({ ...f, berlakuSampai: e.target.value })} />
        <p className="-mt-2 text-xs text-fg-muted">{t("Setelah tanggal ini pengumuman hilang dari situs. Kosongkan bila berlaku terus.")}</p>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={f.penting} onChange={(e) => setF({ ...f, penting: e.target.checked })} className="h-5 w-5" />
          {t('Tandai penting (tampil paling atas dan di beranda)')}
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}</button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">{terbit ? t('Sembunyikan') : t('Simpan draf')}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function KelolaPengumuman() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Pengumuman[]>('/kelola/pengumuman')
  const [form, setForm] = useState<{ item: Pengumuman | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(id: string) {
    const r = await api(`/kelola/pengumuman/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Pengumuman dihapus.') : (r.data.error ?? t('Pengumuman gagal dihapus.')))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Kelola Pengumuman")} text={t("Pemberitahuan singkat untuk mahasiswa dan anggota. Yang penting muncul di beranda.")} />
        <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">{t("Pengumuman baru")}</button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada pengumuman.")}</p>
        ) : (
          data.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{p.judul}</span>
                <span className="text-xs text-fg-muted">{p.berlakuSampai ? `${t('Sampai')} ${fmtTanggal(p.berlakuSampai)}` : t('Tanpa batas waktu')}</span>
              </span>
              <span className="flex flex-1 flex-wrap gap-1.5">
                {p.berakhir ? <Chip tone="red">{t("Sudah berakhir")}</Chip> : <Chip tone={p.status === 'terbit' ? 'green' : 'gray'}>{p.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>}
                {p.penting && <Chip tone="red">{t("Penting")}</Chip>}
              </span>
              {hapus === p.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusItem(p.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">{t("Ya, hapus")}</button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">{t("Batal")}</button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ item: p })} onDelete={() => setHapus(p.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      {form && (
        <PengumumanForm
          item={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Pengumuman disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
