import { useState, type ReactNode } from 'react'
import { Lock } from 'lucide-react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import PageBanner, { Breadcrumb } from '../components/PageBanner'
import Election from '../components/sections/Election'
import SyaratCalonKetum from '../components/sections/SyaratCalonKetum'
import { HasilPemilihanPublik, InformasiPemilihanPanel, VotingOnlinePanel } from '../components/sections/PemilihanPublik'
import { Entrepreneurship, Partnership } from '../components/sections/Business'
import {
  ALUMNI_INFO, DPKP_INFO, FORUM_RAPAT, IDENTITAS_ORGANISASI, KELEMBAGAAN, KEANGGOTAAN, KEPENGURUSAN, KEWAJIBAN_ANGGOTA,
  MISI_HMSI, MUKADIMAH_RINGKAS, VISI_HMSI, PEMBAGIAN_IURAN, PRINSIP_KEUANGAN, RAKUSO, SUMBER_ADART, TONGGAK_SEJARAH, TUJUAN_HMSI,
} from '../data/adart'
import { ANGKATAN_NAMA, FILOSOFI_LOGO, PERIODE_KEPENGURUSAN } from '../data/content'
import { SEJARAH_HMSI } from '../data/sejarah'
import { BouncyAccordion } from '../components/motion/bouncy-accordion'
import { StrukturOrganisasi } from '../components/struktur/StrukturOrganisasi'
import { StrukturPerBidang } from '../components/struktur/StrukturPerBidang'
import { LinimasaWarisan } from '../components/sejarah/LinimasaWarisan'
import { BannerGenerasi } from '../components/sejarah/BannerGenerasi'
import { DiagramWarna } from '../components/filosofi/DiagramWarna'
import { strukturAndreSebagaiPengurus } from '../data/struktur-andre'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/motion/tabs'
import type { Pengurus, Profil } from '../lib/profil'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

const jejak = 'mx-auto max-w-[1280px] px-5 pt-10 md:px-10'
const judulHalaman = 'font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-[52px]'
const eyebrow = 'text-[13px] font-bold tracking-[0.1em] text-brand-red'

// Kerangka halaman submenu: jejak navigasi, judul, lalu isi.
function Kerangka({ induk, crumb, judul, children }: { induk: { label: string; href: string }; crumb: string; judul: string; children: ReactNode }) {
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={crumb} />
      </div>
      <section className="mx-auto max-w-[1280px] px-5 pb-20 pt-6 md:px-10">
        <div className={eyebrow}>{induk.label.toUpperCase()}</div>
        <h1 className={`mt-1 ${judulHalaman}`}>{judul}</h1>
        <div className="mt-8 flex flex-col gap-6">{children}</div>
        <Link to={induk.href} className="mt-10 inline-flex min-h-11 items-center font-bold text-brand-blue">
          ← Kembali ke {induk.label}
        </Link>
      </section>
    </>
  )
}

function Teks({ isi, kosong }: { isi?: string; kosong: string }) {
  return (
    <div className="whitespace-pre-line rounded-2xl bg-subtle p-6 text-[15px] leading-relaxed text-fg-muted">
      {isi?.trim() ? isi : kosong}
    </div>
  )
}

const PROFIL = { label: 'Tentang Kami', href: '/profil' }

// Halaman induk: daftar nama angkatan. Tiap angkatan punya halaman sendiri.
export function SejarahAngkatanPage() {
  return (
    <Kerangka induk={PROFIL} crumb="Sejarah nama per angkatan" judul="Sejarah nama per angkatan">
      <p className="mb-6 max-w-3xl text-[15px] leading-relaxed text-[#4A5160]">Setiap angkatan HMSI punya nama dan sejarahnya sendiri. Urutannya dari angkatan terbaru ke yang lebih lama.</p>
      <LinimasaWarisan
        kosong="Belum ada angkatan yang dipublikasikan."
        items={ANGKATAN_NAMA.map((a) => ({
          id: a.slug,
          tahun: a.tahun ?? a.periode,
          judul: `Angkatan ${a.nama}`,
          isi: a.deskripsi,
        }))}
      />
    </Kerangka>
  )
}

export function SejarahAngkatanDetailPage() {
  const { slug = '' } = useParams()
  const item = ANGKATAN_NAMA.find((a) => a.slug === slug)
  const induk = { label: 'Sejarah nama per angkatan', href: '/profil/sejarah/angkatan' }
  if (!item) {
    return (
      <Kerangka induk={induk} crumb="Tidak ditemukan" judul="Angkatan tidak ditemukan">
        <p className="text-fg-muted">Halaman ini tidak tersedia.</p>
      </Kerangka>
    )
  }
  return (
    <Kerangka induk={induk} crumb={`Angkatan ${item.nama}`} judul={`Angkatan ${item.nama}`}>
      <BannerGenerasi judul={item.nama} periode={item.periode ?? item.tahun} foto={item.foto} />
      <div className="rounded-2xl bg-subtle p-8 text-center">
        <p className="font-display text-2xl font-extrabold">Segera hadir</p>
        <p className="mt-2 text-[15px] text-[#4A5160]">Sejarah Angkatan {item.nama} sedang disiapkan. Situs web HMSI masih dalam tahap pengembangan.</p>
      </div>
    </Kerangka>
  )
}

export function ProfilSejarahPage() {
  const { data, loading } = useApi<Profil>('/profil')
  return (
    <Kerangka induk={PROFIL} crumb="Sejarah" judul="Sejarah HMSI">
      <div>
        <h2 className="mb-3 text-lg font-bold">Tonggak organisasi</h2>
        <ol className="relative flex flex-col gap-6 pl-8" aria-label="Linimasa tonggak organisasi">
          <span className="absolute bottom-2 left-[11px] top-2 w-[2px] bg-line" aria-hidden="true" />
          {TONGGAK_SEJARAH.map((t, i) => (
            <li key={t.tanggal} className="relative flex flex-col gap-2 rounded-2xl border border-edge bg-surface p-5">
              <span
                className={`absolute -left-8 top-6 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[11px] font-extrabold text-white ${i === 0 ? 'bg-brand-red' : 'bg-brand-blue'}`}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="inline-flex w-fit items-center rounded-full bg-[#e8eefb] px-3 py-0.5 text-[13px] font-bold text-[#1e3a8a]">{t.tanggal}</span>
              <span className="font-display text-lg font-bold">{t.judul}</span>
              <span className="text-[15px] leading-relaxed text-fg-muted">{t.rincian}</span>
            </li>
          ))}
        </ol>
        <section className="mt-10" aria-labelledby="pendiri-hmsi">
          <h2 id="pendiri-hmsi" className="mb-3 text-lg font-bold">Pendiri HMSI</h2>
          <p className="mb-3 text-[15px] text-[#4A5160]">Pengurus HMSI periode 2021-2022:</p>
          <ol className="grid list-decimal gap-2 pl-6 text-[15px] sm:grid-cols-2">
            <li key="Afsyal Suwandi">Afsyal Suwandi</li>
            <li key="Citra Asyifa Bachtiar">Citra Asyifa Bachtiar</li>
            <li key="Syahwafa Andaruni">Syahwafa Andaruni</li>
            <li key="Novi Dwi Lestari">Novi Dwi Lestari</li>
            <li key="Dede Maulana">Dede Maulana</li>
            <li key="Ratna Sari Dewi">Ratna Sari Dewi</li>
            <li key="Abdul Rohman">Abdul Rohman</li>
            <li key="Desi Fitriani">Desi Fitriani</li>
            <li key="Dhea Amalia Putri">Dhea Amalia Putri</li>
            <li key="Mohammad Reza">Mohammad Reza</li>
            <li key="Tubagus Muhammad Alviansyah">Tubagus Muhammad Alviansyah</li>
          </ol>
        </section>
        <p className="mt-2 text-[13px] text-fg-muted">{SUMBER_ADART}</p>
      </div>
      <div>
        <h2 className="mb-3 text-lg font-bold">Kisah HMSI</h2>
        {loading ? <p className="text-fg-muted">Memuat...</p> : <Teks isi={data?.sejarah?.trim() ? data.sejarah : SEJARAH_HMSI} kosong={SEJARAH_HMSI} />}
      </div>
      <Link to="/profil/ad-art" className="inline-flex min-h-11 w-fit items-center font-bold text-brand-blue">Baca dasar organisasi (AD/ART)</Link>
    </Kerangka>
  )
}

// Halaman induk: daftar semua logo, filosofi baju, maskot, dan lambang. Tiap item punya halaman sendiri.
export function ProfilFilosofiLogoPage() {
  const [notifKunci, setNotifKunci] = useState('')
  return (
    <Kerangka induk={PROFIL} crumb="Filosofi logo" judul="Filosofi logo dan identitas HMSI">
      <section className="mb-12 flex flex-col gap-6" aria-labelledby="siapa-kami">
        <div>
          <h2 id="siapa-kami" className="font-display text-3xl font-extrabold tracking-tight">Siapa kami?</h2>
          <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-[#4A5160]">
            HMSI UNPAM (Himpunan Mahasiswa Sistem Informasi Universitas Pamulang) adalah organisasi kemahasiswaan yang mewadahi mahasiswa program studi Sistem Informasi dalam mengembangkan minat, bakat, dan potensi di bidang teknologi informasi.
          </p>
        </div>
        <DiagramWarna />
      </section>
      <h2 className="mb-4 font-display text-2xl font-extrabold tracking-tight">Logo dan identitas</h2>
      {notifKunci && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-brand-red/30 bg-brand-red/5 px-4 py-3 text-sm font-semibold text-brand-red"
        >
          <span className="flex items-center gap-2">
            <Lock className="h-4 w-4 flex-none" aria-hidden="true" />
            {notifKunci} masih dikunci oleh admin.
          </span>
          <button
            type="button"
            onClick={() => setNotifKunci('')}
            className="cursor-pointer rounded-md px-2 py-1 text-xs font-bold hover:bg-brand-red/10"
          >
            Tutup
          </button>
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {FILOSOFI_LOGO.map((f) => (
          <li key={f.slug}>
            {f.terkunci ? (
              <button
                type="button"
                onClick={() => setNotifKunci(f.nama)}
                aria-disabled="true"
                className="flex min-h-11 w-full cursor-not-allowed flex-col gap-4 rounded-2xl border border-edge bg-subtle/70 p-5 text-left text-fg-muted transition-colors hover:border-brand-red/40"
              >
                <div className="flex h-28 w-full flex-col items-center justify-center gap-2 rounded-xl bg-subtle text-fg-muted">
                  <Lock className="h-7 w-7 text-brand-red/80" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide text-brand-red">Masih dikunci admin</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-fg-muted">{f.nama}</span>
                  <span className="rounded-full bg-brand-red/10 px-2.5 py-0.5 text-[11px] font-bold text-brand-red">Terkunci</span>
                </div>
              </button>
            ) : (
              <Link to={`/profil/filosofi-logo/${f.slug}`} className="flex min-h-11 flex-col gap-4 rounded-2xl border border-edge p-5 text-fg no-underline hover:border-ink">
                <GambarFilosofi src={f.src} nama={f.nama} className="h-28 w-full" />
                <span className="font-bold">{f.nama}</span>
              </Link>
            )}
          </li>
        ))}
      </ul>
    </Kerangka>
  )
}

function Bagian({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 text-lg font-bold">{judul}</h2>
      {children}
    </div>
  )
}

const kartu = 'rounded-2xl border border-edge p-5'

// Dasar organisasi: ringkasan AD/ART yang berlaku untuk semua periode.
export function ProfilAdArtPage() {
  return (
    <Kerangka induk={PROFIL} crumb="AD/ART" judul="Dasar organisasi (AD/ART)">
      <p className="max-w-3xl text-[15px] leading-relaxed text-fg-muted">{SUMBER_ADART} Halaman ini merangkum isinya. Bila ada perbedaan, naskah AD/ART yang berlaku.</p>
      <a
        href="/dokumen/AD-ART_HMSI.pdf"
        download="AD-ART_HMSI.pdf"
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white no-underline hover:bg-ink"
      >
        Unduh AD/ART (PDF)
      </a>

      <Bagian judul="Identitas organisasi">
        <dl className="grid gap-3 sm:grid-cols-2">
          {IDENTITAS_ORGANISASI.map((i) => (
            <div key={i.label} className={kartu}>
              <dt className="text-[13px] font-bold tracking-[0.08em] text-fg-muted">{i.label.toUpperCase()}</dt>
              <dd className="mt-1 font-semibold">{i.nilai}</dd>
              <dd className="mt-1 text-[13px] text-fg-muted">{i.pasal}</dd>
            </div>
          ))}
        </dl>
      </Bagian>

      <Bagian judul="Mukadimah">
        <p className="rounded-2xl bg-subtle p-6 text-[15px] leading-relaxed text-fg-muted">{MUKADIMAH_RINGKAS}</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="RAKUSO">
          {RAKUSO.map((r) => (
            <li
              key={r.huruf}
              className="flex flex-col items-center gap-3 rounded-2xl border border-edge bg-surface px-4 py-6 text-center transition-colors hover:border-brand-blue"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-blue font-display text-2xl font-extrabold text-white" aria-hidden="true">
                {r.huruf}
              </span>
              <span className="font-display text-base font-bold">{r.arti}</span>
            </li>
          ))}
        </ul>
      </Bagian>

      <Bagian judul="Tujuan dan misi">
        <p className="rounded-2xl bg-subtle p-6 text-[15px] leading-relaxed text-fg-muted">{TUJUAN_HMSI}</p>
        <ol className="mt-3 flex list-decimal flex-col gap-2 pl-6 text-[15px] text-fg-muted">
          {MISI_HMSI.map((m) => <li key={m}>{m}</li>)}
        </ol>
      </Bagian>

      <Bagian judul="Keanggotaan">
        <div className="grid gap-3 md:grid-cols-3">
          {KEANGGOTAAN.map((k) => (
            <div key={k.nama} className={`${kartu} flex flex-col gap-2`}>
              <h3 className="font-bold">{k.nama}</h3>
              <p className="text-[15px] text-fg-muted">{k.siapa}</p>
              <p className="text-[15px]"><span className="font-semibold">Hak: </span>{k.hak}</p>
              <p className="text-[13px] text-fg-muted">{k.masa}</p>
            </div>
          ))}
        </div>
        <h3 className="mb-2 mt-5 font-bold">Kewajiban anggota</h3>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-[15px] text-fg-muted">
          {KEWAJIBAN_ANGGOTA.map((w) => <li key={w}>{w}</li>)}
        </ul>
      </Bagian>

      <Bagian judul="Kelembagaan">
        <ul className="grid gap-3 sm:grid-cols-2">
          {KELEMBAGAAN.map((k) => (
            <li key={k.nama} className={kartu}>
              <span className="font-bold">{k.nama}</span>
              {k.peran && <p className="mt-1 text-[15px] text-fg-muted">{k.peran}</p>}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[13px] text-fg-muted">Daftar kelembagaan menurut ART Pasal 9. Susunan pengurus per periode ada di <Link to="/profil/struktur" className="font-semibold text-brand-blue">Struktur pengurus</Link>.</p>
      </Bagian>

      <Bagian judul="Forum dan rapat">
        <BouncyAccordion
          items={FORUM_RAPAT.map((f) => ({
            id: f.nama,
            title: f.nama,
            description: (
              <>
                <span className="block">{f.fungsi}</span>
                <span className="mt-1 block text-[13px] font-semibold text-fg">{f.jadwal}</span>
              </>
            ),
          }))}
          defaultValue={FORUM_RAPAT[0]?.nama ?? null}
        />
      </Bagian>

      <Bagian judul="Kepengurusan">
        <ul className="flex list-disc flex-col gap-2 pl-6 text-[15px] text-fg-muted">
          {KEPENGURUSAN.map((k) => <li key={k}>{k}</li>)}
        </ul>
      </Bagian>

      <Bagian judul="Dewan Pengawas dan Konsultasi Pengurus (DPKP)">
        <ul className="flex list-disc flex-col gap-2 pl-6 text-[15px] text-fg-muted">
          {DPKP_INFO.map((d) => <li key={d}>{d}</li>)}
        </ul>
      </Bagian>

      <Bagian judul="Alumni">
        <p className="rounded-2xl bg-subtle p-6 text-[15px] leading-relaxed text-fg-muted">{ALUMNI_INFO}</p>
      </Bagian>

      <Bagian judul="Keuangan dan harta benda">
        <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
          {PRINSIP_KEUANGAN.map((p) => (
            <li key={p.nama} className={kartu}>
              <span className="font-bold">{p.nama}</span>
              <p className="mt-1 text-[15px] text-fg-muted">{p.arti}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[15px] text-fg-muted">{PEMBAGIAN_IURAN}</p>
      </Bagian>
    </Kerangka>
  )
}

// Gambar item filosofi. Bila belum ada file, tampil kotak placeholder bertanda kurung siku.
function GambarFilosofi({ src, nama, className }: { src?: string; nama: string; className: string }) {
  if (src) {
    return <img src={src} alt={nama} className={`${className} object-contain`} />
  }
  return (
    <div className={`flex items-center justify-center rounded-xl bg-subtle text-sm font-semibold text-fg-muted ${className}`}>
      [Gambar {nama} belum tersedia]
    </div>
  )
}

export function ProfilVisiMisiPage() {
  const { pilih } = useBahasa()
  const { data, loading } = useApi<Profil>('/profil')
  return (
    <Kerangka induk={PROFIL} crumb="Visi dan misi" judul="Visi dan misi">
      {loading ? (
        <p className="text-fg-muted">Memuat...</p>
      ) : (
        <Tabs defaultValue="visi">
          <TabsList>
            <TabsTrigger value="visi">Visi</TabsTrigger>
            <TabsTrigger value="misi">Misi</TabsTrigger>
          </TabsList>
          <TabsContent value="visi">
            <Teks isi={data?.visi?.trim() ? pilih(data.visi, data.visiEn) : VISI_HMSI} kosong={VISI_HMSI} />
          </TabsContent>
          <TabsContent value="misi">
            {data?.misi?.trim() ? (
              <Teks isi={pilih(data.misi, data.misiEn)} kosong="" />
            ) : (
              <ol className="flex list-decimal flex-col gap-2 rounded-2xl bg-subtle p-6 pl-10 text-[15px] leading-relaxed text-fg-muted">
                {MISI_HMSI.map((m) => <li key={m}>{m}</li>)}
              </ol>
            )}
          </TabsContent>
        </Tabs>
      )}
    </Kerangka>
  )
}

// Daftar periode kepengurusan. Setiap periode punya halaman struktur sendiri.
export function ProfilStrukturPage() {
  const { data, loading, error } = useApi<Pengurus[]>('/struktur')
  const periodes = [...new Set([...PERIODE_KEPENGURUSAN, ...(data ?? []).map((p) => p.periode ?? '')])].filter(Boolean).sort((a, b) => b.localeCompare(a))
  return (
    <Kerangka induk={PROFIL} crumb="Struktur pengurus" judul="Struktur pengurus per periode">
      {loading ? (
        <p className="text-fg-muted">Memuat...</p>
      ) : error ? (
        <p className="text-fg-muted">Struktur belum dapat dimuat.</p>
      ) : !periodes.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">Struktur pengurus belum dipublikasikan.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {periodes.map((p) => (
            <li key={p}>
              {p === '2026-2027' ? (
                <div aria-disabled="true" className="flex min-h-11 cursor-not-allowed flex-col rounded-2xl border border-edge bg-subtle p-5 text-fg-muted">
                  <span className="font-bold">Periode {p}</span>
                  <span className="text-[13px] font-bold uppercase tracking-wide text-brand-red">Segera hadir</span>
                </div>
              ) : (
                <Link to={`/profil/struktur/${p}`} className="flex min-h-11 flex-col rounded-2xl border border-edge p-5 text-fg no-underline hover:border-ink">
                  <span className="font-bold">Periode {p}</span>
                  <span className="text-[13px] text-fg-muted">Lihat struktur pengurus</span>
                </Link>
              )}
            </li>
          ))}
        </ul>
      )}
    </Kerangka>
  )
}

export function StrukturPeriodePage() {
  const { periode = '' } = useParams()
  const [params] = useSearchParams()
  const bagan = params.get('bagan') === 'syifa' ? 'syifa' : params.get('bagan') === 'andre' ? 'andre' : null
  const { data, loading, error } = useApi<Pengurus[]>(`/struktur?periode=${encodeURIComponent(periode)}`)
  const daftar = data ?? []
  return (
    <Kerangka induk={{ label: 'Struktur pengurus', href: '/profil/struktur' }} crumb={`Periode ${periode}`} judul={`Struktur pengurus ${periode}`}>
      {periode === '2021-2022' && (
        <section className="mb-10" aria-labelledby="video-2021">
          <h2 id="video-2021" className="mb-4 font-display text-2xl font-extrabold tracking-tight">Video profil HMSI periode 2021-2022</h2>
          <div className="aspect-video w-full overflow-hidden rounded-2xl border border-edge bg-ink">
            <iframe
              className="h-full w-full"
              src="https://www.youtube-nocookie.com/embed/1fYrKsByK5w"
              title="Video profil HMSI periode 2021-2022"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </section>
      )}
      {periode === '2026-2027' ? (
        <div className="rounded-2xl bg-subtle p-8 text-center">
          <p className="font-display text-2xl font-extrabold">Segera hadir</p>
          <p className="mt-2 text-[15px] text-fg-muted">Struktur pengurus periode 2026-2027 sedang disiapkan. Situs web HMSI masih dalam tahap pengembangan.</p>
        </div>
      ) : null}
      {periode === '2025-2026' && (
        <div className="mb-8 flex flex-col gap-4">
          <details className="rounded-2xl border border-edge bg-surface p-5" open={bagan === 'andre'} key={`andre-${bagan}`}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold text-fg">
              Bagan struktur kepengurusan 2025-2026 (ketua umum ANDRE)
              <span aria-hidden="true">▾</span>
            </summary>
            <img src="/struktur/struktur-2025-2026.jpg" alt="Bagan struktur kepengurusan HMSI periode 2025-2026 (ketua umum Andre Nuraiman Assyidik)" className="mt-4 w-full rounded-xl" loading="lazy" />
            <div className="mt-6">
              <StrukturOrganisasi items={strukturAndreSebagaiPengurus()} />
            </div>
          </details>
          <details className="rounded-2xl border border-edge bg-surface p-5" open={bagan === 'syifa'} key={`syifa-${bagan}`}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold text-fg">
              Bagan struktur kepengurusan 2025-2026 (ketua umum SYIFA)
              <span aria-hidden="true">▾</span>
            </summary>
            <div className="mt-4">
              <StrukturOrganisasi items={daftar} ketumAwal="Syifa Albawazir" />
            </div>
          </details>
        </div>
      )}
      {periode === '2026-2027' ? null : loading ? (
        <p className="text-fg-muted">Memuat...</p>
      ) : error ? (
        <p className="text-fg-muted">Struktur belum dapat dimuat.</p>
      ) : !daftar.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">Struktur untuk periode ini belum dipublikasikan.</p>
      ) : periode === '2025-2026' ? null : (
        <StrukturOrganisasi items={daftar} />
      )}
      {periode !== '2026-2027' && daftar.length > 0 && (
        <StrukturPerBidang periode={periode} daftar={periode === '2025-2026' ? strukturAndreSebagaiPengurus() : daftar} />
      )}
    </Kerangka>
  )
}

export function FilosofiLogoDetailPage() {
  const { logo = '' } = useParams()
  const item = FILOSOFI_LOGO.find((f) => f.slug === logo)
  const induk = { label: 'Filosofi logo', href: '/profil/filosofi-logo' }
  if (!item) {
    return (
      <Kerangka induk={induk} crumb="Tidak ditemukan" judul="Item tidak ditemukan">
        <p className="text-fg-muted">Halaman ini tidak tersedia.</p>
      </Kerangka>
    )
  }
  if (item.terkunci) {
    return (
      <Kerangka induk={induk} crumb={item.nama} judul={item.nama}>
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-brand-red/25 bg-subtle p-10 text-center">
          <Lock className="h-9 w-9 text-brand-red" aria-hidden="true" />
          <p className="font-display text-2xl font-extrabold text-fg">Masih dikunci oleh admin</p>
          <p className="max-w-md text-[15px] text-fg-muted">
            Halaman {item.nama} saat ini masih dikunci oleh admin dan belum dipublikasikan.
          </p>
        </div>
      </Kerangka>
    )
  }
  return (
    <Kerangka induk={induk} crumb={item.nama} judul={item.nama}>
      <GambarFilosofi src={item.src} nama={item.nama} className="h-64 w-full max-w-md" />
      <Teks isi={item.deskripsi} kosong={`Penjelasan ${item.nama} belum diisi pengurus.`} />
    </Kerangka>
  )
}

const PEMILIHAN = { label: 'Pemilihan', href: '/pemilihan' }

// Rute lama /pemilihan/tahapan dialihkan ke timeline.
export function PemilihanTahapanRedirect() {
  return <Navigate to="/pemilihan/timeline" replace />
}

export function PemilihanInformasiPage() {
  return (
    <Kerangka induk={PEMILIHAN} crumb="Informasi" judul="Informasi pemilihan">
      <InformasiPemilihanPanel />
    </Kerangka>
  )
}

export function PemilihanTimelinePage() {
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb="Timeline" />
      </div>
      <Election sertakanSyarat={false} />
    </>
  )
}

export function PemilihanPersyaratanPage() {
  return (
    <>
      <PageBanner
        gelap
        crumb="Pemilihan / Persyaratan"
        eyebrow="PEMILIHAN"
        title="Persyaratan calon Ketua Umum"
        description="Syarat utama, tahapan pendaftaran, dan catatan penting bagi calon Ketua Umum HMSI."
      />
      <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
        <SyaratCalonKetum terang />
      </div>
    </>
  )
}

export function PemilihanVotingPage() {
  return (
    <>
      <PageBanner gelap crumb="Pemilihan / Voting online" eyebrow="PEMILIHAN" title="Voting online" description="Jadwal dan tata cara voting online calon Ketua Umum." />
      <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
        <div className="max-w-[760px]">
          <VotingOnlinePanel />
        </div>
      </div>
    </>
  )
}

export function PemilihanHasilPage() {
  return (
    <Kerangka induk={PEMILIHAN} crumb="Hasil" judul="Hasil pemilihan">
      <HasilPemilihanPublik />
    </Kerangka>
  )
}

const KEWIRAUSAHAAN = { label: 'Kewirausahaan', href: '/kewirausahaan' }

export function KewirausahaanKatalogPage() {
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb="Katalog produk" />
      </div>
      <Entrepreneurship />
    </>
  )
}

export function KewirausahaanAjuanPage() {
  return (
    <Kerangka induk={KEWIRAUSAHAAN} crumb="Ajukan kerja sama" judul="Ajukan kerja sama">
      <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">Formulir ajuan kerja sama belum dibuka. Hubungi pengurus HMSI untuk informasi lebih lanjut.</p>
    </Kerangka>
  )
}

const PARTNERSHIP = { label: 'Kemitraan', href: '/partnership' }

export function PartnershipMitraPage() {
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb="Sponsor dan mitra" />
      </div>
      <Partnership />
    </>
  )
}

export function PartnershipJadiMitraPage() {
  return (
    <Kerangka induk={PARTNERSHIP} crumb="Jadi mitra" judul="Jadi mitra HMSI">
      <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">Informasi kemitraan belum diisi pengurus.</p>
    </Kerangka>
  )
}
