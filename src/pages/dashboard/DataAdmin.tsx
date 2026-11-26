import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { api, uploadGambar } from '../../lib/api'
import { jabatanLabel, roleLabel, type Jabatan, type Role } from '../../lib/types'
import { useApi } from '../../lib/useApi'

interface AkunData {
  id: string
  nama: string
  email: string
  nba: string
  username: string
  telepon: string
  alamat: string
  posisi: string
  bidang: string
  departemen: string
  role: Role
  jabatan: Jabatan | null
  statusAnggota: 'aktif' | 'nonaktif' | 'demisioner'
  fotoUrl: string | null
}

const statusLabel = { aktif: 'Aktif', nonaktif: 'Nonaktif', demisioner: 'Demisioner' } as const
const statusTone = { aktif: 'green', nonaktif: 'gray', demisioner: 'red' } as const

// Khusus super admin: daftar akun dan halaman detail untuk mengedit profil serta foto.
// Peran dan jabatan tetap diatur di menu Peran akun; kata sandi di sana juga.
export default function DataAdmin() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<AkunData[]>('/super/akun')
  const [terpilih, setTerpilih] = useState<string | null>(null)
  const [cari, setCari] = useState('')
  const [pesan, setPesan] = useState('')

  if (loading) return <p className="text-fg-muted">{t("Memuat data admin...")}</p>
  if (error || !data) return <ErrorBox>{error || t('Data admin tidak tersedia.')}</ErrorBox>

  const akun = terpilih ? data.find((a) => a.id === terpilih) : null
  if (akun) {
    return (
      <DetailAkun
        key={akun.id}
        akun={akun}
        onKembali={() => {
          setTerpilih(null)
          reload()
        }}
        onSimpan={(m) => {
          setPesan(m)
          reload()
        }}
      />
    )
  }

  const kata = cari.trim().toLowerCase()
  const daftar = data.filter((a) => !kata || a.nama.toLowerCase().includes(kata) || a.nba.toLowerCase().includes(kata) || a.email.toLowerCase().includes(kata))

  return (
    <>
      <PageTitle title={t("Data admin")} text={t("Daftar pengurus dengan NBA, posisi, dan status keanggotaan. Pilih Detail untuk mengubah profil.")} />
      {pesan && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{pesan && t(pesan)}</p>}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Chip tone="gray">{data.length}{' '}{t('akun')}</Chip>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder={t("Cari nama, NBA, atau email")}
            aria-label={t("Cari data admin")}
            className="min-h-11 w-full rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px] sm:w-72"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-xs uppercase text-fg-muted">
              <tr>
                <th className="py-2">{t("NBA")}</th>
                <th>{t("Foto")}</th>
                <th>{t("Nama")}</th>
                <th>{t("Posisi")}</th>
                <th>{t("Bidang")}</th>
                <th>{t("Status")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {daftar.map((a) => (
                <tr key={a.id} className="border-t border-[#f1f2f5]">
                  <td className="py-2.5 tabular-nums">{a.nba || '-'}</td>
                  <td>
                    {a.fotoUrl ? (
                      <img src={a.fotoUrl} alt="" width="40" height="40" className="h-10 w-10 rounded-full object-cover" />
                    ) : (
                      <span className="block h-10 w-10 rounded-full bg-subtle" aria-hidden="true" />
                    )}
                  </td>
                  <td>
                    <span className="block font-semibold">{a.nama}</span>
                    <span className="text-xs text-fg-muted">{a.email}</span>
                  </td>
                  <td>{a.posisi || (a.jabatan ? t(jabatanLabel[a.jabatan]) : t(roleLabel[a.role]))}</td>
                  <td>{a.bidang && a.bidang !== '-' ? a.bidang : '-'}</td>
                  <td><Chip tone={statusTone[a.statusAnggota]}>{t(statusLabel[a.statusAnggota])}</Chip></td>
                  <td className="text-right">
                    <button type="button" onClick={() => setTerpilih(a.id)} className="min-h-11 cursor-pointer rounded-lg bg-brand-blue px-4 text-sm font-bold text-white">
                      {t('Detail')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}

function DetailAkun({ akun, onKembali, onSimpan }: { akun: AkunData; onKembali: () => void; onSimpan: (m: string) => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    nama: akun.nama,
    email: akun.email,
    nba: akun.nba,
    username: akun.username,
    telepon: akun.telepon,
    alamat: akun.alamat,
    posisi: akun.posisi,
    bidang: akun.bidang,
    departemen: akun.departemen,
    statusAnggota: akun.statusAnggota,
  })
  const [fotoUrl, setFotoUrl] = useState(akun.fotoUrl)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(`/super/akun/${akun.id}/profil`, { method: 'PATCH', body: f })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Profil gagal disimpan.'))
    onSimpan(`Profil ${f.nama} disimpan.`)
    onKembali()
  }

  async function gantiFoto(file: File) {
    setBusy(true)
    setError('')
    const r = await uploadGambar(`/super/akun/${akun.id}/foto`, file, 'POST')
    setBusy(false)
    if (!r.ok) return setError(r.error ?? t('Foto gagal diunggah.'))
    setFotoUrl(URL.createObjectURL(file))
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <PageTitle title={t("Detail profil")} text={akun.email} />
        <button type="button" onClick={onKembali} className="min-h-11 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg">{t("Kembali")}</button>
      </div>
      {error && <ErrorBox>{error && t(error)}</ErrorBox>}
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="flex flex-col items-center gap-4">
          {fotoUrl ? (
            <img src={fotoUrl} alt={`${t('Foto')} ${akun.nama}`} width="200" height="200" className="h-48 w-48 rounded-2xl object-cover" />
          ) : (
            <span className="block h-48 w-48 rounded-2xl bg-subtle" aria-hidden="true" />
          )}
          <label htmlFor="da-foto" className="text-[13px] font-bold">{t("Ganti foto (PNG, JPEG, WebP, maksimal 1 MB)")}</label>
          <input id="da-foto" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" disabled={busy} onChange={(e) => e.target.files?.[0] && gantiFoto(e.target.files[0])} className="text-sm" />
        </Card>
        <Card>
          <form onSubmit={simpan} className="grid gap-4 sm:grid-cols-2">
            <Field id="da-nba" label={t("NBA")} value={f.nba} onChange={(e) => setF({ ...f, nba: e.target.value })} />
            <Field id="da-nama" label={t("Nama")} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
            <Field id="da-user" label={t("Username")} value={f.username} onChange={(e) => setF({ ...f, username: e.target.value })} />
            <Field id="da-email" type="email" label={t("Email")} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
            <Field id="da-telepon" label={t("No. HP")} value={f.telepon} onChange={(e) => setF({ ...f, telepon: e.target.value })} />
            <Field id="da-posisi" label={t("Posisi")} value={f.posisi} onChange={(e) => setF({ ...f, posisi: e.target.value })} />
            <Field id="da-bidang" label={t("Bidang")} value={f.bidang} onChange={(e) => setF({ ...f, bidang: e.target.value })} />
            <Field id="da-dept" label={t("Departemen")} value={f.departemen} onChange={(e) => setF({ ...f, departemen: e.target.value })} />
            <div className="sm:col-span-2">
              <Field id="da-alamat" label={t("Alamat")} value={f.alamat} onChange={(e) => setF({ ...f, alamat: e.target.value })} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="da-status" className="text-[13px] font-bold">{t("Status keanggotaan")}</label>
              <select id="da-status" value={f.statusAnggota} onChange={(e) => setF({ ...f, statusAnggota: e.target.value as AkunData['statusAnggota'] })} className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3">
                <option value="aktif">{t("Aktif")}</option>
                <option value="nonaktif">{t("Nonaktif")}</option>
                <option value="demisioner">{t("Demisioner")}</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">{t("Simpan profil")}</button>
            </div>
          </form>
        </Card>
      </div>
    </>
  )
}
