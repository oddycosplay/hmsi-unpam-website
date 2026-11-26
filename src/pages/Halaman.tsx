import { Breadcrumb } from '../components/PageBanner'
import { SEJARAH_HMSI } from '../data/sejarah'
import { MISI_HMSI, VISI_HMSI } from '../data/adart'
import Election from '../components/sections/Election'
import { Entrepreneurship, Partnership } from '../components/sections/Business'
import { useBahasa } from '../lib/bahasa'

// Halaman publik yang isinya sama dengan bagian di landing. Judul bagian sudah ada di bagiannya sendiri,
// jadi halaman ini cukup menambah jejak navigasi di atas.
const jejak = 'mx-auto max-w-[1280px] px-5 pt-10 md:px-10'

const TENTANG_KAMI = [
  'HMSI UNPAM (Himpunan Mahasiswa Sistem Informasi Universitas Pamulang) adalah organisasi kemahasiswaan yang mewadahi mahasiswa program studi Sistem Informasi dalam mengembangkan minat, bakat, dan potensi di bidang teknologi informasi.',
  'Kami berkomitmen untuk memajukan kualitas akademik dan soft skill mahasiswa Sistem Informasi melalui berbagai kegiatan seperti pelatihan teknologi, seminar, workshop, dan program pengembangan diri lainnya. HMSI UNPAM juga aktif menjalin kerja sama dengan berbagai pihak untuk membuka peluang dan pengalaman bagi anggotanya.',
]

export function ProfilPage() {
  const { t } = useBahasa()
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={t('Tentang Kami')} />
      </div>
      <section className="mx-auto max-w-[1280px] px-5 pb-6 pt-8 md:px-10" aria-labelledby="tentang-kami">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="text-[13px] font-bold tracking-[0.1em] text-brand-red">{t('TENTANG')}</div>
          <h1 id="tentang-kami" className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-[52px]">
            {t('Tentang kami')}
          </h1>
          <div className="flex h-44 w-44 items-center justify-center rounded-3xl border-2 border-brand-blue bg-surface p-4">
            <img src="/hmsi-logo.png" alt={t('Logo HMSI')} width="140" height="140" className="h-full w-full object-contain" />
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <article className="flex flex-col gap-4 rounded-2xl border border-edge bg-surface p-7">
            <h2 className="flex items-center gap-3 font-display text-2xl font-extrabold">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-blue text-lg text-white" aria-hidden="true">+</span>
              {t('Sejarah HMSI')}
            </h2>
            {SEJARAH_HMSI.split(String.fromCharCode(10, 10)).slice(0, 2).map((p) => (
              <p key={p.slice(0, 24)} className="text-[15px] leading-relaxed text-fg-muted">{t(p)}</p>
            ))}
          </article>
          <article className="flex flex-col gap-4 rounded-2xl border border-edge bg-surface p-7">
            <h2 className="flex items-center gap-3 font-display text-2xl font-extrabold">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-red text-lg text-white" aria-hidden="true">i</span>
              {t('Tentang HMSI')}
            </h2>
            {TENTANG_KAMI.map((p) => (
              <p key={p.slice(0, 24)} className="text-[15px] leading-relaxed text-fg-muted">{p}</p>
            ))}
          </article>
        </div>
      </section>

      <section className="mt-12 bg-[#eef3ff] py-16" aria-labelledby="visi-misi-beranda">
        <div className="mx-auto max-w-[1000px] px-5 md:px-10">
          <div className="mx-auto max-w-[760px] rounded-3xl border-2 border-ink bg-surface p-8 text-center md:p-12">
            <h2 id="visi-misi-beranda" className="font-display text-3xl font-extrabold text-brand-blue">{t('Visi HMSI')}</h2>
            <p className="mt-5 text-lg font-semibold leading-relaxed text-fg">&ldquo;{VISI_HMSI}&rdquo;</p>
          </div>

          <h2 className="mt-14 text-center font-display text-3xl font-extrabold">{t('Misi HMSI')}</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-2">
            {MISI_HMSI.map((m, i) => (
              <li key={m} className="flex gap-4 rounded-2xl border-2 border-ink bg-surface p-6">
                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-brand-blue font-display text-lg font-extrabold text-white" aria-hidden="true">{i + 1}</span>
                <span className="text-[15px] leading-relaxed text-fg">{m}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className="mx-auto max-w-[1000px] px-5 py-16 md:px-10" aria-labelledby="video-profil">
        <h2 id="video-profil" className="text-center font-display text-3xl font-extrabold">{t('Video profil HMSI')}</h2>
        <div className="mt-8 aspect-video w-full overflow-hidden rounded-2xl border border-edge bg-ink">
          <iframe
            className="h-full w-full"
            src="https://www.youtube-nocookie.com/embed/52fAm7mXLjw"
            title={t('Video profil HMSI UNPAM')}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </section>
    </>
  )
}

export function PemilihanPage() {
  const { t } = useBahasa()
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={t("Pemilihan")} />
      </div>
      <Election />
    </>
  )
}

export function KewirausahaanPage() {
  const { t } = useBahasa()
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={t('Kewirausahaan')} />
      </div>
      <Entrepreneurship />
    </>
  )
}

export function PartnershipPage() {
  const { t } = useBahasa()
  return (
    <>
      <div className={jejak}>
        <Breadcrumb crumb={t('Kemitraan')} />
      </div>
      <Partnership />
    </>
  )
}
