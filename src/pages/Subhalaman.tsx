import { useState, type ReactNode } from 'react'
import { ArrowRight, Compass, Lock, Target, User } from 'lucide-react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import PageBanner, { Breadcrumb } from '../components/PageBanner'
import Election from '../components/sections/Election'
import SyaratCalonKetum from '../components/sections/SyaratCalonKetum'
import { HasilPemilihanPublik, InformasiPemilihanPanel, NavigasiPemilihan, VotingOnlinePanel } from '../components/sections/PemilihanPublik'
import { Entrepreneurship, Partnership } from '../components/sections/Business'
import {
  ALUMNI_INFO, DPKP_INFO, FORUM_RAPAT, IDENTITAS_ORGANISASI, KELEMBAGAAN, KEANGGOTAAN, KEPENGURUSAN, KEWAJIBAN_ANGGOTA,
  MISI_HMSI, MUKADIMAH_RINGKAS, VISI_HMSI, PEMBAGIAN_IURAN, PRINSIP_KEUANGAN, RAKUSO, SUMBER_ADART, TONGGAK_SEJARAH, TUJUAN_HMSI,
} from '../data/adart'
import { ANGKATAN_NAMA, FILOSOFI_LOGO, PERIODE_KEPENGURUSAN, PERIODE_TERKUNCI } from '../data/content'
import { SEJARAH_HMSI } from '../data/sejarah'
import { BouncyAccordion } from '../components/motion/bouncy-accordion'
import { StrukturOrganisasi } from '../components/struktur/StrukturOrganisasi'
import { StrukturPerBidang } from '../components/struktur/StrukturPerBidang'
import { LinimasaWarisan } from '../components/sejarah/LinimasaWarisan'
import { BannerGenerasi } from '../components/sejarah/BannerGenerasi'
import { DiagramWarna } from '../components/filosofi/DiagramWarna'
import { strukturAndreSebagaiPengurus } from '../data/struktur-andre'
import type { Pengurus, Profil } from '../lib/profil'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

const jejak = 'mx-auto max-w-[1280px] px-5 pt-10 md:px-10'
const judulHalaman = 'font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-[52px]'
const eyebrow = 'text-[13px] font-bold tracking-[0.1em] text-brand-red'

// Kerangka halaman submenu: jejak navigasi, judul, lalu isi.
function Kerangka({ induk, crumb, judul, children }: { induk: { label: string; href: string }; crumb: string; judul: string; children: ReactNode }) {
  const { t } = useBahasa()
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={crumb} />
      </div>
      <section className="mx-auto max-w-[1280px] px-5 pb-20 pt-6 md:px-10">
        <div className={eyebrow}>{t(induk.label).toUpperCase()}</div>
        <h1 className={`mt-1 ${judulHalaman}`}>{judul}</h1>
        <div className="mt-8 flex flex-col gap-6">{children}</div>
        <Link to={induk.href} className="mt-10 inline-flex min-h-11 items-center font-bold text-brand-blue">
          {t('← Kembali ke')}{' '}{t(induk.label)}
        </Link>
      </section>
    </>
  )
}

function Teks({ isi, kosong }: { isi?: string; kosong: string }) {
  const { t } = useBahasa()
  // Terjemahkan per baris; teks dari database yang tidak ada di kamus tampil apa adanya.
  const tampil = (isi?.trim() ? isi : kosong).split('\n').map((b) => (b ? t(b) : b)).join('\n')
  return (
    <div className="whitespace-pre-line rounded-2xl bg-subtle p-6 text-[15px] leading-relaxed text-fg-muted">
      {tampil}
    </div>
  )
}

const PROFIL = { label: 'Tentang Kami', href: '/profil' }

// Halaman induk: daftar nama angkatan. Tiap angkatan punya halaman sendiri.
export function SejarahAngkatanPage() {
  const { t } = useBahasa()
  return (
    <Kerangka induk={PROFIL} crumb={t('Sejarah nama per angkatan')} judul={t('Sejarah nama per angkatan')}>
      <p className="mb-6 max-w-3xl text-[15px] leading-relaxed text-[#4A5160]">{t('Setiap angkatan HMSI punya nama dan sejarahnya sendiri. Urutannya dari angkatan terbaru ke yang lebih lama.')}</p>
      <LinimasaWarisan
        kosong={t('Belum ada angkatan yang dipublikasikan.')}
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
  const { t } = useBahasa()
  const { slug = '' } = useParams()
  const item = ANGKATAN_NAMA.find((a) => a.slug === slug)
  const induk = { label: 'Sejarah nama per angkatan', href: '/profil/sejarah/angkatan' }
  if (!item) {
    return (
      <Kerangka induk={induk} crumb={t('Tidak ditemukan')} judul={t('Angkatan tidak ditemukan')}>
        <p className="text-fg-muted">{t('Halaman ini tidak tersedia.')}</p>
      </Kerangka>
    )
  }
  return (
    <Kerangka induk={induk} crumb={`${t('Angkatan')} ${item.nama}`} judul={`${t('Angkatan')} ${item.nama}`}>
      <BannerGenerasi judul={item.nama} periode={item.periode ?? item.tahun} foto={item.foto} />
      <div className="rounded-2xl bg-subtle p-8 text-center">
        <p className="font-display text-2xl font-extrabold">{t('Segera hadir')}</p>
        <p className="mt-2 text-[15px] text-[#4A5160]">{t('Sejarah Angkatan {nama} sedang disiapkan. Situs web HMSI masih dalam tahap pengembangan.').replace('{nama}', item.nama)}</p>
      </div>
    </Kerangka>
  )
}

const PENDIRI_HMSI_UNPAM = [
  'Afsyal Suwandi',
  'Moh. Reza',
  'Tubagus Alviansyah',
  'Dede Maulana',
  'Syahwafaa Andaruni',
  'Dhea Amalia Putri',
  'Ratna Sari Dewi',
  'Arsya Julia',
  'Arvie Gita Safitri',
  'Citra Asyifa Bachtiar',
  'Sukotib',
  'Nopi Dwi Lestari',
  'Desi Fitriani',
]

export function ProfilSejarahPage() {
  const { t } = useBahasa()
  const { data, loading } = useApi<Profil>('/profil')
  return (
    <Kerangka induk={PROFIL} crumb={t('Sejarah')} judul={t('Sejarah HMSI')}>
      <div>
        <h2 className="mb-3 text-lg font-bold">{t('Tonggak organisasi')}</h2>
        <ol className="relative flex flex-col gap-6 pl-8" aria-label={t('Linimasa tonggak organisasi')}>
          <span className="absolute bottom-2 left-[11px] top-2 w-[2px] bg-line" aria-hidden="true" />
          {TONGGAK_SEJARAH.map((x, i) => (
            <li key={x.tanggal} className="relative flex flex-col gap-2 rounded-2xl border border-edge bg-surface p-5">
              <span
                className={`absolute -left-8 top-6 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[11px] font-extrabold text-white ${i === 0 ? 'bg-brand-red' : 'bg-brand-blue'}`}
                aria-hidden="true"
              >
                {i + 1}
              </span>
              <span className="inline-flex w-fit items-center rounded-full bg-[#e8eefb] px-3 py-0.5 text-[13px] font-bold text-[#1e3a8a]">{x.tanggal}</span>
              <span className="font-display text-lg font-bold">{x.judul}</span>
              <span className="text-[15px] leading-relaxed text-fg-muted">{x.rincian}</span>
            </li>
          ))}
        </ol>
        <section className="mt-10 rounded-2xl border border-edge bg-surface p-6 md:p-8" aria-labelledby="pendiri-hmsi">
          <div className="text-center text-xs font-bold uppercase tracking-[0.12em] text-brand-red">
            {t('INISIATOR ORGANISASI')}
          </div>
          <h2 id="pendiri-hmsi" className="mt-1 text-center font-display text-2xl font-extrabold text-ink md:text-3xl">
            {t('13 Pendiri HMSI UNPAM')}
          </h2>
          <ul className="mt-8 grid list-none gap-x-8 gap-y-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {PENDIRI_HMSI_UNPAM.map((nama) => (
              <li key={nama} className="flex items-center gap-2.5 border-b border-edge/60 pb-3 text-[15px] font-bold text-[#d97706]">
                <User className="h-4 w-4 shrink-0 text-[#d97706]" aria-hidden="true" />
                <span>{nama}</span>
              </li>
            ))}
          </ul>
        </section>
        <p className="mt-2 text-[13px] text-fg-muted">{SUMBER_ADART}</p>
      </div>
      <div>
        <h2 className="mb-3 text-lg font-bold">{t('Kisah HMSI')}</h2>
        {loading ? <p className="text-fg-muted">{t('Memuat...')}</p> : <Teks isi={data?.sejarah?.trim() ? data.sejarah : SEJARAH_HMSI} kosong={SEJARAH_HMSI} />}
      </div>
      <Link to="/profil/ad-art" className="inline-flex min-h-11 w-fit items-center font-bold text-brand-blue">{t('Baca dasar organisasi (AD/ART)')}</Link>
    </Kerangka>
  )
}

// Halaman induk: daftar semua logo, filosofi baju, maskot, dan lambang. Tiap item punya halaman sendiri.
export function ProfilFilosofiLogoPage() {
  const { t } = useBahasa()
  const [notifKunci, setNotifKunci] = useState('')
  return (
    <Kerangka induk={PROFIL} crumb={t('Filosofi logo')} judul={t('Filosofi logo dan identitas HMSI')}>
      <section className="mb-12 flex flex-col gap-6" aria-labelledby="siapa-kami">
        <div>
          <h2 id="siapa-kami" className="font-display text-3xl font-extrabold tracking-tight">{t('Siapa kami?')}</h2>
          <p className="mt-3 max-w-3xl text-[17px] leading-relaxed text-[#4A5160]">
            {t('HMSI UNPAM (Himpunan Mahasiswa Sistem Informasi Universitas Pamulang) adalah organisasi kemahasiswaan yang mewadahi mahasiswa program studi Sistem Informasi dalam mengembangkan minat, bakat, dan potensi di bidang teknologi informasi.')}
          </p>
        </div>
        <DiagramWarna />
      </section>
      <h2 className="mb-4 font-display text-2xl font-extrabold tracking-tight">{t('Logo dan identitas')}</h2>
      {notifKunci && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-brand-red/30 bg-brand-red/5 px-4 py-3 text-sm font-semibold text-brand-red"
        >
          <span className="flex items-center gap-2">
            <Lock className="h-4 w-4 flex-none" aria-hidden="true" />
            {notifKunci}{' '}{t('masih dikunci oleh admin.')}
          </span>
          <button
            type="button"
            onClick={() => setNotifKunci('')}
            className="cursor-pointer rounded-md px-2 py-1 text-xs font-bold hover:bg-brand-red/10"
          >
            {t('Tutup')}
          </button>
        </div>
      )}
      <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
        {FILOSOFI_LOGO.map((f) => (
          <li key={f.slug}>
            {f.terkunci ? (
              <button
                type="button"
                onClick={() => setNotifKunci(t(f.nama))}
                aria-disabled="true"
                className="flex min-h-11 w-full cursor-not-allowed flex-col gap-4 rounded-2xl border border-edge bg-subtle/70 p-5 text-left text-fg-muted transition-colors hover:border-brand-red/40"
              >
                <div className="flex h-28 w-full flex-col items-center justify-center gap-2 rounded-xl bg-subtle text-fg-muted">
                  <Lock className="h-7 w-7 text-brand-red/80" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase tracking-wide text-brand-red">{t('Masih dikunci admin')}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-fg-muted">{t(f.nama)}</span>
                  <span className="rounded-full bg-brand-red/10 px-2.5 py-0.5 text-[11px] font-bold text-brand-red">{t('Terkunci')}</span>
                </div>
              </button>
            ) : (
              <Link to={`/profil/filosofi-logo/${f.slug}`} className="flex min-h-11 flex-col gap-4 rounded-2xl border border-edge p-5 text-fg no-underline hover:border-ink">
                <GambarFilosofi src={f.src} nama={f.nama} className="h-28 w-full" />
                <span className="font-bold">{t(f.nama)}</span>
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
  const { t } = useBahasa()
  return (
    <Kerangka induk={PROFIL} crumb={t('AD/ART')} judul={t('Dasar organisasi (AD/ART)')}>
      <p className="max-w-3xl text-[15px] leading-relaxed text-fg-muted">{SUMBER_ADART}{' '}{t('Halaman ini merangkum isinya. Bila ada perbedaan, naskah AD/ART yang berlaku.')}</p>
      <a
        href="/dokumen/AD-ART_HMSI.pdf"
        download="AD-ART_HMSI.pdf"
        className="inline-flex min-h-11 w-fit items-center gap-2 rounded-xl bg-brand-blue px-5 font-bold text-white no-underline hover:bg-ink"
      >
        {t('Unduh AD/ART (PDF)')}
      </a>

      <Bagian judul={t('Identitas organisasi')}>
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

      <Bagian judul={t('Mukadimah')}>
        <p className="rounded-2xl bg-subtle p-6 text-[15px] leading-relaxed text-fg-muted">{MUKADIMAH_RINGKAS}</p>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label={t('RAKUSO')}>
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

      <Bagian judul={t('Tujuan dan misi')}>
        <p className="rounded-2xl bg-subtle p-6 text-[15px] leading-relaxed text-fg-muted">{TUJUAN_HMSI}</p>
        <ol className="mt-3 flex list-decimal flex-col gap-2 pl-6 text-[15px] text-fg-muted">
          {MISI_HMSI.map((m) => <li key={m}>{m}</li>)}
        </ol>
      </Bagian>

      <Bagian judul={t('Keanggotaan')}>
        <div className="grid gap-3 md:grid-cols-3">
          {KEANGGOTAAN.map((k) => (
            <div key={k.nama} className={`${kartu} flex flex-col gap-2`}>
              <h3 className="font-bold">{k.nama}</h3>
              <p className="text-[15px] text-fg-muted">{k.siapa}</p>
              <p className="text-[15px]"><span className="font-semibold">{t('Hak:')}{' '}</span>{k.hak}</p>
              <p className="text-[13px] text-fg-muted">{k.masa}</p>
            </div>
          ))}
        </div>
        <h3 className="mb-2 mt-5 font-bold">{t('Kewajiban anggota')}</h3>
        <ul className="flex list-disc flex-col gap-1 pl-6 text-[15px] text-fg-muted">
          {KEWAJIBAN_ANGGOTA.map((w) => <li key={w}>{w}</li>)}
        </ul>
      </Bagian>

      <Bagian judul={t('Kelembagaan')}>
        <ul className="grid gap-3 sm:grid-cols-2">
          {KELEMBAGAAN.map((k) => (
            <li key={k.nama} className={kartu}>
              <span className="font-bold">{k.nama}</span>
              {k.peran && <p className="mt-1 text-[15px] text-fg-muted">{k.peran}</p>}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[13px] text-fg-muted">{t('Daftar kelembagaan menurut ART Pasal 9. Susunan pengurus per periode ada di')}{' '}<Link to="/profil/struktur" className="font-semibold text-brand-blue">{t('Struktur pengurus')}</Link>.</p>
      </Bagian>

      <Bagian judul={t('Forum dan rapat')}>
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

      <Bagian judul={t('Kepengurusan')}>
        <ul className="flex list-disc flex-col gap-2 pl-6 text-[15px] text-fg-muted">
          {KEPENGURUSAN.map((k) => <li key={k}>{k}</li>)}
        </ul>
      </Bagian>

      <Bagian judul={t('Dewan Pengawas dan Konsultasi Pengurus (DPKP)')}>
        <ul className="flex list-disc flex-col gap-2 pl-6 text-[15px] text-fg-muted">
          {DPKP_INFO.map((d) => <li key={d}>{d}</li>)}
        </ul>
      </Bagian>

      <Bagian judul={t('Alumni')}>
        <p className="rounded-2xl bg-subtle p-6 text-[15px] leading-relaxed text-fg-muted">{ALUMNI_INFO}</p>
      </Bagian>

      <Bagian judul={t('Keuangan dan harta benda')}>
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
  const { t } = useBahasa()
  if (src) {
    return (
      <img
        src={src}
        alt={nama}
        draggable={false}
        onContextMenu={(e) => e.preventDefault()}
        className={`${className} select-none object-contain`}
      />
    )
  }
  return (
    <div className={`flex items-center justify-center rounded-xl bg-subtle text-sm font-semibold text-fg-muted ${className}`}>
      {t('[Gambar')}{' '}{nama}{' '}{t('belum tersedia]')}
    </div>
  )
}

export function ProfilVisiMisiPage() {
  const { t, pilih } = useBahasa()
  const { data, loading } = useApi<Profil>('/profil')

  const visiTeks = data?.visi?.trim() ? pilih(data.visi, data.visiEn) : VISI_HMSI
  const misiList = data?.misi?.trim()
    ? pilih(data.misi, data.misiEn)
        .split('\n')
        .map((baris) => baris.replace(/^\d+[.)]\s*/, '').trim())
        .filter(Boolean)
    : MISI_HMSI

  return (
    <Kerangka induk={PROFIL} crumb={t('Visi dan misi')} judul={t('Visi dan misi')}>
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : (
        <div className="flex flex-col gap-10">
          {/* Kartu Visi Utama */}
          <section
            aria-labelledby="heading-visi-hmsi"
            className="relative overflow-hidden rounded-3xl bg-ink p-8 text-white shadow-sm md:p-12"
          >
            <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-brand-blue via-blue-400 to-brand-red" aria-hidden="true" />
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-blue text-white" aria-hidden="true">
                <Compass size={22} />
              </span>
              <div>
                <p className="text-xs font-extrabold tracking-[0.14em] text-blue-300 uppercase">
                  {t('ARAH ORGANISASI')}
                </p>
                <h2 id="heading-visi-hmsi" className="font-display text-xl font-extrabold text-white">
                  {t('Visi HMSI UNPAM')}
                </h2>
              </div>
            </div>
            <blockquote className="mt-6 max-w-4xl font-display text-2xl font-extrabold leading-snug tracking-tight text-white md:text-[32px] md:leading-[1.25]">
              &ldquo;{t(visiTeks)}&rdquo;
            </blockquote>
            <p className="mt-6 text-xs text-slate-300">{SUMBER_ADART}</p>
          </section>

          {/* Daftar Misi dalam Grid Kartu Bernomor */}
          <section aria-labelledby="heading-misi-hmsi" className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-red text-white" aria-hidden="true">
                  <Target size={22} />
                </span>
                <div>
                  <p className="text-xs font-extrabold tracking-[0.14em] text-brand-red uppercase">
                    {t('LANGKAH STRATEGIS')}
                  </p>
                  <h2 id="heading-misi-hmsi" className="font-display text-2xl font-extrabold tracking-tight text-fg">
                    {t('Misi HMSI UNPAM')}
                  </h2>
                </div>
              </div>
              <span className="rounded-full border border-edge bg-subtle px-3.5 py-1 text-xs font-bold text-fg-muted">
                {misiList.length} {t('poin misi')}
              </span>
            </div>

            <ol className="grid list-none gap-4 p-0 md:grid-cols-2">
              {misiList.map((m, i) => (
                <li
                  key={m}
                  className="group flex flex-col gap-4 rounded-2xl border border-edge bg-surface p-6 transition-colors hover:border-brand-blue"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue font-display text-base font-extrabold text-white">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[11px] font-bold tracking-[0.1em] text-fg-muted uppercase">
                      {t('Misi')} {i + 1}
                    </span>
                  </div>
                  <p className="text-[16px] font-medium leading-relaxed text-fg">{t(m)}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Nilai Dasar RAKUSO */}
          <section aria-labelledby="heading-rakuso-vm" className="rounded-3xl border border-edge bg-subtle p-6 md:p-8">
            <div className="mb-5">
              <p className="text-xs font-extrabold tracking-[0.14em] text-brand-red uppercase">{t('NILAI DASAR')}</p>
              <h2 id="heading-rakuso-vm" className="mt-1 font-display text-xl font-extrabold text-fg">
                {t('Prinsip RAKUSO HMSI')}
              </h2>
            </div>
            <ul className="grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 lg:grid-cols-6">
              {RAKUSO.map((r) => (
                <li
                  key={r.huruf}
                  className="flex flex-col items-center gap-2.5 rounded-2xl border border-edge bg-surface px-4 py-5 text-center transition-colors hover:border-brand-blue"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-blue font-display text-xl font-extrabold text-white" aria-hidden="true">
                    {r.huruf}
                  </span>
                  <span className="font-display text-sm font-bold text-fg">{t(r.arti)}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Tautan Terkait */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to="/profil/ad-art"
              className="flex items-center justify-between gap-4 rounded-2xl border border-edge bg-surface p-5 text-fg no-underline hover:border-brand-blue"
            >
              <span className="flex flex-col gap-1">
                <span className="font-bold text-brand-blue dark:text-blue-400">{t('Dasar organisasi (AD/ART)')}</span>
                <span className="text-sm text-fg-muted">{t('Pelajari mukadimah, tujuan, keanggotaan, dan kelembagaan HMSI.')}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-brand-blue dark:text-blue-400" aria-hidden="true" />
            </Link>
            <Link
              to="/profil/struktur"
              className="flex items-center justify-between gap-4 rounded-2xl border border-edge bg-surface p-5 text-fg no-underline hover:border-brand-blue"
            >
              <span className="flex flex-col gap-1">
                <span className="font-bold text-brand-blue dark:text-blue-400">{t('Struktur pengurus')}</span>
                <span className="text-sm text-fg-muted">{t('Kenali jajaran pengurus dan bidang kepengurusan HMSI per periode.')}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-brand-blue dark:text-blue-400" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </Kerangka>
  )
}

// Daftar periode kepengurusan. Setiap periode punya halaman struktur sendiri.
export function ProfilStrukturPage() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Pengurus[]>('/struktur')
  const periodes = [...new Set([...PERIODE_KEPENGURUSAN, ...(data ?? []).map((p) => p.periode ?? '')])].filter(Boolean).sort((a, b) => b.localeCompare(a))
  return (
    <Kerangka induk={PROFIL} crumb={t('Struktur pengurus')} judul={t('Struktur pengurus per periode')}>
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : error ? (
        <p className="text-fg-muted">{t('Struktur belum dapat dimuat.')}</p>
      ) : !periodes.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{t('Struktur pengurus belum dipublikasikan.')}</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {periodes.map((p) => {
            const terkunci = PERIODE_TERKUNCI.has(p)
            return (
              <li key={p}>
                <Link to={`/profil/struktur/${p}`} className={`flex min-h-11 flex-col gap-1 rounded-2xl border p-5 text-fg no-underline ${terkunci ? 'border-edge bg-subtle/70 hover:border-brand-red/40' : 'border-edge hover:border-ink'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold">{t('Periode')}{' '}{p}</span>
                    {terkunci && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-red/10 px-2.5 py-0.5 text-[11px] font-bold text-brand-red">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {t('Terkunci')}
                      </span>
                    )}
                  </div>
                  <span className="text-[13px] text-fg-muted">{terkunci ? t('Tahap pengembangan') : t('Lihat struktur pengurus')}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Kerangka>
  )
}

function gabungStrukturAndre(daftar: Pengurus[]): Pengurus[] {
  const sudahAda = new Set(daftar.map((d) => d.nama.trim().toLowerCase()))
  const sudahAdaKetum = daftar.some((d) => d.jabatan.trim().toLowerCase() === 'ketua umum')
  const slotBidang = new Set<string>()
  for (const d of daftar) {
    const b = (d.bidang ?? '').trim().toUpperCase()
    const j = d.jabatan.trim().toLowerCase()
    if (!b) continue
    if (j.includes('kepala bidang') || j.includes('ketua bidang')) slotBidang.add(`${b}:kabid`)
    if (j.includes('wakil sekretaris bidang')) slotBidang.add(`${b}:wasekbid`)
  }
  const tambahan = strukturAndreSebagaiPengurus().filter((item) => {
    const namaKey = item.nama.trim().toLowerCase()
    if (sudahAda.has(namaKey)) return false
    const j = item.jabatan.trim().toLowerCase()
    if (j === 'ketua umum' && sudahAdaKetum) return false
    const b = (item.bidang ?? '').trim().toUpperCase()
    if (b && (j.includes('kepala bidang') || j.includes('ketua bidang')) && slotBidang.has(`${b}:kabid`)) return false
    if (b && j.includes('wakil sekretaris bidang') && slotBidang.has(`${b}:wasekbid`)) return false
    return true
  })
  return [...daftar, ...tambahan]
}

export function StrukturPeriodePage() {
  const { t } = useBahasa()
  const { periode = '' } = useParams()
  const [params] = useSearchParams()
  const bagan = params.get('bagan') === 'syifa' ? 'syifa' : params.get('bagan') === 'andre' ? 'andre' : null
  const { data, loading, error } = useApi<Pengurus[]>(`/struktur?periode=${encodeURIComponent(periode)}`)
  const daftar = data ?? []
  return (
    <Kerangka induk={{ label: 'Struktur pengurus', href: '/profil/struktur' }} crumb={`${t('Periode')} ${periode}`} judul={`${t('Struktur pengurus')} ${periode}`}>
      {periode === '2021-2022' && (
        <section className="mb-10" aria-labelledby="video-2021">
          <h2 id="video-2021" className="mb-4 font-display text-2xl font-extrabold tracking-tight">{t('Video profil HMSI periode 2021-2022')}</h2>
          <div className="aspect-video w-full overflow-hidden rounded-2xl border border-edge bg-ink">
            <iframe
              className="h-full w-full"
              src="https://www.youtube-nocookie.com/embed/1fYrKsByK5w"
              title={t('Video profil HMSI periode 2021-2022')}
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
        </section>
      )}
      {periode === '2025-2026' && (
        <div className="mb-8 flex flex-col gap-4">
          <details className="rounded-2xl border border-edge bg-surface p-5" open={bagan === 'syifa'} key={`syifa-${bagan}`}>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold text-fg">
              {t('Bagan struktur kepengurusan 2025-2026 (ketua umum SYIFA)')}
              <span aria-hidden="true">▾</span>
            </summary>
            <div className="mt-4">
              <StrukturOrganisasi items={daftar} ketumAwal="Syifa Albawazir" />
            </div>
          </details>
        </div>
      )}
      {periode === '2026-2027' && (
        <div className="mb-8 flex flex-col gap-4">
          <details className="rounded-2xl border border-edge bg-surface p-5" open>
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-bold text-fg">
              {t('Bagan struktur kepengurusan 2026-2027 (ketua umum ANDRE)')}
              <span aria-hidden="true">▾</span>
            </summary>
            <img src="/struktur/struktur-2025-2026.jpg" alt={t('Bagan struktur kepengurusan HMSI periode 2026-2027 (ketua umum Andre Nuraiman Assyidik)')} className="mt-4 w-full rounded-xl" loading="lazy" />
            <div className="mt-6">
              <StrukturOrganisasi items={gabungStrukturAndre(daftar)} />
            </div>
          </details>
        </div>
      )}
      {PERIODE_TERKUNCI.has(periode) ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-brand-red/25 bg-subtle p-10 text-center">
          <Lock className="h-9 w-9 text-brand-red" aria-hidden="true" />
          <p className="font-display text-2xl font-extrabold text-fg">{t('Masih dikunci · Tahap pengembangan')}</p>
          <p className="max-w-md text-[15px] text-fg-muted">
            {t('Struktur pengurus periode {periode} saat ini masih dikunci dan dalam tahap pengembangan.').replace('{periode}', periode)}
          </p>
        </div>
      ) : (
        <>
          {loading ? (
            <p className="text-fg-muted">{t('Memuat...')}</p>
          ) : error ? (
            <p className="text-fg-muted">{t('Struktur belum dapat dimuat.')}</p>
          ) : !daftar.length && periode !== '2026-2027' ? (
            <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{t('Struktur untuk periode ini belum dipublikasikan.')}</p>
          ) : periode === '2025-2026' || periode === '2026-2027' ? null : (
            <StrukturOrganisasi items={daftar} />
          )}
          {(daftar.length > 0 || periode === '2026-2027') && (
            <StrukturPerBidang periode={periode} daftar={periode === '2026-2027' ? gabungStrukturAndre(daftar) : daftar} />
          )}
        </>
      )}
    </Kerangka>
  )
}

export function FilosofiLogoDetailPage() {
  const { t } = useBahasa()
  const { logo = '' } = useParams()
  const item = FILOSOFI_LOGO.find((f) => f.slug === logo)
  const induk = { label: 'Filosofi logo', href: '/profil/filosofi-logo' }
  if (!item) {
    return (
      <Kerangka induk={induk} crumb={t('Tidak ditemukan')} judul={t('Item tidak ditemukan')}>
        <p className="text-fg-muted">{t('Halaman ini tidak tersedia.')}</p>
      </Kerangka>
    )
  }
  if (item.terkunci) {
    return (
      <Kerangka induk={induk} crumb={t(item.nama)} judul={t(item.nama)}>
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-brand-red/25 bg-subtle p-10 text-center">
          <Lock className="h-9 w-9 text-brand-red" aria-hidden="true" />
          <p className="font-display text-2xl font-extrabold text-fg">{t('Masih dikunci oleh admin')}</p>
          <p className="max-w-md text-[15px] text-fg-muted">
            {t('Halaman {nama} saat ini masih dikunci oleh admin dan belum dipublikasikan.').replace('{nama}', t(item.nama))}
          </p>
        </div>
      </Kerangka>
    )
  }
  return (
    <Kerangka induk={induk} crumb={t(item.nama)} judul={t(item.nama)}>
      <GambarFilosofi src={item.src} nama={item.nama} className="h-64 w-full max-w-md" />
      <Teks isi={item.deskripsi} kosong={`${t('Penjelasan')} ${t(item.nama)} ${t('belum diisi pengurus.')}`} />
    </Kerangka>
  )
}

const PEMILIHAN = { label: 'Pemilihan', href: '/pemilihan' }

// Rute lama /pemilihan/tahapan dialihkan ke timeline.
export function PemilihanTahapanRedirect() {
  return <Navigate to="/pemilihan/timeline" replace />
}

export function PemilihanInformasiPage() {
  const { t } = useBahasa()
  return (
    <Kerangka induk={PEMILIHAN} crumb={t('Informasi')} judul={t('Informasi pemilihan')}>
      <InformasiPemilihanPanel />
    </Kerangka>
  )
}

export function PemilihanTimelinePage() {
  const { t } = useBahasa()
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={t('Timeline')} />
      </div>
      <Election sertakanSyarat={false} />
      <div className="mx-auto max-w-[1280px] px-5 py-12 md:px-10">
        <NavigasiPemilihan />
      </div>
    </>
  )
}

export function PemilihanPersyaratanPage() {
  const { t } = useBahasa()
  return (
    <>
      <PageBanner
        gelap
        crumb={t('Pemilihan / Persyaratan')}
        eyebrow={t('PEMILIHAN')}
        title={t('Persyaratan calon Ketua Umum')}
        description={t('Syarat utama, tahapan pendaftaran, dan catatan penting bagi calon Ketua Umum HMSI.')}
      />
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-5 py-16 md:px-10">
        <SyaratCalonKetum terang />
        <NavigasiPemilihan />
      </div>
    </>
  )
}

export function PemilihanVotingPage() {
  const { t } = useBahasa()
  return (
    <>
      <PageBanner gelap crumb={t('Pemilihan / Voting online')} eyebrow={t('PEMILIHAN')} title={t('Voting online')} description={t('Bilik suara online, verifikasi DPT, dan tata cara pemungutan suara calon Ketua Umum HMSI.')} />
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-5 py-16 md:px-10">
        <VotingOnlinePanel />
        <NavigasiPemilihan />
      </div>
    </>
  )
}

export function PemilihanHasilPage() {
  const { t } = useBahasa()
  return (
    <Kerangka induk={PEMILIHAN} crumb={t('Hasil')} judul={t('Hasil pemilihan')}>
      <HasilPemilihanPublik />
      <NavigasiPemilihan />
    </Kerangka>
  )
}

const KEWIRAUSAHAAN = { label: 'Kewirausahaan', href: '/kewirausahaan' }

export function KewirausahaanKatalogPage() {
  const { t } = useBahasa()
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={t('Katalog produk')} />
      </div>
      <Entrepreneurship />
    </>
  )
}

const PARTNERSHIP = { label: 'Kemitraan', href: '/partnership' }

export function PartnershipMitraPage() {
  const { t } = useBahasa()
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={t('Sponsor dan mitra')} />
      </div>
      <Partnership />
    </>
  )
}

export function PartnershipJadiMitraPage() {
  const { t } = useBahasa()
  return (
    <Kerangka induk={PARTNERSHIP} crumb={t('Jadi mitra')} judul={t('Jadi mitra HMSI')}>
      <p className="rounded-2xl border border-dashed border-edge p-5 text-fg-muted">{t('Informasi kemitraan belum diisi pengurus.')}</p>
    </Kerangka>
  )
}
