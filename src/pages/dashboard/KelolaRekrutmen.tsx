import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import type { StatusTerbit } from '../../lib/konten'
import type { BidangRekrutmen, Rekrutmen, TahapRekrutmen } from '../../lib/komunitas'
import { faseLabel, rentang } from '../../lib/pemilihan'
import { useApi } from '../../lib/useApi'

function InfoForm({ data, onSaved }: { data: Rekrutmen; onSaved: (m: string) => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ judul: data.judul, dibuka: data.dibuka, tutup: data.tutup ?? '', syarat: data.syarat, linkDaftar: data.linkDaftar ?? '', hasilDiumumkan: data.hasilDiumumkan })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function simpan(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api('/kelola/rekrutmen', { method: 'PUT', body: { ...f, tutup: f.tutup || null, linkDaftar: f.linkDaftar } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Gagal menyimpan.'))
    onSaved('Informasi rekrutmen disimpan.')
  }
  return (
    <form onSubmit={simpan} className="flex flex-col gap-4">
      {error && <ErrorBox>{error && t(error)}</ErrorBox>}
      <Field id="r-judul" label={t("Judul")} value={f.judul} maxLength={150} onChange={(e) => setF({ ...f, judul: e.target.value })} />
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
        <input type="checkbox" checked={f.dibuka} onChange={(e) => setF({ ...f, dibuka: e.target.checked })} className="h-5 w-5" />
        {t('Pendaftaran dibuka')}
      </label>
      <Field id="r-link" type="url" label={t("Tautan informasi tambahan (opsional)")} placeholder={t("https://")} value={f.linkDaftar} onChange={(e) => setF({ ...f, linkDaftar: e.target.value })} hint={t("Pendaftaran dilakukan lewat formulir di portal. Tautan ini hanya tambahan, misalnya panduan atau grup.")} />
      <Field id="r-tutup" type="date" label={t("Batas pendaftaran (opsional)")} value={f.tutup} onChange={(e) => setF({ ...f, tutup: e.target.value })} />
      <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
        <input type="checkbox" checked={f.hasilDiumumkan} onChange={(e) => setF({ ...f, hasilDiumumkan: e.target.checked })} className="h-5 w-5" />
        {t('Umumkan hasil seleksi (pendaftar bisa melihat lulus atau tidak)')}
      </label>
      <Textarea id="r-syarat" label={t("Syarat pendaftaran")} rows={5} value={f.syarat} maxLength={2000} onChange={(e) => setF({ ...f, syarat: e.target.value })} />
      <button type="submit" disabled={busy} className="min-h-12 w-fit cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">{t("Simpan informasi")}</button>
    </form>
  )
}

function TahapForm({ item, onClose, onSaved }: { item: TahapRekrutmen | null; onClose: () => void; onSaved: () => void }) {
  const { t, pilih } = useBahasa()
  const [f, setF] = useState({ nama: item?.nama ?? '', urutan: String(item?.urutan ?? 100), mulai: item?.mulai ?? '', selesai: item?.selesai ?? '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/rekrutmen/tahap/${item.id}` : '/kelola/rekrutmen/tahap', { method: item ? 'PATCH' : 'POST', body: { nama: f.nama, urutan: Number(f.urutan), mulai: f.mulai || null, selesai: f.selesai || null, status: target } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Tahap gagal disimpan.'))
    onSaved()
  }
  const terbit = item?.status === 'terbit'
  return (
    <Modal title={item ? t('Ubah tahap') : t('Tahap baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="t-nama" label={t("Nama tahap")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Field id="t-urut" type="number" min={0} label={t("Urutan")} value={f.urutan} onChange={(e) => setF({ ...f, urutan: e.target.value })} hint={t("Angka kecil tampil lebih dulu.")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="t-mulai" type="date" label={t("Mulai")} value={f.mulai} onChange={(e) => setF({ ...f, mulai: e.target.value })} />
          <Field id="t-selesai" type="date" label={pilih('Selesai', 'End')} value={f.selesai} onChange={(e) => setF({ ...f, selesai: e.target.value })} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}</button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">{terbit ? t('Sembunyikan') : t('Simpan draf')}</button>
        </div>
      </form>
    </Modal>
  )
}

function BidangForm({ item, onClose, onSaved }: { item: BidangRekrutmen | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ nama: item?.nama ?? '', tugas: item?.tugas ?? '', kuota: item?.kuota != null ? String(item.kuota) : '', urutan: String(item?.urutan ?? 100) })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/rekrutmen/bidang/${item.id}` : '/kelola/rekrutmen/bidang', { method: item ? 'PATCH' : 'POST', body: { nama: f.nama, tugas: f.tugas, kuota: f.kuota === '' ? null : Number(f.kuota), urutan: Number(f.urutan), status: target } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Bidang gagal disimpan.'))
    onSaved()
  }
  const terbit = item?.status === 'terbit'
  return (
    <Modal title={item ? t('Ubah bidang') : t('Bidang baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="bd-nama" label={t("Nama bidang")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Textarea id="bd-tugas" label={t("Uraian tugas (opsional)")} rows={3} maxLength={300} value={f.tugas} onChange={(e) => setF({ ...f, tugas: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="bd-kuota" type="number" min={0} label={t("Kuota (opsional)")} value={f.kuota} onChange={(e) => setF({ ...f, kuota: e.target.value })} />
          <Field id="bd-urut" type="number" min={0} label={t("Urutan")} value={f.urutan} onChange={(e) => setF({ ...f, urutan: e.target.value })} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}</button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">{terbit ? t('Sembunyikan') : t('Simpan draf')}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function KelolaRekrutmen() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Rekrutmen>('/kelola/rekrutmen')
  const [tahap, setTahap] = useState<{ item: TahapRekrutmen | null } | null>(null)
  const [bidang, setBidang] = useState<{ item: BidangRekrutmen | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(path: string) {
    const r = await api(path, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? 'Dihapus.' : (r.data.error ?? t('Gagal menghapus.')))
    if (r.ok) reload()
  }
  const Konfirmasi = ({ id, path }: { id: string; path: string }) => (
    <span className="flex flex-1 items-center gap-2">
      <button type="button" onClick={() => hapusItem(path)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">{t("Ya, hapus")}</button>
      <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">{t("Batal")}</button>
      <span className="sr-only">{id}</span>
    </span>
  )

  return (
    <>
      <PageTitle title={t("Kelola Open Recruitment")} text={t("Informasi pendaftaran, tahapan seleksi, dan bidang yang dibuka.")} />
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      {loading ? (
        <p className="text-fg-muted">{t("Memuat...")}</p>
      ) : error || !data ? (
        <ErrorBox>{error || t('Data tidak tersedia.')}</ErrorBox>
      ) : (
        <div className="flex flex-col gap-6">
          <Card>
            <h2 className="mb-4 font-display text-lg font-extrabold">{t("Informasi pendaftaran")}</h2>
            <InfoForm key={JSON.stringify([data.judul, data.dibuka, data.tutup, data.linkDaftar, data.syarat, data.hasilDiumumkan])} data={data} onSaved={(m) => { setMsg(m); reload() }} />
          </Card>

          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold">{t("Tahapan")}</h2>
              <button type="button" onClick={() => setTahap({ item: null })} className="min-h-11 cursor-pointer rounded-lg bg-brand-blue px-5 text-sm font-bold text-white">{t("Tahap baru")}</button>
            </div>
            {!data.tahap.length ? (
              <p className="py-2 text-fg-muted">{t("Belum ada tahap.")}</p>
            ) : (
              data.tahap.map((t) => (
                <div key={t.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3 text-sm last:border-0">
                  <span className="flex min-w-48 flex-[2] flex-col"><span className="font-bold">{t.nama}</span><span className="text-xs text-fg-muted">{rentang(t)} · {faseLabel[t.fase]}</span></span>
                  <span className="flex-1"><Chip tone={t.status === 'terbit' ? 'green' : 'gray'}>{t.status === 'terbit' ? 'Tampil' : 'Draf'}</Chip></span>
                  {hapus === `t${t.id}` ? <Konfirmasi id={t.id} path={`/kelola/rekrutmen/tahap/${t.id}`} /> : <RowActions onEdit={() => setTahap({ item: t })} onDelete={() => setHapus(`t${t.id}`)} />}
                </div>
              ))
            )}
          </Card>

          <Card>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-lg font-extrabold">{t("Bidang")}</h2>
              <button type="button" onClick={() => setBidang({ item: null })} className="min-h-11 cursor-pointer rounded-lg bg-brand-blue px-5 text-sm font-bold text-white">{t("Bidang baru")}</button>
            </div>
            {!data.bidang.length ? (
              <p className="py-2 text-fg-muted">{t("Belum ada bidang.")}</p>
            ) : (
              data.bidang.map((b) => (
                <div key={b.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3 text-sm last:border-0">
                  <span className="flex min-w-48 flex-[2] flex-col"><span className="font-bold">{b.nama}</span><span className="text-xs text-fg-muted">{b.kuota != null ? `${t('Kuota')} ${b.kuota}` : t('Tanpa kuota')}</span></span>
                  <span className="flex-1"><Chip tone={b.status === 'terbit' ? 'green' : 'gray'}>{b.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip></span>
                  {hapus === `b${b.id}` ? <Konfirmasi id={b.id} path={`/kelola/rekrutmen/bidang/${b.id}`} /> : <RowActions onEdit={() => setBidang({ item: b })} onDelete={() => setHapus(`b${b.id}`)} />}
                </div>
              ))
            )}
          </Card>
        </div>
      )}
      {tahap && <TahapForm item={tahap.item} onClose={() => setTahap(null)} onSaved={() => { setTahap(null); setMsg(t('Tahap disimpan.')); reload() }} />}
      {bidang && <BidangForm item={bidang.item} onClose={() => setBidang(null)} onSaved={() => { setBidang(null); setMsg(t('Bidang disimpan.')); reload() }} />}
    </>
  )
}
