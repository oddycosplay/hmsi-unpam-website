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

function KartuTemplatePengesahan() {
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
      if (!res.ok) setErr(data.error ?? 'Gagal mengunggah template.')
      else {
        setTpl(data)
        setPesan('Template lembar pengesahan resmi berhasil diperbarui.')
      }
    } catch {
      setErr('Gagal menghubungi server.')
    }
    setBusy(false)
  }

  return (
    <Card className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold">Template Lembar Pengesahan Resmi (Sekretaris Umum)</h2>
          <p className="mt-0.5 text-sm text-muted">
            {tpl?.berkasNama
              ? `Tersedia: ${tpl.berkasNama}${tpl.diunggahOleh ? ` (diunggah oleh ${tpl.diunggahOleh})` : ''}`
              : 'Belum ada template lembar pengesahan yang diunggah oleh Sekretaris Umum.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {tpl?.berkasNama && (
            <a
              href="/api/proposals/template-pengesahan/unduh"
              className="inline-flex min-h-10 items-center rounded-xl border-2 border-brand-blue bg-white px-4 text-sm font-bold text-brand-blue no-underline"
            >
              Unduh template pengesahan
            </a>
          )}
          {bolehUnggah && (
            <label className="inline-flex min-h-10 cursor-pointer items-center rounded-xl bg-brand-blue px-4 text-sm font-bold text-white">
              {busy ? 'Mengunggah...' : tpl?.berkasNama ? 'Ganti template' : 'Unggah template'}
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
      {err && <div className="mt-3"><ErrorBox>{err}</ErrorBox></div>}
      {pesan && <p className="mt-3 text-sm font-semibold text-[#14532d]">{pesan}</p>}
    </Card>
  )
}

export function Pengurus() {
  const { user } = useAuth()
  const { items, loading, error } = useProposals()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title="Pengajuan Proposal" text="Ajukan proposal paling lambat satu bulan sebelum kegiatan dilaksanakan." />
        <button type="button" onClick={() => setOpen(true)} className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white">
          Ajukan proposal baru
        </button>
      </div>
      {user?.jabatan === 'ketum' && <DashboardKetum />}
      <KartuTemplatePengesahan />
      <ProposalList
        title="Proposal saya dan bidang saya"
        items={items}
        loading={loading}
        error={error}
        empty="Belum ada proposal. Klik “Ajukan proposal baru” untuk memulai."
        actionLabel={(p) => (p.status === 'draf' ? 'Lanjutkan' : p.status === 'revisi' ? 'Revisi' : 'Lihat')}
      />
      {open && <ProposalForm onClose={() => setOpen(false)} onSaved={(id) => navigate(`/dashboard/proposal/${id}`)} />}
    </>
  )
}

export function Pembina() {
  const { user } = useAuth()
  const { items, loading, error } = useProposals()
  const [tab, setTab] = useState<'giliran' | 'semua'>('giliran')
  if (user?.role === 'pengurus' && !user.jabatan) return <Navigate to="/dashboard/pengurus" replace />
  const giliran = items.filter((p) => p.giliranSaya)
  const shown = tab === 'giliran' ? [...giliran].sort((a, b) => (b.menungguHari ?? 0) - (a.menungguHari ?? 0)) : items.filter((p) => p.status !== 'draf')
  return (
    <>
      <PageTitle
        title="Antrean Pemeriksaan"
        text="Periksa proposal yang sampai ke tahap kamu, beri catatan, lalu setujui atau kembalikan. Urutan pemeriksaan: Sekretaris Umum, Bendahara, Ketua Umum, Pembina, lalu Kaprodi."
      />
      {user?.jabatan === 'sekum' && <KartuTemplatePengesahan />}
      <div className="mb-4 flex gap-2" role="tablist" aria-label="Filter proposal">
        {(['giliran', 'semua'] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`min-h-11 cursor-pointer rounded-full border px-5 text-sm font-bold ${tab === t ? 'border-brand-blue bg-[#e8eefb] text-[#1e3a8a]' : 'border-line bg-white text-ink'}`}
          >
            {t === 'giliran' ? `Giliran saya (${giliran.length})` : 'Semua'}
          </button>
        ))}
      </div>
      <ProposalList
        title={tab === 'giliran' ? 'Menunggu pemeriksaan kamu' : 'Semua proposal yang sudah dikirim'}
        items={shown}
        loading={loading}
        error={error}
        empty={tab === 'giliran' ? 'Tidak ada proposal yang menunggu kamu.' : 'Belum ada proposal yang dikirim.'}
        actionLabel={(p) => (p.giliranSaya ? 'Periksa' : 'Lihat')}
      />
    </>
  )
}

const baTone = { lengkap: 'green', kurang: 'red', nanti: 'gray' } as const
const baLabel = { lengkap: 'Lengkap', kurang: 'Perlu dilengkapi', nanti: 'Belum waktunya' } as const
const kegLabel = { terlaksana: 'Terlaksana', terjadwal: 'Terjadwal', belum: 'Belum dijadwalkan' } as const
const kegTone = { terlaksana: 'green', terjadwal: 'blue', belum: 'gray' } as const

export function Kaprodi() {
  const { data, loading, error } = useApi<Pemantauan[]>('/berita-acara/pemantauan')
  const { items: daftarProposal } = useProposals()
  const rows = data ?? []
  const giliranKaprodi = daftarProposal.filter((p) => p.giliranSaya)
  const n = (f: (r: Pemantauan) => boolean) => rows.filter(f).length
  return (
    <>
      <PageTitle
        title="Pemantauan & Validasi Program Kerja"
        text="Pantau perkembangan proposal dan kegiatan HMSI, serta berikan validasi akhir setelah proposal disetujui Pembina."
      />
      <div className="mb-6 flex flex-wrap gap-4">
        <Stat label="Menunggu pemeriksaan" value={n((r) => r.proposal === 'menunggu')} note="Dalam pemeriksaan berjenjang" color="#1e40af" />
        <Stat label="Perlu revisi" value={n((r) => r.proposal === 'revisi')} note="Dikembalikan ke pengurus" color="#d7263d" />
        <Stat label="Disetujui" value={n((r) => r.proposal === 'disetujui')} note="Siap atau sudah dilaksanakan" color="#0e1116" />
        <Stat label="Berita acara kurang" value={n((r) => r.ba === 'kurang')} note="Kegiatan lewat, belum lengkap" color="#7a5b00" />
      </div>

      {giliranKaprodi.length > 0 && (
        <div className="mb-6">
          <ProposalList
            title={`Menunggu validasi akhir Kaprodi (${giliranKaprodi.length})`}
            items={giliranKaprodi}
            loading={false}
            error=""
            empty=""
            actionLabel={() => 'Validasi'}
          />
        </div>
      )}

      <Card>
        <h2 className="mb-3 text-lg font-bold">Program kerja menurut jadwal</h2>
        {error && <ErrorBox>{error}</ErrorBox>}
        {loading ? (
          <p className="py-4 text-muted">Memuat...</p>
        ) : !rows.length ? (
          <p className="py-4 text-muted">Belum ada proposal yang dikirim.</p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-180 border-collapse text-sm">
              <caption className="sr-only">Program kerja menurut jadwal</caption>
              <thead>
                <tr className="bg-soft text-left text-[13px] text-muted">
                  <th scope="col" className="p-3 font-semibold">Kegiatan</th>
                  <th scope="col" className="p-3 font-semibold">Bidang</th>
                  <th scope="col" className="p-3 font-semibold">Pelaksanaan</th>
                  <th scope="col" className="p-3 font-semibold">Proposal</th>
                  <th scope="col" className="p-3 font-semibold">Kegiatan</th>
                  <th scope="col" className="p-3 font-semibold">Berita acara</th>
                  <th scope="col" className="p-3"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.proposalId} className="border-t border-[#f1f2f5]">
                    <td className="p-3 font-bold">{r.namaKegiatan}</td>
                    <td className="p-3">{r.bidang}</td>
                    <td className="whitespace-nowrap p-3">{fmtTanggal(r.tanggal)}</td>
                    <td className="p-3"><Chip tone={statusInfo[r.proposal].tone}>{statusInfo[r.proposal].label}</Chip></td>
                    <td className="p-3"><Chip tone={kegTone[r.kegiatan]}>{kegLabel[r.kegiatan]}</Chip></td>
                    <td className="p-3"><Chip tone={baTone[r.ba]}>{baLabel[r.ba]}</Chip></td>
                    <td className="p-3 text-right">
                      <Link to={`/dashboard/proposal/${r.proposalId}`} className="inline-flex min-h-11 items-center font-bold text-brand-blue no-underline">
                        Lihat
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
