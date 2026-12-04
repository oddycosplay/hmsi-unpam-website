import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { faseLabel, rentang, type Tahap } from '../../lib/pemilihan'
import { useApi } from '../../lib/useApi'
import { HasilCard, KandidatPendaftarCard, KetumCard, PendaftaranKetumCard, VotingAdminCard } from './KelolaHasilPemilihan'

function TahapForm({ item, onClose, onSaved }: { item: Tahap | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ nama: item?.nama ?? '', urutan: String(item?.urutan ?? 100), mulai: item?.mulai ?? '', selesai: item?.selesai ?? '', keterangan: item?.keterangan ?? '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(status: 'draf' | 'terbit', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/pemilihan/${item.id}` : '/kelola/pemilihan', {
      method: item ? 'PATCH' : 'POST',
      body: { nama: f.nama, urutan: f.urutan === '' ? 100 : Number(f.urutan), mulai: f.mulai || null, selesai: f.selesai || null, keterangan: f.keterangan, status },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Tahap gagal disimpan.'))
    onSaved()
  }

  const terbit = item?.status === 'terbit'
  return (
    <Modal title={item ? t('Ubah tahap') : t('Tahap baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="t-nama" label={t("Nama tahap")} placeholder={t("Pendaftaran calon")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <div className="flex flex-wrap gap-4">
          <div className="min-w-40 flex-1">
            <Field id="t-mulai" type="date" label={t("Mulai (opsional)")} value={f.mulai} onChange={(e) => setF({ ...f, mulai: e.target.value })} />
          </div>
          <div className="min-w-40 flex-1">
            <Field id="t-selesai" type="date" label={t("Selesai (opsional)")} value={f.selesai} onChange={(e) => setF({ ...f, selesai: e.target.value })} hint={t("Kosong berarti satu hari.")} />
          </div>
        </div>
        <Field id="t-urutan" type="number" min={0} step={1} label={t("Urutan tampil")} value={f.urutan} onChange={(e) => setF({ ...f, urutan: e.target.value })} />
        <Textarea id="t-ket" label={t("Keterangan (opsional)")} rows={3} maxLength={1000} value={f.keterangan} onChange={(e) => setF({ ...f, keterangan: e.target.value })} hint={t("Contoh: tempat, syarat, atau cara menyerahkan berkas.")} />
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

const tone = { belum: 'gray', akan: 'blue', berlangsung: 'red', selesai: 'green' } as const

export default function KelolaPemilihan() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Tahap[]>('/kelola/pemilihan')
  const [form, setForm] = useState<{ item: Tahap | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(id: string) {
    const r = await api(`/kelola/pemilihan/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Tahap dihapus.') : (r.data.error ?? t('Gagal menghapus.')))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Kelola Pemilihan Ketua Umum")} text={t("Tahapan dan jadwal yang tampil di landing. Status “akan datang”, “berlangsung”, dan “selesai” dihitung otomatis dari tanggal. Portal ini hanya menyampaikan informasi, bukan pemungutan suara.")} />
        <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {t('Tahap baru')}
        </button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada tahap. Klik “Tahap baru” untuk menambah.")}</p>
        ) : (
          data.map((tahap) => (
            <div key={tahap.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="w-10 text-center text-xs font-bold text-fg-muted">{tahap.urutan}</span>
              <span className="flex min-w-44 flex-[2] flex-col">
                <span className="font-bold">{tahap.nama}</span>
                <span className="text-xs text-fg-muted">{rentang(tahap)}</span>
              </span>
              <span className="flex flex-1 flex-wrap gap-1.5">
                <Chip tone={tahap.status === 'terbit' ? 'green' : 'gray'}>{tahap.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
                <Chip tone={tone[tahap.fase]}>{faseLabel[tahap.fase]}</Chip>
              </span>
              {hapus === tahap.id ? (
                <span className="flex flex-1 items-center gap-2">
                  <button type="button" onClick={() => hapusItem(tahap.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                    {t('Ya, hapus')}
                  </button>
                  <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                    {t('Batal')}
                  </button>
                </span>
              ) : (
                <RowActions onEdit={() => setForm({ item: tahap })} onDelete={() => setHapus(tahap.id)} />
              )}
            </div>
          ))
        )}
      </Card>
      <div className="mt-8 flex flex-col gap-6">
        <VotingAdminCard />
        <KandidatPendaftarCard />
        <PendaftaranKetumCard />
        <KetumCard />
        <HasilCard />
      </div>
      {form && (
        <TahapForm
          item={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Tahap disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
