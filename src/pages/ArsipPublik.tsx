import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { luaranLabel, type Luaran } from '../lib/beritaAcara'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

interface ArsipPublikItem {
  id: string
  namaKegiatan: string
  bidang: string
  tanggal: string
  periode: string
  jumlahPeserta: number
  ringkasan: string
  luaran: Luaran
  luaranJudul?: string
  luaranLink?: string
  publikasiId?: string
  publikasiJudul?: string
  agendaId?: string
  beritaId?: string
  albumId?: string
  sumber?: 'berita_acara' | 'agenda' | 'berita' | 'proker'
}

const input = 'h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'

export default function ArsipPublik() {
  const { t } = useBahasa()
  const [searchParams] = useSearchParams()
  const { data, loading, error } = useApi<ArsipPublikItem[]>('/arsip')
  const [q, setQ] = useState('')
  const [bidang, setBidang] = useState('')
  const [periode, setPeriode] = useState(() => searchParams.get('periode') ?? '')

  const daftarBidang = useMemo(() => Array.from(new Set((data ?? []).map((x) => x.bidang))).sort(), [data])
  const daftarPeriode = useMemo(() => Array.from(new Set((data ?? []).map((x) => x.periode).filter(Boolean))).sort().reverse(), [data])

  const tersaring = useMemo(() => {
    return (data ?? []).filter((r) => {
      if (bidang && r.bidang !== bidang) return false
      if (periode && r.periode !== periode) return false
      if (q.trim()) {
        const ql = q.trim().toLowerCase()
        if (
          !r.namaKegiatan.toLowerCase().includes(ql) &&
          !r.ringkasan.toLowerCase().includes(ql) &&
          !(r.luaranJudul ?? '').toLowerCase().includes(ql)
        ) {
          return false
        }
      }
      return true
    })
  }, [data, bidang, periode, q])

  return (
    <section className="mx-auto max-w-295 px-6 py-14">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl font-extrabold tracking-tight">{t('Arsip Kegiatan HMSI')}</h1>
          <p className="mt-2 text-fg-muted">
            {t('Dokumentasi ringkasan kegiatan HMSI yang telah terlaksana beserta capaian peserta dan luarannya, terbuka untuk mahasiswa dan publik.')}
          </p>
        </div>

        <div className="mt-8 grid gap-3 rounded-2xl border border-edge bg-surface p-5 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ap-q" className="text-[13px] font-bold">
              {t('Cari kegiatan atau luaran')}
            </label>
            <input
              id="ap-q"
              type="search"
              placeholder={t('Ketik judul kegiatan...')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className={input}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ap-periode" className="text-[13px] font-bold">
              {t('Periode kepengurusan')}
            </label>
            <select id="ap-periode" value={periode} onChange={(e) => setPeriode(e.target.value)} className={input}>
              <option value="">{t('Semua periode')}</option>
              {daftarPeriode.map((p) => (
                <option key={p} value={p}>
                  {t('Periode')}{' '}{p}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ap-bidang" className="text-[13px] font-bold">
              {t('Bidang penyelenggara')}
            </label>
            <select id="ap-bidang" value={bidang} onChange={(e) => setBidang(e.target.value)} className={input}>
              <option value="">{t('Semua bidang')}</option>
              {daftarBidang.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="mt-8 text-fg-muted">{t('Memuat arsip kegiatan...')}</p>
        ) : error ? (
          <p className="mt-8 rounded-xl bg-[#fdecef] p-4 text-sm font-semibold text-[#a3162b]">{error && t(error)}</p>
        ) : tersaring.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-edge bg-surface p-8 text-center">
            <p className="font-semibold text-fg-muted">
              {(data ?? []).length === 0 ? t('Belum ada arsip kegiatan yang dipublikasikan.') : t('Tidak ada kegiatan yang cocok dengan saringan.')}
            </p>
            {(q || bidang || periode) && (
              <button
                type="button"
                onClick={() => {
                  setQ('')
                  setBidang('')
                  setPeriode('')
                }}
                className="mt-4 min-h-11 cursor-pointer rounded-xl border border-edge bg-subtle px-5 text-sm font-bold"
              >
                {t('Reset saringan')}
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm text-fg-muted" role="status">
              {t('Menampilkan')}{' '}{tersaring.length}{' '}{t('kegiatan terlaksana')}
            </p>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {tersaring.map((k) => (
                <article key={k.id} className="flex flex-col justify-between gap-4 rounded-2xl border border-edge bg-surface p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="rounded-full bg-[#e8eefb] px-3 py-1 text-brand-blue">{k.bidang}</span>
                      {k.periode && <span className="rounded-full bg-subtle px-3 py-1 text-fg-muted">{t('Periode')}{' '}{k.periode}</span>}
                      <span className="text-fg-muted">{fmtTanggal(k.tanggal)}</span>
                    </div>
                    <h2 className="mt-3 font-display text-xl font-extrabold">{k.namaKegiatan}</h2>
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-fg/90">{k.ringkasan}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-edge pt-4 text-xs">
                    <span className="font-semibold text-fg-muted">
                      {k.jumlahPeserta > 0
                        ? `${t('Peserta hadir:')} ${k.jumlahPeserta} ${t('orang')}`
                        : t('Kegiatan terlaksana')}
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      {k.luaran !== 'tidak_ada' && k.sumber === 'berita_acara' && (
                        <span className="rounded-lg bg-subtle px-2.5 py-1 font-bold text-fg">
                          {t(luaranLabel[k.luaran])}
                          {k.luaranJudul ? `: ${k.luaranJudul}` : ''}
                        </span>
                      )}
                      {k.luaranLink && (
                        <a href={k.luaranLink} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">
                          {t('Lihat luaran ↗')}
                        </a>
                      )}
                      {k.beritaId && (
                        <Link to={`/berita/${k.beritaId}`} className="font-bold text-brand-blue">
                          {t('Baca berita →')}
                        </Link>
                      )}
                      {k.albumId && (
                        <Link to={`/galeri/${k.albumId}`} className="font-bold text-brand-blue">
                          {t('Lihat galeri →')}
                        </Link>
                      )}
                      {k.agendaId && !k.beritaId && (
                        <Link to={`/agenda/${k.agendaId}`} className="font-bold text-brand-blue">
                          {t('Detail agenda →')}
                        </Link>
                      )}
                      {k.publikasiId && (
                        <Link to="/publikasi" className="font-bold text-brand-blue">
                          {t('Lihat di Publikasi →')}
                        </Link>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
    </section>
  )
}
