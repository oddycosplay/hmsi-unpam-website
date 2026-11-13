import { useEffect, useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { kategoriLabel, type Berita, type Kategori, type StatusTerbit } from '../../lib/konten'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

const kosong = { judul: '', ringkasan: '', isi: '', kategori: 'kegiatan' as Kategori, videoUrl: '', tanggal: '', lokasi: '' }

function BeritaForm({ id, onClose, onSaved }: { id: string | null; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState(kosong)
  const [status, setStatus] = useState<StatusTerbit>('draf')
  const [loading, setLoading] = useState(!!id)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  // Memuat isi lengkap saat mengubah berita yang sudah ada.
  useEffect(() => {
    if (!id) return
    let active = true
    void api<Berita>(`/kelola/berita/${id}`).then((r) => {
      if (!active) return
      if (r.ok) {
        setF({ judul: r.data.judul, ringkasan: r.data.ringkasan, isi: r.data.isi ?? '', kategori: r.data.kategori, videoUrl: r.data.videoId ? `https://www.youtube.com/watch?v=${r.data.videoId}` : '', tanggal: r.data.tanggal ?? '', lokasi: r.data.lokasi ?? '' })
        setStatus(r.data.status)
      } else setError(r.data.error ?? 'Berita gagal dimuat.')
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [id])

  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api<Berita>(id ? `/kelola/berita/${id}` : '/kelola/berita', { method: id ? 'PATCH' : 'POST', body: { ...f, status: target } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? 'Berita gagal disimpan.')
    onSaved()
  }

  const terbit = status === 'terbit'
  return (
    <Modal title={id ? 'Ubah berita' : 'Berita baru'} onClose={onClose}>
      {loading ? (
        <p className="text-muted">Memuat...</p>
      ) : (
        <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
          {error && <ErrorBox>{error}</ErrorBox>}
          <Field autoFocus id="b-judul" label="Judul" value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
          <Select id="b-kat" label="Kategori" value={f.kategori} onChange={(e) => setF({ ...f, kategori: e.target.value as Kategori })}>
            {(Object.keys(kategoriLabel) as Kategori[]).map((k) => (
              <option key={k} value={k}>
                {kategoriLabel[k]}
              </option>
            ))}
          </Select>
          <Field id="b-tanggal" type="date" label="Tanggal kegiatan (opsional)" value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
          <Field id="b-lokasi" label="Lokasi kegiatan (opsional)" value={f.lokasi} onChange={(e) => setF({ ...f, lokasi: e.target.value })} />
          <Textarea id="b-ring" label="Ringkasan (opsional)" rows={2} maxLength={300} value={f.ringkasan} onChange={(e) => setF({ ...f, ringkasan: e.target.value })} hint="Dua kalimat tentang kegiatan, siapa yang terlibat, dan hasilnya. Maksimal 300 huruf." />
          <Field id="b-video" type="url" label="Tautan video YouTube (opsional)" placeholder="https://www.youtube.com/watch?v=..." value={f.videoUrl} onChange={(e) => setF({ ...f, videoUrl: e.target.value })} />
          <Textarea id="b-isi" label="Isi berita" rows={10} value={f.isi} onChange={(e) => setF({ ...f, isi: e.target.value })} required hint="Tulis sebagai berita, bukan opini. Pisahkan paragraf dengan baris kosong." />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
              {terbit ? 'Simpan perubahan' : 'Terbitkan'}
            </button>
            <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-white px-5 font-bold text-ink disabled:opacity-60">
              {terbit ? 'Tarik ke draf' : 'Simpan draf'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}

export default function KelolaBerita() {
  const { data, loading, error, reload } = useApi<Berita[]>('/kelola/berita')
  const [form, setForm] = useState<{ id: string | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusBerita(id: string) {
    const r = await api(`/kelola/berita/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? 'Berita dihapus.' : (r.data.error ?? 'Berita gagal dihapus.'))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Kelola Berita" text="Tulis, terbitkan, atau tarik berita. Hanya berita berstatus Terbit yang tampil di situs." />
        <button type="button" onClick={() => setForm({ id: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          Berita baru
        </button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg}</p>}
      <Card>
        {loading ? (
          <p className="text-muted">Memuat...</p>
        ) : error ? (
          <ErrorBox>{error}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-muted">Belum ada berita. Klik “Berita baru” untuk menulis yang pertama.</p>
        ) : (
          data.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{b.judul}</span>
                <span className="text-xs text-muted">
                  {kategoriLabel[b.kategori]} · {b.penulis}
                  {b.terbitAt ? ` · terbit ${fmtTanggal(b.terbitAt)}` : ''}
                </span>
              </span>
              <span className="flex-1">
                <Chip tone={b.status === 'terbit' ? 'green' : 'gray'}>{b.status === 'terbit' ? 'Terbit' : 'Draf'}</Chip>
              </span>
              {hapus === b.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusBerita(b.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                    Ya, hapus
                  </button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-line bg-white px-4 text-sm font-bold">
                    Batal
                  </button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ id: b.id })} onDelete={() => setHapus(b.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      {form && (
        <BeritaForm
          id={form.id}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg('Berita disimpan.')
            reload()
          }}
        />
      )}
    </>
  )
}
