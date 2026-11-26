import { Link } from 'react-router-dom'
import { useBahasa } from '../lib/bahasa'

export function Breadcrumb({ crumb, gelap = false }: { crumb: string; gelap?: boolean }) {
  const { t } = useBahasa()
  const warna = gelap ? 'text-slate-300' : 'text-fg-muted'
  return (
    <nav aria-label={t('Lokasi halaman')} className={`mb-3 text-[13px] ${warna}`}>
      <Link to="/" className={warna}>
        {t('Beranda')}
      </Link>{' '}
      / <span aria-current="page">{crumb}</span>
    </nav>
  )
}

type Props = { crumb: string; eyebrow: string; title: string; description?: string; gelap?: boolean }

// gelap: banner berlatar hitam, dipakai halaman submenu Pemilihan.
export default function PageBanner({ crumb, eyebrow, title, description, gelap = false }: Props) {
  return (
    <section className={gelap ? 'bg-ink text-white' : 'border-b border-edge bg-subtle'}>
      <div className="mx-auto max-w-[1280px] px-5 py-14 md:px-10">
        <Breadcrumb crumb={crumb} gelap={gelap} />
        <div className={`text-[13px] font-bold tracking-[0.1em] ${gelap ? 'text-[#ff8a98]' : 'text-brand-red'}`}>{eyebrow}</div>
        <h1 className="mt-1 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-[52px]">{title}</h1>
        {description && <p className={`mt-3 max-w-[620px] text-lg ${gelap ? 'text-slate-300' : 'text-fg-muted'}`}>{description}</p>}
      </div>
    </section>
  )
}
