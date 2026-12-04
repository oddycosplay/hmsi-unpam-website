import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Modal } from '../components/dashboard/forms'
import { jenisAlbumLabel, type AlbumDetail, type VideoGaleri } from '../lib/komunitas'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'
import { usePageMeta } from '../lib/seo'

export default function GaleriAlbum() {
  const { t } = useBahasa()
  const { pilih } = useBahasa()
  const { id } = useParams()
  const { data, loading, error } = useApi<AlbumDetail>(`/galeri/${id}`)

  usePageMeta(
    data
      ? {
          title: pilih(data.nama, data.namaEn),
          description: data.deskripsi || `Galeri foto kegiatan ${pilih(data.nama, data.namaEn)} HMSI Universitas Pamulang.`,
          image: data.foto?.[0]?.url,
        }
      : null,
  )
  // Indeks foto yang sedang diperbesar; null berarti tidak ada yang dibuka.
  const [besar, setBesar] = useState<number | null>(null)
  const fotoBesar = data && besar !== null ? data.foto[besar] : undefined
  const [videoAktif, setVideoAktif] = useState<VideoGaleri | null>(null)
  const daftarVideo = data?.video ?? []

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <Link to="/galeri" className="font-bold text-brand-blue">{t('← Kembali ke galeri')}</Link>
      {loading ? (
        <p className="mt-6 text-fg-muted">{t('Memuat album...')}</p>
      ) : error || !data ? (
        <p role="alert" className="mt-6 text-[#a3162b]">{error || t('Album tidak ditemukan.')}</p>
      ) : (
        <>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight md:text-[40px]">{pilih(data.nama, data.namaEn)}</h1>
          <p className="mt-2 text-sm text-fg-muted">
            {t(jenisAlbumLabel[data.jenis])}
            {data.tanggal ? ` · ${fmtTanggal(data.tanggal)}` : ''} · {data.foto.length}{' '}{t('foto')}
            {daftarVideo.length > 0 ? ` · ${daftarVideo.length} ${t('video')}` : ''}
          </p>
          {data.deskripsi && <p className="mt-3 max-w-2xl text-fg-muted">{data.deskripsi}</p>}
          {!data.foto.length && !daftarVideo.length ? (
            <p className="mt-8 rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Album ini belum berisi foto atau video.')}</p>
          ) : data.foto.length > 0 ? (
            <ul className="mt-8 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
              {data.foto.map((f, i) => (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => setBesar(i)}
                    className="group block w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-ink bg-surface p-0 shadow-[6px_6px_0_0_#0f172a] transition duration-300 ease-out hover:-translate-y-1"
                    aria-label={`${t('Perbesar foto')} ${i + 1}${f.keterangan ? `: ${f.keterangan}` : ''}`}
                  >
                    <img
                      src={f.url}
                      alt={f.keterangan || `${t('Foto')} ${i + 1} ${t('dari')} ${data.nama}`}
                      loading="lazy"
                      className="h-64 w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                    />
                  </button>
                  {f.keterangan && <p className="mt-2 text-[13px] font-semibold text-fg">{f.keterangan}</p>}
                </li>
              ))}
            </ul>
          ) : null}
          {daftarVideo.length > 0 && (
            <section aria-labelledby="judul-video-album" className="mt-10">
              <h2 id="judul-video-album" className="font-display text-2xl font-extrabold">{t('Video')}</h2>
              <ul className="mt-5 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
                {daftarVideo.map((v) => (
                  <li key={v.id}>
                    <button
                      type="button"
                      onClick={() => setVideoAktif(v)}
                      aria-label={`${t('Putar video')}: ${v.judul}`}
                      className="group block w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-ink bg-surface p-0 text-left shadow-[6px_6px_0_0_#0f172a]"
                    >
                      <img src={v.thumbnailUrl} alt="" loading="lazy" className="aspect-video w-full bg-ink object-cover" />
                      <span className="block p-4 font-bold leading-snug">{v.judul}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
      {fotoBesar && data && (
        <Modal title={t('Foto kegiatan')} onClose={() => setBesar(null)}>
          {/* Gaya kartu yang sama dengan kartu album: gambar di atas, judul dan keterangan di bawah. */}
          <div className="overflow-hidden rounded-2xl border border-edge bg-surface">
            <img src={fotoBesar.url} alt={fotoBesar.keterangan || `${t('Foto dari')} ${data.nama}`} className="max-h-[60vh] w-full object-contain bg-[#0f172a]" />
            <div className="flex flex-col gap-1 p-4">
              <span className="font-bold leading-snug">{fotoBesar.keterangan || pilih(data.nama, data.namaEn)}</span>
              <span className="text-[13px] text-fg-muted">
                {pilih(data.nama, data.namaEn)} · {t(jenisAlbumLabel[data.jenis])}
                {data.tanggal ? ` · ${fmtTanggal(data.tanggal)}` : ''}{' '}{t('· Foto')}{' '}{(besar ?? 0) + 1}{' '}{t('dari')}{' '}{data.foto.length}
              </span>
            </div>
          </div>
        </Modal>
      )}
      {videoAktif && (
        <Modal title={videoAktif.judul} onClose={() => setVideoAktif(null)}>
          <div className="aspect-video w-full overflow-hidden rounded-xl bg-ink">
            <iframe src={videoAktif.embedUrl} title={videoAktif.judul} allow="autoplay; fullscreen" allowFullScreen className="h-full w-full border-0" />
          </div>
          {videoAktif.deskripsi && <p className="mt-3 text-sm text-fg-muted">{videoAktif.deskripsi}</p>}
          <a href={videoAktif.driveUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm font-bold text-brand-blue">{t('Buka di Google Drive')}</a>
        </Modal>
      )}
    </div>
  )
}
