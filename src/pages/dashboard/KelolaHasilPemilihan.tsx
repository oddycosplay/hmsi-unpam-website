import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip } from '../../components/dashboard/bits'
import { Modal, RowActions, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useBahasa } from '../../lib/bahasa'
import type { HasilCalon } from '../../lib/pemilihan'
import { useApi } from '../../lib/useApi'

interface KetumAdmin {
  nama: string
  periode: string
  foto: string
  visi: string
  misi: string
}
type HasilAdmin = HasilCalon & { status: 'draf' | 'terbit' }

// Ketua Umum yang sedang menjabat. Tampil di situs saat pendaftaran calon dibuka.
export function KetumCard() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<KetumAdmin>('/kelola/ketum-pemilihan')
  const [edit, setEdit] = useState<KetumAdmin | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const isi = edit ?? data

  async function simpan(e: FormEvent) {
    e.preventDefault()
    if (!edit) return
    setBusy(true)
    setErr('')
    const r = await api('/kelola/ketum-pemilihan', { method: 'PUT', body: edit })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Data gagal disimpan.'))
    setEdit(null)
    setMsg(t('Data Ketua Umum disimpan.'))
    reload()
  }

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">{t('Ketua Umum saat ini')}</h2>
          <p className="text-sm text-fg-muted">{t('Tampil di situs hanya saat pendaftaran calon sedang berlangsung.')}</p>
        </div>
        {!edit && (
          <button
            type="button"
            disabled={!data}
            onClick={() => setEdit(data ?? { nama: '', periode: '', foto: '', visi: '', misi: '' })}
            className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60"
          >
            {t('Ubah')}
          </button>
        )}
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : error ? (
        <ErrorBox>{error && t(error)}</ErrorBox>
      ) : edit ? (
        <form onSubmit={simpan} className="flex flex-col gap-4">
          {err && <ErrorBox>{err && t(err)}</ErrorBox>}
          <div className="flex flex-wrap gap-4">
            <div className="min-w-48 flex-1">
              <Field id="k-nama" label={t('Nama')} value={edit.nama} onChange={(e) => setEdit({ ...edit, nama: e.target.value })} required />
            </div>
            <div className="min-w-40 flex-1">
              <Field id="k-periode" label={t('Periode')} placeholder="2026/2027" value={edit.periode} onChange={(e) => setEdit({ ...edit, periode: e.target.value })} />
            </div>
          </div>
          <Field id="k-foto" label={t('Alamat foto (URL)')} placeholder="https://..." value={edit.foto} onChange={(e) => setEdit({ ...edit, foto: e.target.value })} hint={t('Tempel tautan gambar foto. Kosongkan bila belum ada.')} />
          <Textarea id="k-visi" label={t('Visi')} rows={4} maxLength={3000} value={edit.visi} onChange={(e) => setEdit({ ...edit, visi: e.target.value })} />
          <Textarea id="k-misi" label={t('Misi')} rows={6} maxLength={5000} value={edit.misi} onChange={(e) => setEdit({ ...edit, misi: e.target.value })} hint={t('Satu poin misi per baris.')} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
              {t('Simpan')}
            </button>
            <button type="button" disabled={busy} onClick={() => setEdit(null)} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg disabled:opacity-60">
              {t('Batal')}
            </button>
          </div>
        </form>
      ) : isi?.nama ? (
        <dl className="grid gap-2 text-sm md:grid-cols-2">
          <div><dt className="text-fg-muted">{t('Nama')}</dt><dd className="font-bold">{isi.nama}</dd></div>
          <div><dt className="text-fg-muted">{t('Periode')}</dt><dd className="font-bold">{isi.periode || '-'}</dd></div>
        </dl>
      ) : (
        <p className="text-fg-muted">{t('Belum ada data Ketua Umum.')}</p>
      )}
    </Card>
  )
}

function HasilFormModal({ item, onClose, onSaved }: { item: HasilAdmin | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    nama: item?.nama ?? '',
    online: item?.suaraOnline == null ? '' : String(item.suaraOnline),
    offline: item?.suaraOffline == null ? '' : String(item.suaraOffline),
    terpilih: item?.terpilih ?? false,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(status: 'draf' | 'terbit', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/hasil-pemilihan/${item.id}` : '/kelola/hasil-pemilihan', {
      method: item ? 'PATCH' : 'POST',
      body: {
        nama: f.nama,
        suaraOnline: f.online === '' ? null : Number(f.online),
        suaraOffline: f.offline === '' ? null : Number(f.offline),
        terpilih: f.terpilih,
        urutan: item?.urutan ?? 100,
        status,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Data gagal disimpan.'))
    onSaved()
  }

  const tayang = item?.status === 'terbit'
  return (
    <Modal title={item ? t('Ubah perolehan suara') : t('Calon baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="h-nama" label={t('Nama calon')} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <div className="flex flex-wrap gap-4">
          <div className="min-w-40 flex-1">
            <Field id="h-online" type="number" min={0} step={1} label={t('Suara online')} value={f.online} onChange={(e) => setF({ ...f, online: e.target.value })} />
          </div>
          <div className="min-w-40 flex-1">
            <Field id="h-offline" type="number" min={0} step={1} label={t('Suara offline')} value={f.offline} onChange={(e) => setF({ ...f, offline: e.target.value })} />
          </div>
        </div>
        <label className="flex items-start gap-3 text-sm font-bold">
          <input type="checkbox" checked={f.terpilih} onChange={(e) => setF({ ...f, terpilih: e.target.checked })} className="mt-1 h-5 w-5" />
          <span>{t('Calon terpilih')} <span className="font-normal text-fg-muted">{t('(menandai calon lain sebagai tidak terpilih)')}</span></span>
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {tayang ? t('Simpan perubahan') : t('Tampilkan di situs')}
          </button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg disabled:opacity-60">
            {tayang ? t('Sembunyikan') : t('Simpan draf')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Perolehan suara online dan offline per calon, beserta penanda calon terpilih.
export function HasilCard() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<HasilAdmin[]>('/kelola/hasil-pemilihan')
  const [form, setForm] = useState<{ item: HasilAdmin | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(id: string) {
    const r = await api(`/kelola/hasil-pemilihan/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Calon dihapus.') : (r.data.error ?? t('Gagal menghapus.')))
    if (r.ok) reload()
  }

  const angka = (n: number | null) => (n == null ? '-' : n.toLocaleString('id-ID'))

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">{t('Hasil pemilihan')}</h2>
          <p className="text-sm text-fg-muted">{t('Tampil di situs saat tahap hasil berlangsung atau selesai.')}</p>
        </div>
        <button type="button" onClick={() => setForm({ item: null })} className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
          {t('Calon baru')}
        </button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : error ? (
        <ErrorBox>{error && t(error)}</ErrorBox>
      ) : !data?.length ? (
        <p className="py-4 text-fg-muted">{t('Belum ada calon. Klik “Calon baru” untuk menambah.')}</p>
      ) : (
        data.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
            <span className="flex min-w-44 flex-[2] flex-col">
              <span className="font-bold">{c.nama}</span>
              <span className="text-xs text-fg-muted">
                {t('Online')} {angka(c.suaraOnline)} · {t('Offline')} {angka(c.suaraOffline)} · {t('Total')} {angka(c.total)}
              </span>
            </span>
            <span className="flex flex-1 flex-wrap gap-1.5">
              <Chip tone={c.status === 'terbit' ? 'green' : 'gray'}>{c.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
              {c.terpilih && <Chip tone="red">{t('Terpilih')}</Chip>}
            </span>
            {hapus === c.id ? (
              <span className="flex flex-1 items-center gap-2">
                <button type="button" onClick={() => hapusItem(c.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                  {t('Ya, hapus')}
                </button>
                <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                  {t('Batal')}
                </button>
              </span>
            ) : (
              <RowActions onEdit={() => setForm({ item: c })} onDelete={() => setHapus(c.id)} />
            )}
          </div>
        ))
      )}
      {form && (
        <HasilFormModal
          item={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Data disimpan.'))
            reload()
          }}
        />
      )}
    </Card>
  )
}
