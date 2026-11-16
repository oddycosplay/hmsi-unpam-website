import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import { Field, Heading, MailIcon, NoteBox, OutlineLink, PrimaryButton, StatusIcon } from '../../components/auth/ui'
import { useAuth } from '../../lib/auth'

export default function LupaPassword() {
  const { requestReset } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [devLink, setDevLink] = useState<string | undefined>()
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setBusy(true)
    const res = await requestReset(email)
    setDevLink(res.devLink)
    setBusy(false)
    setSent(true)
  }

  if (sent) {
    return (
      <AuthLayout>
        <StatusIcon tone="green">{MailIcon}</StatusIcon>
        <Heading eyebrow="CEK EMAIL" title="Tautan sudah dikirim" text="Jika email itu terdaftar, tautan atur ulang kata sandi sudah dikirim. Tautan berlaku beberapa menit." />
        {devLink && (
          <a href={devLink} className="flex min-h-12 items-center justify-center rounded-xl bg-brand-blue font-bold text-white no-underline">
            Buka tautan (mode pengembangan)
          </a>
        )}
        <p className="text-center text-sm text-fg-muted">
          Tidak menerima email?{' '}
          <button type="button" onClick={() => setSent(false)} className="cursor-pointer border-0 bg-transparent p-0 font-bold text-brand-blue">
            Coba email lain
          </button>
        </p>
        <OutlineLink to="/masuk">Kembali ke masuk</OutlineLink>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <Heading eyebrow="LUPA KATA SANDI" title="Lupa kata sandi?" text="Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru." />
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field id="email" label="Email terdaftar" type="email" placeholder="[nama]@student.unpam.ac.id" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <PrimaryButton disabled={busy}>{busy ? 'Mengirim...' : 'Kirim tautan atur ulang'}</PrimaryButton>
      </form>
      <OutlineLink to="/masuk">Kembali ke masuk</OutlineLink>
      <NoteBox>Demi keamanan, pesan yang sama tampil baik email terdaftar maupun tidak.</NoteBox>
    </AuthLayout>
  )
}
