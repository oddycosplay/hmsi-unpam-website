import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useApi } from '../../lib/useApi'

interface FaqRow {
  id: number
  pertanyaan: string
  jawaban: string
  pertanyaanEn: string
  jawabanEn: string
}

function FormFaq({ item, onClose, onSaved }: { item: FaqRow | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ pertanyaan: item?.pertanyaan ?? '', jawaban: item?.jawaban ?? '', pertanyaanEn: item?.pertanyaanEn ?? '', jawabanEn: item?.jawabanEn ?? '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function simpan(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/faq/${item.id}` : '/kelola/faq', { method: item ? 'PATCH' : 'POST', body: f })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('FAQ gagal disimpan.'))
    onSaved()
  }

  return (
    <Modal title={item ? t('Ubah FAQ') : t('FAQ baru')} onClose={onClose}>
      <form onSubmit={simpan} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field id="faq-tanya" label={t("Pertanyaan")} value={f.pertanyaan} onChange={(e) => setF({ ...f, pertanyaan: e.target.value })} required />
        <Textarea id="faq-jawab" label={t("Jawaban")} rows={6} value={f.jawaban} onChange={(e) => setF({ ...f, jawaban: e.target.value })} required />
        <details className="rounded-xl border border-line p-4">
          <summary className="min-h-11 cursor-pointer font-bold">{t("Versi bahasa Inggris (opsional)")}</summary>
          <div className="mt-4 flex flex-col gap-4">
            <Field id="faq-tanya-en" label={t("Pertanyaan (English)")} value={f.pertanyaanEn} onChange={(e) => setF({ ...f, pertanyaanEn: e.target.value })} />
            <Textarea id="faq-jawab-en" label={t("Jawaban (English)")} rows={6} value={f.jawabanEn} onChange={(e) => setF({ ...f, jawabanEn: e.target.value })} />
          </div>
        </details>
        <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{t("Simpan")}</button>
      </form>
    </Modal>
  )
}

// Kelola FAQ publik: tambah, ubah, dan hapus pertanyaan.
export default function KelolaFaq() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<FaqRow[]>('/kelola/faq')
  const [form, setForm] = useState<{ item: FaqRow | null } | null>(null)
  const [hapus, setHapus] = useState<number | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(id: number) {
    const r = await api(`/kelola/faq/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('FAQ dihapus.') : (r.data.error ?? t('Gagal menghapus.')))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("FAQ")} text={t("Pertanyaan dan jawaban yang tampil di halaman FAQ publik.")} />
        <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">{t("FAQ baru")}</button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada FAQ. Klik “FAQ baru” untuk menambah.")}</p>
        ) : (
          data.map((f) => (
            <div key={f.id} className="flex flex-wrap items-start gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-60 flex-[2] flex-col">
                <span className="font-bold">{f.pertanyaan}</span>
                <span className="line-clamp-2 text-xs text-fg-muted">{f.jawaban}</span>
              </span>
              {hapus === f.id ? (
                <span className="flex items-center gap-2">
                  <button type="button" onClick={() => hapusItem(f.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">{t("Ya, hapus")}</button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">{t("Batal")}</button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ item: f })} onDelete={() => setHapus(f.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      {form && (
        <FormFaq
          item={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('FAQ disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
