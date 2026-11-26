import { useRef, useState } from 'react'
import { Award, Building2, CalendarDays, Globe, Eye, Star, User } from 'lucide-react'
import SectionHeading from '../components/SectionHeading'
import NavigasiHalaman, { gulirKeAtas, PER_HALAMAN } from '../components/NavigasiHalaman'
import PilihTahun from '../components/PilihTahun'
import { bentukLabel, jenisPrestasiLabel, kategoriPrestasiLabel, tingkatLabel, type JenisPrestasi, type Prestasi as P } from '../lib/komunitas'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

// Daftar prestasi: 3 kolom x 10 baris per halaman, dengan pencarian, filter jenis dan filter tahun.
export default function Prestasi() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<P[]>('/prestasi')
  const [jenis, setJenis] = useState<JenisPrestasi | ''>('')
  const [cari, setCari] = useState('')
  const [tahun, setTahun] = useState('semua')
  const [halaman, setHalaman] = useState(1)
  const daftarRef = useRef<HTMLDivElement>(null)
  const kata = cari.trim().toLowerCase()
  const daftarTahun = [...new Set((data ?? []).map((p) => String(p.tahun)).filter(Boolean))].sort().reverse()
  const daftar = (data ?? []).filter(
    (p) =>
      (!jenis || p.jenis === jenis) &&
      (tahun === 'semua' || String(p.tahun) === tahun) &&
      `${p.judul} ${p.siapa ?? ''} ${p.penyelenggara ?? ''}`.toLowerCase().includes(kata),
  )
  const jumlahHalaman = Math.max(1, Math.ceil(daftar.length / PER_HALAMAN))
  const halamanAktif = Math.min(halaman, jumlahHalaman)
  const awal = (halamanAktif - 1) * PER_HALAMAN
  const halamanIni = daftar.slice(awal, awal + PER_HALAMAN)
  const gantiHalaman = (h: number) => {
    setHalaman(h)
    gulirKeAtas(daftarRef.current)
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading eyebrow={t('PRESTASI')} title={t('Prestasi mahasiswa dan HMSI')} description={t('Lomba, karya, dan publikasi yang dicatat pengurus.')} />
      <div ref={daftarRef} className="mb-8 flex scroll-mt-24 flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t('Saring jenis prestasi')}>
          {([['', 'Semua'], ...Object.entries(jenisPrestasiLabel)] as [JenisPrestasi | '', string][]).map(([k, nama]) => (
            <button
              key={k || 'semua'}
              type="button"
              aria-pressed={jenis === k}
              onClick={() => {
                setJenis(k)
                setHalaman(1)
              }}
              className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold ${jenis === k ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg'}`}
            >
              {t(nama)}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex min-w-[260px] flex-col gap-1.5">
            <span className="sr-only">{t('Cari prestasi')}</span>
            <input
              type="search"
              value={cari}
              onChange={(e) => {
                setCari(e.target.value)
                setHalaman(1)
              }}
              placeholder={t('Cari prestasi...')}
              className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
            />
          </label>
          <PilihTahun
            tahun={tahun}
            daftar={daftarTahun}
            onGanti={(t) => {
              setTahun(t)
              setHalaman(1)
            }}
          />
        </div>
      </div>
      {loading ? (
        <p className="text-fg-muted">{t('Memuat prestasi...')}</p>
      ) : error ? (
        <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
      ) : !data?.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Belum ada prestasi yang dipublikasikan.')}</p>
      ) : !daftar.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Tidak ada prestasi yang cocok dengan pencarian atau filter ini.')}</p>
      ) : (
        <>
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-label={t('Daftar prestasi')}>
            {halamanIni.map((p) => (
              <li key={p.id} className="flex">
                <KartuPrestasi p={p} />
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center text-sm text-fg-muted">
            {t('Menampilkan')}{' '}{awal + 1}–{awal + halamanIni.length}{' '}{t('dari')}{' '}{daftar.length}{' '}{t('prestasi')}
          </p>
          <NavigasiHalaman halaman={halamanAktif} jumlahHalaman={jumlahHalaman} onGanti={gantiHalaman} label={t('Halaman prestasi')} />
        </>
      )}
    </div>
  )
}

function KartuPrestasi({ p }: { p: P }) {
  const { t } = useBahasa()
  return (
    <article className="flex w-full flex-col overflow-hidden rounded-2xl border border-edge bg-surface">
      <div className="relative h-52 bg-brand-blue">
        {p.fotoUrl && <img src={p.fotoUrl} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />}
        {p.peringkat && (
          <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-brand-red px-3 py-1 text-[13px] font-bold text-white">
            <Award size={14} aria-hidden="true" />
            {p.peringkat}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap gap-2">
          {p.tingkat && <Pill icon={<Globe size={13} aria-hidden="true" />}>{t(tingkatLabel[p.tingkat])}</Pill>}
          {p.bentuk && <Pill icon={<Star size={13} aria-hidden="true" />}>{t(bentukLabel[p.bentuk])}</Pill>}
        </div>
        <h2 className="font-display text-lg font-extrabold leading-snug line-clamp-3">{p.judul}</h2>
        <span className="text-sm text-[#4A5160]">{p.kategori ? t(kategoriPrestasiLabel[p.kategori]) : t(jenisPrestasiLabel[p.jenis])}</span>
        <dl className="mt-auto flex flex-col gap-3 border-t border-edge pt-4 text-sm">
          {p.siapa && <Baris icon={<User size={16} aria-hidden="true" />} label={t('Mahasiswa')} isi={p.siapa} />}
          {p.penyelenggara && <Baris icon={<Building2 size={16} aria-hidden="true" />} label={t('Penyelenggara')} isi={p.penyelenggara} />}
          <Baris icon={<CalendarDays size={16} aria-hidden="true" />} label={t('Tanggal pelaksanaan')} isi={p.tanggal ? fmtTanggal(p.tanggal) : String(p.tahun)} />
        </dl>
        {p.link && (
          <a
            href={p.link}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-edge bg-surface px-4 text-[13px] font-bold text-fg no-underline hover:border-brand-blue hover:text-brand-blue"
          >
            <Eye size={16} aria-hidden="true" />
            {t('Lihat dokumentasi')}
          </a>
        )}
      </div>
    </article>
  )
}

function Pill({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-blue/40 px-2.5 py-0.5 text-[12px] font-bold uppercase tracking-wide text-brand-blue">
      {icon}
      {children}
    </span>
  )
}

function Baris({ icon, label, isi }: { icon: React.ReactNode; label: string; isi: string }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-lg bg-subtle text-brand-blue">{icon}</span>
      <div className="flex min-w-0 flex-col">
        <dt className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4A5160]">{label}</dt>
        <dd className="font-semibold leading-snug text-fg">{isi}</dd>
      </div>
    </div>
  )
}
