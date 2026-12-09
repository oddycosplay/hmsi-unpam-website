import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Lock, ShieldCheck, UserCheck, Vote } from 'lucide-react'
import { api } from '../../lib/api'
import { faseLabel, pendaftaranDibuka, rentang, sisaHariPendaftaran, type HasilPublik, type KetumPublik, type Tahap } from '../../lib/pemilihan'
import { useApi } from '../../lib/useApi'
import { useBahasa } from '../../lib/bahasa'

const MENU_PEMILIHAN = [
  {
    to: '/pemilihan/informasi',
    judul: 'Informasi pemilihan',
    deskripsi: 'Status pendaftaran, jadwal pendaftaran, dan informasi Ketua Umum saat ini.',
  },
  {
    to: '/pemilihan/timeline',
    judul: 'Timeline pemilihan',
    deskripsi: 'Pantau seluruh tahapan dari pendaftaran hingga pengumuman hasil.',
  },
  {
    to: '/pemilihan/persyaratan',
    judul: 'Persyaratan calon Ketua Umum',
    deskripsi: 'Lihat daftar syarat utama, kelengkapan berkas, dan pendaftaran Google Form.',
  },
  {
    to: '/pemilihan/voting-online',
    judul: 'Voting online',
    deskripsi: 'Jadwal dan tata cara pemungutan suara calon Ketua Umum.',
  },
  {
    to: '/pemilihan/hasil',
    judul: 'Hasil pemilihan',
    deskripsi: 'Lihat rekap perolehan suara online, offline, dan calon terpilih.',
  },
] as const

// Kartu tautan silang antarhalaman seputar pemilihan (otomatis menyembunyikan halaman yang sedang dibuka).
export function NavigasiPemilihan({ gelap = false }: { gelap?: boolean }) {
  const { t } = useBahasa()
  const { pathname } = useLocation()
  const items = MENU_PEMILIHAN.filter((m) => m.to !== pathname)

  return (
    <nav aria-label={t('Navigasi halaman pemilihan')} className="grid gap-4 sm:grid-cols-2">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className={
            gelap
              ? 'flex flex-col gap-1 rounded-2xl border border-slate-700 bg-slate-900/60 p-5 text-white no-underline hover:border-brand-blue'
              : 'flex flex-col gap-1 rounded-2xl border border-edge bg-surface p-5 text-fg no-underline hover:border-brand-blue'
          }
        >
          <span className={gelap ? 'font-bold text-blue-400' : 'font-bold text-brand-blue dark:text-blue-400'}>
            {t(item.judul)}
          </span>
          <span className={gelap ? 'text-sm text-slate-300' : 'text-sm text-fg-muted'}>
            {t(item.deskripsi)}
          </span>
        </Link>
      ))}
    </nav>
  )
}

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

interface KandidatLolos {
  id: string
  nama: string
  nim: string
  angkatan: string
  visi: string
  misi: string
  fotoUrl?: string
}

// Carousel geser (slide) responsif untuk 2, 3, 4+ calon Ketua Umum dengan tombol panah, indikator nomor, dan touch swipe.
function CarouselKandidat({
  daftar,
  pilihanId,
  bisaVoting,
  onPilih,
}: {
  daftar: KandidatLolos[]
  pilihanId: string | null
  bisaVoting: boolean
  onPilih: (id: string) => void
}) {
  const { t } = useBahasa()
  const trackRef = useRef<HTMLDivElement>(null)
  const [indeksAktif, setIndeksAktif] = useState(0)

  function geserKe(idx: number) {
    const target = Math.max(0, Math.min(daftar.length - 1, idx))
    setIndeksAktif(target)
    const track = trackRef.current
    const child = track?.children[target] as HTMLElement | undefined
    if (track && child) {
      track.scrollTo({ left: child.offsetLeft, behavior: 'smooth' })
    }
  }

  function saatScroll() {
    const track = trackRef.current
    if (!track || !track.children.length) return
    const first = track.children[0] as HTMLElement
    const step = first.offsetWidth + 16
    if (step > 0) {
      const idx = Math.round(track.scrollLeft / step)
      setIndeksAktif(Math.max(0, Math.min(daftar.length - 1, idx)))
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Navigasi slide: tombol indikator per calon + panah kiri/kanan */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t('Pilih slide calon')}>
          {daftar.map((c, idx) => {
            const aktif = idx === indeksAktif
            const dipilih = pilihanId === c.id
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={aktif}
                onClick={() => geserKe(idx)}
                className={`min-h-9 cursor-pointer rounded-full border px-3 text-xs font-bold transition-colors ${
                  dipilih
                    ? 'border-brand-blue bg-brand-blue text-white'
                    : aktif
                      ? 'border-ink bg-ink text-white dark:border-blue-400 dark:bg-blue-500/20 dark:text-blue-300'
                      : 'border-edge bg-subtle text-fg hover:border-brand-blue'
                }`}
              >
                {t('Calon')} {String(idx + 1).padStart(2, '0')}
                {dipilih ? ' ✓' : ''}
              </button>
            )
          })}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t('Calon sebelumnya')}
            disabled={indeksAktif === 0}
            onClick={() => geserKe(indeksAktif - 1)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-edge bg-subtle text-fg hover:border-brand-blue disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label={t('Calon berikutnya')}
            disabled={indeksAktif >= daftar.length - 1}
            onClick={() => geserKe(indeksAktif + 1)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-edge bg-subtle text-fg hover:border-brand-blue disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Track geser horizontal dengan scroll-snap */}
      <div
        ref={trackRef}
        onScroll={saatScroll}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 scroll-smooth"
      >
        {daftar.map((c, idx) => {
          const terpilih = pilihanId === c.id
          return (
            <article
              key={c.id}
              className={`flex w-[88%] shrink-0 snap-start flex-col justify-between gap-4 rounded-2xl border-2 p-5 transition-all duration-300 sm:w-[calc(50%-0.5rem)] ${
                terpilih
                  ? 'border-brand-blue bg-[#eef3ff] shadow-md dark:bg-slate-900'
                  : 'border-edge bg-surface hover:border-brand-blue/60'
              }`}
            >
              <div className="flex flex-col gap-3">
                <div className="relative overflow-hidden rounded-xl border border-edge bg-subtle">
                  {c.fotoUrl ? (
                    <img
                      src={c.fotoUrl}
                      alt={c.nama}
                      loading="lazy"
                      className="aspect-square w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-square w-full items-center justify-center bg-brand-blue/10 font-display text-4xl font-extrabold text-brand-blue dark:text-blue-400">
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-lg bg-ink/90 px-2.5 py-1 font-display text-xs font-extrabold text-white">
                    {t('CALON')} {String(idx + 1).padStart(2, '0')}
                  </span>
                  {terpilih && (
                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-brand-blue px-2.5 py-1 text-[11px] font-bold text-white shadow">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      {t('Dipilih')}
                    </span>
                  )}
                </div>

                <div>
                  {c.angkatan && (
                    <p className="text-xs font-semibold text-fg-muted">
                      {t('Angkatan')} {c.angkatan}
                    </p>
                  )}
                  <h4 className="mt-0.5 font-display text-lg font-extrabold leading-snug text-fg">{c.nama}</h4>
                </div>

                <div className="flex flex-col gap-1.5 border-t border-edge pt-2.5">
                  <p className="text-[11px] font-extrabold tracking-wider text-brand-red uppercase">{t('Visi')}</p>
                  <p className="text-xs leading-relaxed text-fg">{c.visi}</p>
                  <p className="mt-1 text-[11px] font-extrabold tracking-wider text-brand-red uppercase">{t('Misi')}</p>
                  <p className="whitespace-pre-line text-xs leading-relaxed text-fg-muted">{c.misi}</p>
                </div>
              </div>

              <button
                type="button"
                disabled={!bisaVoting}
                onClick={() => onPilih(c.id)}
                className={`inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-60 ${
                  terpilih
                    ? 'bg-brand-blue text-white'
                    : 'bg-ink text-white hover:bg-brand-blue dark:bg-brand-red dark:hover:bg-brand-blue'
                }`}
              >
                {terpilih && <CheckCircle2 size={16} aria-hidden="true" />}
                {terpilih ? t('Calon Dipilih') : bisaVoting ? t('Pilih Calon Ini') : t('Belum Dibuka')}
              </button>
            </article>
          )
        })}
      </div>

      <p className="text-center text-xs text-fg-muted">
        {t('Geser kartu ke kanan/kiri atau gunakan tombol panah untuk melihat seluruh calon.')}
      </p>
    </div>
  )
}

interface StatusVotingPublik {
  sesiSelesai: boolean
  totalSudahVoting: number
  totalOnline: number
  totalOffline: number
  totalSuaraOnline: number
  sudahVoting: {
    id: string
    nama: string
    nim: string
    kategoriPemilih: 'mahasiswa_aktif' | 'alumni'
    semester: string
    kanal: 'online' | 'offline'
    waktuMemilih?: string
  }[]
  hasilOnline: {
    id: string
    nomorUrut: number
    nama: string
    fotoUrl?: string
    suaraOnline: number
    persen: number
  }[]
}

// Tampilan publik Voting Online: status sesi, alur 3 langkah, verifikasi DPT, bilik suara kandidat, daftar sudah voting, dan hasil setelah selesai.
export function VotingOnlinePanel() {
  const { t } = useBahasa()
  const { data: tahapan } = useApi<Tahap[]>('/pemilihan')
  const { data: kandidat, loading: loadingKandidat } = useApi<KandidatLolos[]>('/pemilihan/kandidat-lolos')
  const [simulasiSelesai, setSimulasiSelesai] = useState(false)
  const { data: statusPublik, reload: reloadStatusPublik } = useApi<StatusVotingPublik>(
    simulasiSelesai ? '/pemilihan/voting/status-publik?simulasiSelesai=1' : '/pemilihan/voting/status-publik',
  )
  const [kategoriPemilih, setKategoriPemilih] = useState<'mahasiswa_aktif' | 'alumni'>('mahasiswa_aktif')
  const [namaPemilih, setNamaPemilih] = useState('')
  const [nim, setNim] = useState('')
  const [email, setEmail] = useState('')
  const [semester, setSemester] = useState('3')
  const [tahunLulus, setTahunLulus] = useState('')
  const [otpTerbit, setOtpTerbit] = useState(false)
  const [devOtp, setDevOtp] = useState('')
  const [otpInput, setOtpInput] = useState('')
  const [pilihanId, setPilihanId] = useState<string | null>(null)
  const [busyOtp, setBusyOtp] = useState(false)
  const [busySuara, setBusySuara] = useState(false)
  const [errVoting, setErrVoting] = useState('')
  const [receiptHasil, setReceiptHasil] = useState('')
  const [receipt, setReceipt] = useState('')
  const [cekReceiptMsg, setCekReceiptMsg] = useState('')

  const daftarTahap = tahapan ?? []
  const jadwalVoting = daftarTahap.filter((x) => /voting|pemungutan|musyawarah besar|mubes/i.test(x.nama))
  const sesiAktif = jadwalVoting.some((x) => x.fase === 'berlangsung')
  const sesiSelesai = jadwalVoting.length > 0 && jadwalVoting.every((x) => x.fase === 'selesai')
  const daftarKandidat = kandidat ?? []
  const modeUji = !sesiAktif && daftarKandidat.length > 0
  const bisaVoting = sesiAktif || modeUji

  async function mintaOtp(e: FormEvent) {
    e.preventDefault()
    setBusyOtp(true)
    setErrVoting('')
    setReceiptHasil('')
    const r = await api<{ ok: boolean; devOtp?: string }>('/pemilihan/voting/minta-otp', {
      method: 'POST',
      body: {
        kategoriPemilih,
        nama: namaPemilih,
        nim,
        prodi: 'Sistem Informasi',
        semester: kategoriPemilih === 'mahasiswa_aktif' ? `Semester ${semester}` : tahunLulus || 'Alumni',
        email,
      },
    })
    setBusyOtp(false)
    if (!r.ok) return setErrVoting(r.data.error ?? t('Gagal meminta kode verifikasi OTP.'))
    setOtpTerbit(true)
    setDevOtp(r.data.devOtp ?? '')
  }

  async function kirimSuara() {
    if (!pilihanId) return setErrVoting(t('Pilih salah satu calon Ketua Umum terlebih dahulu.'))
    if (!otpInput.trim()) return setErrVoting(t('Masukkan kode OTP 6 digit terlebih dahulu.'))
    setBusySuara(true)
    setErrVoting('')
    const r = await api<{ ok: boolean; receiptHash: string; waktu: string }>('/pemilihan/voting/suara', {
      method: 'POST',
      body: { nim, otp: otpInput.trim(), kandidatId: pilihanId },
    })
    setBusySuara(false)
    if (!r.ok) return setErrVoting(r.data.error ?? t('Suara gagal dikirim.'))
    setReceiptHasil(r.data.receiptHash)
    setReceipt(r.data.receiptHash)
    setOtpTerbit(false)
    setDevOtp('')
    setOtpInput('')
    reloadStatusPublik()
  }

  async function cekTandaTerima(e: FormEvent) {
    e.preventDefault()
    if (!receipt.trim()) return
    setCekReceiptMsg(t('Memeriksa tanda terima...'))
    const r = await api<{ valid: boolean; receiptHash: string; waktu: string }>(`/pemilihan/voting/tanda-terima/${encodeURIComponent(receipt.trim())}`)
    if (!r.ok) {
      setCekReceiptMsg(r.data.error ?? t('Kode tanda terima tidak ditemukan.'))
    } else {
      const waktu = new Date(r.data.waktu).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
      setCekReceiptMsg(`${t('TERVERIFIKASI')}: ${r.data.receiptHash} ${t('tercatat sah di kotak suara anonim pada')} ${waktu}.`)
    }
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Banner Status Sesi Voting */}
      <section
        aria-label={t('Status sesi voting online')}
        className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white md:p-8"
      >
        <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand-blue via-blue-400 to-brand-red" aria-hidden="true" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-blue px-3 py-1 text-xs font-extrabold tracking-wider text-white uppercase">
                MUBES V · 2027–2028
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  sesiAktif
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : sesiSelesai
                      ? 'bg-slate-700 text-slate-200'
                      : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                <Clock size={13} aria-hidden="true" />
                {sesiAktif
                  ? t('Sesi Voting Sedang Berlangsung')
                  : modeUji
                    ? t('Mode Pengujian Aktif (Simulasi)')
                    : sesiSelesai
                      ? t('Sesi Voting Telah Ditutup')
                      : t('Sesi Voting Belum Dibuka')}
              </span>
            </div>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight md:text-3xl">
              {t('Bilik Suara Online Pemilihan Ketua Umum HMSI')}
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
              {t('Pemungutan suara dilaksanakan secara rahasia (secret ballot) dengan prinsip 1 pemilih = 1 suara dan terintegrasi dengan data kehadiran TPS luring untuk mencegah pemilihan ganda.')}
            </p>
          </div>
          {jadwalVoting[0] && (
            <div className="rounded-2xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm">
              <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">{t('JADWAL PELAKSANAAN')}</p>
              <p className="mt-0.5 font-bold text-white">{jadwalVoting[0].nama}</p>
              <p className="text-xs text-blue-300">{rentang(jadwalVoting[0])}</p>
            </div>
          )}
        </div>
      </section>

      {/* Alur 3 Langkah Voting */}
      <ol className="grid list-none gap-4 p-0 md:grid-cols-3" aria-label={t('Alur voting online')}>
        {[
          {
            no: '01',
            ikon: <UserCheck size={20} aria-hidden="true" />,
            judul: 'Verifikasi DPT',
            isi: 'Masukkan NIM dan email mahasiswa aktif Sistem Informasi UNPAM untuk verifikasi hak pilih serta kode OTP satu kali pakai.',
          },
          {
            no: '02',
            ikon: <Vote size={20} aria-hidden="true" />,
            judul: 'Pilih Calon Ketua Umum',
            isi: 'Tinjau profil, visi, dan misi calon resmi hasil verifikasi MUBES V lalu kirimkan pilihan pada bilik suara anonim.',
          },
          {
            no: '03',
            ikon: <ShieldCheck size={20} aria-hidden="true" />,
            judul: 'Tanda Terima Anonim',
            isi: 'Terima kode receipt hash untuk memastikan suara tercatat di kotak suara tanpa mengungkap identitas maupun pilihan.',
          },
        ].map((step) => (
          <li key={step.no} className="flex flex-col gap-3 rounded-2xl border border-edge bg-surface p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue text-white">
                {step.ikon}
              </span>
              <span className="font-display text-xs font-extrabold tracking-widest text-fg-muted">
                {t('LANGKAH')} {step.no}
              </span>
            </div>
            <h3 className="font-display text-lg font-extrabold text-fg">{t(step.judul)}</h3>
            <p className="text-sm leading-relaxed text-fg-muted">{t(step.isi)}</p>
          </li>
        ))}
      </ol>

      {errVoting && (
        <p role="alert" className="rounded-xl border border-brand-red/30 bg-[#fdecef] px-4 py-3 text-sm font-semibold text-[#a3162b]">
          {errVoting}
        </p>
      )}
      {receiptHasil && (
        <div role="status" className="flex flex-col gap-2 rounded-2xl border border-[#14653a]/30 bg-[#e8f6ee] p-5 text-[#14653a]">
          <p className="font-display text-lg font-extrabold">{t('Suara Kamu Berhasil Tercatat!')}</p>
          <p className="text-sm">
            {t('Pilihan kamu tersimpan secara anonim di kotak suara. Simpan kode tanda terima berikut untuk verifikasi:')}{' '}
            <strong className="rounded bg-white px-2 py-0.5 font-mono text-xs text-ink">{receiptHasil}</strong>
          </p>
        </div>
      )}

      {/* Area Utama: Verifikasi Pemilih (kiri) + Bilik Suara Kandidat (kanan) */}
      <div className="grid gap-6 lg:grid-cols-[380px_1fr] lg:items-start">
        <div className="flex flex-col gap-6">
          {/* Panel Verifikasi Pemilih */}
          <section aria-labelledby="voting-verif-judul" className="rounded-2xl border border-edge bg-surface p-6">
            <div className="mb-4 flex items-center gap-2.5">
              <Lock size={18} className="text-brand-blue dark:text-blue-400" aria-hidden="true" />
              <h3 id="voting-verif-judul" className="font-display text-lg font-extrabold text-fg">
                {t('Verifikasi Pemilih (DPT)')}
              </h3>
            </div>
            <form onSubmit={mintaOtp} className="flex flex-col gap-3.5">
              <fieldset className="flex flex-col gap-1.5">
                <legend className="text-sm font-bold text-fg">{t('Status Pemilih')}</legend>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={kategoriPemilih === 'mahasiswa_aktif'}
                    onClick={() => setKategoriPemilih('mahasiswa_aktif')}
                    className={`min-h-11 cursor-pointer rounded-[10px] border px-3 text-xs font-bold ${
                      kategoriPemilih === 'mahasiswa_aktif'
                        ? 'border-brand-blue bg-brand-blue text-white'
                        : 'border-edge bg-subtle text-fg hover:border-brand-blue'
                    }`}
                  >
                    {t('Mahasiswa Aktif SI')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={kategoriPemilih === 'alumni'}
                    onClick={() => setKategoriPemilih('alumni')}
                    className={`min-h-11 cursor-pointer rounded-[10px] border px-3 text-xs font-bold ${
                      kategoriPemilih === 'alumni'
                        ? 'border-brand-blue bg-brand-blue text-white'
                        : 'border-edge bg-subtle text-fg hover:border-brand-blue'
                    }`}
                  >
                    {t('Alumni Sistem Informasi')}
                  </button>
                </div>
              </fieldset>

              <label className="flex flex-col gap-1.5 text-sm font-bold text-fg">
                {t('Nama Lengkap')}
                <input
                  type="text"
                  required
                  placeholder={t('Nama lengkap sesuai data prodi')}
                  value={namaPemilih}
                  onChange={(e) => setNamaPemilih(e.target.value)}
                  disabled={!bisaVoting}
                  className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] font-normal text-fg disabled:cursor-not-allowed disabled:opacity-60"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-bold text-fg">
                {kategoriPemilih === 'alumni' ? t('NIM (Saat Kuliah)') : t('NIM Mahasiswa')}
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  placeholder="231011700001"
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  disabled={!bisaVoting}
                  className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] font-normal text-fg disabled:cursor-not-allowed disabled:opacity-60"
                />
              </label>

              <label className="flex flex-col gap-1.5 text-sm font-bold text-fg">
                <span className="flex items-center justify-between gap-2">
                  <span>{t('Program Studi')}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-blue/10 px-2 py-0.5 text-[11px] font-bold text-brand-blue dark:text-blue-400">
                    <Lock size={11} aria-hidden="true" />
                    {t('Terkunci khusus SI')}
                  </span>
                </span>
                <input
                  type="text"
                  value="Sistem Informasi"
                  readOnly
                  aria-readonly="true"
                  className="min-h-11 cursor-not-allowed rounded-[10px] border border-edge bg-subtle px-3.5 text-[15px] font-semibold text-fg"
                />
              </label>

              {kategoriPemilih === 'mahasiswa_aktif' ? (
                <label className="flex flex-col gap-1.5 text-sm font-bold text-fg">
                  {t('Semester')}
                  <select
                    value={semester}
                    onChange={(e) => setSemester(e.target.value)}
                    disabled={!bisaVoting}
                    className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px] font-normal text-fg disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={String(s)}>
                        Semester {s}
                      </option>
                    ))}
                    <option value="9+">Semester 9+</option>
                  </select>
                </label>
              ) : (
                <label className="flex flex-col gap-1.5 text-sm font-bold text-fg">
                  {t('Tahun Lulus / Angkatan Alumni')}
                  <input
                    type="text"
                    required
                    placeholder={t('Contoh: Lulus 2025 / Angkatan 2021')}
                    value={tahunLulus}
                    onChange={(e) => setTahunLulus(e.target.value)}
                    disabled={!bisaVoting}
                    className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] font-normal text-fg disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </label>
              )}

              <label className="flex flex-col gap-1.5 text-sm font-bold text-fg">
                {kategoriPemilih === 'alumni' ? t('Email Alumni') : t('Email Mahasiswa')}
                <input
                  type="email"
                  required
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!bisaVoting}
                  className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] font-normal text-fg disabled:cursor-not-allowed disabled:opacity-60"
                />
              </label>
              <button
                type="submit"
                disabled={!bisaVoting || busyOtp}
                className="mt-1 min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 text-sm font-bold text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busyOtp ? t('Memverifikasi...') : bisaVoting ? t('Minta Kode Verifikasi (OTP)') : t('Menunggu Sesi Voting Dibuka')}
              </button>

              {otpTerbit && (
                <div className="mt-2 flex flex-col gap-2.5 rounded-xl border border-brand-blue/40 bg-subtle p-4">
                  {devOtp && (
                    <p className="text-xs font-semibold text-brand-blue dark:text-blue-400">
                      {t('Kode OTP Pengujian (Lokal)')}: <strong className="font-mono text-sm">{devOtp}</strong>
                    </p>
                  )}
                  <label className="flex flex-col gap-1 text-xs font-bold text-fg">
                    {t('Masukkan Kode OTP (6 digit)')}
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="123456"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value)}
                      className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 font-mono text-base tracking-widest text-fg"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busySuara || !pilihanId}
                    onClick={() => void kirimSuara()}
                    className="min-h-11 cursor-pointer rounded-xl bg-brand-red px-4 text-sm font-bold text-white hover:bg-brand-blue disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busySuara ? t('Mengirim suara...') : pilihanId ? t('Kirim Suara Rahasia') : t('Pilih Calon di Surat Suara Dulu')}
                  </button>
                </div>
              )}

              <p className="text-xs leading-relaxed text-fg-muted">
                {t('Voting khusus mahasiswa aktif dan alumni Program Studi Sistem Informasi Universitas Pamulang. Identitas pemilih hanya dipakai untuk verifikasi DPT dan tidak dihubungkan dengan pilihan calon.')}
              </p>
            </form>
          </section>

          {/* Panel Cek Tanda Terima Anonim */}
          <section aria-labelledby="voting-receipt-judul" className="rounded-2xl border border-edge bg-surface p-6">
            <h3 id="voting-receipt-judul" className="font-display text-base font-extrabold text-fg">
              {t('Cek Tanda Terima Suara')}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-fg-muted">
              {t('Masukkan kode receipt hash setelah memilih untuk memastikan suara tercatat di kotak suara.')}
            </p>
            <form onSubmit={cekTandaTerima} className="mt-3 flex gap-2">
              <input
                type="text"
                placeholder={t('Contoh: rcpt_9f2a...')}
                value={receipt}
                onChange={(e) => setReceipt(e.target.value)}
                className="min-h-11 min-w-0 flex-1 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-sm text-fg"
              />
              <button
                type="submit"
                className="min-h-11 shrink-0 cursor-pointer rounded-xl border border-edge bg-subtle px-4 text-sm font-bold text-fg hover:border-brand-blue"
              >
                {t('Cek')}
              </button>
            </form>
            {cekReceiptMsg && (
              <p role="status" className="mt-3 rounded-xl bg-subtle p-3 text-xs font-semibold text-fg">
                {cekReceiptMsg}
              </p>
            )}
          </section>
        </div>

        {/* Kolom Kanan: Daftar Calon Ketua Umum (Bilik Suara) */}
        <section aria-labelledby="voting-kandidat-judul" className="rounded-2xl border border-edge bg-surface p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold tracking-[0.1em] text-brand-red uppercase">{t('SURAT SUARA')}</p>
              <h3 id="voting-kandidat-judul" className="font-display text-xl font-extrabold text-fg">
                {t('Calon Ketua Umum HMSI')}
              </h3>
            </div>
            <span className="rounded-full border border-edge bg-subtle px-3 py-1 text-xs font-bold text-fg-muted">
              {daftarKandidat.length} {t('calon ditetapkan')}
            </span>
          </div>

          {loadingKandidat ? (
            <p className="text-sm text-fg-muted">{t('Memuat daftar calon...')}</p>
          ) : daftarKandidat.length > 0 ? (
            <CarouselKandidat
              daftar={daftarKandidat}
              pilihanId={pilihanId}
              bisaVoting={bisaVoting}
              onPilih={(id) => setPilihanId(id)}
            />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-dashed border-edge bg-subtle p-6 text-center">
                <p className="font-display text-lg font-extrabold text-fg">
                  {t('Calon Ketua Umum Resmi Belum Ditetapkan')}
                </p>
                <p className="mx-auto mt-1.5 max-w-lg text-sm leading-relaxed text-fg-muted">
                  {t('Daftar calon beserta visi dan misi akan tampil otomatis di bilik suara ini setelah tahap Verifikasi Berkas dan Pengumuman Calon (30 November 2026).')}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
                {[1, 2].map((no) => (
                  <div key={no} className="flex flex-col gap-3 rounded-2xl border border-dashed border-edge/80 bg-surface/50 p-5 opacity-70">
                    <span className="w-fit rounded-lg bg-subtle px-2.5 py-1 font-display text-xs font-extrabold text-fg-muted">
                      {t('CALON')} 0{no}
                    </span>
                    <div className="h-5 w-40 rounded bg-subtle" />
                    <div className="h-3 w-full rounded bg-subtle" />
                    <div className="h-3 w-4/5 rounded bg-subtle" />
                    <div className="mt-2 h-10 w-full rounded-xl bg-subtle" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Hasil Voting Online (Otomatis Muncul Ketika Waktu Voting Sudah Selesai) */}
      <section aria-labelledby="voting-hasil-online-judul" className="rounded-2xl border border-edge bg-surface p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold tracking-[0.1em] text-brand-red uppercase">
              {t('REKAP VOTING ONLINE')}
            </p>
            <h3 id="voting-hasil-online-judul" className="font-display text-xl font-extrabold text-fg">
              {t('Hasil Voting Online')}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {modeUji && (
              <button
                type="button"
                onClick={() => setSimulasiSelesai((v) => !v)}
                className={`min-h-9 cursor-pointer rounded-full border px-3.5 text-xs font-bold ${
                  simulasiSelesai
                    ? 'border-brand-blue bg-brand-blue text-white'
                    : 'border-edge bg-subtle text-brand-blue hover:border-brand-blue dark:text-blue-400'
                }`}
              >
                {simulasiSelesai ? t('Kembali ke Mode Voting Berjalan') : t('Simulasikan Waktu Voting Selesai')}
              </button>
            )}
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                statusPublik?.sesiSelesai
                  ? 'bg-[#e3f6e8] text-[#1c6b34]'
                  : 'border border-edge bg-subtle text-fg-muted'
              }`}
            >
              {statusPublik?.sesiSelesai ? t('Waktu Voting Selesai · Hasil Terbuka') : t('Terkunci hingga Waktu Voting Selesai')}
            </span>
          </div>
        </div>

        {statusPublik?.sesiSelesai ? (
          statusPublik.hasilOnline.length > 0 ? (
            <div className="flex flex-col gap-4">
              <p className="text-sm text-fg-muted">
                {t('Total suara sah masuk melalui kanal voting online:')}{' '}
                <strong className="text-fg">{statusPublik.totalSuaraOnline} {t('suara')}</strong>
              </p>
              <div className="grid gap-4 md:grid-cols-3">
                {statusPublik.hasilOnline.map((c, idx) => (
                  <article
                    key={c.id}
                    className={`flex flex-col gap-3 rounded-2xl border-2 p-4 ${
                      idx === 0 && c.suaraOnline > 0 ? 'border-brand-blue bg-[#eef3ff] dark:bg-slate-900' : 'border-edge bg-surface'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {c.fotoUrl && (
                        <img src={c.fotoUrl} alt={c.nama} className="h-14 w-14 shrink-0 rounded-xl border border-edge object-cover" loading="lazy" />
                      )}
                      <div className="min-w-0">
                        <span className="text-[11px] font-extrabold text-brand-blue dark:text-blue-400">
                          {t('CALON')} {String(c.nomorUrut).padStart(2, '0')}
                        </span>
                        <h4 className="truncate font-display text-base font-extrabold text-fg">{c.nama}</h4>
                      </div>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-2xl font-extrabold text-fg tabular-nums">
                        {c.suaraOnline} <span className="text-xs font-semibold text-fg-muted">{t('suara')}</span>
                      </span>
                      <span className="text-sm font-extrabold text-brand-blue dark:text-blue-400 tabular-nums">
                        {c.persen}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className="h-full rounded-full bg-brand-blue transition-all"
                        style={{ width: `${Math.min(100, c.persen)}%` }}
                      />
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm text-fg-muted">{t('Belum ada suara online yang tercatat pada sesi ini.')}</p>
          )
        ) : (
          <p className="rounded-xl border border-dashed border-edge bg-subtle p-4 text-sm text-fg-muted">
            {t('Perolehan suara voting online disembunyikan selama masa pemilihan berlangsung demi menjaga netralitas, dan akan tampil otomatis di bagian ini setelah jadwal voting berakhir.')}
          </p>
        )}
      </section>

      {/* Daftar Pemilih yang Sudah Menggunakan Hak Pilih (Tanpa Menampilkan Pilihan Calon) */}
      <section aria-labelledby="voting-sudah-judul" className="rounded-2xl border border-edge bg-surface p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold tracking-[0.1em] text-brand-blue uppercase dark:text-blue-400">
              {t('PARTISIPASI PEMILIH')}
            </p>
            <h3 id="voting-sudah-judul" className="font-display text-xl font-extrabold text-fg">
              {t('Daftar yang Sudah Voting')}
            </h3>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-brand-blue/10 px-3 py-1 text-brand-blue dark:text-blue-400">
              {t('Total')}: {statusPublik?.totalSudahVoting ?? 0}
            </span>
            <span className="rounded-full bg-subtle px-3 py-1 text-fg-muted">
              {t('Online')}: {statusPublik?.totalOnline ?? 0}
            </span>
            <span className="rounded-full bg-subtle px-3 py-1 text-fg-muted">
              {t('Offline TPS')}: {statusPublik?.totalOffline ?? 0}
            </span>
          </div>
        </div>

        {!statusPublik?.sudahVoting.length ? (
          <p className="rounded-xl border border-dashed border-edge bg-subtle p-4 text-sm text-fg-muted">
            {t('Belum ada pemilih yang tercatat menggunakan hak pilih.')}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-subtle text-xs text-fg-muted">
                  <th scope="col" className="px-3 py-2.5 font-semibold">{t('Nama Pemilih')}</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">{t('Status & Semester')}</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">{t('Kanal')}</th>
                  <th scope="col" className="px-3 py-2.5 font-semibold">{t('Waktu Voting')}</th>
                </tr>
              </thead>
              <tbody>
                {statusPublik.sudahVoting.map((p) => (
                  <tr key={p.id} className="border-t border-edge">
                    <td className="px-3 py-2.5">
                      <strong className="text-fg">{p.nama}</strong>
                      <div className="font-mono text-xs text-fg-muted">{p.nim} · Sistem Informasi</div>
                    </td>
                    <td className="px-3 py-2.5 text-xs text-fg-muted">
                      <span className="font-semibold text-fg">
                        {p.kategoriPemilih === 'alumni' ? t('Alumni SI') : t('Mahasiswa Aktif SI')}
                      </span>
                      {p.semester ? ` · ${p.semester}` : ''}
                    </td>
                    <td className="px-3 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          p.kanal === 'online'
                            ? 'bg-[#e6f0ff] text-brand-blue'
                            : 'bg-[#e3f6e8] text-[#1c6b34]'
                        }`}
                      >
                        {p.kanal === 'online' ? t('Online') : t('Offline TPS')}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-xs text-fg-muted">
                      {p.waktuMemilih
                        ? new Date(p.waktuMemilih).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Jaminan Integritas & Tata Cara Voting */}
      <section aria-labelledby="voting-jaminan-judul" className="grid gap-6 rounded-2xl border border-edge bg-subtle p-6 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="flex flex-col gap-4">
          <h3 id="voting-jaminan-judul" className="font-display text-lg font-extrabold text-fg">
            {t('Jaminan Integritas & Tata Cara Pemilihan')}
          </h3>
          <ul className="grid list-none gap-3 p-0 text-sm text-fg-muted">
            <li className="rounded-xl border border-edge bg-surface p-4">
              <strong className="block text-fg">{t('01 · Pemberian Suara (1 Pemilih = 1 Suara)')}</strong>
              <span className="mt-1 block text-xs leading-relaxed">
                {t('Pemberian suara dilakukan 1 kali pada kolom foto/nama calon (atau kolom kosong pada surat suara luring). Setiap NIM pada DPT hanya dapat memilih satu kali, baik melalui kanal online maupun TPS offline.')}
              </span>
            </li>
            <li className="rounded-xl border border-edge bg-surface p-4">
              <strong className="block text-fg">{t('02 · Kerahasiaan Suara (Secret Ballot)')}</strong>
              <span className="mt-1 block text-xs leading-relaxed">
                {t('Kotak suara terpisah total dari data pemilih sehingga tidak ada pihak yang dapat melacak pilihan individu.')}
              </span>
            </li>
            <li className="rounded-xl border border-edge bg-surface p-4">
              <strong className="block text-fg">{t('03 · Keabsahan & Rekap Terverifikasi')}</strong>
              <span className="mt-1 block text-xs leading-relaxed">
                {t('Surat suara luring dinyatakan sah apabila ditandatangani Ketua KPPS dan diberi tanda coblos sesuai ketentuan; suara online disinkronkan bersama suara offline ke halaman Hasil Pemilihan setelah disahkan panitia MUBES.')}
              </span>
            </li>
          </ul>
        </div>
        <figure className="overflow-hidden rounded-2xl border border-edge bg-surface p-2">
          <img
            src="/pemilihan/tata-cara-pemilihan.jpg"
            alt={t('Infografis Tata Cara Pemilihan Calon Ketua Umum HMSI UNPAM')}
            className="h-auto w-full rounded-xl object-contain"
            loading="lazy"
          />
          <figcaption className="mt-2 px-1 text-center text-xs font-semibold text-fg-muted">
            {t('Panduan resmi tata cara pemilihan HMSI UNPAM')}
          </figcaption>
        </figure>
      </section>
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

          <NavigasiPemilihan />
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

const KANDIDAT_2027_2028 = [
  {
    no: '01',
    nama: 'ALFASADAN REDHO FAHLEVI',
    foto: '/pemilihan/kandidat-2027-2028/calon-01-alfasadan-redho-fahlevi.jpg',
    deskripsi:
      'Visinya bikin HMSI jadi keluarga yang disiplin, jago di akademik, dan berani berpikir kritis. Tempat yang nyaman buat bertumbuh, tapi tetep ada ruang buat diskusi dan nyari solusi bareng-bareng. Buat HMSI yang solid dan berprestasi.',
  },
  {
    no: '02',
    nama: 'AZRIL PUJANGGA',
    foto: '/pemilihan/kandidat-2027-2028/calon-02-azril-pujangga.jpg',
    deskripsi:
      'Visinya bikin HMSI jadi ruang inkubasi yang progresif, kreatif, dan percaya diri. Tempat kamu bisa ngembangin potensi, berani coba hal baru, dan berkarya lewat seminar, kompetisi, sampai teknologi yang bermanfaat. Buat HMSI yang aktif dan berdampak!',
  },
] as const

function KandidatPeriode2027() {
  const { t } = useBahasa()
  return (
    <section aria-labelledby="kandidat-2027-2028" className="mt-4 flex flex-col gap-6 rounded-3xl border border-edge bg-subtle p-6 md:p-8">
      <div>
        <p className="text-xs font-extrabold tracking-[0.12em] text-brand-red uppercase">
          {t('KANDIDAT PEMILIHAN · PERIODE 2027/2028')}
        </p>
        <h2 id="kandidat-2027-2028" className="mt-1 font-display text-2xl font-extrabold text-fg">
          {t('Calon Ketua Umum HMSI UNPAM Periode 2027/2028')}
        </h2>
        <p className="mt-1 text-sm text-fg-muted">
          {t('Dua nama, satu tujuan. Kenali visi dan misinya, tentukan pilihanmu. #BerjayaHMSI')}
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-[280px_1fr] md:items-center rounded-2xl border border-edge bg-surface p-5">
        <img
          src="/pemilihan/kandidat-2027-2028/banner-kandidat-2027-2028.jpg"
          alt={t('Calon Ketua Umum HMSI Universitas Pamulang Periode 2027-2028: 01 Alfasadan Redho Fahlevi dan 02 Azril Pujangga')}
          className="aspect-[4/5] w-full rounded-xl object-cover"
          loading="lazy"
        />
        <div className="flex flex-col gap-2">
          <span className="w-fit rounded-full bg-brand-red/10 px-3 py-1 text-xs font-extrabold text-brand-red">
            {t('CALON KETUA UMUM 2027/2028')}
          </span>
          <h3 className="font-display text-2xl font-extrabold text-fg">{t('Dua nama, satu tujuan.')}</h3>
          <p className="text-sm leading-relaxed text-fg-muted">
            Bukan tentang siapa yang paling lantang, tapi siapa yang paling siap untuk mendengar, merangkul, dan membawa HMSI melangkah lebih jauh.
          </p>
          <p className="text-sm leading-relaxed text-fg-muted">
            Kenali visi dan misinya, tentukan pilihanmu. Karena masa depan HMSI ada di tangan kita semua.
          </p>
          <ul className="mt-1 flex flex-col gap-1 text-sm font-bold text-fg">
            <li>01 - ALFASADAN REDHO FAHLEVI</li>
            <li>02 - AZRIL PUJANGGA</li>
          </ul>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {KANDIDAT_2027_2028.map((c) => (
          <article key={c.no} className="flex flex-col overflow-hidden rounded-2xl border border-edge bg-surface">
            <img src={c.foto} alt={`Calon ${c.no} — ${c.nama}`} className="aspect-[4/5] w-full object-cover" loading="lazy" />
            <div className="flex flex-col gap-1.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-brand-blue dark:text-blue-400">
                  {t('CALON')} {c.no}
                </span>
              </div>
              <h4 className="font-display text-base font-extrabold text-fg">{c.nama}</h4>
              <p className="text-xs leading-relaxed text-fg-muted">{c.deskripsi}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

// Hasil: ucapan untuk calon terpilih, serta perolehan suara online dan offline.
export function HasilPemilihanPublik() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<HasilPublik>('/pemilihan/hasil')
  if (loading) return <p className="text-fg-muted">{t('Memuat...')}</p>
  if (error || !data) return <p className="text-fg-muted">{t('Hasil belum dapat dimuat.')}</p>
  if (!data.dibuka) {
    return (
      <div className="flex flex-col gap-6">
        <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">
          {t('Hasil pemilihan periode berjalan belum dapat ditampilkan. Hasil dibuka saat tahap hasil berlangsung.')}
        </p>
        <KandidatPeriode2027 />
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-6">
      {data.terpilih ? (
        <div className="grid gap-6 rounded-2xl border border-brand-red bg-brand-red/5 p-6 md:grid-cols-[220px_1fr] md:items-center">
          {data.terpilih.nama.toLowerCase().includes('azril') && (
            <img
              src="/pemilihan/azril-pujangga-ketum-2027-2028.webp"
              alt={`Selamat & Sukses ${data.terpilih.nama} — Ketua Umum Terpilih HMSI UNPAM Periode 2027/2028`}
              className="aspect-[4/5] w-full rounded-xl border border-edge object-cover"
              loading="lazy"
            />
          )}
          <div className="flex flex-col gap-2">
            <p className="text-xs font-extrabold tracking-[0.12em] text-brand-red uppercase">
              {t('KETUA UMUM TERPILIH PERIODE 2027/2028')}
            </p>
            <p className="font-display text-2xl font-extrabold">{t('Selamat & Sukses!')}</p>
            <p className="text-fg">
              {t('Keluarga besar HMSI mengucapkan selamat kepada')} <strong>{data.terpilih.nama}</strong>{' '}
              {t('atas terpilihnya sebagai Ketua Umum HMSI Universitas Pamulang.')}
            </p>
            <p className="text-sm text-fg-muted">
              Semoga amanah dalam mengemban tanggung jawab, membawa semangat baru, serta menjadikan HMSI semakin solid, progresif, dan penuh prestasi. Satu kepemimpinan, sejuta harapan, menuju HMSI yang lebih baik! #BerjayaHMSI
            </p>
          </div>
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
      <KandidatPeriode2027 />
    </div>
  )
}
