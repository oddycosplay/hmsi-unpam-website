import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { periodeLabel, periodeSekarang, statusProkerLabel, statusProkerTone, type Proker, type StatusProker } from '../../lib/proker'
import { fmtJadwal, fmtTanggal, type Proposal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'
import { useBahasa } from '../../lib/bahasa'
import TimelineProker2026 from '../../components/TimelineProker2026'

type Target = 'draf' | 'terbit'

function periodePilihan() {
  const awal = Number(periodeSekarang().slice(0, 4))
  return [awal - 1, awal, awal + 1].map((a) => `${a}-${a + 1}`)
}

function ProkerForm({ item, proposals, dipakai, onClose, onSaved }: { item: Proker | null; proposals: Proposal[]; dipakai: Set<string>; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const { user } = useAuth()
  const [f, setF] = useState({
    periode: item?.periode ?? periodeSekarang(),
    bidang: item?.bidang ?? user?.bidang ?? '',
    nama: item?.nama ?? '',
    deskripsi: item?.deskripsi ?? '',
    tanggal: item?.tanggal && !item.proposalId ? item.tanggal : '',
    proposalId: item?.proposalId ?? '',
    tanggalSelesai: item?.tanggalSelesai && !item.proposalId ? item.tanggalSelesai : '',
    lokasi: item?.lokasi && !item.proposalId ? item.lokasi : '',
    penanggungJawab: item?.penanggungJawab ?? '',
    batal: item?.batal ?? false,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const terbit = item?.terbit === 'terbit'
  const opsiProposal = proposals.filter((p) => p.id === item?.proposalId || !dipakai.has(p.id))

  async function simpan(target: Target, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const body = { periode: f.periode, bidang: f.bidang, nama: f.nama, deskripsi: f.deskripsi, tanggal: f.proposalId ? null : f.tanggal || null, proposalId: f.proposalId || null, batal: f.batal, status: target, tanggalSelesai: f.proposalId ? null : f.tanggalSelesai || null, lokasi: f.proposalId ? '' : f.lokasi, penanggungJawab: f.penanggungJawab }
    const r = await api(item ? `/kelola/proker/${item.id}` : '/kelola/proker', { method: item ? 'PATCH' : 'POST', body })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Program kerja gagal disimpan.'))
    onSaved()
  }

  return (
    <Modal title={item ? t('Ubah program kerja') : t('Program kerja baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <div className="grid gap-4 sm:grid-cols-2">
          <Select id="pk-periode" label={t("Periode")} value={f.periode} onChange={(e) => setF({ ...f, periode: e.target.value })}>
            {[...new Set([...periodePilihan(), f.periode])].sort().map((p) => (
              <option key={p} value={p}>{periodeLabel(p)}</option>
            ))}
          </Select>
          <Field id="pk-bidang" label={t("Bidang")} value={f.bidang} onChange={(e) => setF({ ...f, bidang: e.target.value })} readOnly={Boolean(user?.bidang) && user?.jabatan !== 'sekum'} required />
        </div>
        <Field autoFocus id="pk-nama" label={t("Nama program kerja")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Textarea id="pk-desk" label={t("Deskripsi singkat (opsional)")} rows={3} maxLength={1000} value={f.deskripsi} onChange={(e) => setF({ ...f, deskripsi: e.target.value })} />
        <Select id="pk-proposal" label={t("Proposal terhubung (opsional)")} value={f.proposalId} onChange={(e) => setF({ ...f, proposalId: e.target.value })}>
          <option value="">{t("Belum ada proposal")}</option>
          {opsiProposal.map((p) => (
            <option key={p.id} value={p.id}>{p.namaKegiatan} · {fmtTanggal(p.tanggalPelaksanaan)}</option>
          ))}
        </Select>
        {f.proposalId ? (
          <p className="text-sm text-fg-muted">{t("Jadwal, lokasi, dan status mengikuti proposal yang dihubungkan.")}</p>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="pk-tgl" type="date" label={t("Rencana tanggal mulai (opsional)")} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
              <Field id="pk-tgl-selesai" type="date" label={t("Tanggal selesai (opsional)")} min={f.tanggal} value={f.tanggalSelesai} onChange={(e) => setF({ ...f, tanggalSelesai: e.target.value })} />
            </div>
            <Field id="pk-lokasi" label={t("Lokasi (opsional)")} maxLength={150} value={f.lokasi} onChange={(e) => setF({ ...f, lokasi: e.target.value })} />
          </>
        )}
        <Field id="pk-pj" label={t("Penanggung jawab (opsional)")} maxLength={100} value={f.penanggungJawab} onChange={(e) => setF({ ...f, penanggungJawab: e.target.value })} />
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={f.batal} onChange={(e) => setF({ ...f, batal: e.target.checked })} className="h-5 w-5" />
          {t('Program kerja ini dibatalkan')}
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">{terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}</button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">{terbit ? t('Sembunyikan') : t('Simpan draf')}</button>
        </div>
      </form>
    </Modal>
  )
}

const BERJALAN: StatusProker[] = ['persiapan', 'proposal_disusun', 'diperiksa', 'revisi', 'terjadwal']

export default function KelolaProker() {
  const { t } = useBahasa()
  const { user } = useAuth()
  // Ketua Umum hanya memantau: tidak menambah atau mengubah program kerja.
  const hanyaMemantau = user?.jabatan === 'ketum'
  const [tab, setTab] = useState<'daftar' | 'timeline'>('daftar')
  const [filter, setFilter] = useState<'semua' | 'berjalan' | 'terlaksana'>('semua')
  const [filterPeriode, setFilterPeriode] = useState<string>('semua')
  const [filterBidang, setFilterBidang] = useState<string>('semua')
  const { data, loading, error, reload } = useApi<Proker[]>('/kelola/proker')
  const props = useApi<Proposal[]>('/proposals')
  const [form, setForm] = useState<{ item: Proker | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const semua = data ?? []
  const daftarPeriode = [...new Set(semua.map((p) => p.periode))].sort().reverse()
  const daftarBidang = [...new Set(semua.map((p) => p.bidang))].sort()
  const rows = semua.filter((p) => {
    if (hanyaMemantau && filter !== 'semua') {
      if (filter === 'berjalan' && !BERJALAN.includes(p.status)) return false
      if (filter === 'terlaksana' && p.status !== 'terlaksana') return false
    }
    if (filterPeriode !== 'semua' && p.periode !== filterPeriode) return false
    if (filterBidang !== 'semua' && p.bidang !== filterBidang) return false
    return true
  })
  const dipakai = new Set(rows.map((r) => r.proposalId).filter((x): x is string => Boolean(x)))

  async function hapusItem(id: string) {
    const r = await api(`/kelola/proker/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Program kerja dihapus.') : (r.data.error ?? t('Program kerja gagal dihapus.')))
    if (r.ok) reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={hanyaMemantau ? t('Pemantauan Program Kerja') : t('Kelola Program Kerja')}
          text={hanyaMemantau ? t('Pantau program kerja yang sedang berjalan dan yang sudah terlaksana. Perubahan dilakukan oleh pengurus bidang masing-masing.') : t('Rencana kegiatan bidangmu per periode. Hubungkan ke proposal agar statusnya ikut berjalan.')}
        />
        {!hanyaMemantau && tab === 'daftar' && (
          <button type="button" onClick={() => setForm({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">{t("Program kerja baru")}</button>
        )}
      </div>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label={t("Tampilan program kerja")}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'daftar'}
          onClick={() => setTab('daftar')}
          className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold ${tab === 'daftar' ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
        >
          {t('Daftar Program Kerja')}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'timeline'}
          onClick={() => setTab('timeline')}
          className={`min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-bold ${tab === 'timeline' ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
        >
          {t('Timeline Proker 2026/2027')}
        </button>
      </div>
      {tab === 'timeline' ? (
        <TimelineProker2026 showAnggaran />
      ) : (
        <>
          {!hanyaMemantau && (daftarPeriode.length > 1 || daftarBidang.length > 1) && (
            <div className="mb-4 flex flex-wrap gap-3">
              <select
                aria-label={t('Saring periode')}
                value={filterPeriode}
                onChange={(e) => setFilterPeriode(e.target.value)}
                className="min-h-10 rounded-xl border border-edge bg-surface px-3 text-sm font-semibold"
              >
                <option value="semua">{t('Semua periode')}</option>
                {daftarPeriode.map((p) => (
                  <option key={p} value={p}>{periodeLabel(p)}</option>
                ))}
              </select>
              <select
                aria-label={t('Saring bidang')}
                value={filterBidang}
                onChange={(e) => setFilterBidang(e.target.value)}
                className="min-h-10 rounded-xl border border-edge bg-surface px-3 text-sm font-semibold"
              >
                <option value="semua">{t('Semua bidang')}</option>
                {daftarBidang.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          )}
      {hanyaMemantau && (
        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t("Saring program kerja")}>
          {(
            [
              ['semua', 'Semua'],
              ['berjalan', 'Berjalan'],
              ['terlaksana', 'Terlaksana'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              aria-pressed={filter === k}
              onClick={() => setFilter(k)}
              className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold ${filter === k ? 'border-ink bg-ink text-white' : 'border-edge bg-surface text-fg'}`}
            >
              {t(label)}
            </button>
          ))}
        </div>
      )}
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !rows.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada program kerja. Klik “Program kerja baru” untuk memulai.")}</p>
        ) : (
          rows.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{p.nama}</span>
                <span className="text-xs text-fg-muted">{periodeLabel(p.periode)} · {p.bidang}{p.tanggal ? ` · ${fmtJadwal(p.tanggal, p.tanggalSelesai)}` : ''}{p.lokasi ? ` · ${p.lokasi}` : ''}{p.penanggungJawab ? ` · PJ: ${p.penanggungJawab}` : ''}</span>
              </span>
              <span className="flex flex-1 flex-wrap gap-1.5">
                <Chip tone={statusProkerTone[p.status]}>{t(statusProkerLabel[p.status])}</Chip>
                <Chip tone={p.terbit === 'terbit' ? 'green' : 'gray'}>{p.terbit === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
              </span>
              {hanyaMemantau ? null : hapus === p.id ? (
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
        </>
      )}
      {form && (
        <ProkerForm
          item={form.item}
          proposals={props.data ?? []}
          dipakai={dipakai}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Program kerja disimpan.'))
            reload()
          }}
        />
      )}
    </>
  )
}
