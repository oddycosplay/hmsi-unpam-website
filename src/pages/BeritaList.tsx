import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import PageBanner from '../components/PageBanner'
import { kategoriLabel, kategoriWarna, type Berita, type Kategori } from '../lib/konten'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import VideoHmsi from '../components/VideoHmsi'
import NavigasiHalaman, { gulirKeAtas, PER_HALAMAN } from '../components/NavigasiHalaman'
import PilihTahun, { tahunDari } from '../components/PilihTahun'
import { useBahasa } from '../lib/bahasa'

const filters: { id: Kategori | 'semua' | 'video'; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'kegiatan', label: 'Kegiatan' },
  { id: 'prestasi', label: 'Prestasi' },
  { id: 'pengumuman', label: 'Pengumuman' },
  { id: 'video', label: 'Video' },
]

export default function BeritaList() {
  const { pilih } = useBahasa()
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Berita[]>('/berita?limit=500')
  const [kategori, setKategori] = useState<Kategori | 'semua' | 'video'>('semua')
  const [cari, setCari] = useState('')
  const [tahun, setTahun] = useState('semua')
  const [halaman, setHalaman] = useState(1)
  const daftarRef = useRef<HTMLDivElement>(null)
  const kata = cari.trim().toLowerCase()
  const daftarTahun = [...new Set((data ?? []).map((b) => tahunDari(b.terbitAt)).filter(Boolean))].sort().reverse()
  const tampil = (data ?? []).filter(
    (b) =>
      (kategori === 'semua' || b.kategori === kategori) &&
      (tahun === 'semua' || tahunDari(b.terbitAt) === tahun) &&
      b.judul.toLowerCase().includes(kata),
  )
  const jumlahHalaman = Math.max(1, Math.ceil(tampil.length / PER_HALAMAN))
  const halamanAktif = Math.min(halaman, jumlahHalaman)
  const awal = (halamanAktif - 1) * PER_HALAMAN
  const halamanIni = tampil.slice(awal, awal + PER_HALAMAN)
  const gantiHalaman = (h: number) => {
    setHalaman(h)
    gulirKeAtas(daftarRef.current)
  }

  return (
    <>
      <PageBanner crumb={t("Berita")} eyebrow={t("BERITA")} title={t("Kabar terbaru dari HMSI")} description={t("Berita kegiatan, prestasi, dan pengumuman organisasi yang ditulis sebagai dokumentasi.")} />
      <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
        <div ref={daftarRef} className="mb-8 flex scroll-mt-24 flex-wrap items-center justify-between gap-3">
          <div role="group" aria-label={t("Filter kategori")} className="flex flex-wrap gap-2">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={kategori === f.id}
                onClick={() => {
                  setKategori(f.id)
                  setHalaman(1)
                }}
                className={`min-h-11 cursor-pointer rounded-full border px-4 text-[13px] font-semibold ${
                  kategori === f.id
                    ? 'border-ink bg-ink text-white dark:border-brand-blue dark:bg-brand-blue'
                    : 'border-edge bg-subtle text-fg hover:border-brand-blue'
                }`}
              >
                {t(f.label)}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-w-[260px] flex-col gap-1.5">
              <span className="sr-only">{t("Cari berita")}</span>
              <input
                type="search"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value)
                  setHalaman(1)
                }}
                placeholder={t("Cari berita...")}
                className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
              />
            </label>
            {kategori !== 'video' && (
              <PilihTahun
                tahun={tahun}
                daftar={daftarTahun}
                onGanti={(t) => {
                  setTahun(t)
                  setHalaman(1)
                }}
              />
            )}
          </div>
        </div>

        {kategori === 'video' ? (
          <VideoHmsi cari={cari} />
        ) : loading ? (
          <p className="text-fg-muted">{t("Memuat berita...")}</p>
        ) : error ? (
          <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
        ) : !data?.length ? (
          <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t("Belum ada berita yang diterbitkan.")}</p>
        ) : !tampil.length ? (
          <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t("Tidak ada berita yang cocok dengan pencarian atau kategori ini.")}</p>
        ) : (
          <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {halamanIni.map((b) => (
              <Link key={b.id} to={`/berita/${b.id}`} className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-surface text-fg no-underline hover:border-brand-blue">
                <div className={`relative flex h-44 items-end overflow-hidden p-4 text-sm font-bold tracking-wider text-white ${kategoriWarna[b.kategori]}`}>
                  {b.sampulUrl && <img src={b.sampulUrl} alt="" className="absolute inset-0 h-full w-full object-cover object-top" loading="lazy" />}
                  {b.sampulUrl && <span className="absolute inset-0 bg-ink/35" aria-hidden="true" />}
                  <span className="relative">{t(kategoriLabel[b.kategori]).toUpperCase()}</span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <span className="text-xs font-bold tracking-wider text-brand-blue">
                    {t(kategoriLabel[b.kategori]).toUpperCase()} · {b.terbitAt ? fmtTanggal(b.terbitAt) : ''}
                  </span>
                  <h2 className="text-[19px] font-bold leading-snug">{pilih(b.judul, b.judulEn)}</h2>
                  {b.ringkasan && <p className="line-clamp-2 text-sm text-fg-muted">{pilih(b.ringkasan, b.ringkasanEn)}</p>}
                  <span className="mt-auto pt-2 text-sm font-bold text-brand-blue">{t("Baca selengkapnya")}</span>
                </div>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-fg-muted">
            {t('Menampilkan')}{' '}{awal + 1}–{awal + halamanIni.length}{' '}{t('dari')}{' '}{tampil.length}{' '}{t('berita')}
          </p>
          <NavigasiHalaman halaman={halamanAktif} jumlahHalaman={jumlahHalaman} onGanti={gantiHalaman} label={t("Halaman berita")} />
          </>
        )}
      </div>
    </>
  )
}
