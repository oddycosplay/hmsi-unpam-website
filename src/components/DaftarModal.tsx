import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from './auth/ui'
import { Modal } from './dashboard/forms'
import { api } from '../lib/api'
import type { Agenda } from '../lib/konten'
import { useBahasa } from '../lib/bahasa'

// Formulir pendaftaran kegiatan untuk mahasiswa (tanpa akun).
export default function DaftarModal({ agenda, onClose, onDone }: { agenda: Agenda; onClose: () => void; onDone: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({ nama: '', nim: '', email: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState<{ email: boolean } | null>(null)

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api<{ emailTerkirim: boolean }>(`/agenda/${agenda.id}/daftar`, { body: f })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Pendaftaran gagal. Coba lagi.'))
    setSukses({ email: r.data.emailTerkirim })
    onDone()
  }

  return (
    <Modal title={sukses ? t('Pendaftaran berhasil') : `${t('Daftar')} ${agenda.nama}`} onClose={onClose}>
      {sukses ? (
        <>
          <p>
            {t('Kamu terdaftar di')}{' '}<strong>{agenda.nama}</strong>.{' '}
            {sukses.email
              ? `${t('Konfirmasi dikirim ke')} ${f.email}. ${t('Bila belum masuk, cek folder spam.')}`
              : t('Simpan NIM kamu sebagai tanda daftar. Konfirmasi lewat email belum tersedia saat ini.')}
          </p>
          {agenda.biaya != null && agenda.biaya > 0 && (
            <div className="rounded-xl bg-subtle p-4 text-sm">
              <div className="font-bold">{t('Biaya Rp')}{' '}{agenda.biaya.toLocaleString('id-ID')}</div>
              <div className="whitespace-pre-line">{agenda.infoBayar}</div>
              <div className="mt-2 text-fg-muted">{t('Pendaftaranmu dianggap lengkap setelah Bendahara menerima pembayaran.')}</div>
            </div>
          )}
          <button type="button" onClick={onClose} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
            {t('Tutup')}
          </button>
        </>
      ) : (
        <form onSubmit={kirim} className="flex flex-col gap-4">
          {error && <ErrorBox>{error && t(error)}</ErrorBox>}
          <Field autoFocus id="d-nama" label={t('Nama lengkap')} autoComplete="name" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
          <Field id="d-nim" label={t('NIM')} inputMode="numeric" value={f.nim} onChange={(e) => setF({ ...f, nim: e.target.value })} required hint="Satu NIM hanya bisa mendaftar sekali per kegiatan." />
          <Field id="d-email" type="email" label={t('Email')} autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
          {agenda.biaya != null && agenda.biaya > 0 && (
            <p className="rounded-xl bg-subtle p-3 text-sm font-semibold">{t('Kegiatan ini berbiaya Rp')}{' '}{agenda.biaya.toLocaleString('id-ID')}{t('. Cara bayar ditampilkan setelah kamu mendaftar.')}</p>
          )}
          <p className="text-xs text-fg-muted">{t('Data ini hanya dipakai panitia untuk kegiatan ini dan bisa dilihat pengurus HMSI.')}</p>
          <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
            {busy ? t('Mengirim...') : t('Daftar sekarang')}
          </button>
        </form>
      )}
    </Modal>
  )
}
