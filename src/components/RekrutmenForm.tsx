import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from './auth/ui'
import { api } from '../lib/api'
import type { BidangRekrutmen } from '../lib/komunitas'
import type { HasilStatus } from '../lib/rekrutmen'
import { fmtTanggal } from '../lib/proposals'
import { useBahasa } from '../lib/bahasa'

const area = 'rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 py-3 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'

export function FormDaftar({ bidang }: { bidang: BidangRekrutmen[] }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    nama: '',
    nim: '',
    email: '',
    bidangId: '',
    alasan: '',
    linkGdrive: '',
    berkasCv: '',
    berkasPortofolio: '',
    berkasSks: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState(false)

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api('/rekrutmen/daftar', { method: 'POST', body: { ...f, bidangId: f.bidangId || null } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Pendaftaran gagal dikirim.'))
    setSukses(true)
  }

  if (sukses)
    return (
      <div role="status" className="max-w-2xl rounded-2xl bg-[#e8f6ee] p-6">
        <strong className="block text-lg">{t('Pendaftaran berhasil dikirim')}</strong>
        <p className="mt-1 text-sm">
          {t('Simpan NIM dan email yang kamu pakai. Keduanya dibutuhkan untuk memeriksa status seleksi dan revisi berkas di bagian "Cek status pendaftaran".')}
        </p>
      </div>
    )
  return (
    <form onSubmit={kirim} className="flex max-w-2xl flex-col gap-4 rounded-2xl border border-edge bg-surface p-6">
      {error && <ErrorBox>{error && t(error)}</ErrorBox>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="rd-nama" label={t('Nama lengkap')} autoComplete="name" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Field id="rd-nim" label={t('NIM')} inputMode="numeric" autoComplete="off" value={f.nim} onChange={(e) => setF({ ...f, nim: e.target.value })} required hint="6 sampai 20 angka." />
      </div>
      <Field id="rd-email" type="email" label={t('Email')} autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
      {bidang.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="rd-bidang" className="text-[13px] font-bold">
            {t('Bidang yang diminati')}
          </label>
          <select id="rd-bidang" value={f.bidangId} onChange={(e) => setF({ ...f, bidangId: e.target.value })} required className={`h-12 ${area} py-0`}>
            <option value="">{t('Pilih bidang')}</option>
            {bidang.map((b) => (
              <option key={b.id} value={b.id}>
                {t(b.nama)}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="rd-alasan" className="text-[13px] font-bold">
          {t('Alasan bergabung')}
        </label>
        <textarea id="rd-alasan" rows={4} maxLength={600} value={f.alasan} onChange={(e) => setF({ ...f, alasan: e.target.value })} required className={area} />
        <span className="text-xs text-fg-muted">{t('Minimal 20 huruf.')}{' '}{f.alasan.length}/600</span>
      </div>

      <fieldset className="flex flex-col gap-3 rounded-xl border border-edge bg-subtle p-4">
        <legend className="px-1 text-xs font-bold tracking-wider text-fg-muted uppercase">{t('Berkas Pendaftaran (Tautan Google Drive / Dokumen)')}</legend>
        <Field
          id="rd-gdrive"
          type="url"
          label={t('Tautan folder Google Drive utama (opsional)')}
          placeholder="https://drive.google.com/..."
          value={f.linkGdrive}
          onChange={(e) => setF({ ...f, linkGdrive: e.target.value })}
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <Field
            id="rd-cv"
            type="url"
            label={t('Tautan CV (opsional)')}
            placeholder="https://..."
            value={f.berkasCv}
            onChange={(e) => setF({ ...f, berkasCv: e.target.value })}
          />
          <Field
            id="rd-porto"
            type="url"
            label={t('Tautan Portofolio (opsional)')}
            placeholder="https://..."
            value={f.berkasPortofolio}
            onChange={(e) => setF({ ...f, berkasPortofolio: e.target.value })}
          />
          <Field
            id="rd-sks"
            type="url"
            label={t('Tautan Bukti SKS (opsional)')}
            placeholder="https://..."
            value={f.berkasSks}
            onChange={(e) => setF({ ...f, berkasSks: e.target.value })}
          />
        </div>
      </fieldset>

      <button type="submit" disabled={busy} className="min-h-12 w-fit cursor-pointer rounded-xl bg-brand-red px-8 font-bold text-white disabled:opacity-60">
        {busy ? t('Mengirim...') : t('Kirim pendaftaran')}
      </button>
    </form>
  )
}

export function CekStatus() {
  const { t } = useBahasa()
  const [f, setF] = useState({ nim: '', email: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [hasil, setHasil] = useState<HasilStatus | null>(null)
  const [rev, setRev] = useState({ linkGdrive: '', berkasCv: '', berkasPortofolio: '', berkasSks: '' })
  const [revMsg, setRevMsg] = useState('')

  async function cek(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setRevMsg('')
    setHasil(null)
    const r = await api<HasilStatus>('/rekrutmen/status', { method: 'POST', body: f })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Status tidak bisa diperiksa.'))
    const d = r.data as unknown as HasilStatus
    setHasil(d)
    setRev({
      linkGdrive: d.linkGdrive ?? '',
      berkasCv: d.berkasCv ?? '',
      berkasPortofolio: d.berkasPortofolio ?? '',
      berkasSks: d.berkasSks ?? '',
    })
  }

  async function kirimRevisi(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setRevMsg('')
    const r = await api('/rekrutmen/revisi', { method: 'PATCH', body: { nim: f.nim, email: f.email, ...rev } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Gagal mengirim revisi berkas.'))
    setRevMsg(t('Berkas revisi berhasil dikirim dan kembali menunggu pemeriksaan PAO.'))
    if (hasil) setHasil({ ...hasil, statusBerkas: 'menunggu', label: 'Berkas revisi terkirim, menunggu pemeriksaan ulang' })
  }

  const warna = hasil?.hasil === 'diterima' ? 'bg-[#e8f6ee]' : hasil?.hasil === 'belum_diterima' ? 'bg-[#fdf0f1]' : 'bg-[#e8eefb]'
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <form onSubmit={cek} className="flex flex-col gap-4 rounded-2xl border border-edge bg-surface p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="cs-nim" label={t('NIM')} inputMode="numeric" autoComplete="off" value={f.nim} onChange={(e) => setF({ ...f, nim: e.target.value })} required />
          <Field id="cs-email" type="email" label={t('Email saat mendaftar')} autoComplete="off" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        </div>
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <button type="submit" disabled={busy} className="min-h-12 w-fit cursor-pointer rounded-xl bg-ink px-8 font-bold text-white disabled:opacity-60">
          {busy ? t('Memeriksa...') : t('Cek status')}
        </button>
      </form>
      {hasil && (
        <div role="status" className={`rounded-2xl p-6 ${warna}`}>
          <span className="text-sm text-fg-muted">
            {hasil.nama}
            {hasil.bidang ? ` · ${hasil.bidang}` : ''}{' '}{t('· mendaftar')}{' '}{fmtTanggal(hasil.diajukan)}
          </span>
          <strong className="mt-1 block text-xl">{t(hasil.label)}</strong>
          {hasil.catatanBerkas && (
            <p className="mt-2 rounded-xl bg-surface/80 p-3 text-sm">
              <b>{t('Catatan pemeriksa berkas:')}</b> {hasil.catatanBerkas}
            </p>
          )}
          {revMsg && <p className="mt-2 text-sm font-bold text-[#14532d]">{revMsg}</p>}
          {hasil.statusBerkas === 'revisi' && (
            <form onSubmit={kirimRevisi} className="mt-4 flex flex-col gap-3 rounded-xl border border-edge bg-surface p-4">
              <strong className="text-sm">{t('Perbarui Tautan Berkas (Revisi)')}</strong>
              <Field id="rv-gdrive" type="url" label={t('Tautan folder Google Drive')} value={rev.linkGdrive} onChange={(e) => setRev({ ...rev, linkGdrive: e.target.value })} />
              <div className="grid gap-3 sm:grid-cols-3">
                <Field id="rv-cv" type="url" label={t('Tautan CV')} value={rev.berkasCv} onChange={(e) => setRev({ ...rev, berkasCv: e.target.value })} />
                <Field id="rv-porto" type="url" label={t('Tautan Portofolio')} value={rev.berkasPortofolio} onChange={(e) => setRev({ ...rev, berkasPortofolio: e.target.value })} />
                <Field id="rv-sks" type="url" label={t('Tautan Bukti SKS')} value={rev.berkasSks} onChange={(e) => setRev({ ...rev, berkasSks: e.target.value })} />
              </div>
              <button type="submit" disabled={busy} className="min-h-11 w-fit cursor-pointer rounded-xl bg-brand-blue px-5 text-sm font-bold text-white">
                {t('Kirim perbaikan berkas')}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
