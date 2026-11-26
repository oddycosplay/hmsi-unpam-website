import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import SectionHeading from '../components/SectionHeading'
import { api } from '../lib/api'
import { agendaMeta, bulanSingkat, hari, kategoriLabel, kategoriWarna, type Agenda, type Berita } from '../lib/konten'
import { fmtTanggal } from '../lib/proposals'
import { useBahasa } from '../lib/bahasa'

interface PublikasiRingkas {
  id: string
  judul: string
  jenis: string
  tahun: number
  penulis: string
  ringkasan: string
}

interface ArsipRingkas {
  id: string
  judulKegiatan: string
  bidang: string
  tanggalPelaksanaan: string
  jumlahPeserta?: number
  ringkasanJalannya: string
}

interface Hasil {
  q: string
  berita: Berita[]
  agenda: Agenda[]
  publikasi?: PublikasiRingkas[]
  arsip?: ArsipRingkas[]
}

export default function Cari() {
  const { t } = useBahasa()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const [input, setInput] = useState(q)
  const [state, setState] = useState<{ loading: boolean; error: string; data: Hasil | null }>({ loading: false, error: '', data: null })

  useEffect(() => {
    if (q.trim().length < 2) {
      setState({ loading: false, error: '', data: null })
      return
    }
    let aktif = true
    setState((s) => ({ ...s, loading: true, error: '' }))
    void api<Hasil>(`/cari?q=${encodeURIComponent(q)}`).then((r) => {
      if (!aktif) return
      setState(r.ok ? { loading: false, error: '', data: r.data } : { loading: false, error: r.data.error ?? 'Pencarian gagal.', data: null })
    })
    return () => {
      aktif = false
    }
  }, [q])

  function cari(e: FormEvent) {
    e.preventDefault()
    setParams(input.trim() ? { q: input.trim() } : {})
  }

  const { loading, error, data } = state
  const kosong = data && !data.berita.length && !data.agenda.length && !(data.publikasi?.length ?? 0) && !(data.arsip?.length ?? 0)
  const pendek = input.trim().length > 0 && input.trim().length < 2

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading eyebrow={t('PENCARIAN')} title={t('Cari berita, kegiatan, publikasi, dan arsip')} />
      <form onSubmit={cari} role="search" className="mb-8 flex max-w-2xl flex-wrap gap-3">
        <label htmlFor="cari-q" className="sr-only">
          {t('Kata kunci')}
        </label>
        <input
          id="cari-q"
          type="search"
          autoFocus
          maxLength={80}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('Contoh: seminar, prestasi, SASTECH')}
          className="h-12 min-w-0 flex-1 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
        />
        <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {t('Cari')}
        </button>
      </form>
      {pendek && <p className="mb-4 text-sm text-fg-muted">{t('Ketik minimal 2 huruf.')}</p>}
      {loading && <p className="text-fg-muted">{t('Mencari...')}</p>}
      {error && (
        <p role="alert" className="text-[#a3162b]">
          {error && t(error)}
        </p>
      )}
      <div aria-live="polite">
        {kosong && <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Tidak ada hasil untuk “')}{data.q}{t('”. Coba kata lain yang lebih singkat.')}</p>}
        {data && !kosong && (
          <div className="flex flex-col gap-10">
            {data.berita.length > 0 && (
              <section aria-labelledby="h-berita">
                <h2 id="h-berita" className="mb-3 text-lg font-bold">
                  {t('Berita (')}{data.berita.length})
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {data.berita.map((b) => (
                    <Link key={b.id} to={`/berita/${b.id}`} className="flex gap-4 rounded-2xl border border-edge p-4 text-fg no-underline hover:border-brand-blue">
                      <div className={`h-20 w-20 flex-none rounded-xl ${kategoriWarna[b.kategori]}`} />
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold tracking-wider text-fg-muted">
                          {t(kategoriLabel[b.kategori]).toUpperCase()} · {b.terbitAt ? fmtTanggal(b.terbitAt) : ''}
                        </span>
                        <span className="text-[17px] font-semibold leading-snug">{b.judul}</span>
                        {b.ringkasan && <span className="line-clamp-2 text-sm text-fg-muted">{b.ringkasan}</span>}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {data.agenda.length > 0 && (
              <section aria-labelledby="h-agenda">
                <h2 id="h-agenda" className="mb-3 text-lg font-bold">
                  {t('Kegiatan (')}{data.agenda.length})
                </h2>
                <div className="flex flex-col gap-3">
                  {data.agenda.map((a) => (
                    <Link key={a.id} to="/#agenda" className="flex items-center gap-5 rounded-2xl border border-edge p-4 text-fg no-underline hover:border-brand-blue">
                      <div className="flex w-16 flex-none flex-col text-center leading-tight">
                        <span className="font-display text-2xl font-extrabold">{hari(a.tanggal)}</span>
                        <span className="text-xs font-bold text-fg-muted">{bulanSingkat(a.tanggal)}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="font-bold">{a.nama}</span>
                        <span className="text-sm text-fg-muted">{agendaMeta(a)}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {!!data.publikasi?.length && (
              <section aria-labelledby="h-pub">
                <h2 id="h-pub" className="mb-3 text-lg font-bold">
                  {t('Publikasi (')}{data.publikasi.length})
                </h2>
                <div className="flex flex-col gap-3">
                  {data.publikasi.map((p) => (
                    <Link key={p.id} to="/publikasi" className="flex flex-col gap-1 rounded-2xl border border-edge p-4 text-fg no-underline hover:border-brand-blue">
                      <span className="text-xs font-bold text-brand-blue">
                        {p.jenis.toUpperCase()} · {p.tahun} · {p.penulis}
                      </span>
                      <span className="font-bold">{p.judul}</span>
                      {p.ringkasan && <span className="line-clamp-2 text-sm text-fg-muted">{p.ringkasan}</span>}
                    </Link>
                  ))}
                </div>
              </section>
            )}
            {!!data.arsip?.length && (
              <section aria-labelledby="h-arsip">
                <h2 id="h-arsip" className="mb-3 text-lg font-bold">
                  {t('Arsip Kegiatan (')}{data.arsip.length})
                </h2>
                <div className="flex flex-col gap-3">
                  {data.arsip.map((ar) => (
                    <Link key={ar.id} to="/arsip" className="flex flex-col gap-1 rounded-2xl border border-edge p-4 text-fg no-underline hover:border-brand-blue">
                      <span className="text-xs font-bold text-brand-blue">
                        {ar.bidang} · {fmtTanggal(ar.tanggalPelaksanaan)}
                      </span>
                      <span className="font-bold">{ar.judulKegiatan}</span>
                      <span className="line-clamp-2 text-sm text-fg-muted">{ar.ringkasanJalannya}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
