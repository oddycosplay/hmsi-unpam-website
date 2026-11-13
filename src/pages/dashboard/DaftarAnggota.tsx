import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { api } from '../../lib/api'
import { jabatanLabel, type Jabatan } from '../../lib/types'

const kategoriLabel: Record<'anggota' | 'pengurus' | 'pembina' | 'kaprodi', string> = {
  anggota: 'Anggota',
  pengurus: 'Pengurus',
  pembina: 'Pembina (eksternal)',
  kaprodi: 'Kaprodi (eksternal)',
}

// Admin mendaftarkan anggota HMSI. Kata sandi awal diberikan admin dan disampaikan langsung ke anggota.
// Jabatan opsional; pilihan mengikuti jabatan yang dipakai HMSI.
export default function DaftarAnggota() {
  type Kategori = 'anggota' | 'pengurus' | 'pembina' | 'kaprodi'
  const [f, setF] = useState<{ nama: string; email: string; nim: string; password: string; jabatan: Jabatan | ''; kategori: Kategori; bidang: string }>({
    nama: '',
    email: '',
    nim: '',
    password: '',
    jabatan: '',
    kategori: 'anggota',
    bidang: '',
  })
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function simpan(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMsg('')
    const r = await api('/admin/anggota', { method: 'POST', body: { ...f, nim: f.kategori === 'anggota' ? f.nim : '', jabatan: f.jabatan || null, bidang: f.bidang } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? `Akun gagal didaftarkan (status ${r.status || 'tidak terhubung'}). Muat ulang halaman, lalu coba lagi.`)
    setMsg(`Akun ${kategoriLabel[f.kategori].toLowerCase()} ${f.nama} dibuat. Sampaikan email dan kata sandi awal kepada yang bersangkutan.`)
    setF({ nama: '', email: '', nim: '', password: '', jabatan: '', kategori: 'anggota', bidang: '' })
  }

  return (
    <>
      <PageTitle title="Daftarkan anggota" text="Anggota HMSI yang didaftarkan di sini dapat mengajukan publikasi." />
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg}</p>}
      {error && <ErrorBox>{error}</ErrorBox>}
      <Card>
        <form onSubmit={simpan} className="flex flex-col gap-4 sm:max-w-xl">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="da-kategori" className="text-[13px] font-bold">Jenis akun</label>
            <select
              id="da-kategori"
              value={f.kategori}
              onChange={(e) => setF({ ...f, kategori: e.target.value as Kategori, jabatan: '', bidang: '' })}
              className="h-12 rounded-[10px] border border-[#9aa1b0] bg-white px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
            >
              {(Object.keys(kategoriLabel) as Kategori[]).map((k) => (
                <option key={k} value={k}>{kategoriLabel[k]}</option>
              ))}
            </select>
          </div>
          <Field id="da-nama" label="Nama lengkap" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
          <Field id="da-email" type="email" label="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
          {f.kategori === 'anggota' && (
            <Field id="da-nim" label="NIM (opsional)" value={f.nim} onChange={(e) => setF({ ...f, nim: e.target.value })} />
          )}
          <Field id="da-sandi" type="password" label="Kata sandi awal (minimal 8 karakter)" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required />
          {f.kategori === 'pengurus' && (
            <Field id="da-bidang" label="Bidang (opsional)" value={f.bidang} onChange={(e) => setF({ ...f, bidang: e.target.value })} hint="Contoh: HUMINKOM, PA, PAO, KWH, MB, atau BPH." />
          )}
          {(f.kategori === 'anggota' || f.kategori === 'pengurus') && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="da-jabatan" className="text-[13px] font-bold">
              Jabatan (opsional)
            </label>
            <select
              id="da-jabatan"
              value={f.jabatan}
              onChange={(e) => setF({ ...f, jabatan: e.target.value as Jabatan | '' })}
              className="h-12 rounded-[10px] border border-[#9aa1b0] bg-white px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
            >
              <option value="">Tanpa jabatan</option>
              {(Object.keys(jabatanLabel) as Jabatan[]).map((j) => (
                <option key={j} value={j}>
                  {jabatanLabel[j]}
                </option>
              ))}
            </select>
          </div>
          )}
          <button type="submit" disabled={busy} className="min-h-12 w-fit cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
            Daftarkan anggota
          </button>
        </form>
      </Card>
    </>
  )
}
