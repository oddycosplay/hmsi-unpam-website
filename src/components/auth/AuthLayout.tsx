import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useBahasa } from '../../lib/bahasa'

// Halaman masuk dan daftar: satu kolom, fokus ke formulir (catatan pembimbing BRIN).
export default function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useBahasa()
  return (
    <div className="flex min-h-screen flex-col bg-subtle">
      <header className="w-full px-6 pt-6"><div className="mx-auto w-full max-w-md">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg pr-3 text-sm font-bold text-brand-blue no-underline">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          {t('Kembali ke beranda')}
        </Link>
      </div></header>
      <main className="flex flex-1 items-center justify-center px-6 pb-12 pt-4">
        <div className="flex w-full max-w-md flex-col gap-5">
          <div className="flex flex-col items-center gap-3 text-center">
            <img src="/hmsi-logo.png" alt={t('Logo HMSI')} width="88" height="88" className="h-[88px] w-[88px] object-contain" />
            <div className="flex flex-col leading-tight">
              <b className="text-base text-fg">{t('Himpunan Mahasiswa Sistem Informasi')}</b>
              <span className="text-sm text-fg-muted">{t('Universitas Pamulang')}</span>
            </div>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}