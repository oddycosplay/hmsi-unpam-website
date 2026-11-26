import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'

interface PublikasiSaya {
  id: string
  judul: string
  penulis: string
  jenis: string
  tahun: number
  status: string
}

// Anggota HMSI mengajukan publikasi sebagai draf. HUMINKOM atau super admin yang menerbitkan.
export default function AnggotaPublikasi() {
  const { t } = useBahasa()
  const [daftar, setDaftar] = useState<PublikasiSaya[] | null>(null)
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [f, setF] = useState({ judul: '', penulis: '', jenis: 'jurnal', tahun: String(new Date().getFullYear()), abstrak: '', kataKunci: '', tautan: '' })

  async function muat() {
    const r = await api<PublikasiSaya[]>('/anggota/publikasi-saya')
    if (r.ok) setDaftar(r.data)
    else setError(r.data.error ?? t('Publikasi gagal dimuat.'))
  }
  if (daftar === null && !error) void muat()

  async function kirim(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api('/anggota/publikasi-saya', {
      method: 'POST',
      body: {
        judul: f.judul,
        penulis: f.penulis,
        jenis: f.jenis,
        tahun: Number(f.tahun),
        abstrak: f.abstrak,
        kataKunci: f.kataKunci.split(',').map((k) => k.trim()).filter(Boolean),
        tautan: f.tautan,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Publikasi gagal diajukan.'))
    setMsg(t('Publikasi diajukan sebagai draf. HUMINKOM akan memeriksa dan menerbitkannya.'))
    setF({ ...f, judul: '', abstrak: '', kataKunci: '', tautan: '' })
    void muat()
  }

  return (
    <>
      <PageTitle title={t("Publikasi saya")} text={t("Ajukan jurnal, prosiding, artikel, atau karya tulis. Pengajuan tersimpan sebagai draf sampai diterbitkan HUMINKOM.")} />
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      {error && <ErrorBox>{error && t(error)}</ErrorBox>}
      <Card className="mb-6">
        <form onSubmit={kirim} className="flex flex-col gap-4">
          <Field id="pb-judul" label={t("Judul")} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
          <div className="grid gap-4 sm:grid-cols-3">
            <Field id="pb-penulis" label={t("Nama penulis")} value={f.penulis} onChange={(e) => setF({ ...f, penulis: e.target.value })} required />
            <Select id="pb-jenis" label={t("Jenis")} value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value })}>
              <option value="jurnal">{t("Jurnal")}</option>
              <option value="prosiding">{t("Prosiding")}</option>
              <option value="artikel">{t("Artikel")}</option>
              <option value="karya_tulis">{t("Karya tulis")}</option>
              <option value="laporan">{t("Laporan penelitian")}</option>
            </Select>
            <Field id="pb-tahun" type="number" label={t("Tahun")} value={f.tahun} onChange={(e) => setF({ ...f, tahun: e.target.value })} required />
          </div>
          <Textarea id="pb-abstrak" label={t("Abstrak")} rows={4} value={f.abstrak} onChange={(e) => setF({ ...f, abstrak: e.target.value })} required />
          <Field id="pb-kunci" label={t("Kata kunci (pisahkan dengan koma)")} value={f.kataKunci} onChange={(e) => setF({ ...f, kataKunci: e.target.value })} />
          <Field id="pb-tautan" label={t("Tautan (opsional)")} value={f.tautan} onChange={(e) => setF({ ...f, tautan: e.target.value })} />
          <button type="submit" disabled={busy} className="min-h-12 w-fit cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
            {t('Ajukan publikasi')}
          </button>
        </form>
      </Card>
      <Card>
        <h2 className="mb-3 text-lg font-bold">{t("Pengajuan saya")}</h2>
        {!daftar?.length ? (
          <p className="py-2 text-fg-muted">{t("Belum ada pengajuan.")}</p>
        ) : (
          daftar.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3 text-sm last:border-0">
              <span className="flex-1 font-bold">{p.judul}</span>
              <span className="text-fg-muted">{p.tahun}</span>
              <span className="font-semibold">{p.status === 'terbit' ? t('Diterbitkan') : t('Draf')}</span>
            </div>
          ))
        )}
      </Card>
    </>
  )
}
