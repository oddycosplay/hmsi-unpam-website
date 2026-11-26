import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { faseLabel, pendaftaranDibuka, rentang, sisaHariPendaftaran, type HasilPublik, type KetumPublik, type Tahap } from '../../lib/pemilihan'
import { useApi } from '../../lib/useApi'
import { useBahasa } from '../../lib/bahasa'

// Pembeda status pendaftaran: dibuka (merah, aktif) atau belum dibuka (abu).
export function PendaftaranBanner({ daftar }: { daftar: Tahap[] }) {
  const { t } = useBahasa()
  const dibuka = pendaftaranDibuka(daftar)
  const sisa = sisaHariPendaftaran(daftar)
  const hitungMundur =
    sisa == null ? '' : sisa > 0 ? ` ${t('Ditutup dalam')} ${sisa} ${t('hari lagi.')}` : ` ${t('Ditutup hari ini.')}`
  return (
    <p
      role="status"
      className={`mb-6 rounded-2xl border p-4 font-bold ${dibuka ? 'border-brand-red bg-brand-red/10 text-white' : 'border-slate-600 text-slate-300'}`}
    >
      {dibuka ? t('Pendaftaran calon Ketua Umum sudah dibuka.') : t('Pendaftaran calon Ketua Umum belum dibuka.')}
      {dibuka && hitungMundur}
    </p>
  )
}

// Ketua Umum yang sedang menjabat; hanya ditampilkan saat pendaftaran dibuka (dipanggil dari induknya).
export function KetumSaatIni() {
  const { t } = useBahasa()
  const { data, loading } = useApi<KetumPublik | null>('/pemilihan/ketum')
  if (loading) return <p className="text-slate-300">{t('Memuat...')}</p>
  if (!data) return <p className="rounded-2xl border border-dashed border-slate-600 p-5 text-slate-300">{t('Data Ketua Umum saat ini belum diisi pengurus.')}</p>
  const misi = data.misi.split('\n').map((s) => s.trim()).filter(Boolean)
  return (
    <article className="mb-10 grid gap-6 rounded-2xl border border-slate-600 p-5 md:grid-cols-[240px_1fr] md:p-7">
      {data.foto && <img src={data.foto} alt={`Foto ${data.nama}`} className="aspect-[3/4] w-full rounded-xl object-cover" />}
      <div className="flex flex-col gap-4">
        <div>
          <p className="text-[13px] font-bold tracking-[0.1em] text-slate-300">{t('KETUA UMUM SAAT INI')}</p>
          <h3 className="font-display text-3xl font-extrabold">{data.nama}</h3>
          {data.periode && <p className="text-slate-300">{t('Periode')} {data.periode}</p>}
        </div>
        {data.visi && (
          <section>
            <h4 className="font-bold">{t('Visi')}</h4>
            <p className="whitespace-pre-line text-slate-200">{data.visi}</p>
          </section>
        )}
        {misi.length > 0 && (
          <section>
            <h4 className="font-bold">{t('Misi')}</h4>
            <ol className="list-decimal space-y-1 pl-5 text-slate-200">
              {misi.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ol>
          </section>
        )}
      </div>
    </article>
  )
}

// Informasi voting online. Portal tidak melakukan pemungutan suara; jadwal diambil dari tahap yang namanya memuat "voting".
export function VotingOnlinePanel() {
  const { t } = useBahasa()
  const { data } = useApi<Tahap[]>('/pemilihan')
  const jadwal = (data ?? []).filter((x) => /voting|pemungutan/i.test(x.nama))
  return (
    <div className="flex flex-col gap-5">
      <p className="text-fg-muted">
        {t('Voting online dilakukan melalui sistem terpisah yang diumumkan pengurus. Halaman ini hanya menyampaikan jadwal dan tata cara; portal ini tidak menerima suara.')}
      </p>
      {jadwal.length ? (
        <ol className="flex flex-col gap-3">
          {jadwal.map((x) => (
            <li key={x.id} className="rounded-2xl border border-edge p-5">
              <p className="font-bold">{x.nama}</p>
              <p className="text-sm text-fg-muted">{rentang(x)}</p>
              {x.keterangan && <p className="mt-2 text-sm">{x.keterangan}</p>}
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{t('Jadwal voting online belum diumumkan.')}</p>
      )}
      <p className="text-sm text-fg-muted">{t('Tautan voting akan dicantumkan di sini setelah pengurus menetapkannya.')}</p>
    </div>
  )
}

const angka = (n: number | null) => (n == null ? '-' : n.toLocaleString('id-ID'))

// Informasi pemilihan: ketika pendaftaran tutup/belum dibuka, halaman tetap terbuka disertai popup pemberitahuan;
// ketika pendaftaran dibuka, seluruh informasi pendaftaran dan Ketua Umum saat ini langsung tampil.
export function InformasiPemilihanPanel() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Tahap[]>('/pemilihan')
  const [popupBuka, setPopupBuka] = useState(false)
  const sudahTampil = useRef(false)
  const tombolTutup = useRef<HTMLButtonElement>(null)

  const daftar = data ?? []
  const dibuka = pendaftaranDibuka(daftar)
  const tahapDaftar = daftar.filter((x) => /daftar/i.test(x.nama))
  const sudahSelesai = !dibuka && tahapDaftar.length > 0 && tahapDaftar.every((x) => x.fase === 'selesai')

  useEffect(() => {
    if (loading || error || sudahTampil.current) return
    if (!dibuka) {
      sudahTampil.current = true
      setPopupBuka(true)
    }
  }, [loading, error, dibuka])

  useEffect(() => {
    if (!popupBuka) return
    tombolTutup.current?.focus()
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopupBuka(false)
    }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [popupBuka])

  if (loading) return <p className="text-fg-muted">{t('Memuat...')}</p>
  if (error) return <p className="text-fg-muted">{t('Informasi pemilihan belum dapat dimuat.')}</p>

  const judulTutup = sudahSelesai
    ? t('Pendaftaran calon Ketua Umum sudah ditutup')
    : t('Pendaftaran calon Ketua Umum belum dibuka')
  const pesanTutup = sudahSelesai
    ? t('Masa pendaftaran calon Ketua Umum HMSI telah berakhir. Pantau tahapan berikutnya pada halaman Timeline atau Hasil pemilihan.')
    : t('Saat ini pendaftaran calon Ketua Umum HMSI belum dibuka. Informasi lengkap pendaftaran akan tampil otomatis di halaman ini saat pendaftaran dibuka.')

  return (
    <div className="flex flex-col gap-6">
      {dibuka ? (
        <>
          <div role="status" className="rounded-2xl border border-brand-red bg-brand-red/5 p-5">
            <p className="text-xs font-extrabold tracking-[0.1em] text-brand-red uppercase">{t('STATUS PENDAFTARAN')}</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-fg">{t('Pendaftaran calon Ketua Umum sudah dibuka')}</p>
            <p className="mt-1 text-sm text-fg-muted">
              {t('Simak jadwal pendaftaran, persyaratan berkas, serta informasi Ketua Umum saat ini di bawah ini.')}
            </p>
          </div>

          {tahapDaftar.length > 0 && (
            <section className="flex flex-col gap-3" aria-labelledby="info-jadwal-daftar">
              <h2 id="info-jadwal-daftar" className="font-display text-xl font-extrabold text-fg">
                {t('Jadwal dan alur pendaftaran')}
              </h2>
              <ol className="flex flex-col gap-3">
                {tahapDaftar.map((x) => (
                  <li key={x.id} className="rounded-2xl border border-edge bg-surface p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-fg">{x.nama}</span>
                      <span className="rounded-full bg-brand-red/10 px-3 py-1 text-xs font-bold text-brand-red">{t(faseLabel[x.fase])}</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-fg-muted">{t(rentang(x))}</p>
                    {x.keterangan && <p className="mt-2 text-sm text-fg">{x.keterangan}</p>}
                  </li>
                ))}
              </ol>
            </section>
          )}

          <div className="rounded-2xl bg-ink p-6 text-white">
            <KetumSaatIni />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link to="/pemilihan/persyaratan" className="flex flex-col gap-1 rounded-2xl border border-edge bg-surface p-5 text-fg no-underline hover:border-brand-blue">
              <span className="font-bold text-brand-blue">{t('Persyaratan calon Ketua Umum')}</span>
              <span className="text-sm text-fg-muted">{t('Lihat daftar syarat utama dan kelengkapan berkas pendaftaran.')}</span>
            </Link>
            <Link to="/pemilihan/timeline" className="flex flex-col gap-1 rounded-2xl border border-edge bg-surface p-5 text-fg no-underline hover:border-brand-blue">
              <span className="font-bold text-brand-blue">{t('Timeline pemilihan')}</span>
              <span className="text-sm text-fg-muted">{t('Pantau seluruh tahapan dari pendaftaran hingga pengumuman hasil.')}</span>
            </Link>
          </div>
        </>
      ) : (
        <>
          <div role="status" className="rounded-2xl border border-dashed border-edge bg-subtle p-6">
            <p className="text-xs font-extrabold tracking-[0.1em] text-brand-red uppercase">{t('INFORMASI PENDAFTARAN')}</p>
            <p className="mt-1 font-display text-2xl font-extrabold text-fg">{judulTutup}</p>
            <p className="mt-2 text-sm text-fg-muted">{pesanTutup && t(pesanTutup)}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/pemilihan/timeline" className="inline-flex min-h-11 items-center rounded-xl bg-brand-blue px-5 text-sm font-bold text-white no-underline hover:bg-ink">
                {t('Lihat timeline')}
              </Link>
              <Link to="/pemilihan/persyaratan" className="inline-flex min-h-11 items-center rounded-xl border border-edge bg-surface px-5 text-sm font-bold text-fg no-underline hover:border-ink">
                {t('Lihat persyaratan')}
              </Link>
            </div>
          </div>

          {popupBuka && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-5"
              onMouseDown={(e) => e.target === e.currentTarget && setPopupBuka(false)}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="popup-pendaftaran-judul"
                className="relative flex w-full max-w-md flex-col items-center gap-4 rounded-3xl bg-surface p-8 text-center shadow-2xl"
              >
                <button
                  ref={tombolTutup}
                  type="button"
                  aria-label={t('Tutup')}
                  onClick={() => setPopupBuka(false)}
                  className="absolute right-3 top-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-subtle text-fg hover:bg-ink hover:text-white"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
                <span className="inline-flex rounded-full bg-brand-red/10 px-3.5 py-1 text-xs font-extrabold tracking-widest text-brand-red uppercase">
                  {t('PEMILIHAN KETUA UMUM')}
                </span>
                <h2 id="popup-pendaftaran-judul" className="font-display text-2xl font-extrabold leading-tight text-fg">
                  {judulTutup}
                </h2>
                <p className="text-sm leading-relaxed text-fg-muted">{pesanTutup && t(pesanTutup)}</p>
                <div className="mt-2 flex flex-wrap justify-center gap-3">
                  <Link
                    to="/pemilihan/timeline"
                    onClick={() => setPopupBuka(false)}
                    className="inline-flex min-h-11 items-center rounded-xl border border-edge bg-surface px-5 text-sm font-bold text-fg no-underline hover:border-ink"
                  >
                    {t('Lihat timeline')}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setPopupBuka(false)}
                    className="min-h-11 cursor-pointer rounded-xl border-0 bg-brand-blue px-6 text-sm font-bold text-white hover:bg-ink"
                  >
                    {t('Mengerti, tutup')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

// Hasil: ucapan untuk calon terpilih, serta perolehan suara online dan offline.
export function HasilPemilihanPublik() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<HasilPublik>('/pemilihan/hasil')
  if (loading) return <p className="text-fg-muted">{t('Memuat...')}</p>
  if (error || !data) return <p className="text-fg-muted">{t('Hasil belum dapat dimuat.')}</p>
  if (!data.dibuka) {
    return <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{t('Hasil pemilihan belum dapat ditampilkan. Hasil dibuka saat tahap hasil berlangsung.')}</p>
  }
  return (
    <div className="flex flex-col gap-6">
      {data.terpilih ? (
        <div className="rounded-2xl border border-brand-red bg-brand-red/5 p-6">
          <p className="font-display text-2xl font-extrabold">{t('Selamat dan terima kasih!')}</p>
          <p className="mt-2 text-fg">
            {t('Terima kasih kepada seluruh pemilih. Selamat kepada')} <strong>{data.terpilih.nama}</strong> {t('yang terpilih sebagai Calon Ketua Umum.')}
          </p>
        </div>
      ) : (
        <p className="text-fg-muted">{t('Calon terpilih belum ditetapkan.')}</p>
      )}
      {data.items.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <caption className="mb-3 text-left font-bold">{t('Perolehan suara')}</caption>
            <thead>
              <tr className="border-b border-edge text-fg-muted">
                <th scope="col" className="py-2 pr-4 font-bold">{t('Calon')}</th>
                <th scope="col" className="py-2 pr-4 font-bold">{t('Suara online')}</th>
                <th scope="col" className="py-2 pr-4 font-bold">{t('Suara offline')}</th>
                <th scope="col" className="py-2 font-bold">{t('Total')}</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((c) => (
                <tr key={c.id} className="border-b border-[#f1f2f5]">
                  <td className="py-3 pr-4 font-bold">{c.nama}{c.terpilih && <span className="ml-2 text-xs text-brand-red">{t('Terpilih')}</span>}</td>
                  <td className="py-3 pr-4">{angka(c.suaraOnline)}</td>
                  <td className="py-3 pr-4">{angka(c.suaraOffline)}</td>
                  <td className="py-3 font-bold">{angka(c.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
