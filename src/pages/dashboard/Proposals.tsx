import { useCallback, useEffect, useState } from 'react'
import { eAdminUser } from '../../lib/types'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ErrorBox } from '../../components/auth/ui'
import ProposalList from '../../components/dashboard/ProposalList'
import DashboardKetum from '../../components/dashboard/DashboardKetum'
import { Card, Chip, PageTitle, Stat } from '../../components/dashboard/bits'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import type { Pemantauan } from '../../lib/beritaAcara'
import { fmtTanggal, statusInfo, type TemplatePengesahan } from '../../lib/proposals'
import { useApi } from '../../lib/useApi'
import { useProposals } from '../../lib/useProposals'
import ProposalForm from './ProposalForm'
import { useBahasa } from '../../lib/bahasa'

function KartuTemplatePengesahan() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const [tpl, setTpl] = useState<TemplatePengesahan | null>(null)
  const [busy, setBusy] = useState(false)
  const [pesan, setPesan] = useState('')
  const [err, setErr] = useState('')
  const bolehUnggah = user?.jabatan === 'sekum' || eAdminUser(user?.role)

  const muat = useCallback(async () => {
    const r = await api<TemplatePengesahan>('/proposals/template-pengesahan')
    if (r.ok) setTpl(r.data)
  }, [])

  useEffect(() => {
    void muat()
  }, [muat])

  async function unggah(file: File | null) {
    if (!file) return
    setBusy(true)
    setErr('')
    setPesan('')
    try {
      const res = await fetch('/api/proposals/template-pengesahan', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent(file.name) },
        body: file,
      })
      const data = (await res.json()) as TemplatePengesahan & { error?: string }
      if (!res.ok) setErr(data.error ?? t("Gagal mengunggah template."))
      else {
        setTpl(data)
        setPesan(t("Template lembar pengesahan resmi berhasil diperbarui."))
      }
    } catch {
      setErr(t("Gagal menghubungi server."))
    }
    setBusy(false)
  }

  return (
    <Card className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold">{t("Template Lembar Pengesahan Resmi (Sekretaris Umum)")}</h2>
          <p className="mt-0.5 text-sm text-fg-muted">
            {tpl?.berkasNama
              ? `${t("Tersedia:")} ${tpl.berkasNama}${tpl.diunggahOleh ? ` (${t("diunggah oleh")} ${tpl.diunggahOleh})` : ''}`
              : t("Belum ada template lembar pengesahan yang diunggah oleh Sekretaris Umum.")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {tpl?.berkasNama && (
            <a
              href="/api/proposals/template-pengesahan/unduh"
              className="inline-flex min-h-10 items-center rounded-xl border-2 border-brand-blue bg-surface px-4 text-sm font-bold text-brand-blue no-underline"
            >
              {t("Unduh template pengesahan")}
            </a>
          )}
          {bolehUnggah && (
            <label className="inline-flex min-h-10 cursor-pointer items-center rounded-xl bg-brand-blue px-4 text-sm font-bold text-white">
              {busy ? t("Mengunggah...") : tpl?.berkasNama ? t("Ganti template") : t("Unggah template")}
              <input
                type="file"
                accept=".pdf,.docx"
                disabled={busy}
                onChange={(e) => void unggah(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
          )}
        </div>
      </div>
      {err && <div className="mt-3"><ErrorBox>{err && t(err)}</ErrorBox></div>}
      {pesan && <p className="mt-3 text-sm font-semibold text-[#14532d]">{pesan && t(pesan)}</p>}
    </Card>
  )
}

export function Pengurus() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { items, loading, error } = useProposals()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Pengajuan Proposal")} text={t("Ajukan proposal paling lambat satu bulan sebelum kegiatan dilaksanakan.")} />
        <button type="button" onClick={() => setOpen(true)} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          {t("Ajukan proposal baru")}
        </button>
      </div>
      {user?.jabatan === 'ketum' && <DashboardKetum />}
      <KartuTemplatePengesahan />
      <ProposalList
        title={t("Proposal saya dan bidang saya")}
        items={items}
        loading={loading}
        error={error}
        empty={t("Belum ada proposal. Klik “Ajukan proposal baru” untuk memulai.")}
        actionLabel={(p) => (p.status === 'draf' ? t("Lanjutkan") : p.status === 'revisi' ? t("Revisi") : t("Lihat"))}
      />
      {open && <ProposalForm onClose={() => setOpen(false)} onSaved={(id) => navigate(`/dashboard/proposal/${id}`)} />}
    </>
  )
}

export function Pembina() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const { items, loading, error } = useProposals()
  const [tab, setTab] = useState<'giliran' | 'semua'>('giliran')
  if (user?.role === 'pengurus' && !user.jabatan) return <Navigate to="/dashboard/pengurus" replace />
  const giliran = items.filter((p) => p.giliranSaya)
  const shown = tab === 'giliran' ? [...giliran].sort((a, b) => (b.menungguHari ?? 0) - (a.menungguHari ?? 0)) : items.filter((p) => p.status !== 'draf')
  return (
    <>
      <PageTitle
        title={t("Antrean Pemeriksaan")}
        text={t("Periksa proposal yang sampai ke tahap kamu, beri catatan, lalu setujui atau kembalikan. Urutan pemeriksaan: Sekretaris Umum, Bendahara, Ketua Umum, Pembina, lalu Kaprodi.")}
      />
      {user?.jabatan === 'sekum' && <KartuTemplatePengesahan />}
      <div className="mb-4 flex gap-2" role="tablist" aria-label={t("Filter proposal")}>
        {(['giliran', 'semua'] as const).map((k) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`min-h-11 cursor-pointer rounded-full border px-5 text-sm font-bold ${tab === k ? 'border-brand-blue bg-[#e8eefb] text-[#1e3a8a]' : 'border-edge bg-surface text-fg'}`}
          >
            {k === 'giliran' ? `${t("Giliran saya")} (${giliran.length})` : t("Semua")}
          </button>
        ))}
      </div>
      <ProposalList
        title={tab === 'giliran' ? t("Menunggu pemeriksaan kamu") : t("Semua proposal yang sudah dikirim")}
        items={shown}
        loading={loading}
        error={error}
        empty={tab === 'giliran' ? t("Tidak ada proposal yang menunggu kamu.") : t("Belum ada proposal yang dikirim.")}
        actionLabel={(p) => (p.giliranSaya ? t("Periksa") : t("Lihat"))}
      />
    </>
  )
}

const baTone = { lengkap: 'green', kurang: 'red', nanti: 'gray' } as const
const baLabel = { lengkap: 'Lengkap', kurang: 'Perlu dilengkapi', nanti: 'Belum waktunya' } as const
const kegLabel = { terlaksana: 'Terlaksana', terjadwal: 'Terjadwal', belum: 'Belum dijadwalkan' } as const
// Label di atas disimpan berbahasa Indonesia; diterjemahkan saat dirender lewat t().
const kegTone = { terlaksana: 'green', terjadwal: 'blue', belum: 'gray' } as const

export function Kaprodi() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<Pemantauan[]>('/berita-acara/pemantauan')
  const { items: daftarProposal } = useProposals()
  const rows = data ?? []
  const giliranKaprodi = daftarProposal.filter((p) => p.giliranSaya)
  const n = (f: (r: Pemantauan) => boolean) => rows.filter(f).length
  return (
    <>
      <PageTitle
        title={t("Pemantauan & Validasi Program Kerja")}
        text={t("Pantau perkembangan proposal dan kegiatan HMSI, serta berikan validasi akhir setelah proposal disetujui Pembina.")}
      />
      <div className="mb-6 flex flex-wrap gap-4">
        <Stat label={t("Menunggu pemeriksaan")} value={n((r) => r.proposal === 'menunggu')} note={t("Dalam pemeriksaan berjenjang")} color="#1e40af" />
        <Stat label={t("Perlu revisi")} value={n((r) => r.proposal === 'revisi')} note={t("Dikembalikan ke pengurus")} color="#d7263d" />
        <Stat label={t("Disetujui")} value={n((r) => r.proposal === 'disetujui')} note={t("Siap atau sudah dilaksanakan")} color="#0e1116" />
        <Stat label={t("Berita acara kurang")} value={n((r) => r.ba === 'kurang')} note={t("Kegiatan lewat, belum lengkap")} color="#7a5b00" />
      </div>

      {giliranKaprodi.length > 0 && (
        <div className="mb-6">
          <ProposalList
            title={`${t("Menunggu validasi akhir Kaprodi")} (${giliranKaprodi.length})`}
            items={giliranKaprodi}
            loading={false}
            error=""
            empty=""
            actionLabel={() => t("Validasi")}
          />
        </div>
      )}

      <Card>
        <h2 className="mb-3 text-lg font-bold">{t("Program kerja menurut jadwal")}</h2>
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        {loading ? (
          <p className="py-4 text-fg-muted">{t("Memuat...")}</p>
        ) : !rows.length ? (
          <p className="py-4 text-fg-muted">{t("Belum ada proposal yang dikirim.")}</p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-180 border-collapse text-sm">
              <caption className="sr-only">{t("Program kerja menurut jadwal")}</caption>
              <thead>
                <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                  <th scope="col" className="p-3 font-semibold">{t("Kegiatan")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Bidang")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Pelaksanaan")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Proposal")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Kegiatan")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Berita acara")}</th>
                  <th scope="col" className="p-3"><span className="sr-only">{t("Aksi")}</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.proposalId} className="border-t border-[#f1f2f5]">
                    <td className="p-3 font-bold">{r.namaKegiatan}</td>
                    <td className="p-3">{t(r.bidang)}</td>
                    <td className="whitespace-nowrap p-3">{fmtTanggal(r.tanggal)}</td>
                    <td className="p-3"><Chip tone={statusInfo[r.proposal].tone}>{t(statusInfo[r.proposal].label)}</Chip></td>
                    <td className="p-3"><Chip tone={kegTone[r.kegiatan]}>{t(kegLabel[r.kegiatan])}</Chip></td>
                    <td className="p-3"><Chip tone={baTone[r.ba]}>{t(baLabel[r.ba])}</Chip></td>
                    <td className="p-3 text-right">
                      <Link to={`/dashboard/proposal/${r.proposalId}`} className="inline-flex min-h-11 items-center font-bold text-brand-blue no-underline">
                        {t("Lihat")}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
