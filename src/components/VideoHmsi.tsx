import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

export type VideoYoutube = { id: string; judul: string; terbit: string }

export const CHANNEL_YOUTUBE = 'https://www.youtube.com/@hmsi_unpam'

// Daftar video dari channel YouTube HMSI UNPAM. Klik kartu membuka video di YouTube.
export default function VideoHmsi({ cari = '' }: { cari?: string }) {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<VideoYoutube[]>('/video-youtube')
  const kata = cari.trim().toLowerCase()
  const daftar = (data ?? []).filter((v) => v.judul.toLowerCase().includes(kata))

  if (loading) return <p className="text-fg-muted">{t('Memuat video...')}</p>
  if (error) return <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
  if (!daftar.length) return <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Belum ada video yang tersedia.')}</p>

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {daftar.map((v) => (
          <a
            key={v.id}
            href={`https://www.youtube.com/watch?v=${v.id}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-surface text-fg no-underline hover:border-brand-blue"
          >
            <div className="relative aspect-video bg-ink">
              <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" />
              <span className="absolute left-4 top-4 rounded-md bg-brand-red px-2.5 py-1 text-xs font-bold tracking-wider text-white">{t('VIDEO')}</span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-5">
              <span className="text-xs font-bold tracking-wider text-brand-blue">{tanggal(v.terbit)}</span>
              <h2 className="text-[17px] font-bold leading-snug">{v.judul}</h2>
            </div>
          </a>
        ))}
      </div>
      <a href={CHANNEL_YOUTUBE} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center font-bold text-brand-blue">
        {t('Lihat semua video di YouTube HMSI UNPAM')}
      </a>
    </div>
  )
}

function tanggal(iso: string) {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}
