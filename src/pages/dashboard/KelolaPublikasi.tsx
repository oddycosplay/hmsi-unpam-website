import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select, Textarea } from '../../components/dashboard/forms'
import { api, uploadFile } from '../../lib/api'
import { jenisOpsi, type JenisPublikasi, type Publikasi } from '../../lib/publikasi'
import { useApi } from '../../lib/useApi'

function PublikasiForm({ item, onClose, onSaved }: { item: Publikasi | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    judul: item?.judul ?? '',
    penulis: item?.penulis ?? '',
    jenis: (item?.jenis ?? 'jurnal') as JenisPublikasi,
    tahun: String(item?.tahun ?? new Date().getFullYear()),
    abstrak: item?.abstrak ?? '',
    kataKunci: item?.kataKunci.join(', ') ?? '',
    tautan: item?.tautan ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [file, setFile] = useState<File | null>(null)
  // Setelah simpan pertama yang berhasil, simpan berikutnya mengubah data yang sama, bukan membuat salinan.
  const [savedId, setSavedId] = useState<string | null>(item?.id ?? null)
  const [berkas, setBerkas] = useState<{ nama?: string; tipe?: string }>({ nama: item?.berkasNama, tipe: item?.berkasTipe })
  const terbit = item?.status === 'terbit'

  async function simpan(target: 'draf' | 'terbit', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api<Publikasi>(savedId ? `/kelola/publikasi/${savedId}` : '/kelola/publikasi', {
      method: savedId ? 'PATCH' : 'POST',
      body: { ...f, tahun: f.tahun.trim() === '' ? null : Number(f.tahun), tautan: f.tautan.trim() || null, status: target },
    })
    if (!r.ok) {
      setBusy(false)
      return setError(r.data.error ?? t('Publikasi gagal disimpan.'))
    }
    const id = r.data.id
    setSavedId(id)
    if (file) {
      const up = await uploadFile(`/kelola/publikasi/${id}/berkas`, file)
      if (!up.ok) {
        setBusy(false)
        return setError(`Data sudah tersimpan, tetapi berkas gagal diunggah: ${up.error}`)
      }
    }
    setBusy(false)
    onSaved()
  }

  async function hapusBerkas() {
    if (!savedId) return
    setBusy(true)
    const r = await api(`/kelola/publikasi/${savedId}/berkas`, { method: 'DELETE' })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Berkas gagal dihapus.'))
    setBerkas({})
  }

  return (
    <Modal title={item ? t('Ubah publikasi') : t('Publikasi baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="pb-judul" label={t("Judul")} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
        <Field id="pb-penulis" label={t("Penulis")} value={f.penulis} onChange={(e) => setF({ ...f, penulis: e.target.value })} hint={t("Pisahkan dengan koma bila lebih dari satu.")} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="pb-jenis" label={t("Jenis")} value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as JenisPublikasi })}>
            {jenisOpsi.map((o) => (
              <option key={o.value} value={o.value}>{t(o.label)}</option>
            ))}
          </Select>
          <Field id="pb-tahun" type="number" inputMode="numeric" label={t("Tahun terbit")} value={f.tahun} onChange={(e) => setF({ ...f, tahun: e.target.value })} required />
        </div>
        <Textarea id="pb-abstrak" label={t("Abstrak")} rows={6} maxLength={3000} value={f.abstrak} onChange={(e) => setF({ ...f, abstrak: e.target.value })} required />
        <Field id="pb-kunci" label={t("Kata kunci")} value={f.kataKunci} onChange={(e) => setF({ ...f, kataKunci: e.target.value })} hint={t("Pisahkan dengan koma, paling banyak 8. Contoh: UI, UX, evaluasi.")} />
        <Field id="pb-tautan" type="url" label={t("Tautan ke publikasi (opsional)")} value={f.tautan} onChange={(e) => setF({ ...f, tautan: e.target.value })} hint={t("Alamat penuh, diawali https://. Contoh: halaman di Garuda, Google Scholar, atau repositori.")} />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="pb-berkas" className="text-[13px] font-bold">{t("Dokumen publikasi (opsional)")}</label>
          {berkas.nama && (
            <div className="flex flex-wrap items-center gap-3 rounded-[10px] bg-subtle px-3 py-2 text-sm">
              <span className="min-w-0 flex-1 break-words font-semibold">{berkas.nama} ({berkas.tipe})</span>
              <button type="button" disabled={busy} onClick={hapusBerkas} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 text-sm font-bold text-[#a3162b]">{t("Hapus dokumen")}</button>
            </div>
          )}
          <input id="pb-berkas" type="file" accept=".pdf,.docx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
          <span className="text-xs text-fg-muted">{t('PDF atau DOCX, maksimal 10 MB.')}{berkas.nama ? t(' Memilih berkas baru akan menggantikan yang lama.') : ''}{' '}{t('Unggah hanya karya yang boleh dibagikan publik.')}</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}</button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">{terbit ? t('Sembunyikan') : t('Simpan draf')}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function KelolaPublikasi() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Publikasi[]>('/kelola/publikasi')
  const [form, setForm] = useState<{ item: Publikasi | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(id: string) {
    const r = await api(`/kelola/publikasi/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Publikasi dihapus.') : (r.data.error ?? t('Publikasi gagal dihapus.')))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Kelola Publikasi")} text={t("Daftar karya ilmiah mahasiswa. Yang disimpan hanya data dan tautan, bukan berkasnya.")} />
        <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">{t("Publikasi baru")}</button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada publikasi.")}</p>
        ) : (
          data.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{p.judul}</span>
                <span className="text-xs text-fg-muted">{p.penulis} · {p.tahun}{p.kegiatan ? ` · luaran ${p.kegiatan}` : ''}</span>
              </span>
              <span className="flex flex-1 flex-wrap gap-1.5">
                <Chip tone={p.status === 'terbit' ? 'green' : 'gray'}>{p.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
                <Chip tone="blue">{p.jenisLabel}</Chip>
                {p.berkasNama && <Chip tone="gray">{p.berkasTipe}</Chip>}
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
        <PublikasiForm
          item={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Publikasi disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
