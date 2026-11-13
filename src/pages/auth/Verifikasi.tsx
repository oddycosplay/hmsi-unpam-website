import { useLocation } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import { Heading, MailIcon, NoteBox, OutlineLink, StatusIcon } from '../../components/auth/ui'

export default function Verifikasi() {
  const email = (useLocation().state as { email?: string } | null)?.email ?? '[nama]@student.unpam.ac.id'
  return (
    <AuthLayout>
      <StatusIcon tone="blue">{MailIcon}</StatusIcon>
      <Heading
        eyebrow="PENDAFTARAN BERHASIL"
        title="Cek email kamu"
        text={`Pendaftaran untuk ${email} sudah tercatat. Jika verifikasi email aktif, buka tautan di email kami lebih dulu.`}
      />
      <NoteBox>
        <b className="text-ink">Langkah berikutnya</b>
        <br />
        1. Verifikasi email.
        <br />
        2. Admin memeriksa peran yang kamu ajukan.
        <br />
        3. Kamu bisa masuk setelah akun disetujui.
      </NoteBox>
      <OutlineLink to="/masuk">Ke halaman masuk</OutlineLink>
    </AuthLayout>
  )
}
