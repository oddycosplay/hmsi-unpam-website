import { useBahasa } from '../../lib/bahasa'
import { useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, RowActions, Select, Textarea } from '../../components/dashboard/forms'
import { api, uploadGambar } from '../../lib/api'
import type { StatusTerbit } from '../../lib/konten'
import { jenisAlbumLabel, type Album, type AlbumDetail, type JenisAlbum, type VideoGaleri } from '../../lib/komunitas'
import { BIDANG_BAKU, type KodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'

const ACCEPT_FOTO = 'image/png,image/jpeg,image/webp,image/gif,image/avif,image/bmp,image/tiff,image/svg+xml'

function AlbumForm({ album, onClose, onSaved }: { album: Album | null; onClose: () => void; onSaved: (a: Album) => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    nama: album?.nama ?? '',
    jenis: (album?.jenis ?? 'seminar') as JenisAlbum,
    bidang: (album?.bidang ?? '') as KodeBidang | '',
    tanggal: album?.tanggal ?? '',
    deskripsi: album?.deskripsi ?? '',
    namaEn: album?.namaEn ?? '',
    deskripsiEn: album?.deskripsiEn ?? '',
    tautanDrive: album?.tautanDrive ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api<Album>(album ? `/kelola/galeri/${album.id}` : '/kelola/galeri', {
      method: album ? 'PATCH' : 'POST',
      body: { ...f, tanggal: f.tanggal || null, status: target },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Album gagal disimpan.'))
    onSaved(r.data)
  }
  const terbit = album?.status === 'terbit'
  return (
    <Modal title={album ? t('Ubah album') : t('Album baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="a-nama" label={t('Nama album')} value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Select id="a-bidang" label={t('Bidang (opsional)')} value={f.bidang} onChange={(e) => setF({ ...f, bidang: e.target.value as KodeBidang | '' })}>
          <option value="">{t('Otomatis dari kategori kegiatan')}</option>
          {BIDANG_BAKU.map((b) => (
            <option key={b.kode} value={b.kode}>
              {b.singkat} - {t(b.nama)}
            </option>
          ))}
        </Select>
        <Select id="a-jenis" label={t('Kategori kegiatan')} value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as JenisAlbum })}>
          {(Object.keys(jenisAlbumLabel) as JenisAlbum[]).map((k) => (
            <option key={k} value={k}>
              {t(jenisAlbumLabel[k])}
            </option>
          ))}
        </Select>
        <Field id="a-tgl" type="date" label={t('Tanggal kegiatan (opsional)')} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
        <Textarea id="a-desk" label={t('Deskripsi (opsional)')} rows={3} value={f.deskripsi} onChange={(e) => setF({ ...f, deskripsi: e.target.value })} />
        <Field id="a-drive" type="url" label={t('Tautan Google Drive (opsional, hanya terlihat pengurus)')} placeholder="https://drive.google.com/..." value={f.tautanDrive} onChange={(e) => setF({ ...f, tautanDrive: e.target.value })} />
        <details className="rounded-xl border border-line p-4">
          <summary className="min-h-11 cursor-pointer font-bold">{t('Versi bahasa Inggris (opsional)')}</summary>
          <div className="mt-4 flex flex-col gap-4">
            <Field id="a-nama-en" label={t('Nama album (English)')} value={f.namaEn} onChange={(e) => setF({ ...f, namaEn: e.target.value })} />
            <Textarea id="a-desk-en" label={t('Deskripsi (English)')} rows={3} value={f.deskripsiEn} onChange={(e) => setF({ ...f, deskripsiEn: e.target.value })} />
          </div>
        </details>
        <p className="text-xs text-fg-muted">{t('Foto diunggah setelah album disimpan.')}</p>
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}
          </button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">
            {terbit ? t('Sembunyikan') : t('Simpan draf')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function VideoDriveForm({ video, albums, onClose, onSaved }: { video: VideoGaleri | null; albums: Album[]; onClose: () => void; onSaved: () => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    judul: video?.judul ?? '',
    driveUrl: video?.driveUrl ?? '',
    bidang: (video?.bidang ?? '') as KodeBidang | '',
    jenis: (video?.jenis ?? 'seminar') as JenisAlbum,
    tanggal: video?.tanggal ?? '',
    deskripsi: video?.deskripsi ?? '',
    albumId: video?.albumId ?? '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(target: StatusTerbit, e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const r = await api<VideoGaleri>(video ? `/kelola/video-galeri/${video.id}` : '/kelola/video-galeri', {
      method: video ? 'PATCH' : 'POST',
      body: { ...f, tanggal: f.tanggal || null, albumId: f.albumId || null, status: target },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Video gagal disimpan.'))
    onSaved()
  }

  const terbit = video?.status === 'terbit'
  return (
    <Modal title={video ? t('Ubah video Google Drive') : t('Tambah video Google Drive')} onClose={onClose}>
      <form onSubmit={(e) => simpan('terbit', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="v-judul" label={t('Judul video kegiatan')} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
        <div className="flex flex-col gap-1">
          <Field
            id="v-url"
            type="url"
            label={t('Link file Google Drive')}
            placeholder="https://drive.google.com/file/d/.../view"
            value={f.driveUrl}
            onChange={(e) => setF({ ...f, driveUrl: e.target.value })}
            required
          />
          <span className="text-xs text-fg-muted">
            {t('Pastikan akses file di Google Drive diset ke "Siapa saja yang memiliki link" (Viewer) agar video dapat diputar di situs.')}
          </span>
        </div>
        <Select id="v-album" label={t('Folder album (opsional)')} value={f.albumId} onChange={(e) => setF({ ...f, albumId: e.target.value })}>
          <option value="">{t('Tanpa folder (video lepas)')}</option>
          {albums.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nama}
            </option>
          ))}
        </Select>
        <Select id="v-bidang" label={t('Bidang (opsional)')} value={f.bidang} onChange={(e) => setF({ ...f, bidang: e.target.value as KodeBidang | '' })}>
          <option value="">{t('Otomatis dari kategori kegiatan')}</option>
          {BIDANG_BAKU.map((b) => (
            <option key={b.kode} value={b.kode}>
              {b.singkat} - {t(b.nama)}
            </option>
          ))}
        </Select>
        <Select id="v-jenis" label={t('Kategori kegiatan')} value={f.jenis} onChange={(e) => setF({ ...f, jenis: e.target.value as JenisAlbum })}>
          {(Object.keys(jenisAlbumLabel) as JenisAlbum[]).map((k) => (
            <option key={k} value={k}>
              {t(jenisAlbumLabel[k])}
            </option>
          ))}
        </Select>
        <Field id="v-tgl" type="date" label={t('Tanggal kegiatan (opsional)')} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} />
        <Textarea id="v-desk" label={t('Deskripsi singkat (opsional)')} rows={3} value={f.deskripsi} onChange={(e) => setF({ ...f, deskripsi: e.target.value })} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {terbit ? t('Simpan perubahan') : t('Tampilkan di situs')}
          </button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">
            {terbit ? t('Sembunyikan') : t('Simpan draf')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function FotoPanel({ album, onClose, onChanged }: { album: Album; onClose: () => void; onChanged: () => void }) {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<AlbumDetail>(`/kelola/galeri/${album.id}`)
  const [files, setFiles] = useState<File[]>([])
  const [ket, setKet] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [pesanError, setPesanError] = useState('')
  const [hapusFotoId, setHapusFotoId] = useState<string | null>(null)
  const [drive, setDrive] = useState(album.tautanDrive ?? '')

  async function simpanDrive(e: FormEvent) {
    e.preventDefault()
    setPesanError('')
    setMsg('')
    const r = await api(`/kelola/galeri/${album.id}`, { method: 'PATCH', body: { tautanDrive: drive } })
    if (!r.ok) return setPesanError(r.data.error ?? t('Album gagal disimpan.'))
    setMsg(t('Tautan Google Drive disimpan.'))
    reload()
    onChanged()
  }

  async function unggah(e: FormEvent) {
    e.preventDefault()
    if (!files.length) return setPesanError(t('Pilih minimal satu foto.'))
    setBusy(true)
    setPesanError('')
    setMsg('')
    let ok = 0
    for (const file of files) {
      const r = await uploadGambar(`/kelola/galeri/${album.id}/foto?keterangan=${encodeURIComponent(ket)}`, file, 'POST')
      if (!r.ok) {
        setPesanError(`${file.name}: ${r.error}`)
        break
      }
      ok++
    }
    setBusy(false)
    if (ok) {
      setMsg(`${ok} foto terunggah dan otomatis dikompres ke WebP.`)
      setFiles([])
      setKet('')
      const input = document.getElementById('f-berkas') as HTMLInputElement | null
      if (input) input.value = ''
      reload()
      onChanged()
    }
  }
  async function hapus(fid: string) {
    setHapusFotoId(null)
    const r = await api(`/kelola/galeri/${album.id}/foto/${fid}`, { method: 'DELETE' })
    if (!r.ok) return setPesanError(r.data.error ?? t('Foto gagal dihapus.'))
    reload()
    onChanged()
  }

  return (
    <Modal title={`${t('Foto')}: ${album.nama}`} onClose={onClose}>
      <form onSubmit={unggah} className="flex flex-col gap-3">
        {pesanError && <ErrorBox>{pesanError && t(pesanError)}</ErrorBox>}
        {msg && <p role="status" className="rounded-xl bg-[#e8f6ee] px-4 py-2 text-sm font-semibold text-[#14653a]">{msg && t(msg)}</p>}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-berkas" className="text-[13px] font-bold">
            {t('Pilih foto (bisa lebih dari satu)')}
          </label>
          <input id="f-berkas" type="file" multiple accept={ACCEPT_FOTO} onChange={(e) => setFiles(Array.from(e.target.files ?? []))} className="text-sm" />
          <span className="text-xs text-fg-muted">
            {t('JPG, JPEG, PNG, GIF, AVIF, BMP, TIFF, WebP, atau SVG (otomatis dikompres ke WebP maks 1600px, kualitas 80).')}
          </span>
        </div>
        <Field id="f-ket" label={t('Keterangan (opsional, berlaku untuk semua foto yang dipilih)')} value={ket} maxLength={200} onChange={(e) => setKet(e.target.value)} />
        <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
          {busy ? t('Mengunggah & mengompres...') : t('Unggah foto')}
        </button>
      </form>
      <form onSubmit={simpanDrive} className="flex flex-col gap-3 border-t border-edge pt-4">
        <Field id="f-drive" type="url" label={t('Tautan Google Drive (opsional, hanya terlihat pengurus)')} placeholder="https://drive.google.com/..." value={drive} onChange={(e) => setDrive(e.target.value)} />
        <div className="flex flex-wrap gap-3">
          <button type="submit" className="min-h-11 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold">
            {t('Simpan tautan')}
          </button>
          {data?.tautanDrive && (
            <a href={data.tautanDrive} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-bold text-brand-blue">
              {t('Buka Drive')}
            </a>
          )}
        </div>
      </form>
      {loading ? (
        <p className="text-fg-muted">{t('Memuat foto...')}</p>
      ) : error ? (
        <ErrorBox>{error && t(error)}</ErrorBox>
      ) : !data?.foto.length ? (
        <p className="text-sm text-fg-muted">{t('Belum ada foto di album ini.')}</p>
      ) : (
        <ul className="grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3">
          {data.foto.map((f) => (
            <li key={f.id} className="flex flex-col gap-1">
              <img src={f.url} alt={f.keterangan || t('Foto album')} className="h-24 w-full rounded-lg border border-edge object-cover" />
              {f.keterangan && <span className="text-xs text-fg-muted">{f.keterangan}</span>}
              {hapusFotoId === f.id ? (
                <span className="flex gap-2">
                  <button type="button" onClick={() => hapus(f.id)} className="min-h-11 flex-1 cursor-pointer rounded-lg bg-[#a3162b] text-sm font-bold text-white">
                    {t('Ya, hapus')}
                  </button>
                  <button type="button" onClick={() => setHapusFotoId(null)} className="min-h-11 flex-1 cursor-pointer rounded-lg border border-edge bg-surface text-sm font-bold">
                    {t('Batal')}
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => setHapusFotoId(f.id)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface text-sm font-bold text-[#a3162b]">
                  {t('Hapus foto')}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

export default function KelolaGaleri() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<Album[]>('/kelola/galeri')
  const { data: videoData, loading: videoLoading, error: videoError, reload: reloadVideo } = useApi<VideoGaleri[]>('/kelola/video-galeri')

  const [tab, setTab] = useState<'album' | 'video'>('album')
  const [form, setForm] = useState<{ album: Album | null } | null>(null)
  const [videoForm, setVideoForm] = useState<{ video: VideoGaleri | null } | null>(null)
  const [foto, setFoto] = useState<Album | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [hapusVideoId, setHapusVideoId] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  async function hapusAlbum(id: string) {
    const r = await api(`/kelola/galeri/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Album dan semua fotonya dihapus.') : (r.data.error ?? t('Album gagal dihapus.')))
    if (r.ok) reload()
  }

  async function hapusVideo(id: string) {
    const r = await api(`/kelola/video-galeri/${id}`, { method: 'DELETE' })
    setHapusVideoId(null)
    setMsg(r.ok ? t('Video kegiatan dihapus.') : (r.data.error ?? t('Video gagal dihapus.')))
    if (r.ok) reloadVideo()
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t('Kelola Galeri')}
          text={t('Kelola album foto kegiatan (otomatis dikompres ke WebP) dan video kegiatan dari Google Drive.')}
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setForm({ album: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
            {t('Album foto baru')}
          </button>
          <button type="button" onClick={() => setVideoForm({ video: null })} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold text-fg">
            {t('Tambah video Drive')}
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label={t('Jenis konten galeri')}>
        <button
          type="button"
          aria-pressed={tab === 'album'}
          onClick={() => setTab('album')}
          className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold ${tab === 'album' ? 'border-ink bg-ink text-white' : 'border-edge bg-surface text-fg'}`}
        >
          {t('Album foto')} ({data?.length ?? 0})
        </button>
        <button
          type="button"
          aria-pressed={tab === 'video'}
          onClick={() => setTab('video')}
          className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-semibold ${tab === 'video' ? 'border-ink bg-ink text-white' : 'border-edge bg-surface text-fg'}`}
        >
          {t('Video Google Drive')} ({videoData?.length ?? 0})
        </button>
      </div>

      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}

      {tab === 'album' && (
        <Card>
          {loading ? (
            <p className="text-fg-muted">{t('Memuat...')}</p>
          ) : error ? (
            <ErrorBox>{error && t(error)}</ErrorBox>
          ) : !data?.length ? (
            <p className="py-4 text-fg-muted">{t('Belum ada album.')}</p>
          ) : (
            data.map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
                <span className="flex min-w-48 flex-[2] flex-col">
                  <span className="font-bold">{a.nama}</span>
                  <span className="text-xs text-fg-muted">
                    {t(jenisAlbumLabel[a.jenis])}
                    {a.bidang ? ` · ${a.bidang}` : ''} · {a.jumlah}{' '}{t('foto')}
                  </span>
                </span>
                <span className="flex-1">
                  <Chip tone={a.status === 'terbit' ? 'green' : 'gray'}>{a.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
                </span>
                <button type="button" onClick={() => setFoto(a)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-brand-blue dark:text-blue-400">
                  {t('Kelola foto')}
                </button>
                {a.tautanDrive && (
                  <a href={a.tautanDrive} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-brand-blue no-underline dark:text-blue-400">
                    {t('Buka Drive')}
                  </a>
                )}
                {hapus === a.id ? (
                  <span className="flex flex-1 items-center gap-2">
                    <button type="button" onClick={() => hapusAlbum(a.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                      {t('Ya, hapus')}
                    </button>
                    <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                      {t('Batal')}
                    </button>
                  </span>
                ) : (
                  <RowActions onEdit={() => setForm({ album: a })} onDelete={() => setHapus(a.id)} />
                )}
              </div>
            ))
          )}
        </Card>
      )}

      {tab === 'video' && (
        <Card>
          {videoLoading ? (
            <p className="text-fg-muted">{t('Memuat video...')}</p>
          ) : videoError ? (
            <ErrorBox>{videoError}</ErrorBox>
          ) : !videoData?.length ? (
            <p className="py-4 text-fg-muted">{t('Belum ada video Google Drive. Klik "Tambah video Drive" untuk menambahkan.')}</p>
          ) : (
            videoData.map((v) => (
              <div key={v.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-3.5 text-sm last:border-0">
                <span className="flex min-w-48 flex-[2] flex-col">
                  <span className="font-bold">{v.judul}</span>
                  <span className="text-xs text-fg-muted">
                    {t(jenisAlbumLabel[v.jenis])}
                    {v.bidang ? ` · ${v.bidang}` : ''}
                    {v.tanggal ? ` · ${v.tanggal}` : ''}
                  </span>
                </span>
                <span className="flex-1">
                  <Chip tone={v.status === 'terbit' ? 'green' : 'gray'}>{v.status === 'terbit' ? t('Tampil') : t('Draf')}</Chip>
                </span>
                <a
                  href={v.driveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-brand-blue no-underline dark:text-blue-400"
                >
                  {t('Buka Drive')}
                </a>
                {hapusVideoId === v.id ? (
                  <span className="flex flex-1 items-center gap-2">
                    <button type="button" onClick={() => hapusVideo(v.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">
                      {t('Ya, hapus')}
                    </button>
                    <button type="button" onClick={() => setHapusVideoId(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">
                      {t('Batal')}
                    </button>
                  </span>
                ) : (
                  <RowActions onEdit={() => setVideoForm({ video: v })} onDelete={() => setHapusVideoId(v.id)} />
                )}
              </div>
            ))
          )}
        </Card>
      )}

      {form && (
        <AlbumForm
          album={form.album}
          onClose={() => setForm(null)}
          onSaved={(a) => {
            const baru = !form.album
            setForm(null)
            setMsg(t('Album disimpan.'))
            reload()
            if (baru) setFoto(a)
          }}
        />
      )}
      {videoForm && (
        <VideoDriveForm
          video={videoForm.video}
          albums={data ?? []}
          onClose={() => setVideoForm(null)}
          onSaved={() => {
            setVideoForm(null)
            setMsg(t('Video Google Drive disimpan.'))
            setTab('video')
            reloadVideo()
          }}
        />
      )}
      {foto && <FotoPanel album={foto} onClose={() => setFoto(null)} onChanged={reload} />}
    </>
  )
}
