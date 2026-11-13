import { useEffect, useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import type { Profil } from '../../lib/profil'
import { useApi } from '../../lib/useApi'

const kosong: Profil = { tentang: '', visi: '', misi: '', sejarah: '', filosofiLogo: '', periode: '' }

export default function KelolaProfil() {
  const { data, loading, error } = useApi<Profil>('/kelola/profil')
  const [f, setF] = useState<Profil>(kosong)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [ok, setOk] = useState(false)

  useEffect(() => {
    if (data) setF(data)
  }, [data])

  const set = (k: keyof Profil) => (e: { target: { value: string } }) => {
    setOk(false)
    setF({ ...f, [k]: e.target.value })
  }

  async function simpan(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    setOk(false)
    const r = await api<Profil>('/kelola/profil', { method: 'PUT', body: f })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? 'Profil gagal disimpan.')
    setF(r.data)
    setOk(true)
  }

  return (
    <>
      <PageTitle title="Kelola Profil HMSI" text="Teks yang tampil di bagian Profil pada landing. Gunakan baris baru untuk memisahkan butir misi." />
      <Card>
        {loading ? (
          <p className="text-muted">Memuat...</p>
        ) : error ? (
          <ErrorBox>{error}</ErrorBox>
        ) : (
          <form onSubmit={simpan} className="flex max-w-2xl flex-col gap-4">
            {err && <ErrorBox>{err}</ErrorBox>}
            <Field id="p-periode" label="Periode kepengurusan" placeholder="2026–2027" maxLength={20} value={f.periode} onChange={set('periode')} />
            <Textarea id="p-tentang" label="Pengantar singkat" rows={3} maxLength={1500} value={f.tentang} onChange={set('tentang')} hint="Kosong berarti teks bawaan yang tampil." />
            <Textarea id="p-visi" label="Visi" rows={3} maxLength={1000} value={f.visi} onChange={set('visi')} />
            <Textarea id="p-misi" label="Misi" rows={6} maxLength={3000} value={f.misi} onChange={set('misi')} />
            <Textarea id="p-sejarah" label="Sejarah" rows={8} maxLength={5000} value={f.sejarah} onChange={set('sejarah')} />
            <Textarea id="p-logo" label="Filosofi logo" rows={5} maxLength={2000} value={f.filosofiLogo} onChange={set('filosofiLogo')} />
            <div className="flex items-center gap-4">
              <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
                {busy ? 'Menyimpan...' : 'Simpan profil'}
              </button>
              {ok && <span role="status" className="text-sm font-semibold text-[#14632f]">Tersimpan dan sudah tampil di landing.</span>}
            </div>
          </form>
        )}
      </Card>
    </>
  )
}
