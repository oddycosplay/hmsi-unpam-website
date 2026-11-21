import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import GoogleMasuk from '../../components/auth/GoogleMasuk'
import { ErrorBox, Field, Heading, PrimaryButton } from '../../components/auth/ui'
import { useAuth } from '../../lib/auth'
import { BIDANG_BAKU, DEPARTEMEN_PER_BIDANG, normKodeBidang, type RequestedRole } from '../../lib/types'

const peranOptions: { value: RequestedRole; label: string }[] = [
  { value: 'pengurus', label: 'Pengurus' },
  { value: 'pembina', label: 'Pembimbing' },
  { value: 'kaprodi', label: 'Pembina' },
]

export default function Daftar() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nama: '', username: '', nim: '', bidang: '', departemen: '', email: '', password: '', ulang: '' })
  const [peran, setPeran] = useState<RequestedRole>('pengurus')
  const [statusAnggota, setStatusAnggota] = useState<'aktif' | 'nonaktif' | 'demisioner'>('aktif')
  const [posisi] = useState<'Anggota'>('Anggota')
  const [setuju, setSetuju] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [dariGoogle, setDariGoogle] = useState(false)

  // Bila pengguna baru saja login dengan Google, email dan nama diambil dari Google dan tidak bisa diubah.
  useEffect(() => {
    let batal = false
    fetch('/api/auth/google/daftar', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { email: string; nama: string } | null) => {
        if (batal || !d) return
        setForm((f) => ({ ...f, email: d.email, nama: d.nama || f.nama }))
        setDariGoogle(true)
      })
      .catch(() => {})
    return () => {
      batal = true
    }
  }, [])

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value })
  const kode = normKodeBidang(form.bidang)
  const daftarDepartemen = kode ? DEPARTEMEN_PER_BIDANG[kode] : []
  // Pembina dan kaprodi wajib memakai email kampus. Pengurus bebas.
  const wajibEmailKampus = peran !== 'pengurus'
  const emailKampus = /(^|\.)unpam\.ac\.id$/.test(form.email.trim().toLowerCase().split('@')[1] ?? '')

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!form.nama.trim() || !form.nim.trim() || !form.email.trim()) return setError('Nama, NIM, dan email wajib diisi.')
    if (!/^[a-z0-9_]{3,20}$/.test(form.username.trim().toLowerCase())) return setError('Username 3 sampai 20 karakter: huruf kecil, angka, atau garis bawah.')
    if (wajibEmailKampus && !emailKampus) return setError('Pembina dan kaprodi wajib memakai email kampus (unpam.ac.id).')
    if (form.password.length < 8) return setError('Kata sandi minimal 8 karakter.')
    if (form.password !== form.ulang) return setError('Kedua kata sandi harus sama.')
    if (!setuju) return setError('Centang persetujuan data dan ketentuan terlebih dulu.')
    setBusy(true)
    const res = await signUp({
      nama: form.nama.trim(),
      username: form.username.trim().toLowerCase(),
      nim: form.nim.trim(),
      bidang: form.bidang.trim(),
      departemen: form.departemen.trim(),
      email: form.email,
      password: form.password,
      peranDiajukan: peran,
      statusAnggota,
      posisi,
    })
    setBusy(false)
    if (res.error) setError(res.error)
    else navigate('/daftar/verifikasi', { state: { email: form.email } })
  }

  return (
    <AuthLayout>
      <Heading eyebrow="DAFTAR" title="Daftar akun" text="Isi data diri. Akun aktif setelah email diverifikasi dan peran disetujui." />
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        {error && <ErrorBox>{error}</ErrorBox>}
        {dariGoogle && (
          <div role="status" className="rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
            Email sudah diverifikasi lewat Google. Lengkapi data di bawah ini untuk mengirim pendaftaran.
          </div>
        )}
        <Field id="nama" label="Nama lengkap" placeholder="Masukkan nama lengkap" value={form.nama} onChange={set('nama')} required />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field id="nim" label="NIM" placeholder="Masukkan NIM" value={form.nim} onChange={set('nim')} required />
          <div className="flex flex-col gap-1.5">
            <label htmlFor="bidang" className="text-[13px] font-bold">
              Bidang
            </label>
            <select
              id="bidang"
              value={form.bidang}
              onChange={(e) => setForm({ ...form, bidang: e.target.value, departemen: '' })}
              className="h-12 w-full rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
            >
              <option value="">Pilih bidang</option>
              {BIDANG_BAKU.map((b) => (
                <option key={b.kode} value={b.nama}>
                  {b.nama} ({b.singkat})
                </option>
              ))}
            </select>
          </div>
        </div>
        {daftarDepartemen.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="departemen" className="text-[13px] font-bold">
              Departemen (opsional)
            </label>
            <select
              id="departemen"
              value={form.departemen}
              onChange={set('departemen')}
              className="h-12 w-full rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
            >
              <option value="">Tanpa departemen khusus / Tingkat bidang</option>
              {daftarDepartemen.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        )}
        <Field id="username" label="Username" autoComplete="username" placeholder="Huruf kecil, angka, atau garis bawah" value={form.username} onChange={set('username')} required />
        <div className="flex flex-col gap-1.5">
          <Field id="email" label="Email" type="email" autoComplete="email" placeholder={wajibEmailKampus ? '[nama]@unpam.ac.id' : 'Email apa pun'} value={form.email} onChange={set('email')} readOnly={dariGoogle} required />
          <span className="text-xs text-fg-muted">
            {wajibEmailKampus ? 'Pembina dan kaprodi wajib memakai email kampus (unpam.ac.id).' : 'Pengurus boleh memakai email apa pun.'}
          </span>
        </div>
        <fieldset className="flex flex-col gap-3">
          <legend className="pb-2 text-[13px] font-bold">Peran yang diajukan</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {peranOptions.map((o) => (
              <label
                key={o.value}
                className={`flex h-12 cursor-pointer items-center justify-center rounded-[10px] border text-sm font-semibold transition-colors ${peran === o.value ? 'border-brand-blue bg-[#e8eefb] text-[#1e3a8a]' : 'border-[#9aa1b0] bg-surface text-fg hover:border-brand-blue'}`}
              >
                <input type="radio" name="peran" value={o.value} checked={peran === o.value} onChange={() => setPeran(o.value)} className="sr-only" />
                {o.label}
              </label>
            ))}
          </div>
          <span className="mt-1 text-xs text-fg-muted">Peran divalidasi admin sebelum akun aktif.</span>
        </fieldset>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="status-anggota" className="text-[13px] font-bold">
              Status
            </label>
            <select
              id="status-anggota"
              value={statusAnggota}
              onChange={(e) => setStatusAnggota(e.target.value as 'aktif' | 'nonaktif' | 'demisioner')}
              className="h-12 w-full rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
            >
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
              <option value="demisioner">Demisioner</option>
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="posisi" className="text-[13px] font-bold">
              Posisi
            </label>
            <select id="posisi" value={posisi} disabled className="h-12 w-full rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25">
              <option value="Anggota">Anggota</option>
            </select>
          </div>
        </div>
        <Field id="password" label="Kata sandi" type="password" autoComplete="new-password" placeholder="Minimal 8 karakter" value={form.password} onChange={set('password')} required />
        <Field id="ulang" label="Ulangi kata sandi" type="password" autoComplete="new-password" placeholder="Ketik ulang kata sandi" value={form.ulang} onChange={set('ulang')} required />
        <label className="flex cursor-pointer items-start gap-2.5 text-sm">
          <input type="checkbox" checked={setuju} onChange={(e) => setSetuju(e.target.checked)} className="mt-0.5 h-5 w-5 flex-none" />
          Data yang saya isi benar dan saya setuju dengan ketentuan penggunaan portal.
        </label>
        <PrimaryButton disabled={busy}>{busy ? 'Mengirim...' : 'Daftar'}</PrimaryButton>
      </form>
      <div className="flex flex-col gap-3">
        <GoogleMasuk label="Daftar dengan Google" />
      </div>
      <p className="text-center text-sm text-fg-muted">
        Sudah punya akun?{' '}
        <Link to="/masuk" className="font-bold text-brand-blue no-underline">
          Masuk
        </Link>
      </p>
    </AuthLayout>
  )
}
