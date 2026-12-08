import { useBahasa } from '../../lib/bahasa'
import { useEffect, useState, type FormEvent } from 'react'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { Modal, Select, Textarea } from '../../components/dashboard/forms'
import PilihPeserta, { daftarPeserta } from '../../components/dashboard/PilihPeserta'
import { api } from '../../lib/api'
import { statusTugasLabel, statusTugasTone, type Notulensi as N, type StatusTugas, type Tugas } from '../../lib/arsip'
import { useAuth } from '../../lib/auth'
import { fmtTanggal } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'

const input = 'h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'

function Form({ awal, onClose, onSaved }: { awal: N | null; onClose: () => void; onSaved: (id: string) => void }) {
  const { t } = useBahasa()
  const [f, setF] = useState({
    judul: awal?.judul ?? '',
    tanggal: awal?.tanggal ?? '',
    jam: awal?.jam ?? '',
    lokasi: awal?.lokasi ?? '',
    bidang: awal?.bidang ?? '',
    peserta: awal?.peserta ?? '',
    tautanDrive: awal?.tautanDrive ?? '',
    pembahasan: awal?.pembahasan ?? '',
    keputusan: awal?.keputusan ?? '',
  })
  const [tugas, setTugas] = useState<Tugas[]>(awal?.tugas?.map((t) => ({ ...t })) ?? [])
  const [foto, setFoto] = useState<File[]>([])
  const [idTersimpan, setIdTersimpan] = useState(awal?.id)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const ubahTugas = (i: number, p: Partial<Tugas>) => setTugas(tugas.map((t, k) => (k === i ? { ...t, ...p } : t)))

  async function simpan(status: 'draf' | 'final', e?: FormEvent) {
    e?.preventDefault()
    setBusy(true)
    setError('')
    const body = { ...f, status, tugas: tugas.map((t) => ({ nama: t.nama, pj: t.pj, tenggat: t.tenggat || null, status: t.status })) }
    // Setelah tersimpan sekali, percobaan ulang (misalnya foto gagal) memperbarui notulensi yang sama.
    const r = await api<N>(idTersimpan ? `/notulensi/${idTersimpan}` : '/notulensi', { method: idTersimpan ? 'PUT' : 'POST', body })
    if (!r.ok) {
      setBusy(false)
      return setError(r.data.error ?? t('Notulensi gagal disimpan.'))
    }
    setIdTersimpan(r.data.id)
    for (const [i, f] of foto.entries()) {
      const res = await fetch(`/api/notulensi/${r.data.id}/foto`, { method: 'POST', body: f, credentials: 'same-origin' }).catch(() => null)
      if (!res?.ok) {
        const d = (await res?.json().catch(() => ({}))) as { error?: string } | undefined
        setFoto(foto.slice(i))
        setBusy(false)
        return setError(`${f.name}: ${d?.error ?? t('Foto gagal diunggah.')} ${t('Notulensinya sudah tersimpan.')}`)
      }
    }
    setBusy(false)
    onSaved(r.data.id)
  }

  return (
    <Modal title={awal ? t('Ubah notulensi') : t('Notulensi baru')} onClose={onClose}>
      <form onSubmit={(e) => simpan('final', e)} className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <Field autoFocus id="n-judul" label={t("Judul rapat")} value={f.judul} onChange={(e) => setF({ ...f, judul: e.target.value })} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="n-tgl" type="date" label={t("Tanggal")} value={f.tanggal} onChange={(e) => setF({ ...f, tanggal: e.target.value })} required />
          <Field id="n-jam" type="time" label={t("Jam (opsional)")} value={f.jam} onChange={(e) => setF({ ...f, jam: e.target.value })} />
        </div>
        <Field id="n-lokasi" label={t("Lokasi atau tautan rapat (opsional)")} value={f.lokasi} onChange={(e) => setF({ ...f, lokasi: e.target.value })} />
        <Field id="n-bidang" label={t("Bidang yang hadir (opsional)")} placeholder={t("Humas, Kominfo")} value={f.bidang} onChange={(e) => setF({ ...f, bidang: e.target.value })} />
        <PilihPeserta nilai={f.peserta} onChange={(peserta) => setF((x) => ({ ...x, peserta }))} />
        <Textarea id="n-bahas" label={t("Pembahasan")} rows={4} value={f.pembahasan} onChange={(e) => setF({ ...f, pembahasan: e.target.value })} hint={t("Tulis poin utama, bukan seluruh percakapan.")} />
        <Textarea id="n-putus" label={t("Keputusan")} rows={3} value={f.keputusan} onChange={(e) => setF({ ...f, keputusan: e.target.value })} hint={t("Satu keputusan per baris.")} />

        <fieldset className="flex flex-col gap-3 rounded-xl border border-edge p-4">
          <legend className="px-1 text-[13px] font-bold">{t("Tindak lanjut")}</legend>
          {tugas.map((tg, i) => (
            <div key={i} className="grid gap-2 rounded-lg bg-subtle p-3 sm:grid-cols-2">
              <Field id={`t-n-${i}`} label={t("Tugas")} value={tg.nama} onChange={(e) => ubahTugas(i, { nama: e.target.value })} />
              <Field id={`t-p-${i}`} label={t("Penanggung jawab")} value={tg.pj} onChange={(e) => ubahTugas(i, { pj: e.target.value })} />
              <Field id={`t-d-${i}`} type="date" label={t("Tenggat")} value={tg.tenggat ?? ''} onChange={(e) => ubahTugas(i, { tenggat: e.target.value })} />
              <Select id={`t-s-${i}`} label={t("Status")} value={tg.status} onChange={(e) => ubahTugas(i, { status: e.target.value as StatusTugas })}>
                {(Object.keys(statusTugasLabel) as StatusTugas[]).map((k) => (
                  <option key={k} value={k}>{t(statusTugasLabel[k])}</option>
                ))}
              </Select>
              <button type="button" onClick={() => setTugas(tugas.filter((_, k) => k !== i))} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-[#a3162b] sm:col-span-2 sm:w-fit">
                {t('Hapus tugas')}
              </button>
            </div>
          ))}
          <button type="button" onClick={() => setTugas([...tugas, { nama: '', pj: '', status: 'belum' }])} className="min-h-11 w-fit cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-brand-blue">
            {t('Tambah tugas')}
          </button>
        </fieldset>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="n-foto" className="text-[13px] font-bold">{t('Foto dokumentasi kegiatan (opsional)')}</label>
          <input id="n-foto" type="file" accept="image/*" multiple onChange={(e) => setFoto([...(e.target.files ?? [])])} className="text-sm" />
          <span className="text-xs text-fg-muted">{t('JPG, PNG, atau WebP, maksimal 10 MB per foto dan 12 foto.')}</span>
        </div>
        <Field id="n-drive" type="url" label={t('Tautan dokumentasi di Google Drive (opsional)')} placeholder="https://drive.google.com/..." maxLength={500} value={f.tautanDrive} onChange={(e) => setF({ ...f, tautanDrive: e.target.value })} />

        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={busy} className="min-h-12 flex-1 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white disabled:opacity-60">
            {t('Simpan sebagai final')}
          </button>
          <button type="button" disabled={busy} onClick={() => simpan('draf')} className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-5 font-bold disabled:opacity-60">
            {t('Simpan draf')}
          </button>
        </div>
      </form>
    </Modal>
  )
}

export default function Notulensi() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const daftar = useApi<N[]>('/notulensi')
  const [q, setQ] = useState('')
  const [pilih, setPilih] = useState<string | null>(null)
  const [detail, setDetail] = useState<N | null>(null)
  const [dErr, setDErr] = useState('')
  const [form, setForm] = useState<{ awal: N | null } | null>(null)
  const [hapus, setHapus] = useState(false)
  const [msg, setMsg] = useState('')
  const [versi, setVersi] = useState(0)

  const rows = (daftar.data ?? []).filter((n) => !q || `${n.judul} ${n.peserta} ${n.bidang}`.toLowerCase().includes(q.toLowerCase()))
  const idAktif = pilih && rows.some((n) => n.id === pilih) ? pilih : (rows[0]?.id ?? null)

  useEffect(() => {
    if (!idAktif) {
      setDetail(null)
      return
    }
    let batal = false
    void api<N>(`/notulensi/${idAktif}`).then((r) => {
      if (batal) return
      if (r.ok) {
        setDetail(r.data as unknown as N)
        setDErr('')
      } else setDErr(r.data.error ?? t('Notulensi gagal dimuat.'))
    })
    return () => {
      batal = true
    }
  }, [idAktif, versi])

  const milikSaya = detail?.penulisId === user?.id && user?.role === 'pengurus'

  async function hapusFoto(fotoId: string) {
    if (!detail) return
    const r = await api(`/notulensi/${detail.id}/foto/${fotoId}`, { method: 'DELETE' })
    if (!r.ok) return setMsg(r.data.error ?? t('Foto gagal dihapus.'))
    setVersi((v) => v + 1)
  }

  async function hapusNotulensi() {
    if (!detail) return
    const r = await api(`/notulensi/${detail.id}`, { method: 'DELETE' })
    setHapus(false)
    setMsg(r.ok ? t('Notulensi dihapus.') : (r.data.error ?? t('Notulensi gagal dihapus.')))
    if (r.ok) {
      setPilih(null)
      setDetail(null)
      daftar.reload()
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <PageTitle title={t("Notulensi Rapat")} text={t("Catatan rapat antar bidang dan organisasi, lengkap dengan keputusan dan tindak lanjut.")} />
        {user?.role === 'pengurus' && (
          <button type="button" onClick={() => setForm({ awal: null })} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
            {t('Notulensi baru')}
          </button>
        )}
      </div>
      {msg && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a] print:hidden">{msg && t(msg)}</p>}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <Card className="lg:w-80 lg:shrink-0 print:hidden">
          <h2 className="mb-2 text-lg font-bold">{t("Daftar rapat")}</h2>
          <div className="mb-3 flex flex-col gap-1.5">
            <label htmlFor="nt-q" className="text-[13px] font-bold">{t("Cari rapat")}</label>
            <input id="nt-q" type="search" placeholder={t("Judul atau peserta")} value={q} onChange={(e) => setQ(e.target.value)} className={input} />
          </div>
          {daftar.loading ? (
            <p className="text-fg-muted">{t("Memuat...")}</p>
          ) : daftar.error ? (
            <ErrorBox>{daftar.error}</ErrorBox>
          ) : !rows.length ? (
            <p className="py-2 text-sm text-fg-muted">{daftar.data?.length ? t('Tidak ada rapat yang cocok.') : t('Belum ada notulensi.')}</p>
          ) : (
            <nav aria-label={t("Daftar notulensi")} className="flex flex-col gap-1.5">
              {rows.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  aria-current={idAktif === n.id ? 'true' : undefined}
                  onClick={() => {
                    setPilih(n.id)
                    setHapus(false)
                  }}
                  className={`flex min-h-11 cursor-pointer flex-col gap-0.5 rounded-lg border px-3 py-2 text-left ${idAktif === n.id ? 'border-brand-blue bg-[#e8eefb]' : 'border-edge bg-surface'}`}
                >
                  <strong className="text-sm leading-snug">{n.judul}</strong>
                  <span className="text-xs text-fg-muted">
                    {fmtTanggal(n.tanggal)}
                    {n.bidang ? ` · ${n.bidang}` : ''}
                    {n.status === 'draf' ? t(' · Draf') : ''}
                  </span>
                </button>
              ))}
            </nav>
          )}
        </Card>

        <Card className="min-w-0 flex-1 print:border-0 print:p-0">
          {dErr ? (
            <ErrorBox>{dErr && t(dErr)}</ErrorBox>
          ) : !detail ? (
            <p className="py-4 text-fg-muted">{daftar.loading ? t('Memuat...') : t('Pilih rapat di daftar untuk membaca notulensinya.')}</p>
          ) : (
            <article className="flex flex-col gap-5">
              <header className="flex flex-col gap-1">
                <h2 className="font-display text-2xl font-extrabold">{detail.judul}</h2>
                <span className="text-sm text-fg-muted">
                  {fmtTanggal(detail.tanggal)}
                  {detail.jam ? ` · ${detail.jam} WIB` : ''}
                  {detail.lokasi ? ` · ${detail.lokasi}` : ''}
                </span>
                <span className="flex flex-wrap items-center gap-2 pt-1">
                  {detail.bidang && <Chip tone="blue">{detail.bidang}</Chip>}
                  <Chip tone={detail.status === 'final' ? 'green' : 'gray'}>{detail.status === 'final' ? t('Final') : t('Draf')}</Chip>
                  <span className="text-xs text-fg-muted">{t('Ditulis')}{' '}{detail.penulis}</span>
                </span>
              </header>
              {detail.peserta && (
                <section aria-labelledby="nt-peserta">
                  <h3 id="nt-peserta" className="mb-1 text-xs font-bold uppercase tracking-wide text-fg-muted">{t("Peserta")}</h3>
                  <p className="text-sm">{daftarPeserta(detail.peserta).join(', ')}</p>
                </section>
              )}
              {(!!detail.foto?.length || detail.tautanDrive) && (
                <section aria-labelledby="nt-dok" className="print:hidden">
                  <h3 id="nt-dok" className="mb-1 text-xs font-bold uppercase tracking-wide text-fg-muted">{t('Dokumentasi')}</h3>
                  {detail.tautanDrive && (
                    <a href={detail.tautanDrive} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-bold text-brand-blue">
                      {t('Buka folder Google Drive')}
                    </a>
                  )}
                  <div className="flex flex-wrap gap-3">
                    {detail.foto?.map((id, i) => (
                      <figure key={id} className="flex flex-col gap-1">
                        <a href={`/api/notulensi/${detail.id}/foto/${id}`} target="_blank" rel="noopener noreferrer">
                          <img src={`/api/notulensi/${detail.id}/foto/${id}`} alt={`${t('Dokumentasi')} ${i + 1}`} loading="lazy" className="h-32 w-44 rounded-lg border border-edge object-cover" />
                        </a>
                        {(milikSaya || (user?.role === 'pengurus' && user.jabatan === 'sekum')) && (
                          <button type="button" onClick={() => hapusFoto(id)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface text-sm font-bold text-[#a3162b]">
                            {t('Hapus foto')}
                          </button>
                        )}
                      </figure>
                    ))}
                  </div>
                </section>
              )}
              {detail.pembahasan && (
                <section aria-labelledby="nt-bahas">
                  <h3 id="nt-bahas" className="mb-1 text-xs font-bold uppercase tracking-wide text-fg-muted">{t("Pembahasan")}</h3>
                  <p className="whitespace-pre-line text-sm">{detail.pembahasan}</p>
                </section>
              )}
              {detail.keputusan && (
                <section aria-labelledby="nt-putus">
                  <h3 id="nt-putus" className="mb-1 text-xs font-bold uppercase tracking-wide text-fg-muted">{t("Keputusan")}</h3>
                  <ol className="list-decimal pl-5 text-sm">
                    {detail.keputusan.split('\n').filter((l) => l.trim()).map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ol>
                </section>
              )}
              {!!detail.tugas?.length && (
                <section aria-labelledby="nt-tugas">
                  <h3 id="nt-tugas" className="mb-1 text-xs font-bold uppercase tracking-wide text-fg-muted">{t("Tindak lanjut")}</h3>
                  <div className="relative overflow-x-auto">
                    <table className="w-full min-w-120 border-collapse text-sm">
                      <thead>
                        <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                          <th scope="col" className="p-3 font-semibold">{t("Tugas")}</th>
                          <th scope="col" className="p-3 font-semibold">{t("Penanggung jawab")}</th>
                          <th scope="col" className="p-3 font-semibold">{t("Tenggat")}</th>
                          <th scope="col" className="p-3 font-semibold">{t("Status")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {detail.tugas.map((t, i) => (
                          <tr key={t.id ?? i} className="border-t border-[#f1f2f5]">
                            <td className="p-3">{t.nama}</td>
                            <td className="p-3">{t.pj || '-'}</td>
                            <td className="whitespace-nowrap p-3">{t.tenggat ? fmtTanggal(t.tenggat) : '-'}</td>
                            <td className="p-3"><Chip tone={statusTugasTone[t.status]}>{statusTugasLabel[t.status]}</Chip></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}
              <div className="flex flex-wrap gap-3 print:hidden">
                {milikSaya && (
                  <button type="button" onClick={() => setForm({ awal: detail })} className="min-h-11 cursor-pointer rounded-lg bg-brand-blue px-5 text-sm font-bold text-white">
                    {t('Ubah notulensi')}
                  </button>
                )}
                <button type="button" onClick={() => window.print()} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-5 text-sm font-bold">
                  {t('Cetak')}
                </button>
                {milikSaya &&
                  (hapus ? (
                    <>
                      <button type="button" onClick={hapusNotulensi} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-sm font-bold text-white">{t("Ya, hapus")}</button>
                      <button type="button" onClick={() => setHapus(false)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold">{t("Batal")}</button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setHapus(true)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-[#a3162b]">{t("Hapus")}</button>
                  ))}
              </div>
            </article>
          )}
        </Card>
      </div>
      {form && (
        <Form
          awal={form.awal}
          onClose={() => setForm(null)}
          onSaved={(id) => {
            setForm(null)
            setMsg(t('Notulensi disimpan.'))
            setPilih(id)
            setVersi((v) => v + 1)
            daftar.reload()
          }}
        />
      )}
    </>
  )
}
