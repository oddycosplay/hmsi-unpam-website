import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { kategoriLabel, type Berita } from '../lib/konten'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'
import { usePageMeta } from '../lib/seo'

export default function BeritaBaca() {
  const { t } = useBahasa()
  const { pilih } = useBahasa()
  const { id } = useParams()
  const { data: b, loading, error } = useApi<Berita>(`/berita/${id}`)
  const [sampulPotrait, setSampulPotrait] = useState(false)

  useEffect(() => {
    setSampulPotrait(false)
  }, [id])

  usePageMeta(
    b
      ? {
          title: pilih(b.judul, b.judulEn),
          description: pilih(b.ringkasan || b.isi || '', b.ringkasanEn || b.isiEn || '').slice(0, 160),
          image: b.fotoUrls?.[0],
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'NewsArticle',
            headline: pilih(b.judul, b.judulEn),
            description: pilih(b.ringkasan || '', b.ringkasanEn || ''),
            datePublished: b.terbitAt ?? undefined,
            image: b.fotoUrls?.[0] ? [b.fotoUrls[0]] : undefined,
            author: b.penulis ? { '@type': 'Person', name: b.penulis } : { '@type': 'Organization', name: 'HMSI Universitas Pamulang' },
            publisher: { '@type': 'Organization', name: 'HMSI Universitas Pamulang' },
          },
        }
      : null,
  )

  if (loading) {
    return (
      <div className="mx-auto max-w-[760px] px-5 py-16 md:px-10">
        <p className="text-fg-muted">{t('Memuat berita...')}</p>
      </div>
    )
  }
  if (error || !b) {
    return (
      <div className="mx-auto max-w-[760px] px-5 py-16 md:px-10">
        <Link to="/berita" className="mb-6 inline-flex min-h-11 items-center font-bold text-brand-blue no-underline">
          {t('← Semua berita')}
        </Link>
        <p role="alert" className="text-[#a3162b]">{error || t('Berita tidak ditemukan.')}</p>
      </div>
    )
  }

  const [sampul, ...fotoLain] = b.fotoUrls ?? []
  const fotoBawah = sampulPotrait && sampul ? [sampul, ...fotoLain] : fotoLain

  return (
    <article>
      {sampul && (
        <figure className={sampulPotrait ? 'hidden' : 'm-0'}>
          <img
            src={sampul}
            alt={`${t('Foto sampul')}: ${b.judul}`}
            onLoad={(e) => {
              const img = e.currentTarget
              if (img.naturalHeight > img.naturalWidth) setSampulPotrait(true)
            }}
            className="h-[280px] w-full object-cover md:h-[460px]"
          />
        </figure>
      )}

      <div className="mx-auto max-w-[760px] px-5 pb-16 pt-10 md:px-10">
        <Link to="/berita" className="mb-8 inline-flex min-h-11 items-center font-bold text-brand-blue no-underline">
          {t('← Semua berita')}
        </Link>

        <header className="flex flex-col items-center gap-3 text-center">
          <div className="text-xs font-bold tracking-wider text-brand-blue">
            {t(kategoriLabel[b.kategori]).toUpperCase()}
            {b.terbitAt ? ` · ${fmtTanggal(b.terbitAt)}` : ''}
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">{pilih(b.judul, b.judulEn)}</h1>
          {b.penulis && <p className="text-sm text-fg-muted">{t('Oleh')}{' '}{b.penulis}</p>}
        </header>

        {b.ringkasan && <p className="mt-8 text-justify text-lg font-semibold leading-relaxed">{pilih(b.ringkasan, b.ringkasanEn)}</p>}
        <div className="mt-6 whitespace-pre-line text-justify text-[17px] leading-relaxed">{pilih(b.isi ?? "", b.isiEn)}</div>

        {b.videoId && (
          <div className="mt-12 aspect-video w-full overflow-hidden rounded-2xl border border-edge bg-ink">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${b.videoId}`}
              title={`Video: ${b.judul}`}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        )}

        {b.albumVideos && b.albumVideos.length > 0 && (
          <section aria-labelledby="judul-video-galeri-berita" className="mt-12">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 id="judul-video-galeri-berita" className="font-display text-2xl font-extrabold">
                {t('Video Dokumentasi Galeri')}
              </h2>
              {b.albumId && (
                <Link to={`/galeri/${b.albumId}`} className="text-sm font-bold text-brand-blue no-underline hover:underline">
                  {t('Lihat semua di Galeri →')}
                </Link>
              )}
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {b.albumVideos.map((v) => (
                <article key={v.id} className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-surface">
                  <div className="aspect-video w-full bg-ink">
                    {v.videoUrl ? (
                      <video src={v.videoUrl} poster={v.thumbnailUrl || undefined} controls playsInline className="h-full w-full" />
                    ) : (
                      <iframe
                        src={v.embedUrl}
                        title={v.judul}
                        loading="lazy"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    )}
                  </div>
                  <div className="flex flex-col gap-1 p-4">
                    <h3 className="font-bold leading-snug text-fg">{v.judul}</h3>
                    {v.deskripsi && <p className="text-xs text-fg-muted">{v.deskripsi}</p>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {fotoBawah.length > 0 && (
          <div className="mt-12 flex flex-col gap-6">
            {fotoBawah.map((src, i) => (
              <figure key={src} className="m-0">
                <img
                  src={src}
                  alt={`${t('Foto kegiatan')} ${i + 1}: ${b.judul}`}
                  loading="lazy"
                  className="mx-auto max-h-[680px] w-auto max-w-full rounded-2xl border border-edge object-contain"
                />
              </figure>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
