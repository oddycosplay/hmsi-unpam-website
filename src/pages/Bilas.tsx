import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../components/auth/ui'
import { SendIcon } from '../components/icons/SendIcon'
import { Select, Textarea } from '../components/dashboard/forms'
import SectionHeading from '../components/SectionHeading'
import { api } from '../lib/api'
import { isKategoriAspirasiPrivat, kategoriAspirasiLabel, type Aspirasi, type KategoriAspirasi } from '../lib/komunitas'
import { useApi } from '../lib/useApi'
import { useBahasa } from '../lib/bahasa'

export default function Bilas() {
  const { t } = useBahasa()
  const { data, loading } = useApi<Aspirasi[]>('/aspirasi')
  const [f, setF] = useState({ kategori: 'kegiatan' as KategoriAspirasi, judul: '', isi: '', anonim: true, nama: '', email: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [terkirim, setTerkirim] = useState<false | 'publik' | 'privat'>(false)
  const kategoriPrivat = isKategoriAspirasiPrivat(f.kategori)
  const daftarPublik = (data ?? []).filter((a) => !a.privat && !isKategoriAspirasiPrivat(a.kategori))

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!f.anonim && !f.nama.trim() && !f.email.trim()) {
      return setError(t('Isi nama atau email, atau centang kirim tanpa nama dan email.'))
    }
    setBusy(true)
    const r = await api('/aspirasi', {
      method: 'POST',
      body: {
        kategori: f.kategori,
        judul: f.judul,
        isi: f.isi,
        anonim: f.anonim,
        nama: f.anonim ? null : f.nama.trim() || null,
        email: f.anonim ? null : f.email.trim() || null,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Aspirasi gagal dikirim.'))
    setTerkirim(kategoriPrivat ? 'privat' : 'publik')
    setF({ kategori: 'kegiatan', judul: '', isi: '', anonim: true, nama: '', email: '' })
  }

  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading icon={<SendIcon size={20} />} eyebrow="BILAS" title={t('Sampaikan aspirasi')} description={t('Kritik, saran, atau pertanyaan untuk HMSI. Pengurus membaca semua aspirasi. Hanya yang sudah ditanggapi yang tampil di halaman ini.')} />
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section aria-labelledby="bilas-form" className="rounded-[20px] border border-edge bg-surface p-6">
          <h2 id="bilas-form" className="mb-4 font-display text-xl font-extrabold">{t('Tulis aspirasi')}</h2>
          {terkirim ? (
            <div role="status" className="flex flex-col gap-3">
              <p className="rounded-xl bg-[#e8f6ee] px-4 py-3 font-semibold text-[#14653a]">
                {terkirim === 'privat'
                  ? t('Laporan privat terkirim. Laporan Anda dijaga kerahasiaannya, tidak ditampilkan ke publik, dan hanya dibaca oleh pengurus BPH.')
                  : t('Aspirasi terkirim. Terima kasih sudah menyampaikan.')}
              </p>
              <button type="button" onClick={() => setTerkirim(false)} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface font-bold">{t('Tulis aspirasi lain')}</button>
            </div>
          ) : (
            <form onSubmit={kirim} className="flex flex-col gap-4">
              {error && <ErrorBox>{error && t(error)}</ErrorBox>}
              <Select id="b-kat" label={t('Kategori')} value={f.kategori} onChange={(e) => setF({ ...f, kategori: e.target.value as KategoriAspirasi })}>
                {(Object.keys(kategoriAspirasiLabel) as KategoriAspirasi[]).map((k) => (
                  <option key={k} value={k}>
                    {t(kategoriAspirasiLabel[k])}{isKategoriAspirasiPrivat(k) ? ` (${t('Privat')})` : ''}
                  </option>
                ))}
              </Select>
              {kategoriPrivat && (
                <p role="note" className="rounded-xl border border-brand-red/30 bg-brand-red/5 px-4 py-3 text-xs font-semibold leading-relaxed text-brand-red">
                  {t('Laporan kategori Pelecehan Seksual dan Bullying bersifat privat (rahasia). Laporan tidak akan ditampilkan di halaman publik BILAS dan hanya dapat dibaca oleh pengurus BPH.')}
                </p>
              )}
              <Field id="b-judul" label={t('Judul')} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required minLength={5} maxLength={100} />
              <Textarea id="b-isi" label={t('Isi aspirasi')} rows={5} value={f.isi} onChange={(e) => setF({ ...f, isi: e.target.value })} required minLength={20} maxLength={1000} hint="Minimal 20 huruf." />
              <label className="flex min-h-11 items-center gap-3 text-sm font-semibold">
                <input type="checkbox" checked={f.anonim} onChange={(e) => setF({ ...f, anonim: e.target.checked })} className="h-5 w-5" />
                {t('Kirim tanpa nama dan email')}
              </label>
              {!f.anonim && (
                <div className="grid gap-3 rounded-xl border border-edge bg-subtle/40 p-4 sm:grid-cols-2">
                  <Field
                    id="b-nama"
                    label={t('Nama (opsional)')}
                    maxLength={120}
                    value={f.nama}
                    onChange={(e) => setF({ ...f, nama: e.target.value })}
                    placeholder={t('Isi nama jika ingin dicantumkan')}
                  />
                  <Field
                    id="b-email"
                    type="email"
                    label={t('Email (opsional)')}
                    value={f.email}
                    onChange={(e) => setF({ ...f, email: e.target.value })}
                    placeholder="nama@email.com"
                  />
                  <p className="text-xs text-fg-muted sm:col-span-2">
                    {t('Cukup isi nama saja, email saja, atau keduanya. Identitas hanya dilihat pengurus BPH dan tidak ditampilkan di publik.')}
                  </p>
                </div>
              )}
              <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-red px-6 font-bold text-white disabled:opacity-60">
                {busy ? t('Mengirim...') : t('Kirim aspirasi')}
              </button>
            </form>
          )}
        </section>

        <section aria-labelledby="bilas-daftar">
          <h2 id="bilas-daftar" className="mb-4 font-display text-xl font-extrabold">{t('Aspirasi yang sudah ditanggapi')}</h2>
          {loading ? (
            <p className="text-fg-muted">{t('Memuat...')}</p>
          ) : !daftarPublik.length ? (
            <p className="rounded-2xl border border-dashed border-edge p-6 text-fg-muted">{t('Belum ada aspirasi yang ditanggapi.')}</p>
          ) : (
            <ul className="flex list-none flex-col gap-4 p-0">
              {daftarPublik.map((a) => (
                <li key={a.id} className="flex flex-col gap-2 rounded-2xl border border-edge bg-surface p-5">
                  <span className="w-fit rounded-full bg-[#e6f0ff] px-3 py-0.5 text-xs font-bold text-brand-blue">{t(kategoriAspirasiLabel[a.kategori])}</span>
                  <h3 className="font-bold leading-snug">{a.judul}</h3>
                  <p className="text-sm text-fg-muted">{a.isi}</p>
                  <div className="rounded-xl bg-[#f3f6fb] p-3 text-sm">
                    <strong className="block text-xs uppercase tracking-wide text-brand-blue">{t('Tanggapan HMSI')}</strong>
                    {a.tanggapan}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
