import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip } from '../../components/dashboard/bits'
import { Modal, RowActions, Textarea } from '../../components/dashboard/forms'
import { api, uploadGambar } from '../../lib/api'
import { useBahasa } from '../../lib/bahasa'
import type { HasilCalon, PendaftaranKetumPublik } from '../../lib/pemilihan'
import { useApi } from '../../lib/useApi'

const ACCEPT_BARCODE = 'image/png,image/jpeg,image/webp,image/svg+xml'

// Pengaturan tautan Google Form dan gambar barcode pendaftaran calon Ketua Umum.
export function PendaftaranKetumCard() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<PendaftaranKetumPublik>('/kelola/pendaftaran-pemilihan')
  const [linkEdit, setLinkEdit] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')

  async function simpanLink(e: FormEvent) {
    e.preventDefault()
    if (linkEdit === null) return
    setBusy(true)
    setErr('')
    setMsg('')
    const r = await api('/kelola/pendaftaran-pemilihan', { method: 'PUT', body: { linkDaftar: linkEdit } })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Tautan gagal disimpan.'))
    setLinkEdit(null)
    setMsg(t('Tautan Google Form pendaftaran disimpan.'))
    reload()
  }

  async function unggahBarcode(file: File | undefined) {
    if (!file) return
    setBusy(true)
    setErr('')
    setMsg('')
    const r = await uploadGambar('/kelola/pendaftaran-pemilihan/barcode', file, 'POST')
    setBusy(false)
    if (!r.ok) return setErr(r.error ?? t('Barcode gagal diunggah.'))
    setMsg(t('Barcode pendaftaran berhasil diunggah.'))
    reload()
  }

  async function hapusBarcode() {
    setBusy(true)
    setErr('')
    setMsg('')
    const r = await api('/kelola/pendaftaran-pemilihan/barcode', { method: 'DELETE' })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Barcode gagal dihapus.'))
    setMsg(t('Barcode pendaftaran dihapus.'))
    reload()
  }

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">{t('Pendaftaran calon Ketua Umum (Google Form & Barcode)')}</h2>
          <p className="text-sm text-fg-muted">{t('Tampil di halaman Persyaratan calon Ketua Umum agar pendaftar dapat membuka Google Form atau memindai barcode.')}</p>
        </div>
        {linkEdit === null && (
          <button
            type="button"
            disabled={!data}
            onClick={() => setLinkEdit(data?.linkDaftar ?? '')}
            className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60"
          >
            {t('Ubah tautan')}
          </button>
        )}
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      {(error || err) && <div className="mb-4"><ErrorBox>{error || err}</ErrorBox></div>}
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : (
        <div className="flex flex-col gap-5">
          {linkEdit !== null ? (
            <form onSubmit={simpanLink} className="flex flex-col gap-3">
              <Field
                id="p-gform"
                type="url"
                label={t('Tautan Google Form pendaftaran')}
                placeholder="https://forms.gle/..."
                value={linkEdit}
                onChange={(e) => setLinkEdit(e.target.value)}
                hint={t('Kosongkan bila pendaftaran Google Form belum dibuka.')}
              />
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={busy} className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
                  {t('Simpan tautan')}
                </button>
                <button type="button" disabled={busy} onClick={() => setLinkEdit(null)} className="min-h-11 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg disabled:opacity-60">
                  {t('Batal')}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-sm">
              <span className="text-fg-muted">{t('Tautan Google Form')}: </span>
              {data?.linkDaftar ? (
                <a href={data.linkDaftar} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue dark:text-blue-400 break-all">
                  {data.linkDaftar}
                </a>
              ) : (
                <span className="font-semibold text-fg-muted">{t('Belum diisi')}</span>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 border-t border-edge pt-4">
            {data?.barcodeUrl ? (
              <img src={data.barcodeUrl} alt={t('Barcode pendaftaran calon Ketua Umum')} className="h-32 w-32 rounded-xl border border-edge bg-white object-contain p-2" />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-xl border border-dashed border-edge bg-subtle p-3 text-center text-xs text-fg-muted">
                {t('Belum ada barcode')}
              </div>
            )}
            <div className="flex flex-col gap-2 text-sm">
              <label htmlFor="p-barcode" className="font-bold">{t('Gambar Barcode / QR Code pendaftaran')}</label>
              <input
                id="p-barcode"
                type="file"
                accept={ACCEPT_BARCODE}
                disabled={busy}
                onChange={(e) => {
                  void unggahBarcode(e.target.files?.[0])
                  e.target.value = ''
                }}
                className="text-sm"
              />
              <span className="text-xs text-fg-muted">{t('PNG, JPG, WebP, atau SVG (maksimal 1 MB).')}</span>
              {data?.barcodeUrl && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void hapusBarcode()}
                  className="min-h-10 w-fit cursor-pointer rounded-lg border border-edge bg-surface px-4 text-xs font-bold text-[#a3162b] dark:text-rose-400"
                >
                  {t('Hapus barcode')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}

interface VotingDashboardData {
  sesiId: string
  ringkasan: {
    totalDpt: number
    sudahOnline: number
    sudahOffline: number
    belumMemilih: number
    totalSuaraOnline: number
    rekonsiliasiCocok: boolean
  }
  rekapCalon: {
    id: string
    nomorUrut: number
    nama: string
    nim: string
    angkatan: string
    suaraOnline: number
  }[]
  pemilih: {
    id: string
    nim: string
    nama: string
    prodi: string
    kategoriPemilih: 'mahasiswa_aktif' | 'alumni'
    semester: string
    email: string
    status: 'belum_memilih' | 'sudah_memilih' | 'tidak_sah'
    kanal?: 'online' | 'offline'
    waktuMemilih?: string
  }[]
}

// Dashboard monitoring Voting Online, pencatatan pemilih TPS offline, dan sinkronisasi rekap ke Hasil Pemilihan.
export function VotingAdminCard() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<VotingDashboardData>('/kelola/voting-pemilihan')
  const [cari, setCari] = useState('')
  const [filterKanal, setFilterKanal] = useState<'semua' | 'online' | 'offline' | 'belum'>('semua')
  const [bukaCatat, setBukaCatat] = useState(false)
  const [formOffline, setFormOffline] = useState({
    nama: '',
    nim: '',
    kategoriPemilih: 'mahasiswa_aktif' as 'mahasiswa_aktif' | 'alumni',
    semester: 'Semester 5',
    email: '',
  })
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')

  async function catatOffline(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setErr('')
    setMsg('')
    const r = await api('/kelola/voting-pemilihan/dpt', {
      method: 'POST',
      body: { ...formOffline, tandaiOffline: true },
    })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Gagal mencatat pemilih TPS offline.'))
    setBukaCatat(false)
    setFormOffline({ nama: '', nim: '', kategoriPemilih: 'mahasiswa_aktif', semester: 'Semester 5', email: '' })
    setMsg(t('Pemilih TPS offline berhasil dicatat dan dikunci dari voting online.'))
    reload()
  }

  async function tandaiOffline(id: string) {
    setBusy(true)
    setErr('')
    setMsg('')
    const r = await api(`/kelola/voting-pemilihan/dpt/${id}/offline`, { method: 'PATCH' })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Gagal menandai pemilih offline.'))
    setMsg(t('Pemilih ditandai sudah mencoblos di TPS offline.'))
    reload()
  }

  async function sinkronHasil() {
    setBusy(true)
    setErr('')
    setMsg('')
    const r = await api<{ ok: boolean; disinkron: number }>('/kelola/voting-pemilihan/sinkron-hasil', { method: 'POST' })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Gagal menyinkronkan suara online ke Hasil Pemilihan.'))
    setMsg(`${t('Rekap suara online untuk')} ${r.data.disinkron} ${t('calon berhasil disinkronkan ke tabel Hasil Pemilihan (suara offline tetap terjaga). Muat ulang bila kartu Hasil di bawah belum terbarui.')}`)
    reload()
  }

  const q = cari.trim().toLowerCase()
  const pemilihTersaring = (data?.pemilih ?? []).filter((p) => {
    if (filterKanal === 'online' && !(p.status === 'sudah_memilih' && p.kanal === 'online')) return false
    if (filterKanal === 'offline' && !(p.status === 'sudah_memilih' && p.kanal === 'offline')) return false
    if (filterKanal === 'belum' && p.status !== 'belum_memilih') return false
    if (q && !p.nama.toLowerCase().includes(q) && !p.nim.toLowerCase().includes(q)) return false
    return true
  })

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">{t('Dashboard Voting Online & Rekonsiliasi Offline')}</h2>
          <p className="text-sm text-fg-muted">
            {t('Pantau partisipasi DPT (Mahasiswa Aktif & Alumni SI), catat pemilih TPS offline agar tidak terjadi pemilihan ganda, dan sinkronkan rekap suara online anonim ke Hasil Pemilihan.')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => setBukaCatat(true)}
            className="min-h-11 cursor-pointer rounded-xl border-2 border-ink bg-surface px-4 text-sm font-bold text-fg disabled:opacity-60"
          >
            {t('Catat Pemilih TPS Offline')}
          </button>
          <button
            type="button"
            disabled={busy || !data?.rekapCalon.length}
            onClick={() => void sinkronHasil()}
            className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-4 text-sm font-bold text-white disabled:opacity-60"
          >
            {t('Sinkronkan ke Hasil Pemilihan')}
          </button>
        </div>
      </div>

      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg}</p>}
      {(error || err) && <div className="mb-4"><ErrorBox>{error || err}</ErrorBox></div>}

      {loading ? (
        <p className="text-fg-muted">{t('Memuat data voting...')}</p>
      ) : data ? (
        <div className="flex flex-col gap-6">
          {/* KPI Ringkasan & Status Rekonsiliasi */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-edge bg-subtle p-4">
              <p className="text-xs font-bold text-fg-muted">{t('Total DPT Tercatat')}</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-fg">{data.ringkasan.totalDpt}</p>
            </div>
            <div className="rounded-xl border border-edge bg-subtle p-4">
              <p className="text-xs font-bold text-fg-muted">{t('Sudah Memilih Online')}</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-brand-blue dark:text-blue-400">{data.ringkasan.sudahOnline}</p>
              <p className="mt-1 text-[11px] font-semibold text-fg-muted">
                {data.ringkasan.rekonsiliasiCocok
                  ? `✓ ${t('Cocok dengan kotak suara')} (${data.ringkasan.totalSuaraOnline})`
                  : `⚠ ${t('Selisih dengan kotak suara')} (${data.ringkasan.totalSuaraOnline})`}
              </p>
            </div>
            <div className="rounded-xl border border-edge bg-subtle p-4">
              <p className="text-xs font-bold text-fg-muted">{t('Sudah Memilih Offline (TPS)')}</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-fg">{data.ringkasan.sudahOffline}</p>
            </div>
            <div className="rounded-xl border border-edge bg-subtle p-4">
              <p className="text-xs font-bold text-fg-muted">{t('Belum Memilih')}</p>
              <p className="mt-1 font-display text-2xl font-extrabold text-fg-muted">{data.ringkasan.belumMemilih}</p>
            </div>
          </div>

          {/* Rekap Suara Online per Calon (Anonim) */}
          <div>
            <h3 className="mb-2 text-sm font-extrabold tracking-wider text-fg-muted uppercase">
              {t('Rekap Suara Online Sementara (Kotak Suara Anonim)')}
            </h3>
            {!data.rekapCalon.length ? (
              <p className="text-sm text-fg-muted">{t('Belum ada calon yang ditetapkan.')}</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {data.rekapCalon.map((c) => (
                  <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-edge bg-surface p-4">
                    <div>
                      <span className="text-xs font-extrabold text-brand-blue dark:text-blue-400">
                        {t('CALON')} {String(c.nomorUrut).padStart(2, '0')}
                      </span>
                      <p className="font-bold text-fg">{c.nama}</p>
                    </div>
                    <span className="rounded-xl bg-subtle px-3.5 py-2 font-display text-xl font-extrabold text-fg tabular-nums">
                      {c.suaraOnline}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Daftar Pemilih Tetap (DPT) — Tanpa Menampilkan Pilihan Suara */}
          <div className="flex flex-col gap-3 border-t border-edge pt-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold tracking-wider text-fg-muted uppercase">
                {t('Daftar Pemilih Tetap (DPT · Khusus Prodi Sistem Informasi)')}
              </h3>
              <div className="flex flex-wrap gap-2">
                <input
                  type="search"
                  placeholder={t('Cari nama atau NIM...')}
                  value={cari}
                  onChange={(e) => setCari(e.target.value)}
                  className="min-h-10 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-sm text-fg"
                />
                <select
                  value={filterKanal}
                  onChange={(e) => setFilterKanal(e.target.value as typeof filterKanal)}
                  className="min-h-10 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-sm text-fg"
                >
                  <option value="semua">{t('Semua status')}</option>
                  <option value="online">{t('Sudah memilih (Online)')}</option>
                  <option value="offline">{t('Sudah memilih (Offline TPS)')}</option>
                  <option value="belum">{t('Belum memilih')}</option>
                </select>
              </div>
            </div>

            {!pemilihTersaring.length ? (
              <p className="py-3 text-sm text-fg-muted">{t('Belum ada data pemilih yang cocok.')}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="bg-subtle text-xs text-fg-muted">
                      <th scope="col" className="px-3 py-2.5 font-semibold">{t('Pemilih')}</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">{t('Kategori & Semester')}</th>
                      <th scope="col" className="px-3 py-2.5 font-semibold">{t('Status Hak Pilih')}</th>
                      <th scope="col" className="px-3 py-2.5 text-right font-semibold">{t('Aksi TPS')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pemilihTersaring.map((p) => (
                      <tr key={p.id} className="border-t border-edge">
                        <td className="px-3 py-2.5">
                          <strong className="text-fg">{p.nama}</strong>
                          <div className="text-xs text-fg-muted">{p.nim} · {p.prodi}</div>
                        </td>
                        <td className="px-3 py-2.5 text-xs text-fg-muted">
                          <span className="font-semibold text-fg">
                            {p.kategoriPemilih === 'alumni' ? t('Alumni SI') : t('Mahasiswa Aktif SI')}
                          </span>
                          {p.semester ? ` · ${p.semester}` : ''}
                        </td>
                        <td className="px-3 py-2.5">
                          {p.status === 'sudah_memilih' ? (
                            <Chip tone={p.kanal === 'online' ? 'blue' : 'green'}>
                              {p.kanal === 'online' ? t('Sudah (Online)') : t('Sudah (Offline TPS)')}
                            </Chip>
                          ) : (
                            <Chip tone="gray">{t('Belum memilih')}</Chip>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          {p.status === 'belum_memilih' ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void tandaiOffline(p.id)}
                              className="min-h-9 cursor-pointer rounded-lg border border-edge bg-surface px-3 text-xs font-bold text-brand-blue dark:text-blue-400"
                            >
                              {t('Tandai Coblos Offline')}
                            </button>
                          ) : (
                            <span className="text-xs text-fg-muted">{t('Terkunci')}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {bukaCatat && (
        <Modal title={t('Catat Pemilih TPS Offline (Khusus Sistem Informasi)')} onClose={() => setBukaCatat(false)}>
          <form onSubmit={catatOffline} className="flex flex-col gap-4">
            <p className="text-xs text-fg-muted">
              {t('Gunakan formulir ini sebelum menyerahkan surat suara kertas di TPS agar NIM pemilih langsung dikunci dan tidak dapat memilih ulang via voting online.')}
            </p>
            <Field autoFocus id="vo-nama" label={t('Nama lengkap')} value={formOffline.nama} onChange={(e) => setFormOffline({ ...formOffline, nama: e.target.value })} required />
            <Field id="vo-nim" label={t('NIM')} placeholder="231011700001" value={formOffline.nim} onChange={(e) => setFormOffline({ ...formOffline, nim: e.target.value })} required />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="vo-kat" className="text-[13px] font-bold">{t('Status pemilih')}</label>
                <select
                  id="vo-kat"
                  value={formOffline.kategoriPemilih}
                  onChange={(e) => setFormOffline({ ...formOffline, kategoriPemilih: e.target.value as 'mahasiswa_aktif' | 'alumni' })}
                  className="h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-sm"
                >
                  <option value="mahasiswa_aktif">{t('Mahasiswa Aktif SI')}</option>
                  <option value="alumni">{t('Alumni Sistem Informasi')}</option>
                </select>
              </div>
              <Field
                id="vo-sem"
                label={formOffline.kategoriPemilih === 'alumni' ? t('Tahun lulus / Angkatan') : t('Semester')}
                value={formOffline.semester}
                onChange={(e) => setFormOffline({ ...formOffline, semester: e.target.value })}
              />
            </div>
            <Field id="vo-email" type="email" label={t('Email (opsional)')} value={formOffline.email} onChange={(e) => setFormOffline({ ...formOffline, email: e.target.value })} />
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
                {t('Simpan & Tandai Coblos Offline')}
              </button>
              <button type="button" disabled={busy} onClick={() => setBukaCatat(false)} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg">
                {t('Batal')}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </Card>
  )
}

interface KandidatAdmin {
  id: string
  nama: string
  nim: string
  email: string
  angkatan: string
  semester?: number
  ipk?: number
  pengalamanHmsi?: string
  programUnggulan?: string
  temaEsai?: string
  visi: string
  misi: string
  linkGdrive?: string
  statusBerkas: string
  keputusanWawancara: string
  createdAt: string
}

// Daftar pendaftar bakal calon Ketua Umum yang masuk lewat formulir portal.
export function KandidatPendaftarCard() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<KandidatAdmin[]>('/kelola/pemilihan/kandidat')
  if (error) return null
  return (
    <Card>
      <div className="mb-4">
        <h2 className="font-display text-xl font-extrabold">
          {t('Pendaftar bakal calon Ketua Umum')} ({data?.length ?? 0})
        </h2>
        <p className="text-sm text-fg-muted">
          {t('Data mahasiswa yang mendaftar langsung melalui formulir pada halaman Persyaratan calon Ketua Umum.')}
        </p>
      </div>
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : !data?.length ? (
        <p className="py-4 text-fg-muted">{t('Belum ada pendaftar bakal calon Ketua Umum.')}</p>
      ) : (
        <div className="flex flex-col gap-3">
          {data.map((k) => (
            <div key={k.id} className="flex flex-col gap-2 rounded-xl border border-edge p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-bold">{k.nama}</span>{' '}
                  <span className="text-xs text-fg-muted">({k.nim} · {k.email})</span>
                  <div className="mt-0.5 text-xs text-fg-muted">
                    {k.angkatan ? `Angkatan ${k.angkatan}` : ''}
                    {k.semester ? ` · Semester ${k.semester}` : ''}
                    {k.ipk != null ? ` · IPK ${k.ipk.toFixed(2)}` : ''}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Chip tone={k.statusBerkas === 'terima' ? 'green' : k.statusBerkas === 'tolak' ? 'red' : 'blue'}>
                    {t('Berkas')}: {k.statusBerkas}
                  </Chip>
                  <Chip tone={k.keputusanWawancara === 'terima' ? 'green' : k.keputusanWawancara === 'tolak' ? 'red' : 'gray'}>
                    {t('Wawancara')}: {k.keputusanWawancara}
                  </Chip>
                </div>
              </div>
              {k.pengalamanHmsi && <p className="text-xs text-fg-muted"><strong>{t('Pengalaman HMSI')}:</strong> {k.pengalamanHmsi}</p>}
              {k.temaEsai && <p className="text-xs text-fg-muted"><strong>{t('Tema Esai')}:</strong> {k.temaEsai}</p>}
              <p className="text-xs"><strong>{t('Visi')}:</strong> {k.visi}</p>
              {k.linkGdrive && (
                <a href={k.linkGdrive} target="_blank" rel="noopener noreferrer" className="w-fit text-xs font-bold text-brand-blue dark:text-blue-400">
                  {t('Buka berkas Google Drive ↗')}
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

interface KetumAdmin {
  nama: string
  periode: string
  foto: string
  visi: string
  misi: string
}
type HasilAdmin = HasilCalon & { status: 'draf' | 'terbit' }

// Ketua Umum yang sedang menjabat. Tampil di situs saat pendaftaran calon dibuka.
export function KetumCard() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<KetumAdmin>('/kelola/ketum-pemilihan')
  const [edit, setEdit] = useState<KetumAdmin | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState('')
  const isi = edit ?? data

  async function simpan(e: FormEvent) {
    e.preventDefault()
    if (!edit) return
    setBusy(true)
    setErr('')
    const r = await api('/kelola/ketum-pemilihan', { method: 'PUT', body: edit })
    setBusy(false)
    if (!r.ok) return setErr(r.data.error ?? t('Data gagal disimpan.'))
    setEdit(null)
    setMsg(t('Data Ketua Umum disimpan.'))
    reload()
  }

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">{t('Ketua Umum saat ini')}</h2>
          <p className="text-sm text-fg-muted">{t('Tampil di situs hanya saat pendaftaran calon sedang berlangsung.')}</p>
        </div>
        {!edit && (
          <button
            type="button"
            disabled={!data}
            onClick={() => setEdit(data ?? { nama: '', periode: '', foto: '', visi: '', misi: '' })}
            className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60"
          >
            {t('Ubah')}
          </button>
        )}
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : error ? (
        <ErrorBox>{error && t(error)}</ErrorBox>
      ) : edit ? (
        <form onSubmit={simpan} className="flex flex-col gap-4">
          {err && <ErrorBox>{err && t(err)}</ErrorBox>}
          <div className="flex flex-wrap gap-4">
            <div className="min-w-48 flex-1">
              <Field id="k-nama" label={t('Nama')} value={edit.nama} onChange={(e) => setEdit({ ...edit, nama: e.target.value })} required />
            </div>
            <div className="min-w-40 flex-1">
              <Field id="k-periode" label={t('Periode')} placeholder="2026/2027" value={edit.periode} onChange={(e) => setEdit({ ...edit, periode: e.target.value })} />
            </div>
          </div>
          <Field id="k-foto" label={t('Alamat foto (URL)')} placeholder="https://..." value={edit.foto} onChange={(e) => setEdit({ ...edit, foto: e.target.value })} hint={t('Tempel tautan gambar foto. Kosongkan bila belum ada.')} />
          <Textarea id="k-visi" label={t('Visi')} rows={4} maxLength={3000} value={edit.visi} onChange={(e) => setEdit({ ...edit, visi: e.target.value })} />
          <Textarea id="k-misi" label={t('Misi')} rows={6} maxLength={5000} value={edit.misi} onChange={(e) => setEdit({ ...edit, misi: e.target.value })} hint={t('Satu poin misi per baris.')} />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
              {t('Simpan')}
            </button>
            <button type="button" disabled={busy} onClick={() => setEdit(null)} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg disabled:opacity-60">
              {t('Batal')}
            </button>
          </div>
        </form>
      ) : isi?.nama ? (
        <dl className="grid gap-2 text-sm md:grid-cols-2">
          <div><dt className="text-fg-muted">{t('Nama')}</dt><dd className="font-bold">{isi.nama}</dd></div>
          <div><dt className="text-fg-muted">{t('Periode')}</dt><dd className="font-bold">{isi.periode || '-'}</dd></div>
        </dl>
      ) : (
        <p className="text-fg-muted">{t('Belum ada data Ketua Umum.')}</p>
      )}
    </Card>
  )
}

function HasilFormModal({ item, onClose, onSaved }: { item: HasilAdmin | null; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    nama: item?.nama ?? '',
    online: item?.suaraOnline == null ? '' : String(item.suaraOnline),
    offline: item?.suaraOffline == null ? '' : String(item.suaraOffline),
    terpilih: item?.terpilih ?? false,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(status: 'draf' | 'terbit', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api(item ? `/kelola/hasil-pemilihan/${item.id}` : '/kelola/hasil-pemilihan', {
      method: item ? 'PATCH' : 'POST',
      body: {
        nama: f.nama,
        suaraOnline: f.online === '' ? null : Number(f.online),
        suaraOffline: f.offline === '' ? null : Number(f.offline),
        terpilih: f.terpilih,
        urutan: item?.urutan ?? 100,
        status,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Data gagal disimpan.'))
    onSaved()
  }

  const tayang = item?.status === 'terbit'
  return (
    <Modal title={item ? t('Ubah perolehan suara') : t('Calon baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="h-nama" label={t('Nama calon')} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <div className="flex flex-wrap gap-4">
          <div className="min-w-40 flex-1">
            <Field id="h-online" type="number" min={0} step={1} label={t('Suara online')} value={f.online} onChange={(e) => setF({ ...f, online: e.target.value })} />
          </div>
          <div className="min-w-40 flex-1">
            <Field id="h-offline" type="number" min={0} step={1} label={t('Suara offline')} value={f.offline} onChange={(e) => setF({ ...f, offline: e.target.value })} />
          </div>
        </div>
        <label className="flex items-start gap-3 text-sm font-bold">
          <input type="checkbox" checked={f.terpilih} onChange={(e) => setF({ ...f, terpilih: e.target.checked })} className="mt-1 h-5 w-5" />
          <span>{t('Calon terpilih')} <span className="font-normal text-fg-muted">{t('(menandai calon lain sebagai tidak terpilih)')}</span></span>
        </label>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {tayang ? t('Simpan perubahan') : t('Tampilkan di situs')}
          </button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg disabled:opacity-60">
            {tayang ? t('Sembunyikan') : t('Simpan draf')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

// Perolehan suara online dan offline per calon, beserta penanda calon terpilih.
export function HasilCard() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<HasilAdmin[]>('/kelola/hasil-pemilihan')
  const [form, setForm] = useState<{ item: HasilAdmin | null } | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusItem(id: string) {
    const r = await api(`/kelola/hasil-pemilihan/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Calon dihapus.') : (r.data.error ?? t('Gagal menghapus.')))
    if (r.ok) reload()
  }

  const angka = (n: number | null) => (n == null ? '-' : n.toLocaleString('id-ID'))

  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold">{t('Hasil pemilihan')}</h2>
          <p className="text-sm text-fg-muted">{t('Tampil di situs saat tahap hasil berlangsung atau selesai.')}</p>
        </div>
        <button type="button" onClick={() => setForm({ item: null })} className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
          {t('Calon baru')}
        </button>
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      {loading ? (
        <p className="text-fg-muted">{t('Memuat...')}</p>
      ) : error ? (
        <ErrorBox>{error && t(error)}</ErrorBox>
      ) : !data?.length ? (
        <p className="py-4 text-fg-muted">{t('Belum ada calon. Klik “Calon baru” untuk menambah.')}</p>
      ) : (
        data.map((c) => (
          <div key={c.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
            <span className="flex min-w-44 flex-[2] flex-col">
              <span className="font-bold">{c.nama}</span>
              <span className="text-xs text-fg-muted">
                {t('Online')} {angka(c.suaraOnline)} · {t('Offline')} {angka(c.suaraOffline)} · {t('Total')} {angka(c.total)}
              </span>
            </span>
            <span className="flex flex-1 flex-wrap gap-1.5">
              <Chip tone={c.status === 'terbit' ? 'green' : 'gray'}>{c.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
              {c.terpilih && <Chip tone="red">{t('Terpilih')}</Chip>}
            </span>
            {hapus === c.id ? (
              <span className="flex flex-1 items-center gap-2">
                <button type="button" onClick={() => hapusItem(c.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                  {t('Ya, hapus')}
                </button>
                <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                  {t('Batal')}
                </button>
              </span>
            ) : (
              <RowActions onEdit={() => setForm({ item: c })} onDelete={() => setHapus(c.id)} />
            )}
          </div>
        ))
      )}
      {form && (
        <HasilFormModal
          item={form.item}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            setMsg(t('Data disimpan.'))
            reload()
          }}
        />
      )}
    </Card>
  )
}
