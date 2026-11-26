import { Link } from 'react-router-dom'
import { useBahasa } from '../lib/bahasa'
import { usePageMeta } from '../lib/seo'

export default function NotFound() {
  const { t } = useBahasa()
  usePageMeta({
    title: 'Halaman tidak ditemukan (404)',
    description: 'Halaman yang Anda cari tidak tersedia di portal HMSI Universitas Pamulang.',
    noindex: true,
  })

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-[720px] flex-col items-center justify-center px-5 py-20 text-center md:px-10">
      <span className="rounded-full bg-brand-red/10 px-3.5 py-1 text-xs font-bold tracking-widest text-brand-red">
        404 NOT FOUND
      </span>
      <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-fg md:text-5xl">
        {t('Halaman tidak ditemukan')}
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-fg-muted">
        {t('Tautan yang Anda buka mungkin sudah dipindahkan, dihapus, atau alamatnya salah ketik.')}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          to="/"
          className="inline-flex min-h-12 items-center rounded-xl bg-brand-blue px-6 font-bold text-white no-underline hover:opacity-90"
        >
          {t('Kembali ke Beranda')}
        </Link>
        <Link
          to="/berita"
          className="inline-flex min-h-12 items-center rounded-xl border border-edge bg-surface px-6 font-bold text-fg no-underline hover:border-ink"
        >
          {t('Lihat Berita')}
        </Link>
      </div>
    </section>
  )
}
