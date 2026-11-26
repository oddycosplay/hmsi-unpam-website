import { useMemo, useState } from 'react'
import type { Pengurus } from '../../lib/profil'
import type { Proker, ProkerPublik } from '../../lib/proker'
import { DESKRIPSI_BIDANG } from '../../data/deskripsi-bidang'
import { BIDANG_BAKU, type KodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'
import { useBahasa } from '../../lib/bahasa'

// Urutan tampil bidang: BPH lebih dulu, lalu bidang lain menurut urutan kode.
const urutBidang = (a: string, b: string) => (a === 'BPH' ? -1 : b === 'BPH' ? 1 : a.localeCompare(b, 'id'))
const namaBidang = (kode: string) => BIDANG_BAKU.find((b) => b.kode === kode)?.nama ?? kode
const inisial = (nama: string) =>
  nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((k) => k[0]?.toUpperCase() ?? '')
    .join('')

// Struktur satu periode dipisah per bidang: anggota dengan foto, lalu program kerja bidang itu.
export function StrukturPerBidang({ periode, daftar }: { periode: string; daftar: Pengurus[] }) {
  const { t } = useBahasa()
  const { data: program } = useApi<ProkerPublik>('/proker')
  const bidang = useMemo(() => [...new Set(daftar.map((p) => p.bidang).filter(Boolean))].sort(urutBidang), [daftar])
  const [aktif, setAktif] = useState<string | null>(null)
  const pilih = aktif && bidang.includes(aktif) ? aktif : bidang[0]
  if (!bidang.length) return null

  const anggota = daftar.filter((p) => p.bidang === pilih).sort((a, b) => a.urutan - b.urutan || a.nama.localeCompare(b.nama, 'id'))
  // Endpoint publik hanya mengirim program yang sudah terbit; yang dibatalkan disembunyikan.
  const proker: Proker[] = (program?.items ?? []).filter((x) => x.periode === periode && x.bidang === pilih && !x.batal)

  return (
    <section aria-labelledby="struktur-per-bidang" className="mt-12">
      <h2 id="struktur-per-bidang" className="font-display text-2xl font-extrabold tracking-tight">
        {t('Struktur per bidang')}
      </h2>
      <div role="tablist" aria-label={t('Pilih bidang')} className="mt-4 flex flex-wrap gap-2">
        {bidang.map((b) => (
          <button
            key={b}
            role="tab"
            type="button"
            aria-selected={b === pilih}
            onClick={() => setAktif(b)}
            className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-bold ${b === pilih ? 'border-brand-blue bg-brand-blue text-white' : 'border-edge bg-surface text-fg hover:border-ink'}`}
          >
            {t(namaBidang(b))}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-2xl border border-edge bg-surface p-6">
        <h3 className="font-display text-xl font-extrabold">{t('Deskripsi bidang')}{' '}{t(namaBidang(pilih))}</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-fg-muted">{t(DESKRIPSI_BIDANG[pilih as KodeBidang] ?? 'Deskripsi bidang belum tersedia.')}</p>
      </div>

      <h3 className="mt-8 text-[13px] font-bold tracking-[0.1em] text-brand-red">{t('ANGGOTA BIDANG')}{' '}{t(namaBidang(pilih)).toUpperCase()}</h3>
      <ul className="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {anggota.map((p) => (
          <li key={p.id} className="flex flex-col items-center gap-3 rounded-2xl border border-edge bg-surface p-5 text-center">
            {p.fotoUrl ? (
              <img src={p.fotoUrl} alt={p.nama} loading="lazy" className="h-28 w-28 rounded-full border border-edge object-cover" />
            ) : (
              <span aria-hidden="true" className="flex h-28 w-28 items-center justify-center rounded-full bg-brand-blue font-display text-2xl font-extrabold text-white">
                {inisial(p.nama)}
              </span>
            )}
            <span className="font-bold leading-snug">{p.nama}</span>
            <span className="text-[13px] font-semibold text-brand-blue">{p.jabatan}</span>
            {p.departemen && <span className="text-xs text-fg-muted">{p.departemen}</span>}
          </li>
        ))}
      </ul>

      <h3 className="mt-10 text-[13px] font-bold tracking-[0.1em] text-brand-red">{t('PROGRAM KERJA')}</h3>
      {proker.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{t('Program kerja bidang ini belum dipublikasikan.')}</p>
      ) : (
        <ul className="mt-4 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {proker.map((x) => (
            <li key={x.id} className="flex flex-col gap-2 rounded-2xl border border-edge bg-surface p-5">
              <span className="font-bold leading-snug">{x.nama}</span>
              {x.tanggal && <span className="text-[13px] text-fg-muted">{x.tanggal}</span>}
              {x.deskripsi && <p className="text-[14px] leading-relaxed text-fg">{x.deskripsi}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
