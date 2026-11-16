import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select, Textarea } from '../../components/dashboard/forms'
import { api, uploadGambar } from '../../lib/api'
import type { StatusTerbit } from '../../lib/konten'
import { jenisAlbumLabel, type Album, type AlbumDetail, type JenisAlbum } from '../../lib/komunitas'
import { useApi } from '../../lib/useApi'

function AlbumForm({ album, onClose, onSaved }: { album: Album | null; onClose: () => void; onSaved: (a: Album) => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ nama: album?.nama ?? '', jenis: (album?.jenis ?? 'seminar') as JenisAlbum, tanggal: album?.tanggal ?? '', deskripsi: album?.deskripsi ?? '', namaEn: album?.namaEn ?? '', deskripsiEn: album?.deskripsiEn ?? '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api<Album>(album ? `/kelola/galeri/${album.id}` : '/kelola/galeri', { method: album ? 'PATCH' : 'POST', body: { ...f, tanggal: f.tanggal || null, status: target } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? 'Album gagal disimpan.')
    onSaved(r.data)
  }
  const terbit = album?.status === 'terbit'
  return (
    <Modal title={album ? 'Ubah album' : 'Album baru'} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error}</ErrorBox>}
        <Field autoFocus id="a-nama" label={t("Nama album")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Select id="a-jenis" label={t("Jenis kegiatan")} value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as JenisAlbum })}>
          {(Object.keys(jenisAlbumLabel) as JenisAlbum[]).map((k) => (
            <option key={k} value={k}>{jenisAlbumLabel[k]}</option>
          ))}
        </Select>
        <Field id="a-tgl" type="date" label={t("Tanggal kegiatan (opsional)")} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
        <Textarea id="a-desk" label={t("Deskripsi (opsional)")} rows={3} value={f.deskripsi} onChange={(e) => setF({ ...f, deskripsi: e.target.value })} />
        <details className="rounded-xl border border-line p-4">
          <summary className="min-h-11 cursor-pointer font-bold">{t("Versi bahasa Inggris (opsional)")}</summary>
          <div className="mt-4 flex flex-col gap-4">
            <Field id="a-nama-en" label={t("Nama album (English)")} value={f.namaEn} onChange={(e) => setF({ ...f, namaEn: e.target.value })} />
            <Textarea id="a-desk-en" label={t("Deskripsi (English)")} rows={3} value={f.deskripsiEn} onChange={(e) => setF({ ...f, deskripsiEn: e.target.value })} />
          </div>
        </details>
        <p className="text-xs text-fg-muted">{t("Foto diunggah setelah album disimpan.")}</p>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{terbit ? 'Simpan perubahan' : 'Tampilkan di situs'}</button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">{terbit ? 'Sembunyikan' : 'Simpan draf'}</button>
        </div>
      </form>
    </Modal>
  )
}

function FotoPanel({ album, onClose, onChanged }: { album: Album; onClose: () => void; onChanged: () => void }) {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<AlbumDetail>(`/kelola/galeri/${album.id}`)
  const [files, setFiles] = useState<File[]>([])
  const [ket, setKet] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [pesanError, setPesanError] = useState('')
  const [hapusFotoId, setHapusFotoId] = useState<string | null>(null)

  async function unggah(e: FormEvent) {
    e.preventDefault()
    if (!files.length) return setPesanError('Pilih minimal satu foto.')
    setBusy(true)
    setPesanError('')
    setMsg('')
    let ok = 0
    for (const file of files) {
      const r = await uploadGambar(`/kelola/galeri/${album.id}/foto?keterangan=${encodeURIComponent(ket)}`, file, 'POST')
      if (!r.ok) {
        setPesanError(`${file.name}: ${r.error}`)
        break
      }
      ok++
    }
    setBusy(false)
    if (ok) {
      setMsg(`${ok} foto terunggah.`)
      setFiles([])
      setKet('')
      const input = document.getElementById('f-berkas') as HTMLInputElement | null
      if (input) input.value = ''
      reload()
      onChanged()
    }
  }
  async function hapus(fid: string) {
    setHapusFotoId(null)
    const r = await api(`/kelola/galeri/${album.id}/foto/${fid}`, { method: 'DELETE' })
    if (!r.ok) return setPesanError(r.data.error ?? 'Foto gagal dihapus.')
    reload()
    onChanged()
  }

  return (
    <Modal title={`Foto: ${album.nama}`} onClose={onClose}>
      <form onSubmit={unggah} className="flex flex-col gap-3">
        {pesanError && <ErrorBox>{pesanError}</ErrorBox>}
        {msg && <p role="status" className="rounded-xl bg-[#e8f6ee] px-4 py-2 text-sm font-semibold text-[#14653a]">{msg}</p>}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-berkas" className="text-[13px] font-bold">{t("Pilih foto (bisa lebih dari satu)")}</label>
          <input id="f-berkas" type="file" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} className="text-sm" />
          <span className="text-xs text-fg-muted">{t("PNG, JPEG, WebP, atau SVG (otomatis diubah ke WebP), maksimal 1 MB per foto.")}</span>
        </div>
        <Field id="f-ket" label={t("Keterangan (opsional, berlaku untuk semua foto yang dipilih)")} value={ket} maxLength={200} onChange={(e) => setKet(e.target.value)} />
        <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{busy ? 'Mengunggah...' : 'Unggah foto'}</button>
      </form>
      {loading ? (
        <p className="text-fg-muted">{t("Memuat foto...")}</p>
      ) : error ? (
        <ErrorBox>{error}</ErrorBox>
      ) : !data?.foto.length ? (
        <p className="text-sm text-fg-muted">{t("Belum ada foto di album ini.")}</p>
      ) : (
        <ul className="grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
          {data.foto.map((f) => (
            <li key={f.id} className="flex flex-col gap-1">
              <img src={f.url} alt={f.keterangan || 'Foto album'} className="h-24 w-full rounded-lg border border-edge object-cover" />
              {f.keterangan && <span className="text-xs text-fg-muted">{f.keterangan}</span>}
              {hapusFotoId === f.id ? (
                <span className="flex gap-2">
                  <button type="button" onClick={() => hapus(f.id)} className="min-h-11 flex-1 cursor-pointer rounded-lg bg-[#a3162b] text-sm font-bold text-white">{t("Ya, hapus")}</button>
                  <button type="button" onClick={() => setHapusFotoId(null)} className="min-h-11 flex-1 cursor-pointer rounded-lg border border-edge bg-surface text-sm font-bold">{t("Batal")}</button>
                </span>
              ) : (
                <button type="button" onClick={() => setHapusFotoId(f.id)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface text-sm font-bold text-[#a3162b]">{t("Hapus foto")}</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

export default function KelolaGaleri() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Album[]>('/kelola/galeri')
  const [form, setForm] = useState<{ album: Album | null } | null>(null)
  const [foto, setFoto] = useState<Album | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusAlbum(id: string) {
    const r = await api(`/kelola/galeri/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? 'Album dan semua fotonya dihapus.' : (r.data.error ?? 'Album gagal dihapus.'))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Kelola Galeri")} text={t("Album dokumentasi kegiatan. Hanya album berstatus tampil yang terlihat di situs.")} />
        <button type="button" onClick={() => setForm({ album: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">{t("Album baru")}</button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada album.")}</p>
        ) : (
          data.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{a.nama}</span>
                <span className="text-xs text-fg-muted">{jenisAlbumLabel[a.jenis]} · {a.jumlah} foto</span>
              </span>
              <span className="flex-1"><Chip tone={a.status === 'terbit' ? 'green' : 'gray'}>{a.status === 'terbit' ? 'Tampil' : 'Draf'}</Chip></span>
              <button type="button" onClick={() => setFoto(a)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-brand-blue">{t("Kelola foto")}</button>
              {hapus === a.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusAlbum(a.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">{t("Ya, hapus")}</button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">{t("Batal")}</button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ album: a })} onDelete={() => setHapus(a.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      {form && (
        <AlbumForm
          album={form.album}
          onClose={() => setForm(null)}
          onSaved={(a) => {
            const baru = !form.album
            setForm(null)
            setMsg('Album disimpan.')
            reload()
            if (baru) setFoto(a)
          }}
        />
      )}
      {foto && <FotoPanel album={foto} onClose={() => setFoto(null)} onChanged={reload} />}
    </>
  )
}
