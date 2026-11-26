import { useBahasa } from '../../lib/bahasa'
import { useEffect, useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import type { Profil } from '../../lib/profil'
import { useApi } from '../../lib/useApi'

const kosong: Profil = { tentang: '', visi: '', misi: '', sejarah: '', filosofiLogo: '', periode: '', tentangEn: '', visiEn: '', misiEn: '' }

export default function KelolaProfil() {
  const { t } = useBahasa()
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
    if (!r.ok) return setErr(r.data.error ?? t('Profil gagal disimpan.'))
    setF(r.data)
    setOk(true)
  }

  return (
    <>
      <PageTitle title={t("Kelola Profil HMSI")} text={t("Teks yang tampil di bagian Profil pada landing. Gunakan baris baru untuk memisahkan butir misi.")} />
      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : (
          <form onSubmit={simpan} className="flex max-w-2xl flex-col gap-4">
            {err && <ErrorBox>{err && t(err)}</ErrorBox>}
            <Field id="p-periode" label={t("Periode kepengurusan")} placeholder={t("2026–2027")} maxLength={20} value={f.periode} onChange={set('periode')} />
            <Textarea id="p-tentang" label={t("Pengantar singkat")} rows={3} maxLength={1500} value={f.tentang} onChange={set('tentang')} hint={t("Kosong berarti teks bawaan yang tampil.")} />
            <Textarea id="p-visi" label={t("Visi")} rows={3} maxLength={1000} value={f.visi} onChange={set('visi')} />
            <Textarea id="p-misi" label={t("Misi")} rows={6} maxLength={3000} value={f.misi} onChange={set('misi')} />
            <Textarea id="p-sejarah" label={t("Sejarah")} rows={8} maxLength={5000} value={f.sejarah} onChange={set('sejarah')} />
            <details className="rounded-xl border border-line p-4">
              <summary className="min-h-11 cursor-pointer font-bold">{t("Versi bahasa Inggris (opsional)")}</summary>
              <div className="mt-4 flex flex-col gap-4">
                <Textarea id="p-tentang-en" label={t("Pengantar (English)")} rows={3} maxLength={1500} value={f.tentangEn ?? ''} onChange={set('tentangEn')} />
                <Textarea id="p-visi-en" label={t("Visi (English)")} rows={3} maxLength={1000} value={f.visiEn ?? ''} onChange={set('visiEn')} />
                <Textarea id="p-misi-en" label={t("Misi (English)")} rows={6} maxLength={3000} value={f.misiEn ?? ''} onChange={set('misiEn')} />
              </div>
            </details>
            <Textarea id="p-logo" label={t("Filosofi logo")} rows={5} maxLength={2000} value={f.filosofiLogo} onChange={set('filosofiLogo')} />
            <div className="flex items-center gap-4">
              <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
                {busy ? t('Menyimpan...') : t('Simpan profil')}
              </button>
              {ok && <span role="status" className="text-sm font-semibold text-[#14632f]">{t("Tersimpan dan sudah tampil di landing.")}</span>}
            </div>
          </form>
        )}
      </Card>
    </>
  )
}
