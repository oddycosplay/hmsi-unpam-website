import { useEffect, useState } from 'react'
import { useBahasa } from '../../lib/bahasa'

// Tombol login Google. Hanya tampil bila server sudah diatur (GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET).
export default function GoogleMasuk({ label = 'Masuk dengan Google' }: { label?: string }) {
  const [aktif, setAktif] = useState(false)
  const { t } = useBahasa()

  useEffect(() => {
    let batal = false
    fetch('/api/auth/google/status')
      .then((r) => (r.ok ? r.json() : { aktif: false }))
      .then((d: { aktif?: boolean }) => {
        if (!batal) setAktif(Boolean(d.aktif))
      })
      .catch(() => {
        if (!batal) setAktif(false)
      })
    return () => {
      batal = true
    }
  }, [])

  if (!aktif) return null

  return (
    <a
      href="/api/auth/google"
      className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg no-underline"
    >
      {t(label)}
    </a>
  )
}

// Pesan hasil dari halaman callback Google (lewat parameter ?google=...).
export function pesanGoogle(kode: string | null): string {
  switch (kode) {
    case 'menunggu':
      return 'Akun Google kamu sudah tercatat dan menunggu persetujuan super admin.'
    case 'ditolak':
      return 'Pendaftaran akun Google ini ditolak. Hubungi admin HMSI.'
    case 'tidak-aktif':
      return 'Login Google belum diatur di server.'
    case 'gagal':
      return 'Login Google gagal. Coba lagi.'
    default:
      return ''
  }
}
