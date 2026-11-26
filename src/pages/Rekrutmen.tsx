import { CekStatus, FormDaftar } from '../components/RekrutmenForm'
import SectionHeading from '../components/SectionHeading'
import { faseLabel, rentang } from '../lib/pemilihan'
import type { Rekrutmen as R } from '../lib/komunitas'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

export default function Rekrutmen() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<R>('/rekrutmen')

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading eyebrow={t("OPEN RECRUITMENT")} title={data?.judul || t('Open recruitment pengurus HMSI')} description={t("Tahapan, bidang, dan syarat pendaftaran pengurus.")} />
      {loading ? (
        <p className="text-fg-muted">{t("Memuat...")}</p>
      ) : error || !data ? (
        <p role="alert" className="text-[#a3162b]">{error || t('Data rekrutmen tidak tersedia.')}</p>
      ) : (
        <div className="flex flex-col gap-10">
          <div className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6 ${data.dibuka ? 'bg-[#e8f6ee]' : 'bg-[#f1f2f5]'}`}>
            <div>
              <strong className="block text-lg">{data.dibuka ? t('Pendaftaran dibuka') : t('Pendaftaran belum dibuka')}</strong>
              <span className="text-sm text-fg-muted">{data.dibuka ? (data.terima ? (data.tutup ? `${t('Ditutup')} ${fmtTanggal(data.tutup)}` : t('Daftar sebelum tahap seleksi dimulai.')) : t('Batas pendaftaran sudah lewat.')) : t('Pantau halaman ini untuk jadwal berikutnya.')}</span>
            </div>
            {data.terima && (
              <a href="#formulir" className="inline-flex min-h-12 items-center rounded-xl bg-brand-red px-6 font-bold text-white no-underline">{t("Daftar sekarang")}</a>
            )}
          </div>

          {data.tahap.length > 0 && (
            <section aria-labelledby="r-tahap">
              <h2 id="r-tahap" className="mb-4 font-display text-2xl font-extrabold">{t("Tahapan")}</h2>
              <ol className="grid list-none gap-3 p-0 md:grid-cols-2 lg:grid-cols-4">
                {data.tahap.map((x, i) => (
                  <li key={x.id} className="flex flex-col gap-1 rounded-2xl border border-edge bg-surface p-4">
                    <span className="text-xs font-bold text-brand-blue">{t('Tahap')} {i + 1} · {t(faseLabel[x.fase])}</span>
                    <strong>{x.nama}</strong>
                    <span className="text-[13px] text-fg-muted">{rentang(x)}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {data.bidang.length > 0 && (
            <section aria-labelledby="r-bidang">
              <h2 id="r-bidang" className="mb-4 font-display text-2xl font-extrabold">{t("Bidang")}</h2>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {data.bidang.map((b) => (
                  <article key={b.id} className="flex flex-col gap-1.5 rounded-2xl border border-edge bg-surface p-5">
                    <h3 className="font-bold">{b.nama}</h3>
                    {b.tugas && <p className="text-sm text-fg-muted">{b.tugas}</p>}
                    {b.kuota != null && <span className="text-[13px] font-semibold text-brand-blue">{t('Kuota')}{' '}{b.kuota}{' '}{t('orang')}</span>}
                  </article>
                ))}
              </div>
            </section>
          )}

          {data.terima && (
            <section id="formulir" aria-labelledby="r-form" className="scroll-mt-24">
              <h2 id="r-form" className="mb-4 font-display text-2xl font-extrabold">{t("Formulir pendaftaran")}</h2>
              <FormDaftar bidang={data.bidang} />
            </section>
          )}

          {data.linkDaftar && (
            <section aria-labelledby="r-barcode" className="flex flex-col items-start gap-4 rounded-2xl bg-[#f7f8fa] p-6 md:flex-row md:items-center">
              <img src="/rekrutmen/barcode-hmsiunpam2023.jpg" alt={t('Barcode pendaftaran open recruitment HMSI')} width="262" height="262" className="h-auto w-[180px] rounded-lg bg-surface p-2" />
              <div>
                <h2 id="r-barcode" className="font-display text-xl font-extrabold">{t("Scan barcode untuk pendaftaran")}</h2>
                <p className="mt-1 text-sm text-fg-muted">{t("Atau buka tautan berikut:")}</p>
                <a href={data.linkDaftar} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center font-bold text-brand-blue">{data.linkDaftar.replace(/^https?:\/\//, '')}</a>
              </div>
            </section>
          )}

          <section aria-labelledby="r-pengurus-2023">
            <h2 id="r-pengurus-2023" className="mb-4 font-display text-2xl font-extrabold">{t("Pengurus periode 2023")}</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <img key={n} src={`/rekrutmen/pengurus-2023-${n}.jpg`} alt={`${t('Foto pengurus HMSI periode 2023')} (${n})`} width="1000" height="1000" loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
              ))}
            </div>
          </section>

          <section id="status" aria-labelledby="r-status" className="scroll-mt-24">
            <h2 id="r-status" className="mb-2 font-display text-2xl font-extrabold">{t("Cek status pendaftaran")}</h2>
            <p className="mb-4 max-w-2xl text-sm text-fg-muted">{data.hasilDiumumkan ? t('Hasil seleksi sudah diumumkan. Masukkan NIM dan email saat mendaftar untuk melihat hasilmu.') : t('Masukkan NIM dan email saat mendaftar untuk melihat perkembangan seleksimu.')}</p>
            <CekStatus />
          </section>

          {data.syarat && (
            <section aria-labelledby="r-syarat">
              <h2 id="r-syarat" className="mb-3 font-display text-2xl font-extrabold">{t("Syarat pendaftaran")}</h2>
              <p className="max-w-3xl whitespace-pre-line text-fg-muted">{data.syarat}</p>
            </section>
          )}
        </div>
      )}
    </div>
  )
}
