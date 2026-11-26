import { useBahasa } from '../../lib/bahasa'
import { useAuth } from '../../lib/auth'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { faseDanaLabel, faseDanaTone, rp, type Dana } from '../../lib/dana'
import { fmtTanggal, } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

function DanaForm({ item, onClose, onSaved }: { item: Dana | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ judul: item?.judul ?? '', deskripsi: item?.deskripsi ?? '', target: item?.target != null ? String(item.target) : '', mulai: item?.mulai ?? '', selesai: item?.selesai ?? '', infoRekening: item?.infoRekening ?? '', ditutup: item?.ditutup ?? false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function simpan(target: 'draf' | 'terbit', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/dana/${item.id}` : '/kelola/dana', { method: item ? 'PATCH' : 'POST', body: { ...f, target: f.target ? Number(f.target) : null, selesai: f.selesai || null, status: target } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Penggalangan dana gagal disimpan.'))
    onSaved()
  }
  const terbit = item?.status === 'terbit'
  return (
    <Modal title={item ? t('Ubah penggalangan dana') : t('Penggalangan dana baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="dn-judul" label={t("Judul")} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
        <Textarea id="dn-desk" label={t("Tujuan penggalangan (opsional)")} rows={3} maxLength={2000} value={f.deskripsi} onChange={(e) => setF({ ...f, deskripsi: e.target.value })} />
        <Field id="dn-target" type="number" min={1} inputMode="numeric" label={t("Target dana dalam rupiah (opsional)")} value={f.target} onChange={(e) => setF({ ...f, target: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="dn-mulai" type="date" label={t("Mulai")} value={f.mulai} onChange={(e) => setF({ ...f, mulai: e.target.value })} required />
          <Field id="dn-selesai" type="date" label={t("Selesai (opsional)")} value={f.selesai} onChange={(e) => setF({ ...f, selesai: e.target.value })} />
        </div>
        <Textarea id="dn-rek" label={t("Cara menyumbang (opsional)")} rows={2} maxLength={300} placeholder={t("Nama bank, nomor rekening, atas nama")} value={f.infoRekening} onChange={(e) => setF({ ...f, infoRekening: e.target.value })} />
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={f.ditutup} onChange={(e) => setF({ ...f, ditutup: e.target.checked })} className="h-5 w-5" />
          {t('Tutup penggalangan (tidak menerima sumbangan lagi)')}
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}</button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">{terbit ? t('Sembunyikan') : t('Simpan draf')}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function KelolaDana() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Dana[]>('/kelola/dana')
  const { user } = useAuth()
  // Server hanya mengizinkan Bendahara dan Super Admin mengubah; Ketua Umum melihat laporan.
  const bisaUbah = user?.role === 'super_admin' || user?.jabatan === 'bendahara'
  const [form, setForm] = useState<{ item: Dana | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(id: string) {
    const r = await api(`/kelola/dana/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Penggalangan dana dihapus beserta seluruh catatannya.') : (r.data.error ?? t('Penggalangan dana gagal dihapus.')))
    if (r.ok) reload()
  }
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Kelola Penggalangan Dana")} text={t("Catat pemasukan dan penggunaan dana. Yang berstatus tampil bisa dilihat publik di halaman Transparansi Dana.")} />
        {bisaUbah && <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">{t("Penggalangan baru")}</button>}
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada penggalangan dana.")}</p>
        ) : (
          data.map((d) => (
            <div key={d.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{d.judul}</span>
                <span className="text-xs text-fg-muted">{t('Mulai')}{' '}{fmtTanggal(d.mulai)}{' '}{t('· terkumpul')}{' '}{rp(d.terkumpul)}{' '}{t('· sisa')}{' '}{rp(d.sisa)}</span>
              </span>
              <span className="flex flex-1 flex-wrap gap-1.5">
                <Chip tone={faseDanaTone[d.fase]}>{t(faseDanaLabel[d.fase])}</Chip>
                <Chip tone={d.status === 'terbit' ? 'green' : 'gray'}>{d.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
              </span>
              {hapus === d.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusItem(d.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">{t("Ya, hapus semua")}</button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">{t("Batal")}</button>
                </span>
              ) : (
                <span className="flex flex-1 flex-wrap items-center gap-2">
                  <Link to={`/dashboard/pengurus/dana/${d.id}`} className="inline-flex min-h-11 items-center rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-brand-blue no-underline">{t("Catatan dana")}</Link>
                  {bisaUbah && <RowActions onEdit={() => setForm({ item: d })} onDelete={() => setHapus(d.id)} />}
                </span>
              )}
            </div>
          ))
        )}
      </Card>
      {form && <DanaForm item={form.item} onClose={() => setForm(null)} onSaved={() => { setForm(null); setMsg(t('Penggalangan dana disimpan.')); reload() }} />}
    </>
  )
}
