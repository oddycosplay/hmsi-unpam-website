import { useEffect, useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { api, uploadBerkas } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { jenisProposalLabel, tanggalPalingAwal, type JenisProposal, type Proposal } from '../../lib/proposals'
import { BIDANG_BAKU, normKodeBidang } from '../../lib/types'

// Popup formulir pengajuan (langkah 1). Menyimpan sebagai draf, mengunggah berkas, lalu bila diminta langsung mengirim.
export default function ProposalForm({ onClose, onSaved }: { onClose: () => void; onSaved: (id: string) => void }) {
  const { user } = useAuth()
  const [nama, setNama] = useState('')
  const [jenis, setJenis] = useState<JenisProposal>('kegiatan_lain')
  const [bidang, setBidang] = useState(user?.bidang && user.bidang !== '-' ? user.bidang : '')
  const [tanggal, setTanggal] = useState('')
  const [pj, setPj] = useState(user?.nama ?? '')
  const [deskripsi, setDeskripsi] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const adalahPA = normKodeBidang(bidang || user?.bidang) === 'PA'

  async function submit(kirim: boolean, e?: FormEvent) {
    e?.preventDefault()
    setError('')
    if (jenis === 'workshop_seminar' && !adalahPA) {
      return setError('Proposal kegiatan Workshop atau Seminar hanya dapat diajukan oleh bidang Pengembangan Akademik.')
    }
    if (kirim && !file) return setError('Pilih berkas proposal (PDF atau DOCX) sebelum mengirim.')
    setBusy(true)
    const created = await api<Proposal>('/proposals', {
      body: { namaKegiatan: nama, jenis, bidang, tanggalPelaksanaan: tanggal, penanggungJawab: pj, deskripsi },
    })
    if (!created.ok) {
      setBusy(false)
      return setError(created.data.error ?? 'Proposal gagal disimpan.')
    }
    const id = created.data.id
    if (file) {
      const up = await uploadBerkas(id, file)
      if (!up.ok) {
        setBusy(false)
        return fail(id, up.error)
      }
    }
    if (kirim) {
      const sent = await api<Proposal>(`/proposals/${id}/kirim`, { method: 'POST' })
      if (!sent.ok) {
        setBusy(false)
        return fail(id, sent.data.error)
      }
    }
    setBusy(false)
    onSaved(id)
  }

  function fail(id: string, msg?: string) {
    setError(`${msg ?? 'Terjadi kesalahan.'} Draf sudah tersimpan.`)
    window.setTimeout(() => onSaved(id), 1800)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="judul-form"
        onSubmit={(e) => submit(true, e)}
        className="flex max-h-[92vh] w-full max-w-140 flex-col gap-4 overflow-y-auto rounded-[20px] bg-white p-7 shadow-[0_24px_64px_rgba(14,17,22,.35)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="judul-form" className="font-display text-2xl font-extrabold">
              Formulir proposal
            </h2>
            <p className="mt-1 text-sm text-muted">Ajukan paling lambat satu bulan sebelum kegiatan.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup formulir" className="h-11 w-11 shrink-0 cursor-pointer rounded-full border border-line bg-white text-xl">
            ×
          </button>
        </div>
        {error && <ErrorBox>{error}</ErrorBox>}
        <Field autoFocus id="f-nama" label="Nama kegiatan" value={nama} onChange={(e) => setNama(e.target.value)} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="f-jenis" className="text-[13px] font-bold">
              Jenis kegiatan
            </label>
            <select
              id="f-jenis"
              value={jenis}
              onChange={(e) => setJenis(e.target.value as JenisProposal)}
              className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-white px-3 text-sm"
            >
              <option value="kegiatan_lain">{jenisProposalLabel.kegiatan_lain}</option>
              <option value="workshop_seminar">{jenisProposalLabel.workshop_seminar}</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="f-bidang" className="text-[13px] font-bold">
              Bidang
            </label>
            <input
              id="f-bidang"
              list="proposal-bidang-list"
              value={bidang}
              onChange={(e) => setBidang(e.target.value)}
              required
              className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-white px-3.5 text-[15px]"
            />
            <datalist id="proposal-bidang-list">
              {BIDANG_BAKU.map((b) => (
                <option key={b.kode} value={b.nama}>
                  {b.singkat}
                </option>
              ))}
            </datalist>
          </div>
        </div>
        <Field
          id="f-tanggal"
          type="date"
          label="Tanggal pelaksanaan"
          min={tanggalPalingAwal()}
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
          hint={`Paling awal ${tanggalPalingAwal()}.`}
          required
        />
        <Field id="f-pj" label="Penanggung jawab" value={pj} onChange={(e) => setPj(e.target.value)} required />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-desk" className="text-[13px] font-bold">
            Deskripsi singkat (opsional)
          </label>
          <textarea
            id="f-desk"
            rows={3}
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="rounded-[10px] border border-[#9aa1b0] bg-white px-3.5 py-3 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-file" className="text-[13px] font-bold">
            Berkas proposal
          </label>
          <input id="f-file" type="file" accept=".pdf,.docx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
          <span className="text-xs text-muted">PDF atau DOCX, maksimal 10 MB.</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {busy ? 'Menyimpan...' : 'Kirim untuk diperiksa'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => submit(false)}
            className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-white px-5 font-bold text-ink disabled:opacity-60"
          >
            Simpan draf
          </button>
        </div>
      </form>
    </div>
  )
}
