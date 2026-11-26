import { useEffect, useState } from 'react'
import DaftarModal from '../components/DaftarModal'
import { Link, useParams } from 'react-router-dom'
import { agendaMeta, daftarDiPortal, kuotaPenuh, pendaftaranLabel, type Agenda } from '../lib/konten'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'
import { usePageMeta } from '../lib/seo'

// Hitung mundur ke waktu acara (zona WIB), dihitung ulang tiap detik.
function hitungMundur(tanggal: string, jam?: string) {
  const target = new Date(`${tanggal}T${jam ?? '00:00'}:00+07:00`).getTime()
  const selisih = Math.max(0, target - Date.now())
  return {
    hari: Math.floor(selisih / 86400000),
    jam: Math.floor((selisih % 86400000) / 3600000),
    menit: Math.floor((selisih % 3600000) / 60000),
    detik: Math.floor((selisih % 60000) / 1000),
    sudahLewat: target <= Date.now(),
  }
}

function Hitungan({ tanggal, jam }: { tanggal: string; jam?: string }) {
  const { t } = useBahasa()
  const [sekarang, setSekarang] = useState(() => hitungMundur(tanggal, jam))
  useEffect(() => {
    const id = window.setInterval(() => setSekarang(hitungMundur(tanggal, jam)), 1000)
    return () => window.clearInterval(id)
  }, [tanggal, jam])
  if (sekarang.sudahLewat) return <p className="font-semibold text-fg-muted">{t('Acara ini sudah berlangsung.')}</p>
  const kotak = [
    ['Hari', sekarang.hari],
    ['Jam', sekarang.jam],
    ['Menit', sekarang.menit],
    ['Detik', sekarang.detik],
  ] as const
  return (
    <ul className="grid max-w-md grid-cols-4 gap-3" aria-label={t('Hitung mundur ke acara')}>
      {kotak.map(([label, nilai]) => (
        <li key={label} className="flex flex-col items-center rounded-xl bg-[#f1f2f5] py-3">
          <span className="font-display text-2xl font-extrabold tabular-nums">{String(nilai).padStart(2, '0')}</span>
          <span className="text-xs text-fg-muted">{label}</span>
        </li>
      ))}
    </ul>
  )
}

// Halaman detail satu agenda: poster, jadwal, hitung mundur, dan deskripsi.
export default function AgendaDetail() {
  const { t } = useBahasa()
  const { id } = useParams()
  const { pilih } = useBahasa()
  const { data, loading, error, reload } = useApi<Agenda>(`/agenda/${id}`)
  const [daftar, setDaftar] = useState(false)

  usePageMeta(
    data
      ? {
          title: pilih(data.nama, data.namaEn),
          description: pilih(data.deskripsi || '', data.deskripsiEn || '').slice(0, 160),
          image: data.posterUrl,
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'Event',
            name: pilih(data.nama, data.namaEn),
            description: pilih(data.deskripsi || '', data.deskripsiEn || ''),
            startDate: data.tanggal ? `${data.tanggal}T${data.jam ?? '08:00'}:00+07:00` : undefined,
            location: data.lokasi ? { '@type': 'Place', name: data.lokasi } : undefined,
            organizer: { '@type': 'Organization', name: 'HMSI Universitas Pamulang' },
          },
        }
      : null,
  )

  if (loading) return <p className="mx-auto max-w-[1100px] px-5 py-16 text-fg-muted">{t('Memuat agenda...')}</p>
  if (error || !data) {
    return (
      <div className="mx-auto max-w-[1100px] px-5 py-16">
        <p role="alert" className="text-[#a3162b]">{t('Agenda tidak ditemukan.')}</p>
        <Link to="/agenda" className="font-bold text-brand-blue">{t('Kembali ke daftar agenda')}</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-16 md:px-10">
      <Link to="/agenda" className="inline-flex min-h-11 items-center font-bold text-brand-blue">{t('← Kembali ke daftar agenda')}</Link>
      <div className="mt-6 grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        {data.posterUrl ? (
          <img src={data.posterUrl} alt={`Poster ${data.nama}`} className="w-full rounded-2xl bg-subtle object-contain" />
        ) : (
          <div className="flex aspect-[4/5] items-center justify-center rounded-2xl bg-subtle text-fg-muted">{t('Belum ada poster')}</div>
        )}
        <div className="flex flex-col gap-5">
          <span className="text-[13px] font-bold tracking-wider text-brand-red">{t(pendaftaranLabel[data.pendaftaran])}</span>
          <h1 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">{pilih(data.nama, data.namaEn)}</h1>
          <p className="text-fg-muted">{fmtTanggal(data.tanggal)} · {agendaMeta({ ...data, lokasi: pilih(data.lokasi, data.lokasiEn) })}</p>
          {data.biaya ? <p className="font-semibold">{t('Biaya: Rp')}{data.biaya.toLocaleString('id-ID')}</p> : null}
          <Hitungan tanggal={data.tanggal} jam={data.jam} />
          {data.deskripsi && <p className="whitespace-pre-line leading-relaxed text-[#4A5160]">{pilih(data.deskripsi, data.deskripsiEn)}</p>}
          {data.infoBayar && <p className="whitespace-pre-line text-sm text-fg-muted">{pilih(data.infoBayar ?? '', data.infoBayarEn)}</p>}
          {daftarDiPortal(data) ? (
            kuotaPenuh(data) ? (
              <p className="font-semibold text-[#a3162b]">{t('Kuota pendaftaran sudah penuh.')}</p>
            ) : (
              <button type="button" onClick={() => setDaftar(true)} className="min-h-12 w-fit cursor-pointer rounded-xl bg-brand-red px-6 font-bold text-white">{t('Daftar sekarang')}</button>
            )
          ) : data.linkDaftar ? (
            <a href={data.linkDaftar} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 w-fit items-center rounded-xl bg-brand-red px-6 font-bold text-white no-underline">{t('Daftar sekarang')}</a>
          ) : null}
        </div>
      </div>
      {daftar && <DaftarModal agenda={data} onClose={() => setDaftar(false)} onDone={reload} />}
    </div>
  )
}
