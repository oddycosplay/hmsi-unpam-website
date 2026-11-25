import { useBahasa } from '../../lib/bahasa'
import { useEffect, useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { kategoriLabel, type Berita, type Kategori, type StatusTerbit } from '../../lib/konten'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

const kosong = { judul: '', ringkasan: '', isi: '', judulEn: '', ringkasanEn: '', isiEn: '', kategori: 'kegiatan' as Kategori, videoUrl: '', tanggal: '', lokasi: '' }

function BeritaForm({ id, onClose, onSaved }: { id: string | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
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
        setF({ judul: r.data.judul, ringkasan: r.data.ringkasan, isi: r.data.isi ?? '', judulEn: r.data.judulEn ?? '', ringkasanEn: r.data.ringkasanEn ?? '', isiEn: r.data.isiEn ?? '', kategori: r.data.kategori, videoUrl: r.data.videoId ? `https://www.youtube.com/watch?v=${r.data.videoId}` : '', tanggal: r.data.tanggal ?? '', lokasi: r.data.lokasi ?? '' })
        setStatus(r.data.status)
      } else setError(r.data.error ?? t('Berita gagal dimuat.'))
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
    if (!r.ok) return setError(r.data.error ?? t('Berita gagal disimpan.'))
    onSaved()
  }

  const terbit = status === 'terbit'
  return (
    <Modal title={id ? t('Ubah berita') : t('Berita baru')} onClose={onClose}>
      {loading ? (
        <p className="text-fg-muted">{t("Memuat...")}</p>
      ) : (
        <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
          {error && <ErrorBox>{error && t(error)}</ErrorBox>}
          <Field autoFocus id="b-judul" label={t("Judul")} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
          <Select id="b-kat" label={t("Kategori")} value={f.kategori} onChange={(e) => setF({ ...f, kategori: e.target.value as Kategori })}>
            {(Object.keys(kategoriLabel) as Kategori[]).map((k) => (
              <option key={k} value={k}>
                {t(kategoriLabel[k])}
              </option>
            ))}
          </Select>
          <Field id="b-tanggal" type="date" label={t("Tanggal kegiatan (opsional)")} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
          <Field id="b-lokasi" label={t("Lokasi kegiatan (opsional)")} value={f.lokasi} onChange={(e) => setF({ ...f, lokasi: e.target.value })} />
          <Textarea id="b-ring" label={t("Ringkasan (opsional)")} rows={2} maxLength={300} value={f.ringkasan} onChange={(e) => setF({ ...f, ringkasan: e.target.value })} hint={t("Dua kalimat tentang kegiatan, siapa yang terlibat, dan hasilnya. Maksimal 300 huruf.")} />
          <Field id="b-video" type="url" label={t("Tautan video YouTube (opsional)")} placeholder={t("https://www.youtube.com/watch?v=...")} value={f.videoUrl} onChange={(e) => setF({ ...f, videoUrl: e.target.value })} />
          <details className="rounded-xl border border-line p-4">
            <summary className="min-h-11 cursor-pointer font-bold">{t("Versi bahasa Inggris (opsional)")}</summary>
            <div className="mt-4 flex flex-col gap-4">
              <Field id="b-judul-en" label={t("Judul (English)")} value={f.judulEn} onChange={(e) => setF({ ...f, judulEn: e.target.value })} />
              <Textarea id="b-ring-en" label={t("Ringkasan (English)")} rows={2} maxLength={300} value={f.ringkasanEn} onChange={(e) => setF({ ...f, ringkasanEn: e.target.value })} />
              <Textarea id="b-isi-en" label={t("Isi berita (English)")} rows={10} value={f.isiEn} onChange={(e) => setF({ ...f, isiEn: e.target.value })} hint={t("Kosongkan bila belum ada. Pengunjung berbahasa Inggris akan melihat teks Indonesia.")} />
            </div>
          </details>
          <Textarea id="b-isi" label={t("Isi berita")} rows={10} value={f.isi} onChange={(e) => setF({ ...f, isi: e.target.value })} required hint={t("Tulis sebagai berita, bukan opini. Pisahkan paragraf dengan baris kosong.")} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
              {terbit ? t('Simpan perubahan') : t('Terbitkan')}
            </button>
            <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg disabled:opacity-60">
              {terbit ? t('Tarik ke draf') : t('Simpan draf')}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}

export default function KelolaBerita() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Berita[]>('/kelola/berita')
  const [form, setForm] = useState<{ id: string | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusBerita(id: string) {
    const r = await api(`/kelola/berita/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Berita dihapus.') : (r.data.error ?? t('Berita gagal dihapus.')))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Kelola Berita")} text={t("Tulis, terbitkan, atau tarik berita. Hanya berita berstatus Terbit yang tampil di situs.")} />
        <button type="button" onClick={() => setForm({ id: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {t('Berita baru')}
        </button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada berita. Klik “Berita baru” untuk menulis yang pertama.")}</p>
        ) : (
          data.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{b.judul}</span>
                <span className="text-xs text-fg-muted">
                  {t(kategoriLabel[b.kategori])} · {b.penulis}
                  {b.terbitAt ? ` · ${t('terbit')} ${fmtTanggal(b.terbitAt)}` : ''}
                </span>
              </span>
              <span className="flex-1">
                <Chip tone={b.status === 'terbit' ? 'green' : 'gray'}>{b.status === 'terbit' ? t('Terbit') : t('Draf')}</Chip>
              </span>
              {hapus === b.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusBerita(b.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                    {t('Ya, hapus')}
                  </button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                    {t('Batal')}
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
            setMsg(t('Berita disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
