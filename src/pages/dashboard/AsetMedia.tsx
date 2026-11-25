import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { normKodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'

interface AsetItem {
  id: string
  judul: string
  kategori: 'logo' | 'template' | 'dokumentasi' | 'publikasi' | 'lainnya'
  bidang: string
  tautan: string
  deskripsi: string
  pembuatNama: string
  createdAt: string
}

interface PermintaanAsetItem {
  id: string
  judulPermintaan: string
  bidangPemohon: string
  kebutuhan: string
  tenggat?: string
  tautanHasil?: string
  status: 'menunggu' | 'diproses' | 'selesai' | 'ditolak'
  catatanValidator?: string
  pemohonNama: string
  validatorNama?: string
  createdAt: string
}

const kategoriLabel = {
  logo: 'Logo & Identitas Visual',
  template: 'Template Desain / Surat',
  dokumentasi: 'Dokumentasi Kegiatan',
  publikasi: 'Materi Publikasi',
  lainnya: 'Aset Lainnya',
} as const

export default function AsetMedia() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data: daftarAset, loading, error, reload } = useApi<AsetItem[]>('/kelola/aset')
  const { data: daftarPermintaan, reload: reloadPermintaan } = useApi<PermintaanAsetItem[]>('/kelola/aset/permintaan')

  const [bukaTambah, setBukaTambah] = useState(false)
  const [bukaMinta, setBukaMinta] = useState(false)
  const [prosesItem, setProsesItem] = useState<PermintaanAsetItem | null>(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [hapusId, setHapusId] = useState<string | null>(null)

  const [fAset, setFAset] = useState({
    judul: '',
    kategori: 'template' as AsetItem['kategori'],
    bidang: 'HUMINKOM',
    tautan: '',
    deskripsi: '',
  })

  const [fMinta, setFMinta] = useState({
    judulPermintaan: '',
    kebutuhan: '',
    tenggat: '',
  })

  const [fProses, setFProses] = useState({
    status: 'diproses' as PermintaanAsetItem['status'],
    tautanHasil: '',
    catatanValidator: '',
  })

  const adalahHuminkom = normKodeBidang(user?.bidang) === 'HUMINKOM' || eAdminUser(user?.role)

  async function simpanAset(e: FormEvent) {
    e.preventDefault()
    setErr('')
    const r = await api('/kelola/aset', { method: 'POST', body: fAset })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal menambah aset media.'))
    setBukaTambah(false)
    setMsg(t('Aset media berhasil ditambahkan ke pustaka.'))
    setFAset({ judul: '', kategori: 'template', bidang: 'HUMINKOM', tautan: '', deskripsi: '' })
    reload()
  }

  async function hapusAset(id: string) {
    setHapusId(null)
    const r = await api(`/kelola/aset/${id}`, { method: 'DELETE' })
    if (r.ok) {
      setMsg(t('Aset media dihapus.'))
      reload()
    }
  }

  async function kirimPermintaan(e: FormEvent) {
    e.preventDefault()
    setErr('')
    const r = await api('/kelola/aset/permintaan', { method: 'POST', body: fMinta })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal mengirim permintaan aset.'))
    setBukaMinta(false)
    setMsg(t('Permintaan aset baru telah dikirim ke HUMINKOM.'))
    setFMinta({ judulPermintaan: '', kebutuhan: '', tenggat: '' })
    reloadPermintaan()
  }

  async function simpanProses(e: FormEvent) {
    e.preventDefault()
    if (!prosesItem) return
    const r = await api(`/kelola/aset/permintaan/${prosesItem.id}`, { method: 'PATCH', body: fProses })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal memperbarui permintaan aset.'))
    setProsesItem(null)
    setMsg(t('Status permintaan aset diperbarui.'))
    reloadPermintaan()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t("Pustaka Aset Media & Permintaan Aset")}
          text={t("Seluruh bidang dapat mengunduh aset resmi HMSI. Bidang selain HUMINKOM dapat mengajukan permintaan aset baru.")}
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBukaMinta(true)}
            className="min-h-12 cursor-pointer rounded-xl border-2 border-brand-blue bg-surface px-5 font-bold text-brand-blue"
          >
            {t('Ajukan permintaan aset')}
          </button>
          {adalahHuminkom && (
            <button type="button" onClick={() => setBukaTambah(true)} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {t('Tambah aset baru')}
            </button>
          )}
        </div>
      </div>

      {msg && (
        <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg && t(msg)}
        </p>
      )}
      {(error || err) && (
        <div className="mb-4">
          <ErrorBox>{error || err}</ErrorBox>
        </div>
      )}

      <Card className="mb-6">
        <h2 className="mb-3 text-lg font-bold">{t("Pustaka Aset Media HMSI")}</h2>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : !daftarAset?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada aset media yang tersimpan di pustaka.")}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {daftarAset.map((a) => (
              <div key={a.id} className="flex flex-col justify-between gap-3 rounded-xl border border-edge p-4 text-sm">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <Chip tone="blue">{t(kategoriLabel[a.kategori])}</Chip>
                    <span className="text-xs text-fg-muted">{a.bidang}</span>
                  </div>
                  <h3 className="mt-2 font-bold">{a.judul}</h3>
                  {a.deskripsi && <p className="mt-1 text-xs text-fg-muted">{a.deskripsi}</p>}
                </div>
                <div className="flex items-center justify-between border-t border-edge pt-3">
                  <a href={a.tautan} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">
                    {t('Unduh / Buka Aset ↗')}
                  </a>
                  {adalahHuminkom &&
                    (hapusId === a.id ? (
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => void hapusAset(a.id)} className="cursor-pointer rounded-lg bg-[#a3162b] px-3 py-1 text-xs font-bold text-white">
                          {t('Ya, hapus')}
                        </button>
                        <button type="button" onClick={() => setHapusId(null)} className="cursor-pointer rounded-lg border border-edge bg-surface px-3 py-1 text-xs font-bold">
                          {t('Batal')}
                        </button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setHapusId(a.id)} className="cursor-pointer rounded-lg border border-edge bg-surface px-3 py-1 text-xs font-bold text-[#a3162b]">
                        {t('Hapus')}
                      </button>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-bold">{t("Daftar Permintaan Aset ke HUMINKOM")}</h2>
        {!daftarPermintaan?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada permintaan pembuatan/penyediaan aset dari bidang.")}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {daftarPermintaan.map((p) => (
              <div key={p.id} className="flex flex-col gap-2 rounded-xl border border-edge p-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold">{p.judulPermintaan}</span>
                    <span className="ml-2 text-xs text-fg-muted">
                      ({p.bidangPemohon} · {p.pemohonNama}
                      {p.tenggat ? ` · Tenggat: ${p.tenggat}` : ''})
                    </span>
                  </div>
                  <Chip tone={p.status === 'selesai' ? 'green' : p.status === 'ditolak' ? 'red' : 'blue'}>{p.status}</Chip>
                </div>
                <p className="text-xs text-fg/90">{p.kebutuhan}</p>
                {p.tautanHasil && (
                  <a href={p.tautanHasil} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-brand-blue">
                    {t('Buka hasil aset dari HUMINKOM ↗')}
                  </a>
                )}
                {p.catatanValidator && (
                  <div className="text-xs text-fg-muted">
                    <b>{t("Catatan HUMINKOM:")}</b> {p.catatanValidator}
                  </div>
                )}
                {adalahHuminkom && (
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setProsesItem(p)
                        setFProses({
                          status: p.status,
                          tautanHasil: p.tautanHasil ?? '',
                          catatanValidator: p.catatanValidator ?? '',
                        })
                      }}
                      className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-3.5 text-xs font-bold text-brand-blue"
                    >
                      {t('Proses permintaan')}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      {bukaTambah && (
        <Modal title={t("Tambah Aset Media ke Pustaka")} onClose={() => setBukaTambah(false)}>
          <form onSubmit={simpanAset} className="flex flex-col gap-4">
            <Field id="as-judul" label={t("Judul aset")} value={fAset.judul} onChange={(e) => setFAset({ ...fAset, judul: e.target.value })} required />
            <Select id="as-kat" label={t("Kategori aset")} value={fAset.kategori} onChange={(e) => setFAset({ ...fAset, kategori: e.target.value as AsetItem['kategori'] })}>
              {(Object.keys(kategoriLabel) as AsetItem['kategori'][]).map((k) => (
                <option key={k} value={k}>
                  {t(kategoriLabel[k])}
                </option>
              ))}
            </Select>
            <Field
              id="as-link"
              type="url"
              label={t("Tautan unduh / folder aset")}
              placeholder={t("https://drive.google.com/...")}
              value={fAset.tautan}
              onChange={(e) => setFAset({ ...fAset, tautan: e.target.value })}
              required
            />
            <Textarea id="as-desk" label={t("Deskripsi singkat")} rows={2} value={fAset.deskripsi} onChange={(e) => setFAset({ ...fAset, deskripsi: e.target.value })} />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {t('Simpan ke Pustaka Aset')}
            </button>
          </form>
        </Modal>
      )}

      {bukaMinta && (
        <Modal title={t("Ajukan Permintaan Aset ke HUMINKOM")} onClose={() => setBukaMinta(false)}>
          <form onSubmit={kirimPermintaan} className="flex flex-col gap-4">
            <Field
              id="ma-judul"
              label={t("Judul kebutuhan aset")}
              placeholder={t("Contoh: Desain Banner & Twibbon Workshop UI/UX")}
              value={fMinta.judulPermintaan}
              onChange={(e) => setFMinta({ ...fMinta, judulPermintaan: e.target.value })}
              required
            />
            <Field
              id="ma-tenggat"
              type="date"
              label={t("Tenggat waktu dibutuhkan (opsional)")}
              value={fMinta.tenggat}
              onChange={(e) => setFMinta({ ...fMinta, tenggat: e.target.value })}
            />
            <Textarea
              id="ma-butuh"
              label={t("Rincian spesifikasi & ukuran aset")}
              rows={3}
              value={fMinta.kebutuhan}
              onChange={(e) => setFMinta({ ...fMinta, kebutuhan: e.target.value })}
              required
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {t('Kirim permintaan ke HUMINKOM')}
            </button>
          </form>
        </Modal>
      )}

      {prosesItem && (
        <Modal title={`${t('Proses Permintaan:')} ${prosesItem.judulPermintaan}`} onClose={() => setProsesItem(null)}>
          <form onSubmit={simpanProses} className="flex flex-col gap-4">
            <Select
              id="pa-status"
              label={t("Status pengerjaan")}
              value={fProses.status}
              onChange={(e) => setFProses({ ...fProses, status: e.target.value as PermintaanAsetItem['status'] })}
            >
              <option value="menunggu">{t("Menunggu")}</option>
              <option value="diproses">{t("Sedang diproses HUMINKOM")}</option>
              <option value="selesai">{t("Selesai")}</option>
              <option value="ditolak">{t("Ditolak")}</option>
            </Select>
            <Field
              id="pa-hasil"
              type="url"
              label={t("Tautan hasil aset (bila selesai)")}
              placeholder={t("https://drive.google.com/...")}
              value={fProses.tautanHasil}
              onChange={(e) => setFProses({ ...fProses, tautanHasil: e.target.value })}
            />
            <Textarea
              id="pa-catatan"
              label={t("Catatan HUMINKOM")}
              rows={2}
              value={fProses.catatanValidator}
              onChange={(e) => setFProses({ ...fProses, catatanValidator: e.target.value })}
            />
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {t('Simpan perubahan')}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
