import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import type { StatusTerbit } from '../../lib/konten'
import { bentukLabel, jenisPrestasiLabel, kategoriPrestasiLabel, tingkatLabel, type Bentuk, type JenisPrestasi, type KategoriPrestasi, type Prestasi, type Tingkat } from '../../lib/komunitas'
import { useApi } from '../../lib/useApi'

function PrestasiForm({ item, onClose, onSaved }: { item: Prestasi | null; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState({ jenis: (item?.jenis ?? 'lomba') as JenisPrestasi, tahun: String(item?.tahun ?? new Date().getFullYear()), peringkat: item?.peringkat ?? '', judul: item?.judul ?? '', siapa: item?.siapa ?? '', link: item?.link ?? '', tingkat: (item?.tingkat ?? '') as Tingkat | '', bentuk: (item?.bentuk ?? '') as Bentuk | '', kategori: (item?.kategori ?? '') as KategoriPrestasi | '', penyelenggara: item?.penyelenggara ?? '', tanggal: item?.tanggal ?? '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/prestasi/${item.id}` : '/kelola/prestasi', { method: item ? 'PATCH' : 'POST', body: { ...f, tahun: Number(f.tahun), link: f.link || null, status: target, tingkat: f.tingkat || null, bentuk: f.bentuk || null, kategori: f.kategori || null, tanggal: f.tanggal || null } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? 'Prestasi gagal disimpan.')
    onSaved()
  }
  const terbit = item?.status === 'terbit'
  return (
    <Modal title={item ? 'Ubah prestasi' : 'Prestasi baru'} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error}</ErrorBox>}
        <Select id="p-jenis" label="Jenis" value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as JenisPrestasi })}>
          {(Object.keys(jenisPrestasiLabel) as JenisPrestasi[]).map((k) => (
            <option key={k} value={k}>{jenisPrestasiLabel[k]}</option>
          ))}
        </Select>
        <Field autoFocus id="p-judul" label="Judul" value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="p-tahun" type="number" label="Tahun" min={1990} max={2100} value={f.tahun} onChange={(e) => setF({ ...f, tahun: e.target.value })} required />
          <Field id="p-ring" label="Peringkat (opsional)" placeholder="Juara 1" maxLength={60} value={f.peringkat} onChange={(e) => setF({ ...f, peringkat: e.target.value })} />
        </div>
        <Field id="p-siapa" label="Penerima dan keterangan (opsional)" placeholder="Nama mahasiswa atau tim · tingkat" value={f.siapa} onChange={(e) => setF({ ...f, siapa: e.target.value })} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="p-tingkat" label="Tingkat" value={f.tingkat} onChange={(e) => setF({ ...f, tingkat: e.target.value as Tingkat | '' })}>
            <option value="">— pilih —</option>
            {(Object.keys(tingkatLabel) as Tingkat[]).map((k) => <option key={k} value={k}>{tingkatLabel[k]}</option>)}
          </Select>
          <Select id="p-bentuk" label="Bentuk" value={f.bentuk} onChange={(e) => setF({ ...f, bentuk: e.target.value as Bentuk | '' })}>
            <option value="">— pilih —</option>
            {(Object.keys(bentukLabel) as Bentuk[]).map((k) => <option key={k} value={k}>{bentukLabel[k]}</option>)}
          </Select>
          <Select id="p-kategori" label="Kategori" value={f.kategori} onChange={(e) => setF({ ...f, kategori: e.target.value as KategoriPrestasi | '' })}>
            <option value="">— pilih —</option>
            {(Object.keys(kategoriPrestasiLabel) as KategoriPrestasi[]).map((k) => <option key={k} value={k}>{kategoriPrestasiLabel[k]}</option>)}
          </Select>
          <Field id="p-tanggal" type="date" label="Tanggal pelaksanaan (opsional)" value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
        </div>
        <Field id="p-penyelenggara" label="Penyelenggara (opsional)" placeholder="Nama penyelenggara" maxLength={150} value={f.penyelenggara} onChange={(e) => setF({ ...f, penyelenggara: e.target.value })} />
        <Field id="p-link" type="url" label="Tautan (opsional)" placeholder="https://" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{terbit ? 'Simpan perubahan' : 'Tampilkan di situs'}</button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-white px-5 font-bold disabled:opacity-60">{terbit ? 'Sembunyikan' : 'Simpan draf'}</button>
        </div>
      </form>
    </Modal>
  )
}

export default function KelolaPrestasi() {
  const { data, loading, error, reload } = useApi<Prestasi[]>('/kelola/prestasi')
  const [form, setForm] = useState<{ item: Prestasi | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(id: string) {
    const r = await api(`/kelola/prestasi/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? 'Prestasi dihapus.' : (r.data.error ?? 'Prestasi gagal dihapus.'))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Kelola Prestasi" text="Lomba, karya, dan publikasi yang tampil di halaman Prestasi." />
        <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">Prestasi baru</button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg}</p>}
      <Card>
        {loading ? (
          <p className="text-muted">Memuat...</p>
        ) : error ? (
          <ErrorBox>{error}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-muted">Belum ada prestasi.</p>
        ) : (
          data.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{p.judul}</span>
                <span className="text-xs text-muted">{jenisPrestasiLabel[p.jenis]} · {p.tahun}{p.peringkat ? ` · ${p.peringkat}` : ''}</span>
              </span>
              <span className="flex-1"><Chip tone={p.status === 'terbit' ? 'green' : 'gray'}>{p.status === 'terbit' ? 'Tampil' : 'Draf'}</Chip></span>
              {hapus === p.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusItem(p.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">Ya, hapus</button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-line bg-white px-4 text-sm font-bold">Batal</button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ item: p })} onDelete={() => setHapus(p.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      {form && (
        <PrestasiForm
          item={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg('Prestasi disimpan.')
            reload()
          }}
        />
      )}
    </>
  )
}
