import { useEffect, useState } from 'react'
import SectionHeading from '../components/SectionHeading'
import { jenisOpsi, type DaftarPublikasi, type Publikasi as P } from '../lib/publikasi'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

function Kartu({ p }: { p: P }) {
  const { t } = useBahasa()
  const [buka, setBuka] = useState(false)
  const panjang = p.abstrak.length > 280
  return (
    <li className="flex flex-col gap-2 rounded-2xl border border-edge bg-surface p-5">
      <div className="flex flex-wrap items-center gap-2 text-[13px] text-fg-muted">
        <span className="rounded-full bg-[#e8eefb] px-3 py-0.5 text-xs font-bold text-[#1e3a8a]">{p.jenisLabel}</span>
        <span>{p.tahun}</span>
      </div>
      <h2 className="text-lg font-bold leading-snug">{p.judul}</h2>
      <p className="text-sm font-semibold text-fg-muted">{p.penulis}</p>
      <p className={`whitespace-pre-line text-[15px] ${!buka && panjang ? 'line-clamp-3' : ''}`}>{p.abstrak}</p>
      {panjang && (
        <button type="button" onClick={() => setBuka(!buka)} aria-expanded={buka} className="min-h-11 w-fit cursor-pointer border-0 bg-transparent p-0 text-sm font-bold text-brand-blue">
          {buka ? t('Tutup abstrak') : t('Baca abstrak lengkap')}
        </button>
      )}
      {p.kataKunci.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label={t('Kata kunci')}>
          {p.kataKunci.map((k) => (
            <li key={k} className="rounded-full bg-subtle px-2.5 py-0.5 text-xs font-semibold text-fg-muted">{k}</li>
          ))}
        </ul>
      )}
      {p.kegiatan && <p className="text-sm text-fg-muted">{t('Luaran kegiatan:')}{' '}<b className="text-fg">{p.kegiatan}</b></p>}
      {p.berkasNama && (
        <a href={`/api/publikasi/${p.id}/berkas`} download className="inline-flex min-h-11 w-fit items-center font-bold text-brand-blue">
          {t('Unduh dokumen (')}{p.berkasTipe}) ↓
        </a>
      )}
      {p.tautan && (
        <a href={p.tautan} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 w-fit items-center font-bold text-brand-blue">
          {t('Buka publikasi (tab baru) ↗')}
        </a>
      )}
    </li>
  )
}

export default function Publikasi() {
  const { t } = useBahasa()
  const [q, setQ] = useState('')
  const [qCari, setQCari] = useState('')
  const [jenis, setJenis] = useState('')
  const [tahun, setTahun] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setQCari(q.trim()), 300)
    return () => clearTimeout(t)
  }, [q])
  const qs = new URLSearchParams()
  if (qCari) qs.set('q', qCari)
  if (jenis) qs.set('jenis', jenis)
  if (tahun) qs.set('tahun', tahun)
  const { data, loading, error } = useApi<DaftarPublikasi>(`/publikasi${qs.size ? `?${qs}` : ''}`)
  const menyaring = Boolean(qCari || jenis || tahun)
  const reset = () => {
    setQ('')
    setQCari('')
    setJenis('')
    setTahun('')
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading eyebrow={t('PUBLIKASI')} title={t('Publikasi mahasiswa')} description={t('Jurnal, prosiding, artikel, dan karya tulis ilmiah mahasiswa Sistem Informasi. Tiap karya menautkan ke sumber aslinya atau menyediakan dokumennya.')} />
      <form role="search" onSubmit={(e) => e.preventDefault()} className="mb-8 flex max-w-3xl flex-wrap items-end gap-3">
        <div className="flex min-w-60 flex-[2] flex-col gap-1.5">
          <label htmlFor="pb-q" className="text-[13px] font-bold">{t('Cari judul, penulis, atau kata kunci')}</label>
          <input id="pb-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3" />
        </div>
        <div className="flex min-w-36 flex-1 flex-col gap-1.5">
          <label htmlFor="pb-jenis" className="text-[13px] font-bold">{t('Jenis')}</label>
          <select id="pb-jenis" value={jenis} onChange={(e) => setJenis(e.target.value)} className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3">
            <option value="">{t('Semua jenis')}</option>
            {jenisOpsi.map((o) => (
              <option key={o.value} value={o.value}>{t(o.label)}</option>
            ))}
          </select>
        </div>
        <div className="flex min-w-28 flex-1 flex-col gap-1.5">
          <label htmlFor="pb-tahun" className="text-[13px] font-bold">{t('Tahun')}</label>
          <select id="pb-tahun" value={tahun} onChange={(e) => setTahun(e.target.value)} className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3">
            <option value="">{t('Semua tahun')}</option>
            {(data?.tahun ?? []).map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        {menyaring && (
          <button type="button" onClick={reset} className="min-h-11 cursor-pointer rounded-[10px] border border-edge bg-surface px-4 text-sm font-bold">{t('Hapus saringan')}</button>
        )}
      </form>
      <p role="status" className="mb-4 text-sm text-fg-muted">{loading ? '' : error ? '' : `${data?.items.length ?? 0} publikasi${menyaring ? ' sesuai saringan' : ''}`}</p>
      {loading && !data ? (
        <p className="text-fg-muted">{t('Memuat publikasi...')}</p>
      ) : error ? (
        <p role="alert" className="text-[#a3162b]">{error && t(error)}</p>
      ) : !data?.items.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{menyaring ? t('Tidak ada publikasi yang cocok. Ubah kata pencarian atau hapus saringan.') : t('Belum ada publikasi yang ditampilkan.')}</p>
      ) : (
        <ul className="flex max-w-3xl flex-col gap-4">
          {data.items.map((p) => (
            <Kartu key={p.id} p={p} />
          ))}
        </ul>
      )}
    </div>
  )
}
