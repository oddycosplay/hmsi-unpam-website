import { useBahasa } from '../../lib/bahasa'
import { useEffect, useState, type FormEvent } from 'react'
import { ErrorBox } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { aksesLabel, jenisDokumenLabel, ukuranLabel, type AksesDokumen, type Dokumen, type Folder, type JenisDokumen } from '../../lib/arsip'
import { useAuth } from '../../lib/auth'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

const input = 'h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'
const kunci = (f: Pick<Folder, 'proposalId' | 'folderKey'>) => f.proposalId ?? f.folderKey ?? 'umum'

function UnggahForm({ folders, awal, isSekum, onClose, onDone }: { folders: Folder[]; awal: string; isSekum: boolean; onClose: () => void; onDone: (folder: string) => void }) {
  const { t } = useBahasa()
  const uploadFolders = folders.filter((f) => !f.khususSekum || isSekum)
  const initialFolder = uploadFolders.some((f) => kunci(f) === awal) ? awal : kunci(uploadFolders[0] ?? { proposalId: null })
  const [folder, setFolder] = useState(initialFolder)
  const [jenis, setJenis] = useState<JenisDokumen>('pendukung')
  const [akses, setAkses] = useState<AksesDokumen>('internal')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function unggah(e: FormEvent) {
    e.preventDefault()
    if (!file) return setError(t('Pilih berkas PDF atau DOCX.'))
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`/api/dokumen?proposalId=${encodeURIComponent(folder)}&jenis=${jenis}&akses=${akses}`, {
        method: 'POST',
        headers: { 'X-Nama-Berkas': encodeURIComponent(file.name) },
        body: file,
        credentials: 'same-origin',
      })
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string }
        setError(d.error ?? t('Dokumen gagal diunggah.'))
      } else onDone(folder)
    } catch {
      setError(t('Server tidak bisa dihubungi. Pastikan server sudah berjalan.'))
    }
    setBusy(false)
  }

  return (
    <Modal title={t("Unggah dokumen")} onClose={onClose}>
      <form onSubmit={unggah} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Select id="u-folder" label={t("Kegiatan")} value={folder} onChange={(e) => setFolder(e.target.value)}>
          {uploadFolders.map((f) => (
            <option key={kunci(f)} value={kunci(f)}>
              {f.nama}
            </option>
          ))}
        </Select>
        <Select id="u-jenis" label={t("Jenis dokumen")} value={jenis} onChange={(e) => setJenis(e.target.value as JenisDokumen)}>
          {(Object.keys(jenisDokumenLabel) as JenisDokumen[]).map((k) => (
            <option key={k} value={k}>
              {t(jenisDokumenLabel[k])}
            </option>
          ))}
        </Select>
        <Select id="u-akses" label={t("Akses")} value={akses} onChange={(e) => setAkses(e.target.value as AksesDokumen)}>
          <option value="internal">{t("Internal: pengunggah, sebidang (folder kegiatan), Pembina, Kaprodi")}</option>
          <option value="pengurus">{t("Pengurus: seluruh pengurus, Pembina, Kaprodi")}</option>
        </Select>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="u-file" className="text-[13px] font-bold">{t("Berkas")}</label>
          <input id="u-file" type="file" accept=".pdf,.docx,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
          <span className="text-xs text-fg-muted">{t("PDF atau DOCX, maksimal 10 MB.")}</span>
        </div>
        <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
          {busy ? t('Mengunggah...') : t('Unggah')}
        </button>
      </form>
    </Modal>
  )
}

export default function ArsipDokumen() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const folderApi = useApi<Folder[]>('/dokumen/folder')
  const [pilih, setPilih] = useState('umum')
  const [dokumen, setDokumen] = useState<Dokumen[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [jenis, setJenis] = useState<JenisDokumen | ''>('')
  const [buka, setBuka] = useState(false)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [versi, setVersi] = useState(0)

  useEffect(() => {
    let batal = false
    setLoading(true)
    void api<Dokumen[]>(`/dokumen?proposalId=${encodeURIComponent(pilih)}`).then((r) => {
      if (batal) return
      setLoading(false)
      if (r.ok) {
        setDokumen(r.data as unknown as Dokumen[])
        setError('')
      } else setError(r.data.error ?? t('Dokumen gagal dimuat.'))
    })
    return () => {
      batal = true
    }
  }, [pilih, versi])

  const folders = folderApi.data ?? []
  const aktif = folders.find((f) => kunci(f) === pilih)
  const rows = dokumen.filter((d) => (!q || d.nama.toLowerCase().includes(q.toLowerCase())) && (!jenis || d.jenis === jenis))
  const pengurus = user?.role === 'pengurus'
  const isSekum = pengurus && user?.jabatan === 'sekum'

  async function hapusDok(id: string) {
    const r = await api(`/dokumen/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Dokumen dihapus.') : (r.data.error ?? t('Dokumen gagal dihapus.')))
    if (r.ok) {
      setVersi((v) => v + 1)
      folderApi.reload()
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Arsip Dokumen")} text={t("Proposal, laporan, dan dokumen pendukung yang dikelompokkan per kegiatan.")} />
        {pengurus && (
          <button type="button" onClick={() => setBuka(true)} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
            {t('Unggah dokumen')}
          </button>
        )}
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{msg && t(msg)}</p>}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <Card className="lg:w-56 lg:shrink-0 xl:w-64">
          <h2 className="mb-2 text-lg font-bold">{t("Kegiatan")}</h2>
          {folderApi.loading ? (
            <p className="text-fg-muted">{t("Memuat...")}</p>
          ) : (
            <nav aria-label={t("Daftar kegiatan")} className="flex flex-col gap-1">
              {folders.map((f) => {
                const k = kunci(f)
                return (
                  <button
                    key={k}
                    type="button"
                    aria-current={pilih === k ? 'true' : undefined}
                    onClick={() => setPilih(k)}
                    className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-left text-sm ${pilih === k ? 'bg-[#e8eefb] font-bold text-[#1e3a8a]' : 'bg-transparent font-medium'}`}
                  >
                    <span>{f.nama}</span>
                    <span className="text-xs text-fg-muted tabular-nums">{f.jumlah}</span>
                  </button>
                )
              })}
            </nav>
          )}
        </Card>

        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Card>
            <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ad-q" className="text-[13px] font-bold">{t("Cari dokumen")}</label>
                <input id="ad-q" type="search" placeholder={t("Nama berkas")} value={q} onChange={(e) => setQ(e.target.value)} className={input} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="ad-j" className="text-[13px] font-bold">{t("Jenis dokumen")}</label>
                <select id="ad-j" value={jenis} onChange={(e) => setJenis(e.target.value as JenisDokumen | '')} className={input}>
                  <option value="">{t("Semua jenis")}</option>
                  {(Object.keys(jenisDokumenLabel) as JenisDokumen[]).map((k) => (
                    <option key={k} value={k}>{t(jenisDokumenLabel[k])}</option>
                  ))}
                </select>
              </div>
            </div>
          </Card>
          <Card>
            <h2 className="mb-3 text-lg font-bold">{aktif?.nama ?? t('Dokumen umum')}</h2>
            {error && <ErrorBox>{error && t(error)}</ErrorBox>}
            {loading ? (
              <p className="text-fg-muted">{t("Memuat...")}</p>
            ) : !rows.length ? (
              <p className="py-4 text-fg-muted">{dokumen.length ? t('Tidak ada dokumen yang cocok.') : t('Belum ada dokumen di folder ini.')}</p>
            ) : (
              <div className="relative overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <caption className="sr-only">{t("Dokumen pada folder terpilih")}</caption>
                  <thead>
                    <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                      <th scope="col" className="px-2.5 py-3 font-semibold">{t("Berkas")}</th>
                      <th scope="col" className="px-2.5 py-3 font-semibold">{t("Jenis")}</th>
                      <th scope="col" className="px-2.5 py-3 font-semibold">{t("Diunggah")}</th>
                      <th scope="col" className="px-2.5 py-3 font-semibold">{t("Akses")}</th>
                      <th scope="col" className="px-2.5 py-3"><span className="sr-only">{t("Aksi")}</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((d) => (
                      <tr key={d.id} className="border-t border-edge">
                        <td className="max-w-[240px] break-words px-2.5 py-3"><strong className="break-all sm:break-words">{d.nama}</strong><br /><span className="text-xs text-fg-muted">{d.tipe} · {ukuranLabel(d.ukuran)}</span></td>
                        <td className="whitespace-nowrap px-2.5 py-3">{t(jenisDokumenLabel[d.jenis])}</td>
                        <td className="whitespace-nowrap px-2.5 py-3">{fmtTanggal(d.createdAt)}<br /><span className="text-xs text-fg-muted">{d.oleh}</span></td>
                        <td className="whitespace-nowrap px-2.5 py-3"><Chip tone={d.akses === 'internal' ? 'blue' : 'gray'}>{t(aksesLabel[d.akses])}</Chip></td>
                        <td className="whitespace-nowrap px-2.5 py-3 text-right">
                          <a href={`/api/dokumen/${d.id}/unduh`} className="inline-flex min-h-11 items-center px-2 font-bold text-brand-blue no-underline dark:text-blue-400">{t("Unduh")}</a>
                          {d.uploaderId === user?.id &&
                            (hapus === d.id ? (
                              <span className="inline-flex gap-2">
                                <button type="button" onClick={() => hapusDok(d.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-3 font-bold text-white">{t("Ya, hapus")}</button>
                                <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold">{t("Batal")}</button>
                              </span>
                            ) : (
                              <button type="button" onClick={() => setHapus(d.id)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold text-[#a3162b] dark:text-rose-400">{t("Hapus")}</button>
                            ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
          <div className="max-w-3xl text-[13px] text-fg-muted">
            <p className="mb-1">{t("Akses menentukan siapa yang bisa membuka berkas:")}</p>
            <ul className="list-disc pl-5">
              <li>{t("Internal pada folder kegiatan: pengunggah, pengusul dan pengurus sebidang, Pembina, Kaprodi, dan Super Admin.")}</li>
              <li>{t("Internal pada Dokumen umum: hanya pengunggah, Pembina, Kaprodi, dan Super Admin.")}</li>
              <li>{t("Pengurus: seluruh pengurus, Pembina, Kaprodi, dan Super Admin.")}</li>
            </ul>
          </div>
        </div>
      </div>
      {buka && (
        <UnggahForm
          folders={folders}
          awal={pilih}
          isSekum={isSekum}
          onClose={() => setBuka(false)}
          onDone={(f) => {
            setBuka(false)
            setMsg(t('Dokumen diunggah.'))
            setPilih(f)
            setVersi((v) => v + 1)
            folderApi.reload()
          }}
        />
      )}
    </>
  )
}
