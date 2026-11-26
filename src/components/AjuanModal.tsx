import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from './auth/ui'
import { Modal, Select, Textarea } from './dashboard/forms'
import { api } from '../lib/api'
import { bentukLabel, type BentukKerjasama } from '../lib/bisnis'
import { useBahasa } from '../lib/bahasa'

// Formulir ajuan kerja sama untuk instansi atau perusahaan (tanpa akun).
export default function AjuanModal({ onClose }: { onClose: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ instansi: '', kontak: '', email: '', telepon: '', bentuk: 'sponsor' as BentukKerjasama, pesan: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState(false)

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api('/ajuan-kerjasama', { body: { ...f, telepon: f.telepon || null } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Ajuan gagal dikirim. Coba lagi.'))
    setSukses(true)
  }

  return (
    <Modal title={sukses ? t('Ajuan terkirim') : t('Ajukan kerja sama')} onClose={onClose}>
      {sukses ? (
        <>
          <p>{t('Terima kasih. Pengurus HMSI akan menghubungi kamu lewat email atau telepon yang kamu isi.')}</p>
          <button type="button" onClick={onClose} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
            {t('Tutup')}
          </button>
        </>
      ) : (
        <form onSubmit={kirim} className="flex flex-col gap-4">
          {error && <ErrorBox>{error && t(error)}</ErrorBox>}
          <Field autoFocus id="j-instansi" label={t('Nama instansi atau perusahaan')} value={f.instansi} onChange={(e) => setF({ ...f, instansi: e.target.value })} required />
          <Field id="j-kontak" label={t('Nama kontak')} autoComplete="name" value={f.kontak} onChange={(e) => setF({ ...f, kontak: e.target.value })} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="j-email" type="email" label={t('Email')} autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
            <Field id="j-tel" type="tel" label={t('Telepon (opsional)')} autoComplete="tel" value={f.telepon} onChange={(e) => setF({ ...f, telepon: e.target.value })} />
          </div>
          <Select id="j-bentuk" label={t('Bentuk kerja sama')} value={f.bentuk} onChange={(e) => setF({ ...f, bentuk: e.target.value as BentukKerjasama })}>
            {(Object.keys(bentukLabel) as BentukKerjasama[]).map((k) => (
              <option key={k} value={k}>
                {t(bentukLabel[k])}
              </option>
            ))}
          </Select>
          <Textarea id="j-pesan" label={t('Pesan')} rows={4} value={f.pesan} onChange={(e) => setF({ ...f, pesan: e.target.value })} required hint="Ceritakan kegiatan atau dukungan yang kamu tawarkan." />
          <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
            {busy ? t('Mengirim...') : t('Kirim ajuan')}
          </button>
        </form>
      )}
    </Modal>
  )
}
