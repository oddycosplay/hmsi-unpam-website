import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, X } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import { ImageIcon } from '../components/icons/ImageIcon'
import { CHANNEL_YOUTUBE, type VideoYoutube } from '../components/VideoHmsi'
import NavigasiHalaman, { PER_HALAMAN, gulirKeAtas } from '../components/NavigasiHalaman'
import { jenisAlbumLabel, type Album, type JenisAlbum, type VideoGaleri } from '../lib/komunitas'
import { BIDANG_BAKU, normKodeBidang, type KodeBidang } from '../lib/types'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

const warna = ['bg-brand-blue', 'bg-brand-red', 'bg-ink']

type Sumber = 'semua' | 'foto' | 'video' | 'tiktok' | 'instagram'

const sumberTab: { id: Sumber; label: string }[] = [
  { id: 'semua', label: 'Semua media' },
  { id: 'foto', label: 'Foto kegiatan' },
  { id: 'video', label: 'Video kegiatan' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'instagram', label: 'Instagram' },
]

const profilSosmed = {
  tiktok: { judul: 'TikTok HMSI UNPAM', akun: '@hmsi_unpam', url: 'https://www.tiktok.com/@hmsi_unpam' },
  instagram: { judul: 'Instagram HMSI UNPAM', akun: '@hmsi_unpam', url: 'https://www.instagram.com/hmsi_unpam' },
}

type ItemGaleri =
  | {
      tipe: 'foto'
      id: string
      nama: string
      namaTampil: string
      bidang: KodeBidang | ''
      jenis: JenisAlbum
      tanggal: string
      sortDate: string
      album: Album
    }
  | {
      tipe: 'video-drive'
      id: string
      nama: string
      namaTampil: string
      bidang: KodeBidang | ''
      jenis: JenisAlbum
      tanggal: string
      sortDate: string
      video: VideoGaleri
    }
  | {
      tipe: 'video-youtube'
      id: string
      nama: string
      namaTampil: string
      bidang: KodeBidang | ''
      tanggal: string
      sortDate: string
      video: VideoYoutube
    }

function formatTanggalIso(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

export default function Galeri() {
  const { t, pilih } = useBahasa()
  const { data: dataAlbum, loading: loadingAlbum, error: errorAlbum } = useApi<Album[]>('/galeri')
  const { data: dataVideoDrive, loading: loadingDrive, error: errorDrive } = useApi<VideoGaleri[]>('/video-galeri')
  const { data: dataVideoYt, loading: loadingYt, error: errorYt } = useApi<VideoYoutube[]>('/video-youtube')

  const [sumber, setSumber] = useState<Sumber>('semua')
  const [bidang, setBidang] = useState<KodeBidang | ''>('')
  const [jenis, setJenis] = useState<JenisAlbum | ''>('')
  const [cari, setCari] = useState('')
  const [tahun, setTahun] = useState('')
  const [halaman, setHalaman] = useState(1)
  const [videoAktif, setVideoAktif] = useState<VideoGaleri | null>(null)
  const daftarRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!videoAktif) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setVideoAktif(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [videoAktif])

  const semuaItem = useMemo<ItemGaleri[]>(() => {
    const itemFoto: ItemGaleri[] = (dataAlbum ?? []).map((a) => ({
      tipe: 'foto',
      id: `foto-${a.id}`,
      nama: a.nama,
      namaTampil: pilih(a.nama, a.namaEn),
      bidang: normKodeBidang(a.bidang),
      jenis: a.jenis,
      tanggal: a.tanggal ?? '',
      sortDate: a.tanggal ?? '',
      album: a,
    }))

    const itemVideoDrive: ItemGaleri[] = (dataVideoDrive ?? []).map((v) => ({
      tipe: 'video-drive',
      id: `drive-${v.id}`,
      nama: v.judul,
      namaTampil: v.judul,
      bidang: normKodeBidang(v.bidang),
      jenis: v.jenis,
      tanggal: v.tanggal ?? '',
      sortDate: v.tanggal ?? '',
      video: v,
    }))

    const itemVideoYt: ItemGaleri[] = (dataVideoYt ?? []).map((v) => ({
      tipe: 'video-youtube',
      id: `yt-${v.id}`,
      nama: v.judul,
      namaTampil: v.judul,
      bidang: normKodeBidang(v.judul),
      tanggal: v.terbit ?? '',
      sortDate: v.terbit ? v.terbit.slice(0, 10) : '',
      video: v,
    }))

    return [...itemFoto, ...itemVideoDrive, ...itemVideoYt].sort((a, b) => b.sortDate.localeCompare(a.sortDate))
  }, [dataAlbum, dataVideoDrive, dataVideoYt, pilih])

  const itemSesuaiSumber = useMemo(() => {
    if (sumber === 'foto') return semuaItem.filter((item) => item.tipe === 'foto')
    if (sumber === 'video') return semuaItem.filter((item) => item.tipe === 'video-drive' || item.tipe === 'video-youtube' || (item.tipe === 'foto' && (item.album.jumlahVideo ?? 0) > 0))
    if (sumber === 'semua') return semuaItem
    return []
  }, [semuaItem, sumber])

  const tahunTersedia = useMemo(
    () =>
      [...new Set(itemSesuaiSumber.map((item) => item.sortDate.slice(0, 4)).filter((th): th is string => /^\d{4}$/.test(th)))]
        .sort()
        .reverse(),
    [itemSesuaiSumber],
  )

  const kataCari = cari.trim().toLowerCase()

  const daftar = useMemo(() => {
    return itemSesuaiSumber.filter((item) => {
      if (bidang && item.bidang !== bidang) return false
      if (tahun && item.sortDate.slice(0, 4) !== tahun) return false
      if (jenis) {
        if (item.tipe === 'foto' || item.tipe === 'video-drive') {
          if (item.jenis !== jenis) return false
        } else {
          const labelKategori = jenisAlbumLabel[jenis].toLowerCase()
          if (!item.nama.toLowerCase().includes(labelKategori)) return false
        }
      }
      if (kataCari) {
        const cocokNama = item.nama.toLowerCase().includes(kataCari) || item.namaTampil.toLowerCase().includes(kataCari)
        const cocokBidang = item.bidang.toLowerCase().includes(kataCari)
        if (!cocokNama && !cocokBidang) return false
      }
      return true
    })
  }, [itemSesuaiSumber, bidang, tahun, jenis, kataCari])

  const jumlahHalaman = Math.max(1, Math.ceil(daftar.length / PER_HALAMAN))
  const halamanAktif = Math.min(halaman, jumlahHalaman)
  const awal = (halamanAktif - 1) * PER_HALAMAN
  const halamanIni = daftar.slice(awal, awal + PER_HALAMAN)

  const adaFilterAktif = Boolean(bidang || tahun || jenis || kataCari)

  function gantiSumber(baru: Sumber) {
    setSumber(baru)
    setHalaman(1)
  }

  function resetFilter() {
    setBidang('')
    setJenis('')
    setTahun('')
    setCari('')
    setHalaman(1)
  }

  function gantiHalaman(baru: number) {
    setHalaman(baru)
    gulirKeAtas(daftarRef.current)
  }

  const sedangMemuat =
    (sumber === 'foto' && loadingAlbum) ||
    (sumber === 'video' && loadingDrive && loadingYt) ||
    (sumber === 'semua' && loadingAlbum && loadingDrive && loadingYt)

  const pesanError =
    sumber === 'foto'
      ? errorAlbum
      : sumber === 'video'
        ? errorDrive && errorYt
          ? errorDrive
          : null
        : errorAlbum && errorDrive && errorYt
          ? errorAlbum
          : null

  const labelItem = sumber === 'foto' ? 'foto kegiatan' : sumber === 'video' ? 'video kegiatan' : 'dokumentasi'

  return (
    <div ref={daftarRef} className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading
        icon={<ImageIcon size={20} />}
        eyebrow={t('GALERI')}
        title={t('Gallery Kami')}
        description={t('Dokumentasi berbagai kegiatan dan aktivitas HMSI UNPAM dalam mengembangkan potensi mahasiswa Sistem Informasi.')}
      />

      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={t('Filter jenis media galeri')}>
        {sumberTab.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={sumber === tab.id}
            onClick={() => gantiSumber(tab.id)}
            className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${
              sumber === tab.id ? 'border-ink bg-ink text-white' : 'border-edge bg-surface text-fg'
            }`}
          >
            {t(tab.label)}
          </button>
        ))}
      </div>

      {(sumber === 'tiktok' || sumber === 'instagram') && (
        <div className="flex flex-col gap-4">
          <a
            href={profilSosmed[sumber].url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex max-w-xl flex-col gap-2 rounded-2xl border border-edge bg-surface p-6 text-fg no-underline hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            <span className="text-[13px] font-bold tracking-wider text-brand-red">{sumber === 'tiktok' ? t('TIKTOK') : t('INSTAGRAM')}</span>
            <span className="font-display text-2xl font-extrabold">{profilSosmed[sumber].judul}</span>
            <span className="text-[15px] text-fg-muted">{t('Akun')}{' '}{profilSosmed[sumber].akun}{t('. Buka profil untuk melihat konten terbaru HMSI UNPAM.')}</span>
            <span className="mt-2 font-bold text-brand-blue">{t('Buka profil')}</span>
          </a>
        </div>
      )}

      {(sumber === 'semua' || sumber === 'foto' || sumber === 'video') && (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1.5 text-sm font-bold">
              {t('Cari kegiatan')}
              <input
                type="search"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value)
                  setHalaman(1)
                }}
                placeholder={t('Nama kegiatan, album, atau video')}
                className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-bold">
              {t('Bidang')}
              <select
                value={bidang}
                onChange={(e) => {
                  setBidang(e.target.value as KodeBidang | '')
                  setHalaman(1)
                }}
                className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                <option value="">{t('Semua bidang')}</option>
                {BIDANG_BAKU.map((b) => (
                  <option key={b.kode} value={b.kode}>
                    {b.singkat} - {t(b.nama)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-bold">
              {t('Kategori kegiatan')}
              <select
                value={jenis}
                onChange={(e) => {
                  setJenis(e.target.value as JenisAlbum | '')
                  setHalaman(1)
                }}
                className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                <option value="">{t('Semua kategori')}</option>
                {(Object.entries(jenisAlbumLabel) as [JenisAlbum, string][]).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {t(lbl)}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-sm font-bold">
              {t('Tahun')}
              <select
                value={tahun}
                onChange={(e) => {
                  setTahun(e.target.value)
                  setHalaman(1)
                }}
                className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px] font-normal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                <option value="">{t('Semua tahun')}</option>
                {tahunTersedia.map((th) => (
                  <option key={th} value={th}>
                    {th}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {adaFilterAktif && (
            <div className="mb-6">
              <button
                type="button"
                onClick={resetFilter}
                className="min-h-11 cursor-pointer rounded-full border border-edge bg-subtle px-4 text-sm font-semibold text-fg hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                {t('Reset filter')}
              </button>
            </div>
          )}

          {sedangMemuat ? (
            <p className="text-fg-muted">{t('Memuat galeri...')}</p>
          ) : pesanError ? (
            <p role="alert" className="text-[#a3162b]">
              {pesanError}
            </p>
          ) : !daftar.length ? (
            <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">
              {adaFilterAktif
                ? t('Tidak ada dokumentasi yang cocok dengan filter yang dipilih.')
                : t('Belum ada dokumentasi yang dipublikasikan.')}
            </p>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {halamanIni.map((item, i) =>
                  item.tipe === 'foto' ? (
                    <Link
                      key={item.id}
                      to={`/galeri/${item.album.id}`}
                      className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-surface text-fg no-underline hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                      <div className="relative h-40 w-full overflow-hidden">
                        {item.album.sampulUrl ? (
                          <img src={item.album.sampulUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <div className={`flex h-full w-full items-center justify-center text-sm text-white ${warna[i % warna.length]}`}>
                            {t('Belum ada foto')}
                          </div>
                        )}
                        <span className="absolute left-3 top-3 rounded-md bg-brand-blue px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
                          {item.album.jumlah === 0 && (item.album.jumlahVideo ?? 0) > 0 ? t('VIDEO') : t('FOTO')}
                        </span>
                        {item.bidang && (
                          <span className="absolute right-3 top-3 rounded-md bg-ink/80 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
                            {item.bidang}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 p-4">
                        <span className="font-bold leading-snug">{item.namaTampil}</span>
                        <span className="text-[13px] text-fg-muted">
                          {t(jenisAlbumLabel[item.album.jenis])}
                          {item.album.tanggal ? ` · ${fmtTanggal(item.album.tanggal)}` : ''} · {item.album.jumlah}{' '}{t('foto')}
                          {(item.album.jumlahVideo ?? 0) > 0 ? ` · ${item.album.jumlahVideo} ${t('video')}` : ''}
                        </span>
                      </div>
                    </Link>
                  ) : item.tipe === 'video-drive' ? (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setVideoAktif(item.video)}
                      className="flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-edge bg-surface text-left text-fg hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                      <div className="relative h-40 w-full overflow-hidden bg-ink">
                        <img
                          src={item.video.thumbnailUrl}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none'
                          }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-ink/25">
                          <span className="flex size-11 items-center justify-center rounded-full bg-brand-red text-white shadow-sm">
                            <Play size={18} className="ml-0.5 fill-current" aria-hidden="true" />
                          </span>
                        </span>
                        <span className="absolute left-3 top-3 rounded-md bg-brand-red px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
                          {t('VIDEO')}
                        </span>
                        {item.bidang && (
                          <span className="absolute right-3 top-3 rounded-md bg-ink/80 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
                            {item.bidang}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 p-4">
                        <span className="font-bold leading-snug">{item.namaTampil}</span>
                        <span className="text-[13px] text-fg-muted">
                          {t(jenisAlbumLabel[item.video.jenis])}
                          {item.video.tanggal ? ` · ${fmtTanggal(item.video.tanggal)}` : ''}{' '}
                          {item.video.videoUrl ? t('· Video') : t('· Google Drive')}
                        </span>
                      </div>
                    </button>
                  ) : (
                    <a
                      key={item.id}
                      href={`https://www.youtube.com/watch?v=${item.video.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-surface text-fg no-underline hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                      <div className="relative h-40 w-full overflow-hidden bg-ink">
                        <img
                          src={`https://i.ytimg.com/vi/${item.video.id}/hqdefault.jpg`}
                          alt=""
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-3 top-3 rounded-md bg-brand-red px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
                          {t('VIDEO')}
                        </span>
                        {item.bidang && (
                          <span className="absolute right-3 top-3 rounded-md bg-ink/80 px-2 py-0.5 text-[11px] font-bold tracking-wider text-white">
                            {item.bidang}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 p-4">
                        <span className="font-bold leading-snug">{item.namaTampil}</span>
                        <span className="text-[13px] text-fg-muted">
                          {t('YouTube')}{item.video.terbit ? ` · ${formatTanggalIso(item.video.terbit)}` : ''}
                        </span>
                      </div>
                    </a>
                  ),
                )}
              </div>

              <p className="mt-6 text-center text-sm text-fg-muted">
                {t('Menampilkan')}{' '}{awal + 1}–{awal + halamanIni.length}{' '}{t('dari')}{' '}{daftar.length} {t(labelItem)}
              </p>
              <NavigasiHalaman
                halaman={halamanAktif}
                jumlahHalaman={jumlahHalaman}
                onGanti={gantiHalaman}
                label={t('Halaman galeri')}
              />

              {sumber === 'video' && (
                <p className="mt-6 text-center text-[15px] text-fg-muted">
                  {t('Video juga tersedia di channel YouTube')}{' '}
                  <a href={CHANNEL_YOUTUBE} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">
                    {t('HMSI UNPAM')}
                  </a>
                  .
                </p>
              )}
            </>
          )}
        </>
      )}

      {videoAktif && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-video-judul"
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/75 p-4"
          onClick={() => setVideoAktif(null)}
        >
          <div
            className="flex w-full max-w-4xl flex-col gap-4 rounded-2xl border border-edge bg-surface p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="modal-video-judul" className="font-display text-lg font-extrabold text-fg sm:text-xl">
                  {videoAktif.judul}
                </h2>
                <p className="text-xs text-fg-muted">
                  {t(jenisAlbumLabel[videoAktif.jenis])}
                  {videoAktif.bidang ? ` · ${videoAktif.bidang}` : ''}
                  {videoAktif.tanggal ? ` · ${fmtTanggal(videoAktif.tanggal)}` : ''}
                </p>
              </div>
              <button
                type="button"
                aria-label={t('Tutup pemutar video')}
                onClick={() => setVideoAktif(null)}
                className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-edge bg-subtle text-fg hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="aspect-video w-full overflow-hidden rounded-xl bg-ink">
              {videoAktif.videoUrl ? (
                <video
                  src={videoAktif.videoUrl}
                  poster={videoAktif.thumbnailUrl || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full"
                />
              ) : (
                <iframe
                  src={videoAktif.embedUrl}
                  title={videoAktif.judul}
                  allow="autoplay; fullscreen"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              )}
            </div>
            {videoAktif.deskripsi && <p className="text-sm text-fg-muted">{videoAktif.deskripsi}</p>}
            <div className="flex flex-wrap items-center justify-end gap-3">
              {videoAktif.driveUrl && (
                <a
                  href={videoAktif.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-xl border border-edge bg-surface px-4 text-sm font-bold text-brand-blue no-underline hover:border-brand-blue"
                >
                  {t('Buka di Google Drive')}
                </a>
              )}
              <button
                type="button"
                onClick={() => setVideoAktif(null)}
                className="min-h-11 cursor-pointer rounded-xl bg-ink px-5 text-sm font-bold text-white"
              >
                {t('Tutup')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
