import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select } from '../../components/dashboard/forms'
import { api, uploadGambar } from '../../lib/api'
import { kelompokMitraLabel, tipeLabel, type KelompokMitra, type Mitra, type TipeMitra } from '../../lib/bisnis'
import type { StatusTerbit } from '../../lib/konten'
import { useApi } from '../../lib/useApi'

function MitraForm({ mitra, onClose, onSaved }: { mitra: Mitra | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    nama: mitra?.nama ?? '',
    tipe: (mitra?.tipe ?? 'mitra') as TipeMitra,
    kelompok: (mitra?.kelompok ?? 'eksternal') as KelompokMitra,
    bentukKerjasama: mitra?.bentukKerjasama ?? '',
    contactPerson: mitra?.contactPerson ?? '',
    email: mitra?.email ?? '',
    website: mitra?.website ?? '',
  })
  const [logo, setLogo] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api<Mitra>(mitra ? `/kelola/mitra/${mitra.id}` : '/kelola/mitra', {
      method: mitra ? 'PATCH' : 'POST',
      body: {
        ...f,
        contactPerson: f.contactPerson || null,
        email: f.email || null,
        website: f.website || null,
        status: target,
      },
    })
    if (!r.ok) {
      setBusy(false)
      return setError(r.data.error ?? t('Mitra gagal disimpan.'))
    }
    if (logo) {
      const up = await uploadGambar(`/kelola/mitra/${r.data.id}/logo`, logo)
      if (!up.ok) {
        setBusy(false)
        return setError(`Data tersimpan, tetapi logo gagal diunggah: ${up.error}`)
      }
    }
    setBusy(false)
    onSaved()
  }

  const terbit = mitra?.status === 'terbit'
  return (
    <Modal title={mitra ? t('Ubah mitra') : t('Mitra baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="m-nama" label={t("Nama mitra")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Select id="m-tipe" label={t("Jenis")} value={f.tipe} onChange={(e) => setF({ ...f, tipe: e.target.value as TipeMitra })}>
          {(Object.keys(tipeLabel) as TipeMitra[]).map((k) => (
            <option key={k} value={k}>
              {t(tipeLabel[k])}
            </option>
          ))}
        </Select>
        <Select id="m-kelompok" label={t("Kelompok")} value={f.kelompok} onChange={(e) => setF({ ...f, kelompok: e.target.value as KelompokMitra })}>
          {(Object.keys(kelompokMitraLabel) as KelompokMitra[]).map((k) => (
            <option key={k} value={k}>
              {t(kelompokMitraLabel[k])}
            </option>
          ))}
        </Select>
        <Field id="m-bentuk" label={t("Bentuk kerja sama (opsional)")} value={f.bentukKerjasama} onChange={(e) => setF({ ...f, bentukKerjasama: e.target.value })} hint={t("Contoh: Sponsor SASTECH 2026. Tampil di bawah logo.")} />
        <Field id="m-cp" label={t("Contact Person (opsional)")} placeholder={t("Contoh: Nama / 08xxxxxxxxxx")} value={f.contactPerson} onChange={(e) => setF({ ...f, contactPerson: e.target.value })} />
        <Field id="m-email" type="email" label={t("Email (opsional)")} placeholder="hima@unpam.ac.id" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Field id="m-web" type="url" label={t("Situs web (opsional)")} placeholder={t("https://")} value={f.website} onChange={(e) => setF({ ...f, website: e.target.value })} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="m-logo" className="text-[13px] font-bold">
            {t('Logo')}{' '}{mitra?.logoUrl ? t('(ganti)') : t('(opsional)')}
          </label>
          {mitra?.logoUrl && <img src={mitra.logoUrl} alt={`${t('Logo')} ${mitra.nama}`} className="h-14 w-fit max-w-full rounded-lg border border-edge bg-surface object-contain p-1" />}
          <input id="m-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => setLogo(e.target.files?.[0] ?? null)} className="text-sm" />
          <span className="text-xs text-fg-muted">{t("PNG, JPEG, WebP, atau SVG (otomatis diubah ke WebP), maksimal 1 MB. Tanpa logo, nama mitra yang tampil.")}</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}
          </button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg disabled:opacity-60">
            {terbit ? t('Sembunyikan') : t('Simpan draf')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function KelolaMitra() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Mitra[]>('/kelola/mitra')
  const [form, setForm] = useState<{ mitra: Mitra | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusMitra(id: string) {
    const r = await api(`/kelola/mitra/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Mitra dihapus.') : (r.data.error ?? t('Mitra gagal dihapus.')))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Kelola Sponsor dan Mitra")} text={t("Mitra yang tampil di bagian Sponsor dan Partnership. Sponsor ditampilkan paling depan.")} />
        <button type="button" onClick={() => setForm({ mitra: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {t('Mitra baru')}
        </button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada mitra. Klik “Mitra baru” untuk menambah.")}</p>
        ) : (
          data.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] items-center gap-3">
                {m.logoUrl ? <img src={m.logoUrl} alt="" className="h-10 w-14 object-contain" /> : <span className="flex h-10 w-14 items-center justify-center rounded-lg border border-dashed border-edge text-[10px] text-fg-muted">{t("Tanpa logo")}</span>}
                <span className="flex flex-col">
                  <span className="font-bold">{m.nama}</span>
                  <span className="text-xs text-fg-muted">
                    {t(tipeLabel[m.tipe])}
                    {m.bentukKerjasama ? ` · ${m.bentukKerjasama}` : ''}
                  </span>
                </span>
              </span>
              <span className="flex-1">
                <Chip tone={m.status === 'terbit' ? 'green' : 'gray'}>{m.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
              </span>
              {hapus === m.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusMitra(m.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                    {t('Ya, hapus')}
                  </button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                    {t('Batal')}
                  </button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ mitra: m })} onDelete={() => setHapus(m.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      {form && (
        <MitraForm
          mitra={form.mitra}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Mitra disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
