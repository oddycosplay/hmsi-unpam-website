import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { fmtJadwal } from '../../lib/proposals'
import { BIDANG_BAKU, normKodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'

interface FolderDokumentasi {
  id: string
  proposalId?: string
  namaKegiatan: string
  bidang: string
  tanggalKegiatan: string
  tanggalSelesai?: string
  lokasi?: string
  ketuaPelaksana?: string
  namaFolder: string
  tautanFolder: string
  cekSampul: boolean
  cekKegiatan: boolean
  cekMateri: boolean
  cekPeserta: boolean
  cekPanitia: boolean
  status: 'menunggu' | 'valid' | 'revisi'
  catatanValidator?: string
  pengunggahNama: string
  validatorNama?: string
  createdAt: string
}

export default function DokumentasiKegiatan() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi<FolderDokumentasi[]>('/kelola/dokumentasi')
  const [bukaTambah, setBukaTambah] = useState(false)
  const [validasiItem, setValidasiItem] = useState<FolderDokumentasi | null>(null)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  const [f, setF] = useState({
    namaKegiatan: '',
    bidang: user?.bidang && user.bidang !== '-' ? user.bidang : 'HUMINKOM',
    tanggalKegiatan: '',
    tanggalSelesai: '',
    lokasi: '',
    ketuaPelaksana: '',
    tautanFolder: '',
    cekSampul: true,
    cekKegiatan: true,
    cekMateri: true,
    cekPeserta: true,
    cekPanitia: true,
  })

  const [vForm, setVForm] = useState({
    cekSampul: false,
    cekKegiatan: false,
    cekMateri: false,
    cekPeserta: false,
    cekPanitia: false,
    catatanValidator: '',
  })

  const adalahHuminkom = normKodeBidang(user?.bidang) === 'HUMINKOM' || eAdminUser(user?.role)

  const previewNamaFolder = `${normKodeBidang(f.bidang) || f.bidang || 'HMSI'}_${(f.namaKegiatan || 'Nama-Kegiatan').trim().replace(/\s+/g, '-')}_${f.tanggalKegiatan || 'TTTT-BB-HH'}`

  async function tambah(e: FormEvent) {
    e.preventDefault()
    setErr('')
    const r = await api<FolderDokumentasi>('/kelola/dokumentasi', { method: 'POST', body: f })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal menyimpan folder dokumentasi.'))
    setBukaTambah(false)
    setMsg(`Folder dokumentasi ${r.data.namaFolder} berhasil diajukan untuk divalidasi HUMINKOM.`)
    setF({ ...f, namaKegiatan: '', tanggalKegiatan: '', tanggalSelesai: '', lokasi: '', ketuaPelaksana: '', tautanFolder: '' })
    reload()
  }

  async function kirimValidasi(status: 'valid' | 'revisi') {
    if (!validasiItem) return
    setErr('')
    const r = await api<FolderDokumentasi>(`/kelola/dokumentasi/${validasiItem.id}/validasi`, {
      method: 'POST',
      body: { ...vForm, status },
    })
    if (!r.ok) return setErr(r.data.error ?? t('Gagal memvalidasi folder dokumentasi.'))
    setValidasiItem(null)
    setMsg(
      status === 'valid'
        ? t('Folder dokumentasi divalidasi dan otomatis ditambahkan ke Pustaka Aset Media.')
        : t('Folder dokumentasi dikembalikan untuk dilengkapi.'),
    )
    reload()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t("Folder Dokumentasi Kegiatan")}
          text={t("Standar penamaan otomatis [Bidang]_[Kegiatan]_[Tanggal] dengan pemeriksaan checklist 5 item oleh HUMINKOM sebelum masuk ke Pustaka Aset.")}
        />
        <button type="button" onClick={() => setBukaTambah(true)} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {t('Ajukan folder dokumentasi')}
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
          <p className="py-4 text-fg-muted">{t("Belum ada folder dokumentasi kegiatan yang diajukan.")}</p>
        ) : (
          <div className="flex flex-col gap-4">
            {data.map((d) => {
              const jmlCek = [d.cekSampul, d.cekKegiatan, d.cekMateri, d.cekPeserta, d.cekPanitia].filter(Boolean).length
              return (
                <div key={d.id} className="flex flex-col gap-3 rounded-xl border border-edge p-4 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="font-mono text-xs font-bold text-brand-blue">{d.namaFolder}</div>
                      <h3 className="mt-0.5 text-base font-bold">{d.namaKegiatan}</h3>
                      <div className="text-xs text-fg-muted">
                        {t('Bidang')}{' '}{d.bidang} · {fmtJadwal(d.tanggalKegiatan, d.tanggalSelesai)}{' '}{t('· Diunggah oleh')}{' '}{d.pengunggahNama}
                      </div>
                      {(d.lokasi || d.ketuaPelaksana) && (
                        <div className="text-xs text-fg-muted">
                          {[d.lokasi && `${t('Lokasi')}: ${d.lokasi}`, d.ketuaPelaksana && `${t('Ketua pelaksana')}: ${d.ketuaPelaksana}`].filter(Boolean).join(' · ')}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Chip tone={d.status === 'valid' ? 'green' : d.status === 'revisi' ? 'red' : 'blue'}>
                        {d.status === 'valid' ? t('Valid (Masuk Aset)') : d.status === 'revisi' ? t('Perlu Revisi') : t('Menunggu Validasi HUMINKOM')}
                      </Chip>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-xs">
                    {[
                      ['Foto Sampul', d.cekSampul],
                      ['Foto Inti Kegiatan', d.cekKegiatan],
                      ['Materi / Salindia', d.cekMateri],
                      ['Dokumentasi Peserta', d.cekPeserta],
                      ['Dokumentasi Panitia', d.cekPanitia],
                    ].map(([label, ok]) => (
                      <span
                        key={String(label)}
                        className={`rounded-lg px-2.5 py-1 font-semibold ${ok ? 'bg-[#e4f4ea] text-[#14532d]' : 'bg-[#fdecef] text-[#a3162b]'}`}
                      >
                        {ok ? '✓' : '✗'} {t(String(label))}
                      </span>
                    ))}
                    <span className="self-center text-fg-muted">({jmlCek}/5 {t('lengkap')})</span>
                  </div>

                  {d.catatanValidator && (
                    <div className="rounded-lg bg-subtle p-2.5 text-xs">
                      <b>{t('Catatan HUMINKOM (')}{d.validatorNama}):</b> {d.catatanValidator}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <a href={d.tautanFolder} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">
                      {t('Buka folder dokumentasi ↗')}
                    </a>
                    {adalahHuminkom && (
                      <button
                        type="button"
                        onClick={() => {
                          setValidasiItem(d)
                          setVForm({
                            cekSampul: d.cekSampul,
                            cekKegiatan: d.cekKegiatan,
                            cekMateri: d.cekMateri,
                            cekPeserta: d.cekPeserta,
                            cekPanitia: d.cekPanitia,
                            catatanValidator: d.catatanValidator ?? '',
                          })
                        }}
                        className="min-h-10 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-xs font-bold text-brand-blue"
                      >
                        {t('Periksa & Validasi Checklist')}
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </Card>

      {bukaTambah && (
        <Modal title={t("Ajukan Folder Dokumentasi Kegiatan")} onClose={() => setBukaTambah(false)}>
          <form onSubmit={tambah} className="flex flex-col gap-4">
            <div className="rounded-xl bg-subtle p-3 text-xs">
              {t('Format nama folder baku otomatis:')}{' '}<b className="font-mono text-brand-blue">{previewNamaFolder}</b>
            </div>
            <Field id="dk-nama" label={t("Nama kegiatan")} value={f.namaKegiatan} onChange={(e) => setF({ ...f, namaKegiatan: e.target.value })} required />
            <Field id="dk-bidang" list="dk-bidang-list" label={t("Bidang")} value={f.bidang} onChange={(e) => setF({ ...f, bidang: e.target.value })} required />
            <datalist id="dk-bidang-list">
              {BIDANG_BAKU.map((b) => (
                <option key={b.kode} value={b.nama}>
                  {b.singkat}
                </option>
              ))}
            </datalist>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                id="dk-tgl"
                type="date"
                label={t("Tanggal kegiatan")}
                value={f.tanggalKegiatan}
                onChange={(e) => setF({ ...f, tanggalKegiatan: e.target.value })}
                required
              />
              <Field
                id="dk-tgl-selesai"
                type="date"
                label={t("Sampai tanggal (opsional)")}
                min={f.tanggalKegiatan || undefined}
                value={f.tanggalSelesai}
                onChange={(e) => setF({ ...f, tanggalSelesai: e.target.value })}
              />
            </div>
            <Field id="dk-lokasi" label={t("Lokasi kegiatan")} maxLength={150} value={f.lokasi} onChange={(e) => setF({ ...f, lokasi: e.target.value })} required />
            <Field id="dk-ketua" label={t("Ketua pelaksana (opsional)")} maxLength={120} value={f.ketuaPelaksana} onChange={(e) => setF({ ...f, ketuaPelaksana: e.target.value })} />
            <Field
              id="dk-link"
              type="url"
              label={t("Tautan folder Google Drive / penyimpanan")}
              placeholder={t("https://drive.google.com/...")}
              value={f.tautanFolder}
              onChange={(e) => setF({ ...f, tautanFolder: e.target.value })}
              required
            />
            <fieldset className="flex flex-col gap-2 rounded-xl border border-edge p-3.5 text-sm">
              <legend className="px-1 text-xs font-bold text-fg-muted uppercase">{t("Checklist 5 Item Wajib Dokumentasi")}</legend>
              {[
                ['cekSampul', '1. Foto sampul utama (landscape berkualitas tinggi)'],
                ['cekKegiatan', '2. Foto jalannya inti kegiatan / pemaparan'],
                ['cekMateri', '3. Salindia materi / modul kegiatan'],
                ['cekPeserta', '4. Dokumentasi kehadiran / interaksi peserta'],
                ['cekPanitia', '5. Foto bersama panitia & narasumber'],
              ].map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(f[key as keyof typeof f])}
                    onChange={(e) => setF({ ...f, [key]: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <span>{t(label)}</span>
                </label>
              ))}
            </fieldset>
            <button type="submit" className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
              {t('Simpan & Ajukan ke HUMINKOM')}
            </button>
          </form>
        </Modal>
      )}

      {validasiItem && (
        <Modal title={`${t('Validasi Dokumentasi:')} ${validasiItem.namaFolder}`} onClose={() => setValidasiItem(null)}>
          <div className="flex flex-col gap-4">
            <p className="text-xs text-fg-muted">
              {t('Periksa tautan folder dokumentasi. Kelima item wajib terpenuhi agar folder dinyatakan')}{' '}<b>{t("Valid")}</b>{' '}{t('dan otomatis dipublikasikan ke Pustaka Aset Media.')}
            </p>
            <fieldset className="flex flex-col gap-2 rounded-xl border border-edge p-3.5 text-sm">
              <legend className="px-1 text-xs font-bold text-fg-muted uppercase">{t("Verifikasi Checklist 5 Item oleh HUMINKOM")}</legend>
              {[
                ['cekSampul', '1. Foto sampul utama sesuai standar'],
                ['cekKegiatan', '2. Foto inti kegiatan lengkap'],
                ['cekMateri', '3. Materi / salindia tersedia'],
                ['cekPeserta', '4. Dokumentasi peserta tersedia'],
                ['cekPanitia', '5. Dokumentasi panitia tersedia'],
              ].map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Boolean(vForm[key as keyof typeof vForm])}
                    onChange={(e) => setVForm({ ...vForm, [key]: e.target.checked })}
                    className="h-4 w-4"
                  />
                  <span>{t(label)}</span>
                </label>
              ))}
            </fieldset>
            <Textarea
              id="val-catatan"
              label={t("Catatan pemeriksaan HUMINKOM")}
              rows={2}
              value={vForm.catatanValidator}
              onChange={(e) => setVForm({ ...vForm, catatanValidator: e.target.value })}
            />
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void kirimValidasi('valid')}
                className="min-h-11 flex-1 cursor-pointer rounded-xl bg-[#14532d] px-4 font-bold text-white"
              >
                {t('Nyatakan Valid (Masukkan ke Pustaka Aset)')}
              </button>
              <button
                type="button"
                onClick={() => void kirimValidasi('revisi')}
                className="min-h-11 cursor-pointer rounded-xl border-2 border-[#a3162b] bg-surface px-4 font-bold text-[#a3162b]"
              >
                {t('Minta Revisi')}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  )
}
