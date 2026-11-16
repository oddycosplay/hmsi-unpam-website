import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import GoogleMasuk, { pesanGoogle } from '../../components/auth/GoogleMasuk'
import { ErrorBox, Field, Heading, PrimaryButton } from '../../components/auth/ui'
import { useAuth } from '../../lib/auth'

export default function Masuk() {
  const { signIn, user, loading } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const verified = params.get('verified')
  const pesanG = pesanGoogle(params.get('google'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && user) return <Navigate to="/dashboard" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const res = await signIn(email, password)
    setBusy(false)
    if (res.error) setError(res.error)
    else navigate('/dashboard', { replace: true })
  }

  return (
    <AuthLayout>
      <Heading eyebrow="MASUK" title="Masuk ke portal" text="Gunakan akun yang sudah terdaftar." />
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        {verified === '1' && <div role="status" className="rounded-xl bg-[#e4f4ea] px-4 py-3 text-sm font-semibold text-[#14532d]">Email terverifikasi. Akunmu menunggu persetujuan admin.</div>}
        {verified === '0' && <ErrorBox>Tautan verifikasi tidak valid atau kedaluwarsa.</ErrorBox>}
        {error && <ErrorBox>{error}</ErrorBox>}
        <Field id="email" label="Email kampus" type="email" autoComplete="username" placeholder="[nama]@student.unpam.ac.id" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <div className="flex flex-col gap-1.5">
          <Field id="password" label="Kata sandi" type={show ? 'text' : 'password'} autoComplete="current-password" placeholder="Masukkan kata sandi" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <div className="flex items-center justify-between text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 font-semibold text-fg-muted">
              <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-4 w-4" />
              Tampilkan kata sandi
            </label>
            <Link to="/lupa-password" className="font-bold text-brand-blue no-underline">
              Lupa kata sandi?
            </Link>
          </div>
        </div>
        <PrimaryButton disabled={busy}>{busy ? 'Memeriksa...' : 'Masuk'}</PrimaryButton>
      </form>
      {pesanG && <div role="status" className="rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{pesanG}</div>}
      <GoogleMasuk />
      <p className="text-center text-sm text-fg-muted">
        Belum punya akun?{' '}
        <Link to="/daftar" className="font-bold text-brand-blue no-underline">
          Daftar akun
        </Link>
      </p>
    </AuthLayout>
  )
}
