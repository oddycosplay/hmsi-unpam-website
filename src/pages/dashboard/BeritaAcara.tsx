import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { luaranLabel, type BaRow, type Luaran } from '../../lib/beritaAcara'
import type { Publikasi } from '../../lib/publikasi'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

function BaForm({ row, onClose, onSaved }: { row: BaRow; onClose: () => void; onSaved: () => void }) {
  const b = row.ba
  const [f, setF] = useState({
    jumlahPeserta: b?.jumlahPeserta != null ? String(b.jumlahPeserta) : '',
    ringkasan: b?.ringkasan ?? '',
    luaran: (b?.luaran ?? 'tidak_ada') as Luaran,
    luaranJudul: b?.luaranJudul ?? '',
    luaranLink: b?.luaranLink ?? '',
    publikasiId: b?.publikasiId ?? '',
    totalBiaya: b?.totalBiaya != null ? String(b.totalBiaya) : '',
    catatan: b?.catatan ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { data: daftarPublikasi } = useApi<Publikasi[]>('/kelola/publikasi')
  const bisaTaut = f.luaran === 'publikasi' || f.luaran === 'karya'

  async function simpan(lengkap: boolean, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(`/berita-acara/proposal/${row.proposalId}`, {
      method: 'PUT',
      body: {
        ...f,
        jumlahPeserta: f.jumlahPeserta === '' ? null : Number(f.jumlahPeserta),
        totalBiaya: f.totalBiaya === '' ? null : Number(f.totalBiaya),
        luaranLink: f.luaranLink || null,
        publikasiId: bisaTaut ? f.publikasiId || null : null,
        lengkap,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? 'Berita acara gagal disimpan.')
    onSaved()
  }

  const adaLuaran = f.luaran !== 'tidak_ada'
  return (
    <Modal title={`Berita acara: ${row.namaKegiatan}`} onClose={onClose}>
      <form onSubmit={(e) => simpan(true, e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error}</ErrorBox>}
        <p className="text-sm text-muted">
          {row.bidang} · {fmtTanggal(row.tanggal)} · PJ {row.penanggungJawab}
        </p>
        <Textarea id="ba-ring" label="Ringkasan kegiatan" rows={4} maxLength={3000} value={f.ringkasan} onChange={(e) => setF({ ...f, ringkasan: e.target.value })} hint="Minimal 20 huruf untuk ditandai lengkap." />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="ba-peserta" type="number" min={0} label="Jumlah peserta" value={f.jumlahPeserta} onChange={(e) => setF({ ...f, jumlahPeserta: e.target.value })} />
          <Field id="ba-biaya" type="number" min={0} label="Total biaya (Rp)" value={f.totalBiaya} onChange={(e) => setF({ ...f, totalBiaya: e.target.value })} hint="Isi 0 bila tanpa biaya." />
        </div>
        <Select id="ba-luaran" label="Jenis luaran" value={f.luaran} onChange={(e) => setF({ ...f, luaran: e.target.value as Luaran })}>
          {(Object.keys(luaranLabel) as Luaran[]).map((k) => (
            <option key={k} value={k}>
              {luaranLabel[k]}
            </option>
          ))}
        </Select>
        {adaLuaran && (
          <>
            {bisaTaut && (
              <Select
                id="ba-pub"
                label="Hubungkan ke publikasi (opsional)"
                value={f.publikasiId}
                onChange={(e) => {
                  const pub = daftarPublikasi?.find((x) => x.id === e.target.value)
                  setF({ ...f, publikasiId: e.target.value, ...(pub ? { luaranJudul: pub.judul, luaranLink: pub.tautan ?? '' } : {}) })
                }}
              >
                <option value="">Tidak dihubungkan</option>
                {(daftarPublikasi ?? []).map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.judul} ({x.tahun})
                  </option>
                ))}
              </Select>
            )}
            {bisaTaut && !daftarPublikasi?.length && <p className="-mt-2 text-xs text-muted">Belum ada publikasi. Tambahkan dulu di menu Publikasi, lalu hubungkan di sini.</p>}
            <Field id="ba-judul" label="Judul luaran" maxLength={200} value={f.luaranJudul} onChange={(e) => setF({ ...f, luaranJudul: e.target.value })} />
            <Field id="ba-link" type="url" label="Tautan luaran (opsional)" placeholder="https://" value={f.luaranLink} onChange={(e) => setF({ ...f, luaranLink: e.target.value })} />
          </>
        )}
        <Textarea id="ba-cat" label="Catatan (opsional)" rows={2} maxLength={1000} value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            Simpan sebagai lengkap
          </button>
          <button type="button" disabled={busy} onClick={() => simpan(false)} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-white px-5 font-bold disabled:opacity-60">
            Simpan draf
          </button>
        </div>
      </form>
    </Modal>
  )
}

export function BeritaAcara() {
  const { data, loading, error, reload } = useApi<BaRow[]>('/berita-acara')
  const [form, setForm] = useState<BaRow | null>(null)
  const [msg, setMsg] = useState('')

  return (
    <>
      <PageTitle title="Berita Acara Kegiatan" text="Lengkapi berita acara setelah kegiatan dilaksanakan agar masuk arsip. Hanya proposal yang sudah disetujui yang muncul di sini." />
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg}</p>}
      <Card>
        {loading ? (
          <p className="text-muted">Memuat...</p>
        ) : error ? (
          <ErrorBox>{error}</ErrorBox>
        ) : !data?.length ? (
          <p className="py-4 text-muted">Belum ada proposal yang disetujui.</p>
        ) : (
          data.map((r) => (
            <div key={r.proposalId} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
              <span className="flex min-w-48 flex-[2] flex-col">
                <span className="font-bold">{r.namaKegiatan}</span>
                <span className="text-xs text-muted">
                  {r.bidang} · {fmtTanggal(r.tanggal)}
                </span>
              </span>
              <span className="flex-1">
                {r.ba?.status === 'lengkap' ? <Chip tone="green">Lengkap</Chip> : r.ba ? <Chip tone="blue">Draf</Chip> : r.sudahWaktunya ? <Chip tone="red">Belum diisi</Chip> : <Chip tone="gray">Belum waktunya</Chip>}
              </span>
              <span className="flex flex-1">
                {r.sudahWaktunya ? (
                  <button type="button" onClick={() => setForm(r)} className="min-h-11 cursor-pointer rounded-lg border border-line bg-white px-4 text-sm font-bold text-brand-blue">
                    {r.ba ? 'Ubah' : 'Isi'}
                  </button>
                ) : (
                  <span className="text-xs text-muted">Bisa diisi setelah kegiatan</span>
                )}
              </span>
            </div>
          ))
        )}
      </Card>
      {form && (
        <BaForm
          row={form}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg('Berita acara disimpan.')
            reload()
          }}
        />
      )}
    </>
  )
}
