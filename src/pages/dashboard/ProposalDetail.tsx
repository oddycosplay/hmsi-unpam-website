import { useBahasa } from '../../lib/bahasa'
import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBox, Field } from '../../components/auth/ui'
import { Card, Chip } from '../../components/dashboard/bits'
import { api, uploadBerkas } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import {
  aksiLabel,
  fmtTanggal,
  fmtWaktu,
  jenisProposalLabel,
  statusInfo,
  tahapNama,
  tanggalPalingAwal,
  type JenisProposal,
  type Proposal,
  type ProposalDetail,
} from '../../lib/proposals'

const stepTahap = ['sekum', 'bendahara', 'ketum', 'pembina', 'kaprodi'] as const
const langkah = ['Unggah', ...stepTahap.map((t) => tahapNama[t]), 'Cetak']

function Stepper({ p }: { p: ProposalDetail }) {
  const { t } = useBahasa()
  const idx = p.tahap ? stepTahap.indexOf(p.tahap) : stepTahap.length - 1
  const aktif = p.status === 'draf' ? 0 : p.status === 'disetujui' ? langkah.length - 1 : 1 + Math.max(idx, 0)
  const dilewati = new Set(p.riwayat.filter((e) => e.aksi === 'dilewati' && e.tahap).map((e) => e.tahap))
  for (const e of p.riwayat) if (e.tahap && e.aksi !== 'dilewati') dilewati.delete(e.tahap)
  return (
    <ol className="mb-6 flex flex-wrap gap-2" aria-label={t("Langkah proposal")}>
      {langkah.map((n, i) => {
        const now = i === aktif
        const tahap = i >= 1 && i <= stepTahap.length ? stepTahap[i - 1] : null
        const skipped = tahap !== null && dilewati.has(tahap) && i < aktif
        const done = i < aktif && !skipped
        const revisi = now && p.status === 'revisi'
        const ditolak = now && p.status === 'ditolak'
        return (
          <li
            key={n}
            aria-current={now ? 'step' : undefined}
            className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 text-sm font-bold ${now ? 'border-brand-blue bg-[#e8eefb]' : 'border-edge bg-surface'} ${skipped ? 'opacity-45' : ''}`}
          >
            <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs text-white ${revisi || ditolak ? 'bg-brand-red' : now || done ? 'bg-brand-blue' : 'bg-[#9aa1b0]'}`}>
              {done ? '✓' : i + 1}
            </span>
            <span>
              {t(n)}
              {revisi && <span className="ml-1.5 text-xs text-[#a3162b]">{t("revisi")}</span>}
              {ditolak && <span className="ml-1.5 text-xs text-[#a3162b]">{t("ditolak")}</span>}
              {skipped && <span className="ml-1.5 text-xs font-semibold text-fg-muted">{t("dilewati")}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

export default function ProposalDetailPage() {
  const { t } = useBahasa()
  const { id } = useParams()
  const { user } = useAuth()
  const [p, setP] = useState<ProposalDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [catatan, setCatatan] = useState('')
  const [edit, setEdit] = useState<{
    namaKegiatan: string
    jenis: JenisProposal
    tanggalPelaksanaan: string
    penanggungJawab: string
    deskripsi: string
  }>({
    namaKegiatan: '',
    jenis: 'kegiatan_lain',
    tanggalPelaksanaan: '',
    penanggungJawab: '',
    deskripsi: '',
  })
  const [file, setFile] = useState<File | null>(null)

  const load = useCallback(async () => {
    const r = await api<ProposalDetail>(`/proposals/${id}`)
    if (r.ok) {
      setP(r.data)
      setEdit({
        namaKegiatan: r.data.namaKegiatan,
        jenis: r.data.jenis ?? 'kegiatan_lain',
        tanggalPelaksanaan: r.data.tanggalPelaksanaan,
        penanggungJawab: r.data.penanggungJawab,
        deskripsi: r.data.deskripsi,
      })
      setError('')
    } else setError(r.data.error ?? t('Proposal tidak bisa dimuat.'))
    setLoading(false)
  }, [id])

  useEffect(() => {
    void load()
  }, [load])

  if (loading) return <p className="text-fg-muted">{t("Memuat...")}</p>
  if (!p)
    return (
      <>
        <ErrorBox>{error && t(error)}</ErrorBox>
        <Link to="/dashboard" className="mt-4 inline-block font-bold text-brand-blue">
          {t('Kembali')}
        </Link>
      </>
    )

  const kembali = `/dashboard/${user?.role ?? ''}`

  async function run(fn: () => Promise<string | void>, ok: string) {
    setBusy(true)
    setError('')
    setNotice('')
    const err = await fn()
    setBusy(false)
    if (err) return setError(err)
    setNotice(ok)
    setFile(null)
    setCatatan('')
    await load()
  }

  const simpan = async () => {
    const r = await api<Proposal>(`/proposals/${p.id}`, { method: 'PATCH', body: edit })
    if (!r.ok) return r.data.error ?? 'Perubahan gagal disimpan.'
    if (file) {
      const up = await uploadBerkas(p.id, file)
      if (!up.ok) return up.error
    }
  }
  const kirim = async () => {
    const err = await simpan()
    if (err) return err
    const r = await api<Proposal>(`/proposals/${p.id}/kirim`, { method: 'POST' })
    if (!r.ok) return r.data.error ?? 'Proposal gagal dikirim.'
  }
  const putuskan = (setuju: boolean, tolakPermanen = false) => async () => {
    const r = await api<Proposal>(`/proposals/${p.id}/keputusan`, {
      body: { setuju, catatan, ...(tolakPermanen ? { tolakPermanen: true } : {}) },
    })
    if (!r.ok) return r.data.error ?? 'Keputusan gagal disimpan.'
  }

  const info = statusInfo[p.status]
  const editable = p.bisaDiubah && user?.role === 'pengurus'
  const periksa = p.giliranSaya === true
  const labelTahap = p.tahapLabel ?? 'Pembimbing'
  const adalahKaprodi = p.tahap === 'kaprodi' || user?.role === 'kaprodi'

  return (
    <>
      <Link to={kembali} className="mb-4 inline-flex min-h-11 items-center font-bold text-brand-blue no-underline">
        {t('← Kembali ke daftar')}
      </Link>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-[34px] font-extrabold tracking-tight">{p.namaKegiatan}</h1>
        <Chip tone={info.tone}>{info.label}</Chip>
        {p.status === 'menunggu' && (p.menungguHari ?? 0) > 0 && (
          <Chip tone={p.terlambat ? 'red' : 'gray'}>
            {t('Menunggu')}{' '}{p.menungguHari}{' '}{t('hari di')}{' '}{p.tahapLabel}
          </Chip>
        )}
      </div>
      <Stepper p={p} />
      {error && (
        <div className="mb-4">
          <ErrorBox>{error && t(error)}</ErrorBox>
        </div>
      )}
      {notice && (
        <p role="status" className="mb-4 rounded-xl bg-[#e4f4ea] px-4 py-3 text-sm font-semibold text-[#14532d]">
          {notice}
        </p>
      )}

      {(p.status === 'revisi' || p.status === 'ditolak') && p.catatan && (
        <div className="mb-6 rounded-xl border-l-[6px] border-brand-red bg-[#fdecef] p-4">
          <div className="text-[13px] font-bold text-[#a3162b]">
            {p.status === 'ditolak' ? `${t('Ditolak permanen oleh')} ${labelTahap}` : `${t('Catatan')} ${labelTahap}`}
          </div>
          <p className="mt-1 whitespace-pre-wrap">{p.catatan}</p>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-6">
          <Card>
            <h2 className="mb-4 text-lg font-bold">{t("Data kegiatan")}</h2>
            {editable ? (
              <div className="flex flex-col gap-4">
                <Field id="e-nama" label={t("Nama kegiatan")} value={edit.namaKegiatan} onChange={(e) => setEdit({ ...edit, namaKegiatan: e.target.value })} />
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="e-jenis" className="text-[13px] font-bold">
                    {t('Jenis kegiatan')}
                  </label>
                  <select
                    id="e-jenis"
                    value={edit.jenis}
                    onChange={(e) => setEdit({ ...edit, jenis: e.target.value as JenisProposal })}
                    className="min-h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-sm"
                  >
                    <option value="kegiatan_lain">{jenisProposalLabel.kegiatan_lain}</option>
                    <option value="workshop_seminar">{jenisProposalLabel.workshop_seminar}</option>
                  </select>
                </div>
                <Field
                  id="e-tgl"
                  type="date"
                  label={t("Tanggal pelaksanaan")}
                  min={tanggalPalingAwal()}
                  value={edit.tanggalPelaksanaan}
                  onChange={(e) => setEdit({ ...edit, tanggalPelaksanaan: e.target.value })}
                  hint={`Paling awal ${tanggalPalingAwal()}.`}
                />
                <Field id="e-pj" label={t("Penanggung jawab")} value={edit.penanggungJawab} onChange={(e) => setEdit({ ...edit, penanggungJawab: e.target.value })} />
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="e-desk" className="text-[13px] font-bold">
                    {t('Deskripsi singkat')}
                  </label>
                  <textarea
                    id="e-desk"
                    rows={3}
                    value={edit.deskripsi}
                    onChange={(e) => setEdit({ ...edit, deskripsi: e.target.value })}
                    className="rounded-[10px] border border-[#9aa1b0] px-3.5 py-3 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
                  />
                </div>
              </div>
            ) : (
              <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
                {[
                  ['Jenis kegiatan', jenisProposalLabel[p.jenis ?? 'kegiatan_lain']],
                  ['Bidang', p.bidang],
                  ['Tanggal pelaksanaan', fmtTanggal(p.tanggalPelaksanaan)],
                  ['Penanggung jawab', p.penanggungJawab],
                  ['Diajukan oleh', p.pengusulNama ?? '-'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-xs font-bold text-fg-muted">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
                {p.deskripsi && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-bold text-fg-muted">{t("Deskripsi")}</dt>
                    <dd className="whitespace-pre-wrap">{p.deskripsi}</dd>
                  </div>
                )}
              </dl>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-bold">{t("Berkas proposal")}</h2>
            {p.berkasNama ? (
              <a href={`/api/proposals/${p.id}/berkas`} className="inline-flex min-h-11 items-center font-bold text-brand-blue">
                {t('Unduh')}{' '}{p.berkasNama}
              </a>
            ) : (
              <p className="text-fg-muted">{t("Belum ada berkas.")}</p>
            )}
            {editable && (
              <div className="mt-3 flex flex-col gap-1.5">
                <label htmlFor="e-file" className="text-[13px] font-bold">
                  {p.berkasNama ? t('Ganti berkas') : t('Unggah berkas')}
                </label>
                <input id="e-file" type="file" accept=".pdf,.docx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm" />
                <span className="text-xs text-fg-muted">{t("PDF atau DOCX, maksimal 10 MB.")}</span>
              </div>
            )}
          </Card>

          {periksa && (
            <Card>
              <h2 className="mb-3 text-lg font-bold">{t('Pemeriksaan')}{' '}{labelTahap}</h2>
              <label htmlFor="catatan" className="text-[13px] font-bold">
                {t('Catatan (wajib bila dikembalikan atau ditolak)')}
              </label>
              <textarea
                id="catatan"
                rows={4}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                className="mt-1.5 w-full rounded-[10px] border border-[#9aa1b0] px-3.5 py-3 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
              />
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    run(
                      putuskan(true, false),
                      p.tahap === 'kaprodi' || p.tahap === 'pembina' || !p.tahap
                        ? 'Proposal disetujui.'
                        : 'Proposal disetujui dan diteruskan ke tahap berikutnya.',
                    )
                  }
                  className="min-h-12 cursor-pointer rounded-xl bg-[#14532d] px-6 font-bold text-white disabled:opacity-60"
                >
                  {t('Setujui')}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(putuskan(false, false), 'Proposal dikembalikan untuk revisi.')}
                  className="min-h-12 cursor-pointer rounded-xl border-2 border-[#a3162b] bg-surface px-6 font-bold text-[#a3162b] disabled:opacity-60"
                >
                  {t('Kembalikan')}
                </button>
                {adalahKaprodi && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => run(putuskan(false, true), 'Proposal ditolak permanen.')}
                    className="min-h-12 cursor-pointer rounded-xl bg-[#a3162b] px-6 font-bold text-white disabled:opacity-60"
                  >
                    {t('Tolak permanen')}
                  </button>
                )}
              </div>
            </Card>
          )}

          {editable && (
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => run(kirim, p.status === 'revisi' ? 'Proposal diajukan kembali.' : 'Proposal dikirim untuk diperiksa.')}
                className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60"
              >
                {p.status === 'revisi' ? t('Ajukan kembali') : t('Kirim untuk diperiksa')}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => run(simpan, 'Perubahan disimpan.')}
                className="min-h-12 cursor-pointer rounded-xl border-2 border-ink bg-surface px-6 font-bold text-fg disabled:opacity-60"
              >
                {t('Simpan perubahan')}
              </button>
            </div>
          )}

          {p.status === 'disetujui' && (
            <Link to={`/dashboard/proposal/${p.id}/pengesahan`} className="flex min-h-12 w-fit items-center rounded-xl bg-brand-blue px-6 font-bold text-white no-underline">
              {t('Buka lembar pengesahan')}
            </Link>
          )}
        </div>

        <Card className="h-fit">
          <h2 className="mb-3 text-lg font-bold">{t("Riwayat")}</h2>
          <ol className="flex flex-col gap-3">
            {[...p.riwayat].reverse().map((e) => (
              <li key={e.id} className="border-l-2 border-edge pl-3 text-sm">
                <div className="font-bold">
                  {t(aksiLabel[e.aksi])}
                  {e.tahap && ['dikembalikan', 'diteruskan', 'dilewati', 'disetujui', 'divalidasi', 'ditolak_permanen'].includes(e.aksi) && (
                    <span className="font-semibold text-fg-muted"> · {t(tahapNama[e.tahap])}</span>
                  )}
                </div>
                <div className="text-xs text-fg-muted">
                  {e.aktor} · {fmtWaktu(e.waktu)}
                </div>
                {e.catatan && e.aksi !== 'berkas_diganti' && <p className="mt-1 whitespace-pre-wrap text-[13px]">{e.catatan}</p>}
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </>
  )
}
