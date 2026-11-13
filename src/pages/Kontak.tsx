import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'

// Data kontak HMSI. Ubah di sini bila berubah.
const KONTAK = {
  telepon: '+62 851 5774 0434',
  email: 'hmsi.unpam@gmail.com',
  alamat: 'Kampus 2 Universitas Pamulang Viktor, Gedung C Lantai 9, Jl. Raya Puspiptek, Buaran, Kec. Pamulang, Kota Tangerang Selatan, Banten 15310',
}

const MEDIA = [
  { nama: 'HIMA Sistem Informasi UNPAM', ajakan: 'Ikuti kami di Facebook', href: '#' },
  { nama: 'HMSI UNPAM', ajakan: 'Tonton di YouTube', href: '#' },
  { nama: 'HMSI UNPAM', ajakan: 'Ikuti kami di Instagram', href: '#' },
  { nama: 'Situs web HMSI UNPAM', ajakan: 'Kunjungi situs resmi', href: '#' },
]

const eyebrow = 'text-[13px] font-bold tracking-[0.1em] text-brand-red'
const judulHalaman = 'font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-[52px]'
const kartu = 'rounded-3xl border border-line bg-white p-6 md:p-8'
const kolomInput = 'min-h-12 w-full rounded-xl border border-[#9aa1b0] bg-white px-4 text-[15px] outline-none focus:border-brand-blue'

// Pesan disimpan di database dan dibaca pengurus lewat menu Pesan kontak di dashboard.
export default function Kontak() {
  const [form, setForm] = useState({ nama: '', email: '', telepon: '', subjek: '', pesan: '' })
  const [error, setError] = useState('')
  const [sukses, setSukses] = useState(false)
  const [busy, setBusy] = useState(false)

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value })

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setError('')
    setSukses(false)
    if (!form.nama.trim() || !form.email.trim() || !form.pesan.trim()) {
      setError('Nama, email, dan pesan wajib diisi.')
      return
    }
    setBusy(true)
    const res = await api('/kontak', { method: 'POST', body: form })
    setBusy(false)
    if (!res.ok) {
      setError(res.data.error ?? 'Pesan belum terkirim. Coba lagi.')
      return
    }
    setSukses(true)
    setForm({ nama: '', email: '', telepon: '', subjek: '', pesan: '' })
  }

  return (
    <>
      <div className="mx-auto max-w-[1280px] px-5 pt-10 md:px-10">
        <nav aria-label="Jejak navigasi" className="text-[14px] text-muted">
          <Link to="/" className="font-semibold text-ink no-underline">Beranda</Link>
          <span className="mx-2" aria-hidden="true">→</span>
          <span className="font-bold text-brand-red" aria-current="page">Kontak</span>
        </nav>
      </div>

      <section className="mx-auto max-w-[1280px] px-5 pb-16 pt-8 md:px-10">
        <div className={eyebrow}>KONTAK</div>
        <h1 className={`mt-1 ${judulHalaman}`}>Hubungi HMSI</h1>
        <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-muted">
          Ada pertanyaan, ajakan kerja sama, atau masukan? Tulis pesan lewat formulir ini atau hubungi kami langsung.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
          <form onSubmit={kirim} className={`${kartu} flex flex-col gap-5`} noValidate>
            <div>
              <div className="text-[14px] font-bold text-brand-red">Tulis pesan</div>
              <h2 className="font-display text-2xl font-extrabold">Kirim pesan kepada kami</h2>
            </div>
            {error && <p role="alert" className="rounded-xl bg-[#fdecef] px-4 py-3 text-sm font-semibold text-[#a3162b]">{error}</p>}
            {sukses && <p role="status" className="rounded-xl bg-[#e4f4ea] px-4 py-3 text-sm font-semibold text-[#14532d]">Terima kasih. Pesan kamu sudah terkirim ke pengurus HMSI.</p>}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-[14px] font-bold">
                Nama lengkap *
                <input className={kolomInput} value={form.nama} onChange={set('nama')} autoComplete="name" />
              </label>
              <label className="flex flex-col gap-1.5 text-[14px] font-bold">
                Email *
                <input type="email" className={kolomInput} value={form.email} onChange={set('email')} autoComplete="email" />
              </label>
              <label className="flex flex-col gap-1.5 text-[14px] font-bold">
                Telepon
                <input type="tel" className={kolomInput} value={form.telepon} onChange={set('telepon')} autoComplete="tel" />
              </label>
              <label className="flex flex-col gap-1.5 text-[14px] font-bold">
                Subjek
                <input className={kolomInput} value={form.subjek} onChange={set('subjek')} />
              </label>
            </div>
            <label className="flex flex-col gap-1.5 text-[14px] font-bold">
              Pesan *
              <textarea rows={6} className="w-full rounded-xl border border-[#9aa1b0] bg-white px-4 py-3 text-[15px] outline-none focus:border-brand-blue" value={form.pesan} onChange={set('pesan')} />
            </label>
            <div className="flex flex-col gap-2">
              <button type="submit" disabled={busy} className="min-h-12 w-fit cursor-pointer rounded-xl bg-brand-blue px-7 font-bold text-white disabled:opacity-60">
                {busy ? 'Mengirim...' : 'Kirim pesan'}
              </button>
              <p className="text-[13px] text-muted">Pesanmu dikirim ke pengurus HMSI. Kami membalas lewat email yang kamu isi.</p>
            </div>
          </form>

          <aside className={`${kartu} flex flex-col gap-7`} aria-label="Informasi kontak">
            <div>
              <div className="text-[14px] font-bold text-brand-red">Informasi</div>
              <h2 className="font-display text-2xl font-extrabold">Hubungi langsung</h2>
            </div>
            <div className="flex flex-col gap-5">
              <div className="flex gap-4">
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-brand-blue text-white" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" /></svg>
                </span>
                <div>
                  <div className="font-bold">Telepon</div>
                  <a href={`tel:${KONTAK.telepon.replace(/\s/g, '')}`} className="text-muted no-underline">{KONTAK.telepon}</a>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-brand-red text-white" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 6-10 7L2 6" /></svg>
                </span>
                <div>
                  <div className="font-bold">Email</div>
                  <a href={`mailto:${KONTAK.email}`} className="break-all text-muted no-underline">{KONTAK.email}</a>
                </div>
              </div>
              <div className="flex gap-4">
                <span className="flex h-12 w-12 flex-none items-center justify-center rounded-2xl bg-ink text-white" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
                </span>
                <div>
                  <div className="font-bold">Alamat</div>
                  <p className="text-muted">{KONTAK.alamat}</p>
                </div>
              </div>
            </div>
          </aside>
        </div>

        <div className={`${kartu} mt-10 text-center`}>
          <div className="text-[14px] font-bold text-brand-red">Kolaborasi</div>
          <h2 className="font-display text-2xl font-extrabold">Tertarik bekerja sama dengan HMSI?</h2>
          <p className="mx-auto mt-2 max-w-xl text-muted">Sponsor, mitra, dan media bisa mengajukan kerja sama lewat halaman khusus.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link to="/partnership/jadi-mitra" className="inline-flex min-h-12 items-center rounded-xl bg-brand-blue px-6 font-bold text-white no-underline">Jadi mitra</Link>
            <Link to="/kewirausahaan/ajuan" className="inline-flex min-h-12 items-center rounded-xl border-2 border-ink px-6 font-bold text-ink no-underline">Ajukan kerja sama</Link>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MEDIA.map((m) => (
            <a key={m.ajakan} href={m.href} className="flex flex-col gap-1 rounded-2xl border border-line bg-soft p-5 no-underline transition-colors hover:border-brand-blue">
              <span className="font-display text-base font-bold text-ink">{m.nama}</span>
              <span className="text-[14px] text-muted">{m.ajakan}</span>
            </a>
          ))}
        </div>
      </section>
    </>
  )
}
