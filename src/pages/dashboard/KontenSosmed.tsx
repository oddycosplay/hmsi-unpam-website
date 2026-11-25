import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { fmtTanggal } from '../../lib/proposals'
import { normKodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'

interface KontenSosmedItem {
  id: string
  judul: string
  platform: 'instagram' | 'tiktok' | 'youtube' | 'linkedin' | 'x'
  jenis: 'feed' | 'reels' | 'story' | 'video' | 'artikel'
  bidang: string
  jadwalTayang: string
  tautanKonten?: string
  tautanDesain?: string
  takrir: string
  status: 'draf' | 'terjadwal' | 'tayang' | 'revisi'
  catatanValidator?: string
  pengajuNama: string
  validatorNama?: string
}

const platformLabel = {
  instagram: 'Instagram',
  tiktok: 'TikTok',
  youtube: 'YouTube',
  linkedin: 'LinkedIn',
  x: 'X / Twitter',
} as const

const jenisLabel = {
  feed: 'Feed / Carousel',
  reels: 'Reels / Video Pendek',
  story: 'Story',
  video: 'Video Panjang',
  artikel: 'Utas / Artikel',
} as const

export default function KontenSosmed() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<KontenSosmedItem[]>('/kelola/sosmed')
  const [bukaTambah, setBukaTambah] = useState(false)
  const [editItem, setEditItem] = useState<KontenSosmedItem | null>(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [hapusId, setHapusId] = useState<string | null>(null)

  const adalahHuminkom = normKodeBidang(user?.bidang) === 'HUMINKOM' || eAdminUser(user?.role)

  const [f, setF] = useState({
    judul: '',
    platform: 'instagram' as KontenSosmedItem['platform'],
    jenis: 'feed' as KontenSosmedItem['jenis'],
    jadwalTayang: '',
    tautanKonten: '',
    tautanDesain: '',
    takrir: '',
    status: 'terjadwal' as KontenSosmedItem['status'],
    catatanValidator: '',
  })

  async function tambah(e: FormEvent) {
    e.preventDefault()
    setErr('')
    const r = await api('/kelola/sosmed', { method: 'POST', body: f })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal menyimpan jadwal konten sosmed.'))
    setBukaTambah(false)
    setMsg(adalahHuminkom ? t('Jadwal konten sosial media berhasil ditambahkan.') : t('Pengajuan konten sosial media berhasil dikirim ke HUMINKOM.'))
    setF({ judul: '', platform: 'instagram', jenis: 'feed', jadwalTayang: '', tautanKonten: '', tautanDesain: '', takrir: '', status: 'terjadwal', catatanValidator: '' })
    reload()
  }

  async function simpanEdit(e: FormEvent) {
    e.preventDefault()
    if (!editItem) return
    setErr('')
    const r = await api(`/kelola/sosmed/${editItem.id}`, { method: 'PATCH', body: f })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal memperbarui konten sosmed.'))
    setEditItem(null)
    setMsg(t('Status & jadwal konten sosial media diperbarui.'))
    reload()
  }

  async function hapus(id: string) {
    setHapusId(null)
    const r = await api(`/kelola/sosmed/${id}`, { method: 'DELETE' })
    if (r.ok) {
      setMsg(t('Jadwal konten dihapus.'))
      reload()
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t("Manajemen Konten Sosial Media")}
          text={t("Kalender jadwal tayang dan validasi materi publikasi sosial media HMSI oleh bidang HUMINKOM.")}
        />
        <button type="button" onClick={() => setBukaTambah(true)} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {adalahHuminkom ? t('Jadwalkan konten baru') : t('Ajukan konten sosmed')}
        </button>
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

      <Card>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : !data?.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada jadwal konten sosial media.")}</p>
        ) : (
          <div className="flex flex-col gap-3">
            {data.map((k) => (
              <div key={k.id} className="flex flex-col gap-2 rounded-xl border border-edge p-4 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-brand-blue">{t(platformLabel[k.platform])}</span>
                      <span>· {t(jenisLabel[k.jenis])}</span>
                      <span>{t('· Bidang')}{' '}{k.bidang}</span>
                      <span>{t('· Tayang')}{' '}{fmtTanggal(k.jadwalTayang)}</span>
                    </div>
                    <h3 className="mt-1 font-bold">{t(k.judul)}</h3>
                  </div>
                  <Chip tone={k.status === 'tayang' ? 'green' : k.status === 'revisi' ? 'red' : k.status === 'terjadwal' ? 'blue' : 'gray'}>
                    {k.status === 'tayang' ? t('Sudah Tayang') : k.status === 'terjadwal' ? t('Terjadwal') : k.status === 'revisi' ? t('Perlu Revisi') : t('Menunggu Validasi')}
                  </Chip>
                </div>
                {k.takrir && <p className="whitespace-pre-line text-xs text-fg-muted">{t('Takarir:')}{' '}{k.takrir}</p>}
                {k.catatanValidator && (
                  <div className="rounded-lg bg-subtle p-2 text-xs">
                    <b>{t('Catatan HUMINKOM (')}{k.validatorNama}):</b> {k.catatanValidator}
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                  <div className="flex flex-wrap gap-3">
                    {k.tautanDesain && (
                      <a href={k.tautanDesain} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">
                        {t('Draf Desain ↗')}
                      </a>
                    )}
                    {k.tautanKonten && (
                      <a href={k.tautanKonten} target="_blank" rel="noopener noreferrer" className="font-bold text-[#14532d]">
                        {t('Tautan Tayang ↗')}
                      </a>
                    )}
                    <span className="text-fg-muted">{t('Diajukan oleh')}{' '}{k.pengajuNama}</span>
                  </div>
                  {adalahHuminkom && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditItem(k)
                          setF({
                            judul: k.judul,
                            platform: k.platform,
                            jenis: k.jenis,
                            jadwalTayang: k.jadwalTayang,
                            tautanKonten: k.tautanKonten ?? '',
                            tautanDesain: k.tautanDesain ?? '',
                            takrir: k.takrir ?? '',
                            status: k.status,
                            catatanValidator: k.catatanValidator ?? '',
                          })
                        }}
                        className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold text-brand-blue"
                      >
                        {t('Validasi / Ubah')}
                      </button>
                      {hapusId === k.id ? (
                        <>
                          <button type="button" onClick={() => void hapus(k.id)} className="min-h-9 cursor-pointer rounded-lg bg-[#a3162b] px-3 font-bold text-white">
                            {t('Ya, hapus')}
                          </button>
                          <button type="button" onClick={() => setHapusId(null)} className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold">
                            {t('Batal')}
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => setHapusId(k.id)} className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold text-[#a3162b]">
                          {t('Hapus')}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {(bukaTambah || editItem) && (
        <Modal
          title={editItem ? `${t('Validasi Konten:')} ${editItem.judul}` : t('Jadwalkan / Ajukan Konten Sosial Media')}
          onClose={() => {
            setBukaTambah(false)
            setEditItem(null)
          }}
        >
          <form onSubmit={editItem ? simpanEdit : tambah} className="flex flex-col gap-4">
            <Field id="sm-judul" label={t("Judul konten")} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
            <div className="grid gap-4 sm:grid-cols-2">
              <Select id="sm-plat" label={t("Platform")} value={f.platform} onChange={(e) => setF({ ...f, platform: e.target.value as KontenSosmedItem['platform'] })}>
                {(Object.keys(platformLabel) as KontenSosmedItem['platform'][]).map((p) => (
                  <option key={p} value={p}>
                    {t(platformLabel[p])}
                  </option>
                ))}
              </Select>
              <Select id="sm-jenis" label={t("Format konten")} value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as KontenSosmedItem['jenis'] })}>
                {(Object.keys(jenisLabel) as KontenSosmedItem['jenis'][]).map((j) => (
                  <option key={j} value={j}>
                    {t(jenisLabel[j])}
                  </option>
                ))}
              </Select>
            </div>
            <Field id="sm-jadwal" type="date" label={t("Rencana tanggal tayang")} value={f.jadwalTayang} onChange={(e) => setF({ ...f, jadwalTayang: e.target.value })} required />
            <Field
              id="sm-desain"
              type="url"
              label={t("Tautan draf desain / materi (Google Drive / Canva / Figma)")}
              placeholder={t("https://...")}
              value={f.tautanDesain}
              onChange={(e) => setF({ ...f, tautanDesain: e.target.value })}
            />
            <Field
              id="sm-tayang"
              type="url"
              label={t("Tautan unggahan tayang (diisi setelah terbit)")}
              placeholder={t("https://instagram.com/p/...")}
              value={f.tautanKonten}
              onChange={(e) => setF({ ...f, tautanKonten: e.target.value })}
            />
            <Textarea id="sm-takrir" label={t("Takarir (Caption) & Tagar")} rows={3} value={f.takrir} onChange={(e) => setF({ ...f, takrir: e.target.value })} />
            {adalahHuminkom && (
              <>
                <Select id="sm-status" label={t("Status validasi & publikasi")} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as KontenSosmedItem['status'] })}>
                  <option value="draf">{t("Draf (Menunggu Validasi)")}</option>
                  <option value="terjadwal">{t("Terjadwal (Disetujui HUMINKOM)")}</option>
                  <option value="tayang">{t("Sudah Tayang")}</option>
                  <option value="revisi">{t("Perlu Revisi")}</option>
                </Select>
                <Textarea
                  id="sm-catatan"
                  label={t("Catatan HUMINKOM")}
                  rows={2}
                  value={f.catatanValidator}
                  onChange={(e) => setF({ ...f, catatanValidator: e.target.value })}
                />
              </>
            )}
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {t('Simpan')}
            </button>
          </form>
        </Modal>
      )}
    </>
  )
}
