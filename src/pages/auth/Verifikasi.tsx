import { useLocation } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import { Heading, MailIcon, NoteBox, OutlineLink, StatusIcon } from '../../components/auth/ui'
import { useBahasa } from '../../lib/bahasa'

export default function Verifikasi() {
  const { t } = useBahasa()
  const email = (useLocation().state as { email?: string } | null)?.email ?? '[nama]@student.unpam.ac.id'
  return (
    <AuthLayout>
      <StatusIcon tone="blue">{MailIcon}</StatusIcon>
      <Heading
        eyebrow={t('PENDAFTARAN BERHASIL')}
        title={t('Cek email kamu')}
        text={`${t('Pendaftaran untuk')} ${email} ${t('sudah tercatat. Jika verifikasi email aktif, buka tautan di email kami lebih dulu.')}`}
      />
      <NoteBox>
        <b className="text-fg">{t('Langkah berikutnya')}</b>
        <br />
        {t('1. Verifikasi email.')}
        <br />
        {t('2. Admin memeriksa peran yang kamu ajukan.')}
        <br />
        {t('3. Kamu bisa masuk setelah akun disetujui.')}
      </NoteBox>
      <OutlineLink to="/masuk">{t('Ke halaman masuk')}</OutlineLink>
    </AuthLayout>
  )
}
