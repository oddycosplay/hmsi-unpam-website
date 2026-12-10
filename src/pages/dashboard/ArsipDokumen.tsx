import { useBahasa } from '../../lib/bahasa'
import { useEffect, useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { aksesLabel, aksesPenjelasan, jenisDokumenLabel, ukuranLabel, type AksesDokumen, type Dokumen, type Folder, type JenisDokumen } from '../../lib/arsip'
import { useAuth } from '../../lib/auth'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

const input = 'h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'
const kunci = (f: Pick<Folder, 'proposalId' | 'folderKey'>) => f.proposalId ?? f.folderKey ?? 'umum'

// Formulir unggah dokumen baru, atau ubah data dokumen yang sudah ada (tanpa mengganti berkas).
function DokumenForm({ folders, awal, isSekum, item, onClose, onDone }: { folders: Folder[]; awal: string; isSekum: boolean; item: Dokumen | null; onClose: () => void; onDone: (folder: string) => void }) {
  const { t } = useBahasa()
  const folderAwal = item ? (item.proposalId ?? item.folderKey ?? 'umum') : awal
  const bisaDipilih = folders.filter((f) => kunci(f) === folderAwal || (f.khususSekum ? isSekum : !f.kategoriBidang || f.bisaUnggah))
  const kelompok = [
    { label: 'Umum', isi: bisaDipilih.filter((f) => !f.proposalId && !f.folderKey) },
    { label: 'Kategori kegiatan bidang', isi: bisaDipilih.filter((f) => f.kategoriBidang) },
    { label: 'Kegiatan Sekretaris Umum', isi: bisaDipilih.filter((f) => f.khususSekum) },
    { label: 'Kegiatan dari proposal', isi: bisaDipilih.filter((f) => f.proposalId) },
  ].filter((k) => k.isi.length)
  const [folder, setFolder] = useState(item || bisaDipilih.some((f) => kunci(f) === awal) ? folderAwal : 'umum')
  const [nama, setNama] = useState(item?.nama ?? '')
  const [jenis, setJenis] = useState<JenisDokumen>(item?.jenis ?? 'pendukung')
  const [akses, setAkses] = useState<AksesDokumen>(item?.akses ?? 'internal')
  const [tautan, setTautan] = useState(item?.tautanDrive ?? '')
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function simpan(e: FormEvent) {
    e.preventDefault()
    if (!item && !file && !tautan.trim()) return setError(t('Pilih berkas atau isi tautan Google Drive.'))
    setBusy(true)
    setError('')
    try {
      const res = item
        ? await fetch(`/api/dokumen/${item.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama, folder, jenis, akses, tautanDrive: tautan }),
            credentials: 'same-origin',
          })
        : await fetch(`/api/dokumen?proposalId=${encodeURIComponent(folder)}&jenis=${jenis}&akses=${akses}`, {
            method: 'POST',
            headers: { 'X-Nama-Berkas': encodeURIComponent(file?.name ?? nama), 'X-Tautan-Drive': encodeURIComponent(tautan.trim()) },
            body: file,
            credentials: 'same-origin',
          })
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { error?: string }
        setError(d.error ?? t('Dokumen gagal disimpan.'))
      } else onDone(folder)
    } catch {
      setError(t('Server tidak bisa dihubungi. Pastikan server sudah berjalan.'))
    }
    setBusy(false)
  }

  return (
    <Modal title={item ? t('Ubah dokumen') : t('Unggah dokumen')} onClose={onClose}>
      <form onSubmit={simpan} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Select id="u-folder" label={t("Kegiatan")} value={folder} onChange={(e) => setFolder(e.target.value)}>
          {kelompok.map((k) => (
            <optgroup key={k.label} label={t(k.label)}>
              {k.isi.map((f) => (
                <option key={kunci(f)} value={kunci(f)}>
                  {f.nama}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        <Select id="u-jenis" label={t("Jenis dokumen")} value={jenis} onChange={(e) => setJenis(e.target.value as JenisDokumen)}>
          {(Object.keys(jenisDokumenLabel) as JenisDokumen[]).map((k) => (
            <option key={k} value={k}>
              {t(jenisDokumenLabel[k])}
            </option>
          ))}
        </Select>
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-[13px] font-bold">{t('Siapa yang boleh membuka?')}</legend>
          {(Object.keys(aksesLabel) as AksesDokumen[]).map((k) => (
            <label key={k} className={`flex cursor-pointer items-start gap-3 rounded-[10px] border p-3 ${akses === k ? 'border-brand-blue ring-2 ring-brand-blue/25' : 'border-[#9aa1b0]'}`}>
              <input type="radio" name="u-akses" value={k} checked={akses === k} onChange={() => setAkses(k)} className="mt-0.5 h-5 w-5" />
              <span className="flex flex-col">
                <span className="text-sm font-bold">{t(aksesLabel[k])}</span>
                <span className="text-xs text-fg-muted">{t(aksesPenjelasan[k])}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {item ? (
          <Field id="u-nama" label={t('Nama berkas')} maxLength={120} value={nama} onChange={(e) => setNama(e.target.value)} required />
        ) : (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="u-file" className="text-[13px] font-bold">{t("Berkas")}</label>
            <input id="u-file" type="file" accept=".pdf,.docx,application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
            <span className="text-xs text-fg-muted">{t("PDF atau DOCX, maksimal 10 MB. Boleh dikosongkan bila hanya mengisi tautan Drive.")}</span>
          </div>
        )}
        <Field id="u-drive" type="url" label={t('Tautan dokumentasi kegiatan di Google Drive (opsional)')} placeholder="https://drive.google.com/..." maxLength={500} value={tautan} onChange={(e) => setTautan(e.target.value)} />
        {!item && !file && tautan && <Field id="u-judul" label={t('Judul dokumentasi')} maxLength={120} value={nama} onChange={(e) => setNama(e.target.value)} required />}
        <button type="submit" disabled={busy} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60">
          {busy ? t('Menyimpan...') : item ? t('Simpan perubahan') : t('Unggah')}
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
  const [buka, setBuka] = useState<{ item: Dokumen | null } | null>(null)
  const [bukaAturan, setBukaAturan] = useState(false)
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
          <button type="button" onClick={() => setBuka({ item: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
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
              {folders.filter((f) => !f.kategoriBidang || f.jumlah > 0).map((f) => {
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
                        <td className="max-w-[240px] break-words px-2.5 py-3"><strong className="break-all sm:break-words">{d.nama}</strong><br /><span className="text-xs text-fg-muted">{d.tipe === 'TAUTAN' ? t('Tautan Google Drive') : `${d.tipe} · ${ukuranLabel(d.ukuran)}`}</span></td>
                        <td className="whitespace-nowrap px-2.5 py-3">{t(jenisDokumenLabel[d.jenis])}</td>
                        <td className="whitespace-nowrap px-2.5 py-3">{fmtTanggal(d.createdAt)}<br /><span className="text-xs text-fg-muted">{d.oleh}</span></td>
                        <td className="whitespace-nowrap px-2.5 py-3"><Chip tone={d.akses === 'internal' ? 'blue' : 'gray'}>{t(aksesLabel[d.akses])}</Chip></td>
                        <td className="px-2.5 py-3 text-right">
                          <div className="flex min-w-56 flex-wrap items-center justify-end gap-1">
                          {d.tipe === 'PDF' && (
                            <a href={`/api/dokumen/${d.id}/lihat`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 font-bold text-brand-blue no-underline dark:text-blue-400">{t("Lihat")}</a>
                          )}
                          {d.tautanDrive && (
                            <a href={d.tautanDrive} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 font-bold text-brand-blue no-underline dark:text-blue-400">{t("Buka Drive")}</a>
                          )}
                          {d.tipe !== 'TAUTAN' && <a href={`/api/dokumen/${d.id}/unduh`} className="inline-flex min-h-11 items-center px-2 font-bold text-brand-blue no-underline dark:text-blue-400">{t("Unduh")}</a>}
                          {d.bisaUbah && (
                            <button type="button" onClick={() => setBuka({ item: d })} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold">{t("Ubah")}</button>
                          )}
                          {d.uploaderId === user?.id &&
                            (hapus === d.id ? (
                              <span className="inline-flex gap-2">
                                <button type="button" onClick={() => hapusDok(d.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-3 font-bold text-white">{t("Ya, hapus")}</button>
                                <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold">{t("Batal")}</button>
                              </span>
                            ) : (
                              <button type="button" onClick={() => setHapus(d.id)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold text-[#a3162b] dark:text-rose-400">{t("Hapus")}</button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-fg">{t('Aturan Dokumen & Standarisasi Kesekretariatan (Sekum)')}</h2>
                <p className="text-xs text-fg-muted">{t('Panduan Sosialisasi Kesekretariatan: klasifikasi surat resmi, kodefikasi tujuan, dan kode pengeluar surat.')}</p>
              </div>
              <button
                type="button"
                onClick={() => setBukaAturan((v) => !v)}
                className="min-h-10 cursor-pointer rounded-xl border border-edge bg-surface px-4 text-xs font-bold text-brand-blue"
              >
                {bukaAturan ? t('Tutup aturan') : t('Lihat aturan dokumen')}
              </button>
            </div>
            {bukaAturan && (
              <div className="mt-4 space-y-4 border-t border-edge pt-4 text-sm text-fg">
                <div>
                  <h3 className="font-bold text-brand-blue">{t('Sosialisasi Kesekretariatan')}</h3>
                  <p className="mt-1 text-fg-muted">
                    {t('Program kerja Sosialisasi Kesekretariatan dilaksanakan untuk menyeragamkan tata kelola administrasi di lingkungan HIMA Sistem Informasi UNPAM agar setiap pengurus memahami klasifikasi surat dan standarisasi pengkodean sehingga tertib administrasi tercapai secara maksimal.')}
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-xl border border-edge bg-subtle p-3.5">
                    <h4 className="font-bold text-fg">{t('Klasifikasi Surat Resmi')}</h4>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-fg-muted">
                      <li><strong>SE</strong> — {t('Surat Edaran')}</li>
                      <li><strong>SK</strong> — {t('Surat Keterangan')}</li>
                      <li><strong>KPTS</strong> — {t('Surat Keputusan')}</li>
                      <li><strong>SU</strong> — {t('Surat Undangan')}</li>
                      <li><strong>ST</strong> — {t('Surat Tugas')}</li>
                      <li><strong>SP</strong> — {t('Surat Permohonan')}</li>
                      <li><strong>SERT</strong> — {t('Sertifikat')}</li>
                    </ul>
                  </div>
                  <div className="rounded-xl border border-edge bg-subtle p-3.5">
                    <h4 className="font-bold text-fg">{t('Kodefikasi Tujuan Surat')}</h4>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-fg-muted">
                      <li><strong>Kode A</strong>: {t('Untuk urusan internal HIMA Sistem Informasi.')}</li>
                      <li><strong>Kode B</strong>: {t('Untuk jajaran birokrasi di Universitas Pamulang.')}</li>
                      <li><strong>Kode C</strong>: {t('Untuk pihak eksternal di luar pengurus HIMA namun masih dalam lingkup tertentu.')}</li>
                      <li><strong>Kode D</strong>: {t('Untuk pihak eksternal di luar lingkungan Universitas Pamulang.')}</li>
                    </ul>
                  </div>
                  <div className="rounded-xl border border-edge bg-subtle p-3.5">
                    <h4 className="font-bold text-fg">{t('Kode Pengeluar Surat')}</h4>
                    <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-fg-muted">
                      <li><strong>SEK</strong>: {t('Digunakan oleh Sekretaris Umum (BPH).')}</li>
                      <li><strong>KBD</strong>: {t('Digunakan oleh Wakil Sekretaris Bidang.')}</li>
                      <li><strong>SPL</strong>: {t('Digunakan oleh Sekretaris Pelaksana dalam kepanitiaan tertentu.')}</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </Card>
          <div className="max-w-3xl text-[13px] text-fg-muted">
            <p className="mb-1">{t("Akses menentukan siapa yang bisa membuka berkas:")}</p>
            <ul className="list-disc pl-5">
              {(Object.keys(aksesLabel) as AksesDokumen[]).map((k) => (
                <li key={k}><strong>{t(aksesLabel[k])}</strong>: {t(aksesPenjelasan[k])}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {buka && (
        <DokumenForm
          folders={folders}
          awal={pilih}
          isSekum={isSekum}
          item={buka.item}
          onClose={() => setBuka(null)}
          onDone={(f) => {
            setBuka(null)
            setMsg(buka.item ? t('Perubahan disimpan.') : t('Dokumen diunggah.'))
            setPilih(f)
            setVersi((v) => v + 1)
            folderApi.reload()
          }}
        />
      )}
    </>
  )
}
