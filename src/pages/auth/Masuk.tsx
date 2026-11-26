import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import GoogleMasuk, { pesanGoogle } from '../../components/auth/GoogleMasuk'
import { ErrorBox, Field, Heading, PrimaryButton } from '../../components/auth/ui'
import { useAuth } from '../../lib/auth'
import { useBahasa } from '../../lib/bahasa'

export default function Masuk() {
  const { t } = useBahasa()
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
      <Heading eyebrow={t('MASUK')} title={t('Masuk ke portal')} text={t('Gunakan akun yang sudah terdaftar.')} />
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        {verified === '1' && <div role="status" className="rounded-xl bg-[#e4f4ea] px-4 py-3 text-sm font-semibold text-[#14532d]">{t('Email terverifikasi. Akunmu menunggu persetujuan admin.')}</div>}
        {verified === '0' && <ErrorBox>{t('Tautan verifikasi tidak valid atau kedaluwarsa.')}</ErrorBox>}
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field id="email" label={t('Email kampus')} type="email" autoComplete="username" placeholder={t('nama@student.unpam.ac.id')} value={email} onChange={(e) => setEmail(e.target.value)} required />
        <div className="flex flex-col gap-1.5">
          <Field id="password" label={t('Kata sandi')} type={show ? 'text' : 'password'} autoComplete="current-password" placeholder={t('Masukkan kata sandi')} value={password} onChange={(e) => setPassword(e.target.value)} required />
          <div className="flex items-center justify-between text-[13px]">
            <label className="flex cursor-pointer items-center gap-2 font-semibold text-fg-muted">
              <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="h-4 w-4" />
              {t('Tampilkan kata sandi')}
            </label>
            <Link to="/lupa-password" className="font-bold text-brand-blue no-underline">
              {t('Lupa kata sandi?')}
            </Link>
          </div>
        </div>
        <PrimaryButton disabled={busy}>{busy ? t('Memeriksa...') : t('Masuk')}</PrimaryButton>
      </form>
      {pesanG && <div role="status" className="rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{pesanG && t(pesanG)}</div>}
      <GoogleMasuk />
      <p className="text-center text-sm text-fg-muted">
        {t('Belum punya akun?')}{' '}
        <Link to="/daftar" className="font-bold text-brand-blue no-underline">
          {t('Daftar akun')}
        </Link>
      </p>
    </AuthLayout>
  )
}
