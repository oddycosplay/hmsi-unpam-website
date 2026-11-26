import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Pengurus, Profil } from '../../lib/profil'
import { useApi } from '../../lib/useApi'
import { FILOSOFI_LOGO } from '../../data/content'
import { MISI_HMSI, VISI_HMSI } from '../../data/adart'
import { BIDANG_BAKU, DEPARTEMEN_PER_BIDANG } from '../../lib/types'
import { useBahasa } from '../../lib/bahasa'

const warna = ['bg-brand-red', 'bg-brand-blue', 'bg-ink', 'bg-slate-400']

function Teks({ judul, isi }: { judul: string; isi: string }) {
  const { t } = useBahasa()
  return (
    <div className="rounded-2xl bg-subtle p-5">
      <div className="font-bold">{judul}</div>
      {isi ? <div className="whitespace-pre-line text-[15px] text-fg-muted">{isi}</div> : <div className="text-[15px] text-fg-muted">{t("Belum diisi pengurus.")}</div>}
    </div>
  )
}

// ringkas: di landing hanya pimpinan dan Kabid; anggota biasa tampil di halaman Profil lengkap.
export default function Profile({ ringkas = false }: { ringkas?: boolean }) {
  const { t, pilih } = useBahasa()
  const profil = useApi<Profil>('/profil')
  const struktur = useApi<Pengurus[]>('/struktur')
  const [buka, setBuka] = useState<'sejarah' | 'filosofiLogo' | 'maskot' | null>(null)
  const maskot = FILOSOFI_LOGO.find((f) => f.slug === 'maskot')?.deskripsi ?? ''
  const p = profil.data
  const semua = struktur.data ?? []
  const periodeTerbaru = [...new Set(semua.map((s) => s.periode ?? ''))].sort((a, b) => b.localeCompare(a))[0]
  const periodeIni = semua.filter((s) => (s.periode ?? '') === periodeTerbaru)
  const daftar = ringkas ? periodeIni.filter((s) => !/anggota/i.test(s.jabatan)) : periodeIni
  const tersembunyi = periodeIni.length - daftar.length
  const ketum = semua
    .filter((s) => /ketua umum|ketum/i.test(s.jabatan))
    .sort((a, b) => (b.periode ?? '').localeCompare(a.periode ?? ''))

  return (
    <section id="profil">
      <div className="mx-auto flex max-w-[1280px] flex-wrap gap-12 px-5 py-20 md:px-10">
        <div className="flex min-w-[280px] flex-[1_1_380px] flex-col gap-4">
          <div className="text-[13px] font-bold tracking-[0.1em] text-brand-red">{t("PROFIL")}</div>
          <h2 className="font-display text-3xl font-extrabold tracking-tight md:text-[40px]">{t("Mengenal HMSI")}</h2>
          <p className="text-fg-muted">
            {pilih(p?.tentang || 'Himpunan Mahasiswa Sistem Informasi adalah wadah mahasiswa Program Studi Sistem Informasi Universitas Pamulang untuk berkegiatan, berkarya, dan berprestasi.', p?.tentangEn)}
          </p>
          <div className="flex flex-wrap gap-2">
            {([['sejarah', 'Sejarah'], ['filosofiLogo', 'Filosofi logo'], ['maskot', 'Maskot']] as const).map(([k, t]) => (
              <button
                key={k}
                type="button"
                aria-expanded={buka === k}
                onClick={() => setBuka(buka === k ? null : k)}
                className={`min-h-11 cursor-pointer rounded-full border border-ink px-4 text-[13px] font-semibold ${buka === k ? 'bg-ink text-white' : 'bg-surface'}`}
              >
                {t}
              </button>
            ))}
          </div>
          <Link to="/profil/ad-art" className="inline-flex min-h-11 w-fit items-center font-bold text-brand-blue">
            {t("Dasar organisasi (AD/ART)")}
          </Link>
          {buka && (
            <Teks
              judul={buka === 'sejarah' ? t('Sejarah') : buka === 'maskot' ? t('Maskot') : t('Filosofi logo')}
              isi={buka === 'maskot' ? maskot : (p?.[buka] ?? '')}
            />
          )}
        </div>
        <div className="flex min-w-[280px] flex-[1.3_1_480px] flex-col gap-4">
          <div className="text-[13px] font-bold tracking-[0.1em] text-fg-muted">{t('STRUKTUR PENGURUS')}{p?.periode ? ` · PERIODE ${p.periode}` : ''}</div>
          {struktur.loading ? (
            <p className="text-fg-muted">{t("Memuat...")}</p>
          ) : struktur.error ? (
            <p className="text-fg-muted">{t("Struktur belum dapat dimuat.")}</p>
          ) : !daftar.length ? (
            <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{t("Struktur pengurus belum dipublikasikan.")}</p>
          ) : (
            <div className="flex flex-wrap gap-4">
              {daftar.map((s, i) => (
                <div key={s.id} className="flex min-w-[200px] flex-1 flex-col gap-3 rounded-2xl border border-edge p-5">
                  {s.fotoUrl ? (
                    <img src={s.fotoUrl} alt={`Foto ${s.nama}`} width="64" height="64" loading="lazy" className="h-16 w-16 rounded-full object-cover" />
                  ) : (
                    <div className={`flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold text-white ${warna[i % warna.length]}`} aria-hidden="true">
                      {s.nama.trim().slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="flex flex-col">
                    <span className="font-bold">{s.nama}</span>
                    <span className="text-[13px] text-fg-muted">
                      {s.jabatan}
                      {s.bidang ? ` · ${s.bidang}` : ''}
                      {s.departemen ? ` · ${s.departemen}` : ''}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
          {ringkas && tersembunyi > 0 && (
            <Link to="/profil" className="inline-flex min-h-11 w-fit items-center rounded-full border-2 border-ink px-5 text-sm font-bold text-fg no-underline">
              {t('Lihat semua pengurus dan anggota (')}{periodeIni.length})
            </Link>
          )}
          <div className="mt-4 flex flex-col gap-3">
            <div className="text-[13px] font-bold tracking-[0.1em] text-fg-muted">{t("KETUA UMUM PER PERIODE")}</div>
            {ketum.length ? (
              <ul className="flex flex-col divide-y divide-line rounded-2xl border border-edge">
                {ketum.map((k) => (
                  <li key={k.id} className="flex items-center justify-between gap-3 p-4">
                    <span className="font-bold">{k.nama}</span>
                    <span className="text-[13px] text-fg-muted">{t('Periode')}{' '}{k.periode}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{t("Daftar Ketua Umum belum dipublikasikan.")}</p>
            )}
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <div className="text-[13px] font-bold tracking-[0.1em] text-fg-muted">{t("BIDANG DAN DEPARTEMEN")}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              {BIDANG_BAKU.filter((b) => b.kode !== 'BPH').map((b) => (
                <div key={b.kode} className="rounded-2xl border border-edge p-4">
                  <div className="font-bold">{b.singkat}</div>
                  <div className="text-[13px] text-fg-muted">{b.nama}</div>
                  <div className="mt-1 text-[13px] text-fg-muted">{t("Dipimpin Ketua Bidang, didampingi Wakil Sekretaris Bidang.")}</div>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {DEPARTEMEN_PER_BIDANG[b.kode].map((d) => (
                      <li key={d} className="rounded-full bg-subtle px-3 py-1 text-[13px] font-semibold">{d}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
