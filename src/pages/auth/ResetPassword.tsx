import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import { CheckIcon, ErrorBox, Field, Heading, NoteBox, PrimaryButton, StatusIcon } from '../../components/auth/ui'
import { useAuth } from '../../lib/auth'
import { useBahasa } from '../../lib/bahasa'

export default function ResetPassword() {
  const { t } = useBahasa()
  const { resetPassword } = useAuth()
  const [params] = useSearchParams()
  const [password, setPassword] = useState('')
  const [ulang, setUlang] = useState('')
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)

  const okLen = password.length >= 8
  const okMix = /[A-Za-z]/.test(password) && /\d/.test(password)
  const okSame = password.length > 0 && password === ulang

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!okLen || !okMix || !okSame) return setError(t('Lengkapi semua syarat kata sandi.'))
    setBusy(true)
    const res = await resetPassword(params.get('token') ?? '', password)
    setBusy(false)
    if (res.error) setError(res.error)
    else setDone(true)
  }

  if (done) {
    return (
      <AuthLayout>
        <StatusIcon tone="green">{CheckIcon}</StatusIcon>
        <Heading eyebrow={t('SELESAI')} title={t('Kata sandi berhasil diubah')} text={t('Masuk lagi dengan kata sandi baru.')} />
        <Link to="/masuk" className="flex min-h-12 items-center justify-center rounded-xl bg-brand-blue font-bold text-white no-underline">
          {t('Masuk sekarang')}
        </Link>
      </AuthLayout>
    )
  }

  const Req = ({ ok, children }: { ok: boolean; children: string }) => (
    <div className="flex items-center gap-2.5 text-sm">
      <span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${ok ? 'bg-[#e4f4ea] text-[#14532d]' : 'bg-line text-[#9aa1b0]'}`}>✓</span>
      {children}
    </div>
  )

  return (
    <AuthLayout>
      <Heading eyebrow={t('ATUR ULANG')} title={t('Buat kata sandi baru')} text={t('Pilih kata sandi yang belum pernah kamu pakai di portal ini.')} />
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field id="baru" label={t('Kata sandi baru')} type="password" autoComplete="new-password" placeholder={t('Minimal 8 karakter')} value={password} onChange={(e) => setPassword(e.target.value)} />
        <Field id="ulang" label={t('Ulangi kata sandi baru')} type="password" autoComplete="new-password" placeholder={t('Ketik ulang kata sandi')} value={ulang} onChange={(e) => setUlang(e.target.value)} />
        <NoteBox>
          <div className="flex flex-col gap-1.5">
            <Req ok={okLen}>{t('Minimal 8 karakter')}</Req>
            <Req ok={okMix}>{t('Mengandung huruf dan angka')}</Req>
            <Req ok={okSame}>{t('Kedua kolom sama')}</Req>
          </div>
        </NoteBox>
        <PrimaryButton disabled={busy}>{busy ? t('Menyimpan...') : t('Simpan kata sandi baru')}</PrimaryButton>
      </form>
    </AuthLayout>
  )
}
