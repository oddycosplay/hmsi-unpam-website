import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import DaftarModal from '../components/DaftarModal'
import PageBanner from '../components/PageBanner'
import NavigasiHalaman, { gulirKeAtas, PER_HALAMAN } from '../components/NavigasiHalaman'
import PilihTahun, { tahunDari } from '../components/PilihTahun'
import { Modal } from '../components/dashboard/forms'
import { agendaMeta, daftarDiPortal, kuotaPenuh, pendaftaranLabel, type Agenda, type Berita, type Jenis, type Pendaftaran } from '../lib/konten'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

const chip: Record<Pendaftaran, string> = {
  dibuka: 'bg-[#e8eefb] text-blue-900',
  segera: 'bg-[#f1f2f5] text-slate-700',
  direncanakan: 'bg-[#fdecef] text-[#a3162b]',
  ditutup: 'bg-[#f1f2f5] text-slate-700',
}

// Kategori agenda: Workshop berdiri sendiri, sisanya masuk Kegiatan.
type KategoriAgenda = 'semua' | 'kegiatan' | 'workshop'
const kategoriDari = (j: Jenis): Exclude<KategoriAgenda, 'semua'> => (j === 'workshop' ? 'workshop' : 'kegiatan')
const kategoriAgendaLabel: Record<Exclude<KategoriAgenda, 'semua'>, string> = { kegiatan: 'Kegiatan', workshop: 'Workshop' }
const kategoriAgendaWarna: Record<Exclude<KategoriAgenda, 'semua'>, string> = { kegiatan: 'bg-brand-blue', workshop: 'bg-brand-red' }

const tabs = [
  { id: 'mendatang', label: 'Mendatang', path: '/agenda?limit=500' },
  { id: 'selesai', label: 'Selesai', path: '/agenda?waktu=lalu&limit=500' },
] as const

const filters: { id: KategoriAgenda; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'kegiatan', label: 'Kegiatan' },
  { id: 'workshop', label: 'Workshop' },
]

const tombolKelas = 'flex min-h-11 cursor-pointer items-center rounded-[10px] bg-ink px-5 text-sm font-semibold text-white no-underline'

// Tautan pendaftaran luar (mis. UINPAM) dibuka langsung. Pendaftaran di portal membuka formulir.
function TombolDaftar({ a, onPortal }: { a: Agenda; onPortal: () => void }) {
  const { t } = useBahasa()
  if (a.pendaftaran === 'dibuka' && a.linkDaftar) {
    return (
      <a href={a.linkDaftar} target="_blank" rel="noopener noreferrer" className={tombolKelas}>
        {t('Daftar')}
      </a>
    )
  }
  if (daftarDiPortal(a) && !kuotaPenuh(a)) {
    return (
      <button type="button" onClick={onPortal} className={tombolKelas}>
        {t('Daftar')}
      </button>
    )
  }
  return null
}

// Detail kegiatan: poster penuh dan informasi lengkap, dibuka saat kartu diklik.
function DetailAgenda({ a, bisaDaftar, onClose, onPortal }: { a: Agenda; bisaDaftar: boolean; onClose: () => void; onPortal: () => void }) {
  const { t, pilih } = useBahasa()
  const kat = kategoriDari(a.jenis)
  return (
    <Modal title={pilih(a.nama, a.namaEn)} onClose={onClose}>
      <Link to={`/agenda/${a.id}`} className="mb-4 inline-flex min-h-11 items-center font-bold text-brand-blue">{t("Buka halaman lengkap")}</Link>
      {a.posterUrl && <img src={a.posterUrl} alt={`Poster ${pilih(a.nama, a.namaEn)}`} className="max-h-[60vh] w-full rounded-xl bg-subtle object-contain" />}
      <div className="flex flex-col gap-2 text-sm">
        <span className="text-xs font-bold tracking-wider text-brand-blue">
          {t(kategoriAgendaLabel[kat]).toUpperCase()} · {fmtTanggal(a.tanggal)}
          {a.jam ? ` · ${a.jam}` : ''}
        </span>
        <span className="text-fg-muted">{agendaMeta({ ...a, lokasi: pilih(a.lokasi, a.lokasiEn) })}</span>
        {a.deskripsi && <p className="whitespace-pre-line">{pilih(a.deskripsi, a.deskripsiEn)}</p>}
        {a.biaya != null && a.biaya > 0 && (
          <div className="rounded-xl bg-subtle p-3">
            <div className="font-semibold">{t('Biaya Rp')}{' '}{a.biaya.toLocaleString('id-ID')}</div>
            {a.infoBayar && <div className="mt-1 whitespace-pre-line text-fg-muted">{pilih(a.infoBayar, a.infoBayarEn)}</div>}
          </div>
        )}
        {a.kuota != null && a.pendaftaran === 'dibuka' && (
          <span className="font-semibold text-brand-blue">{kuotaPenuh(a) ? t('Kuota penuh') : t('Sisa {sisa} dari {kuota} kursi').replace('{sisa}', String(a.kuota - a.terdaftar)).replace('{kuota}', String(a.kuota))}</span>
        )}
        <span className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${chip[a.pendaftaran]}`}>{t(pendaftaranLabel[a.pendaftaran])}</span>
      </div>
      {bisaDaftar && (
        <div className="flex flex-wrap gap-3">
          <TombolDaftar a={a} onPortal={onPortal} />
        </div>
      )}
    </Modal>
  )
}

export default function AgendaList() {
  const { t, pilih } = useBahasa()
  const [tab, setTab] = useState<(typeof tabs)[number]['id']>('mendatang')
  const [params] = useSearchParams()
  const [kategori, setKategori] = useState<KategoriAgenda>(params.get('kategori') === 'workshop' ? 'workshop' : 'semua')
  const aktif = tabs.find((x) => x.id === tab) ?? tabs[0]
  const { data, loading, error, reload } = useApi<Agenda[]>(aktif.path)
  const [daftar, setDaftar] = useState<Agenda | null>(null)
  const [detail, setDetail] = useState<Agenda | null>(null)
  // Artikel kegiatan yang judulnya diawali nama agenda, untuk tautan "Baca artikel" pada kegiatan yang selesai.
  const { data: berita } = useApi<Berita[]>('/berita?limit=500')
  const artikelUntuk = (nama: string) => (berita ?? []).find((b) => b.judul.toLowerCase().startsWith(nama.toLowerCase()))
  const [cari, setCari] = useState('')
  const [tahun, setTahun] = useState('semua')
  const [hanyaDibuka, setHanyaDibuka] = useState(false)
  const [halaman, setHalaman] = useState(1)
  const daftarRef = useRef<HTMLDivElement>(null)
  const kata = cari.trim().toLowerCase()
  const daftarTahun = [...new Set((data ?? []).map((a) => tahunDari(a.tanggal)).filter(Boolean))].sort().reverse()
  const tahunAktif = tahun === 'semua' || daftarTahun.includes(tahun) ? tahun : 'semua'
  const tampil = (data ?? []).filter(
    (a) =>
      (kategori === 'semua' || kategoriDari(a.jenis) === kategori) &&
      (tahunAktif === 'semua' || tahunDari(a.tanggal) === tahunAktif) &&
      (!hanyaDibuka || a.pendaftaran === 'dibuka') &&
      (agendaMeta(a) + ' ' + a.nama).toLowerCase().includes(kata),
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
      <PageBanner crumb={t("Agenda")} eyebrow={t("AGENDA")} title={t("Kegiatan HMSI")} description={t("Jadwal kegiatan, status pendaftaran, dan kegiatan yang sudah selesai.")} />
      <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
        <div ref={daftarRef} className="mb-8 flex scroll-mt-24 flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <div role="group" aria-label={t("Waktu agenda")} className="flex flex-wrap gap-2">
              {tabs.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  aria-pressed={tab === x.id}
                  onClick={() => {
                    setTab(x.id)
                    setHalaman(1)
                  }}
                  className={`min-h-11 cursor-pointer rounded-full px-4 text-[13px] font-semibold ${tab === x.id ? 'bg-brand-blue text-white' : 'bg-subtle text-slate-700'}`}
                >
                  {t(x.label)}
                </button>
              ))}
            </div>
            <div role="group" aria-label={t("Filter kategori agenda")} className="flex flex-wrap gap-2">
              {filters.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={kategori === f.id}
                  onClick={() => {
                    setKategori(f.id)
                    setHalaman(1)
                  }}
                  className={`min-h-11 cursor-pointer rounded-full px-4 text-[13px] font-semibold ${kategori === f.id ? 'bg-ink text-white' : 'bg-subtle text-slate-700'}`}
                >
                  {t(f.label)}
                </button>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={hanyaDibuka}
              onClick={() => {
                setHanyaDibuka((v) => !v)
                setHalaman(1)
              }}
              className={`min-h-11 cursor-pointer rounded-full px-4 text-[13px] font-semibold ${hanyaDibuka ? 'bg-brand-blue text-white' : 'bg-subtle text-slate-700'}`}
            >
              {t('Pendaftaran dibuka')}
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-w-[260px] flex-col gap-1.5">
              <span className="sr-only">{t("Cari agenda")}</span>
              <input
                type="search"
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value)
                  setHalaman(1)
                }}
                placeholder={t("Cari agenda...")}
                className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
              />
            </label>
            <PilihTahun
              tahun={tahunAktif}
              daftar={daftarTahun}
              onGanti={(t) => {
                setTahun(t)
                setHalaman(1)
              }}
            />
          </div>
        </div>

        {loading ? (
          <p className="text-fg-muted">{t("Memuat agenda...")}</p>
        ) : error ? (
          <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
        ) : !tampil.length ? (
          <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">
            {cari || tahunAktif !== 'semua' || hanyaDibuka || kategori !== 'semua'
              ? t('Tidak ada agenda yang cocok dengan pencarian atau filter ini.')
              : tab === 'mendatang'
                ? t('Belum ada kegiatan yang dijadwalkan.')
                : t('Belum ada kegiatan yang selesai.')}
          </p>
        ) : (
          <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {halamanIni.map((a) => {
              const kat = kategoriDari(a.jenis)
              const artikel = tab === 'selesai' ? artikelUntuk(a.nama) : undefined
              return (
                <article key={a.id} className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-surface">
                  <button
                    type="button"
                    onClick={() => setDetail(a)}
                    aria-label={`${t('Lihat detail')} ${a.nama}`}
                    className="flex flex-1 cursor-pointer flex-col text-left"
                  >
                    {a.posterUrl ? (
                      <img src={a.posterUrl} alt="" className="h-44 w-full bg-subtle object-cover" />
                    ) : (
                      <div className={`flex h-44 items-end p-4 text-sm font-bold tracking-wider text-white ${kategoriAgendaWarna[kat]}`}>
                        {t(kategoriAgendaLabel[kat]).toUpperCase()}
                      </div>
                    )}
                    <div className="flex flex-1 flex-col gap-2 p-5">
                      <span className="text-xs font-bold tracking-wider text-brand-blue">
                        {t(kategoriAgendaLabel[kat]).toUpperCase()} · {fmtTanggal(a.tanggal)}
                        {a.jam ? ` · ${a.jam}` : ''}
                      </span>
                      <span className="text-[19px] font-bold leading-snug">{pilih(a.nama, a.namaEn)}</span>
                      <span className="text-sm text-fg-muted">{agendaMeta({ ...a, lokasi: pilih(a.lokasi, a.lokasiEn) })}</span>
                      {a.biaya != null && a.biaya > 0 && <span className="text-sm font-semibold">{t('Biaya Rp')}{' '}{a.biaya.toLocaleString('id-ID')}</span>}
                      {a.kuota != null && a.pendaftaran === 'dibuka' && (
                        <span className="text-sm font-semibold text-brand-blue">
                          {kuotaPenuh(a) ? t('Kuota penuh') : t('Sisa {sisa} dari {kuota} kursi').replace('{sisa}', String(a.kuota - a.terdaftar)).replace('{kuota}', String(a.kuota))}
                        </span>
                      )}
                      <span className={`mt-1 w-fit rounded-full px-3 py-1 text-xs font-bold ${chip[a.pendaftaran]}`}>{t(pendaftaranLabel[a.pendaftaran])}</span>
                    </div>
                  </button>
                  {(tab === 'mendatang' || artikel) && (
                    <div className="flex flex-wrap items-center gap-3 px-5 pb-5">
                      {tab === 'mendatang' && <TombolDaftar a={a} onPortal={() => setDaftar(a)} />}
                      {artikel && (
                        <Link to={`/berita/${artikel.id}`} className="flex min-h-11 items-center font-bold text-brand-blue no-underline">
                          {t('Baca artikel →')}
                        </Link>
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
          <p className="mt-6 text-center text-sm text-fg-muted">
            {t('Menampilkan')}{' '}{awal + 1}–{awal + halamanIni.length}{' '}{t('dari')}{' '}{tampil.length}{' '}{t('agenda')}
          </p>
          <NavigasiHalaman halaman={halamanAktif} jumlahHalaman={jumlahHalaman} onGanti={gantiHalaman} label={t("Halaman agenda")} />
          </>
        )}
      </div>
      {detail && (
        <DetailAgenda
          a={detail}
          bisaDaftar={tab === 'mendatang'}
          onClose={() => setDetail(null)}
          onPortal={() => {
            setDaftar(detail)
            setDetail(null)
          }}
        />
      )}
      {daftar && <DaftarModal agenda={daftar} onClose={() => setDaftar(null)} onDone={reload} />}
    </>
  )
}
