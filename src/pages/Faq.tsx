import { useState, type FormEvent } from 'react'
import SectionHeading from '../components/SectionHeading'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'
import { usePageMeta } from '../lib/seo'

interface FaqItem {
  id: number
  pertanyaan: string
  jawaban: string
  pertanyaanEn: string
  jawabanEn: string
  slug: string
}

// Form langganan email: menyimpan alamat ke daftar newsletter.
export function FormNewsletter() {
  const { t } = useBahasa()
  const [email, setEmail] = useState('')
  const [pesan, setPesan] = useState('')
  const [busy, setBusy] = useState(false)

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setPesan('')
    try {
      const res = await fetch('/api/newsletter', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) return setPesan(data.error ?? t('Langganan gagal dikirim.'))
      setEmail('')
      setPesan(t('Terima kasih. Kamu akan menerima kabar terbaru dari HMSI UNPAM.'))
    } catch {
      setPesan(t('Langganan gagal dikirim. Coba lagi nanti.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section aria-labelledby="newsletter-judul" className="rounded-2xl bg-ink p-6 text-white md:p-8">
      <h2 id="newsletter-judul" className="font-display text-xl font-extrabold">{t('Langganan kabar terbaru')}</h2>
      <p className="mt-1 text-sm text-slate-300">{t('Masukkan email untuk menerima kabar berita, agenda, dan pengumuman HMSI UNPAM.')}</p>
      <form onSubmit={kirim} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="newsletter-email" className="sr-only">{t('Email')}</label>
        <input
          id="newsletter-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t('nama@email.com')}
          className="min-h-12 flex-1 rounded-xl border border-slate-600 bg-surface px-4 text-[15px] text-fg"
        />
        <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-red px-6 font-bold text-white disabled:opacity-60">{t('Langganan')}</button>
      </form>
      {pesan && <p role="status" className="mt-3 text-sm text-slate-200">{pesan && t(pesan)}</p>}
    </section>
  )
}

// Halaman FAQ publik. Isinya diatur dari menu FAQ di dashboard admin.
export default function Faq() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<FaqItem[]>('/faq')
  const { pilih } = useBahasa()

  usePageMeta(
    data?.length
      ? {
          title: 'FAQ',
          description: 'Pertanyaan yang sering diajukan seputar HMSI Universitas Pamulang, kegiatan, dan keanggotaan.',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: data.map((f) => ({
              '@type': 'Question',
              name: pilih(f.pertanyaan, f.pertanyaanEn),
              acceptedAnswer: {
                '@type': 'Answer',
                text: pilih(f.jawaban, f.jawabanEn),
              },
            })),
          },
        }
      : null,
  )
  return (
    <div className="mx-auto max-w-[1000px] px-5 py-16 md:px-10">
      <SectionHeading eyebrow="FAQ" title={t('Pertanyaan yang sering diajukan')} description={t('Jawaban singkat untuk pertanyaan seputar HMSI UNPAM.')} />
      <div className="mt-10 flex flex-col gap-4">
        {loading ? (
          <p className="text-fg-muted">{t('Memuat pertanyaan...')}</p>
        ) : error ? (
          <p role="alert" className="text-[#a3162b]">{t('Pertanyaan belum dapat dimuat.')}</p>
        ) : !data?.length ? (
          <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">{t('Belum ada pertanyaan.')}</p>
        ) : (
          data.map((f) => (
            <details key={f.id} className="group rounded-2xl border border-edge bg-surface p-5 open:shadow-sm">
              <summary className="min-h-11 cursor-pointer list-none font-display text-lg font-bold">{pilih(f.pertanyaan, f.pertanyaanEn)}</summary>
              <p className="mt-3 whitespace-pre-line leading-relaxed text-[#4A5160]">{pilih(f.jawaban, f.jawabanEn)}</p>
            </details>
          ))
        )}
      </div>
      <div className="mt-12">
        <FormNewsletter />
      </div>
    </div>
  )
}
