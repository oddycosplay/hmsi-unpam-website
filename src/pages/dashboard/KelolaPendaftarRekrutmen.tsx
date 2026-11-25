import { useBahasa } from '../../lib/bahasa'
import { useEffect, useState } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox } from '../../components/auth/ui'
import { Card, Chip, PageTitle, Stat } from '../../components/dashboard/bits'
import { Modal, Select, Textarea } from '../../components/dashboard/forms'
import { api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { fmtTanggal } from '../../lib/proposals'
import { statusSeleksiLabel, statusSeleksiTone, type DaftarPendaftar, type Pendaftar, type StatusBerkas, type StatusSeleksi } from '../../lib/rekrutmen'
import { adalahPanelWawancara, normKodeBidang } from '../../lib/types'

const input = 'h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'

function Periksa({ item, onClose, onSaved }: { item: Pendaftar; onClose: () => void; onSaved: (pesan?: string) => void }) {
  const { t } = useBahasa()
  const { user } = useAuth()
  const [status, setStatus] = useState<StatusSeleksi>(item.status)
  const [catatan, setCatatan] = useState(item.catatan)
  const [cekCv, setCekCv] = useState(Boolean(item.cekCv))
  const [cekPortofolio, setCekPortofolio] = useState(Boolean(item.cekPortofolio))
  const [cekSks, setCekSks] = useState(Boolean(item.cekSks))
  const [statusBerkas, setStatusBerkas] = useState<StatusBerkas>(item.statusBerkas ?? 'menunggu')
  const [catatanBerkas, setCatatanBerkas] = useState(item.catatanBerkas ?? '')
  const [catatanWawancara, setCatatanWawancara] = useState(item.catatanWawancara ?? '')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const bolehPeriksaBerkas =
    eAdminUser(user?.role) || (user?.role === 'pengurus' && ['PAO', 'HUMINKOM'].includes(normKodeBidang(user.bidang)))
  const bolehWawancara = adalahPanelWawancara(user)

  async function simpan() {
    setBusy(true)
    setError('')
    const r = await api(`/kelola/rekrutmen/pendaftar/${item.id}`, { method: 'PATCH', body: { status, catatan } })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Perubahan gagal disimpan.'))
    onSaved('Status seleksi disimpan.')
  }

  async function simpanBerkas(keputusanBerkas: StatusBerkas) {
    setBusy(true)
    setError('')
    const r = await api(`/kelola/rekrutmen/pendaftar/${item.id}/berkas`, {
      method: 'POST',
      body: {
        cekCv,
        cekPortofolio,
        cekSks,
        statusBerkas: keputusanBerkas,
        catatanBerkas,
      },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Hasil pemeriksaan berkas gagal disimpan.'))
    setStatusBerkas(keputusanBerkas)
    onSaved(`Pemeriksaan berkas (${keputusanBerkas}) disimpan.`)
  }

  async function simpanWawancara(keputusan: 'terima' | 'tolak') {
    setBusy(true)
    setError('')
    const r = await api(`/kelola/rekrutmen/pendaftar/${item.id}/wawancara`, {
      method: 'POST',
      body: { keputusan, catatan: catatanWawancara },
    })
    setBusy(false)
    if (!r.ok) return setError(r.data.error ?? t('Keputusan wawancara gagal disimpan.'))
    onSaved(`Keputusan wawancara (${keputusan === 'terima' ? 'Diterima' : 'Ditolak'}) disimpan.`)
  }

  return (
    <Modal title={item.nama} onClose={onClose}>
      <div className="flex flex-col gap-4">
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="font-bold">{t("NIM")}</dt>
          <dd>{item.nim}</dd>
          <dt className="font-bold">{t("Email")}</dt>
          <dd className="break-all">{item.email}</dd>
          <dt className="font-bold">{t("Bidang")}</dt>
          <dd>{item.bidang || '-'}</dd>
          <dt className="font-bold">{t("Mendaftar")}</dt>
          <dd>{fmtTanggal(item.createdAt)}</dd>
        </dl>
        <div>
          <strong className="text-[13px]">{t("Alasan bergabung")}</strong>
          <p className="mt-1 whitespace-pre-line rounded-xl bg-subtle p-3 text-sm">{item.alasan}</p>
        </div>

        <div className="rounded-xl border border-edge bg-subtle p-3.5 text-sm">
          <strong className="text-[13px]">{t("Tautan Berkas Pendaftar")}</strong>
          <div className="mt-2 flex flex-wrap gap-2">
            {item.linkGdrive && (
              <a href={item.linkGdrive} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-surface px-3 py-1.5 text-xs font-bold text-brand-blue">
                {t('Folder Google Drive ↗')}
              </a>
            )}
            {item.berkasCv && (
              <a href={item.berkasCv} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-surface px-3 py-1.5 text-xs font-bold text-brand-blue">
                {t('Berkas CV ↗')}
              </a>
            )}
            {item.berkasPortofolio && (
              <a href={item.berkasPortofolio} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-surface px-3 py-1.5 text-xs font-bold text-brand-blue">
                {t('Portofolio ↗')}
              </a>
            )}
            {item.berkasSks && (
              <a href={item.berkasSks} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-surface px-3 py-1.5 text-xs font-bold text-brand-blue">
                {t('Bukti SKS ↗')}
              </a>
            )}
            {!item.linkGdrive && !item.berkasCv && !item.berkasPortofolio && !item.berkasSks && (
              <span className="text-xs text-fg-muted">{t("Belum ada tautan berkas yang dilampirkan.")}</span>
            )}
          </div>
        </div>

        {bolehPeriksaBerkas && (
          <div className="flex flex-col gap-3 rounded-xl border border-edge p-4">
            <div className="flex items-center justify-between">
              <strong className="text-sm">{t("1. Pemeriksaan Kelengkapan Berkas (PAO / Admin)")}</strong>
              <Chip tone={statusBerkas === 'terima' ? 'green' : statusBerkas === 'tolak' || statusBerkas === 'revisi' ? 'red' : 'gray'}>
                {t('Berkas:')}{' '}{statusBerkas}
              </Chip>
            </div>
            <div className="flex flex-wrap gap-4 text-sm">
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={cekCv} onChange={(e) => setCekCv(e.target.checked)} className="h-4 w-4" />
                {t('CV sesuai')}
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={cekPortofolio} onChange={(e) => setCekPortofolio(e.target.checked)} className="h-4 w-4" />
                {t('Portofolio sesuai')}
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input type="checkbox" checked={cekSks} onChange={(e) => setCekSks(e.target.checked)} className="h-4 w-4" />
                {t('Bukti SKS sesuai')}
              </label>
            </div>
            <Textarea
              id="ps-catatan-berkas"
              label={t("Catatan pemeriksaan berkas (tampil ke pendaftar bila minta revisi)")}
              rows={2}
              value={catatanBerkas}
              onChange={(e) => setCatatanBerkas(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void simpanBerkas('terima')}
                className="min-h-10 cursor-pointer rounded-lg bg-[#14532d] px-4 text-xs font-bold text-white"
              >
                {t('Terima berkas (Lanjut Wawancara)')}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void simpanBerkas('revisi')}
                className="min-h-10 cursor-pointer rounded-lg border border-brand-blue bg-surface px-4 text-xs font-bold text-brand-blue"
              >
                {t('Minta revisi berkas')}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void simpanBerkas('tolak')}
                className="min-h-10 cursor-pointer rounded-lg border border-[#a3162b] bg-surface px-4 text-xs font-bold text-[#a3162b]"
              >
                {t('Tolak berkas')}
              </button>
            </div>
          </div>
        )}

        {bolehWawancara && (
          <div className="flex flex-col gap-3 rounded-xl border border-edge p-4">
            <strong className="text-sm">{t("2. Panel Wawancara (Kaprodi, Pembina, Ketum, Ketua Bidang/Wakil Sekretaris Bidang PAO)")}</strong>
            {!!item.panelWawancara?.length && (
              <div className="flex flex-col gap-1.5 rounded-lg bg-subtle p-2.5 text-xs">
                {item.panelWawancara.map((pw, i) => (
                  <div key={i}>
                    <b>{pw.nama}</b> ({pw.peran}): <span className={pw.keputusan === 'terima' ? 'font-bold text-[#14532d]' : 'font-bold text-[#a3162b]'}>{pw.keputusan.toUpperCase()}</span>
                    {pw.catatan ? ` — ${pw.catatan}` : ''}
                  </div>
                ))}
              </div>
            )}
            <Textarea
              id="ps-catatan-wawancara"
              label={t("Catatan hasil wawancara")}
              rows={2}
              value={catatanWawancara}
              onChange={(e) => setCatatanWawancara(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => void simpanWawancara('terima')}
                className="min-h-10 cursor-pointer rounded-lg bg-[#14532d] px-4 text-xs font-bold text-white"
              >
                {t('Terima hasil wawancara (Lulus)')}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => void simpanWawancara('tolak')}
                className="min-h-10 cursor-pointer rounded-lg bg-[#a3162b] px-4 text-xs font-bold text-white"
              >
                {t('Tolak hasil wawancara')}
              </button>
            </div>
          </div>
        )}

        {(user?.role === 'pengurus' || eAdminUser(user?.role)) && (
          <>
            <Select id="ps-status" label={t("Status seleksi")} value={status} onChange={(e) => setStatus(e.target.value as StatusSeleksi)}>
              {(Object.keys(statusSeleksiLabel) as StatusSeleksi[]).map((k) => (
                <option key={k} value={k}>
                  {t(statusSeleksiLabel[k])}
                </option>
              ))}
            </Select>
            <Textarea
              id="ps-catatan"
              label={t("Catatan internal (tidak tampil ke pendaftar)")}
              rows={3}
              maxLength={500}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
            <button
              type="button"
              disabled={busy}
              onClick={simpan}
              className="min-h-12 cursor-pointer rounded-xl bg-brand-blue px-6 font-bold text-white disabled:opacity-60"
            >
              {t('Simpan')}
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}

export default function KelolaPendaftarRekrutmen() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const [q, setQ] = useState('')
  const [bidang, setBidang] = useState('')
  const [status, setStatus] = useState('')
  const [data, setData] = useState<DaftarPendaftar | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [versi, setVersi] = useState(0)
  const [buka, setBuka] = useState<Pendaftar | null>(null)
  const [hapus, setHapus] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  const qs = new URLSearchParams({
    ...(q.trim() ? { q: q.trim() } : {}),
    ...(bidang ? { bidang } : {}),
    ...(status ? { status } : {}),
  }).toString()

  useEffect(() => {
    let batal = false
    const timer = setTimeout(() => {
      void api<DaftarPendaftar>(`/kelola/rekrutmen/pendaftar${qs ? `?${qs}` : ''}`).then((r) => {
        if (batal) return
        setLoading(false)
        if (r.ok) {
          setData(r.data as unknown as DaftarPendaftar)
          setError('')
        } else setError(r.data.error ?? t('Data pendaftar gagal dimuat.'))
      })
    }, 200)
    return () => {
      batal = true
      clearTimeout(timer)
    }
  }, [qs, versi])

  async function hapusItem(id: string) {
    const r = await api(`/kelola/rekrutmen/pendaftar/${id}`, { method: 'DELETE' })
    setHapus(null)
    setMsg(r.ok ? t('Pendaftar dihapus.') : (r.data.error ?? t('Pendaftar gagal dihapus.')))
    if (r.ok) setVersi((v) => v + 1)
  }
  const ps = data?.perStatus
  const total = ps ? Object.values(ps).reduce((a, b) => a + b, 0) : 0
  const bisaHapus = user?.role === 'pengurus' || eAdminUser(user?.role)

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t("Pendaftar Open Recruitment")}
          text={t("Periksa kelengkapan berkas pendaftar (PAO/Admin), laksanakan wawancara (Panel 5 Peran), lalu umumkan hasil.")}
        />
        <a
          href={`/api/kelola/rekrutmen/pendaftar.csv${qs ? `?${qs}` : ''}`}
          className="inline-flex min-h-12 items-center rounded-xl border-2 border-ink bg-surface px-6 font-bold text-fg no-underline"
        >
          {t('Unduh CSV')}
        </a>
      </div>
      {msg && (
        <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg && t(msg)}
        </p>
      )}
      {ps && (
        <div className="mb-6 flex flex-wrap gap-4">
          <Stat label={t("Seluruh pendaftar")} value={total} note="Semua bidang" color="#0e1116" />
          <Stat label={t("Dalam seleksi")} value={ps.baru + ps.screening + ps.wawancara} note="Baru, berkas, wawancara" color="#1e40af" />
          <Stat label={t("Lulus")} value={ps.lulus} note="Menurut keputusan seleksi" color="#1c6b34" />
          <Stat label={t("Tidak lulus")} value={ps.tidak_lulus} note="Menurut keputusan seleksi" color="#a3162b" />
        </div>
      )}
      {!!data?.bidang.length && (
        <Card className="mb-6">
          <h2 className="mb-3 text-lg font-bold">{t("Per bidang")}</h2>
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-120 border-collapse text-sm">
              <caption className="sr-only">{t("Jumlah pendaftar dan lulus per bidang")}</caption>
              <thead>
                <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                  <th scope="col" className="p-3 font-semibold">{t("Bidang")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Pendaftar")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Lulus")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Kuota")}</th>
                </tr>
              </thead>
              <tbody>
                {data.bidang.map((b) => (
                  <tr key={b.id} className="border-t border-[#f1f2f5]">
                    <td className="p-3 font-bold">{b.nama}</td>
                    <td className="p-3">{b.total}</td>
                    <td className="p-3">
                      {b.lulus}
                      {b.kuota != null && b.lulus > b.kuota ? (
                        <>
                          {' '}
                          <Chip tone="red">{t("Melebihi kuota")}</Chip>
                        </>
                      ) : null}
                    </td>
                    <td className="p-3">{b.kuota ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      <Card>
        <div className="mb-4 grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pr-q" className="text-[13px] font-bold">
              {t('Cari nama, NIM, atau email')}
            </label>
            <input id="pr-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} className={input} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pr-b" className="text-[13px] font-bold">
              {t('Bidang')}
            </label>
            <select id="pr-b" value={bidang} onChange={(e) => setBidang(e.target.value)} className={input}>
              <option value="">{t("Semua bidang")}</option>
              {(data?.bidang ?? []).map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nama}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="pr-s" className="text-[13px] font-bold">
              {t('Status')}
            </label>
            <select id="pr-s" value={status} onChange={(e) => setStatus(e.target.value)} className={input}>
              <option value="">{t("Semua status")}</option>
              {(Object.keys(statusSeleksiLabel) as StatusSeleksi[]).map((k) => (
                <option key={k} value={k}>
                  {t(statusSeleksiLabel[k])}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && <ErrorBox>{error && t(error)}</ErrorBox>}
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : !data?.items.length ? (
          <p className="py-4 text-fg-muted">{qs ? t('Tidak ada pendaftar yang cocok.') : t('Belum ada pendaftar.')}</p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-180 border-collapse text-sm">
              <caption className="sr-only">{t("Daftar pendaftar Open Recruitment")}</caption>
              <thead>
                <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                  <th scope="col" className="p-3 font-semibold">{t("Pendaftar")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Bidang")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Berkas")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Mendaftar")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Status")}</th>
                  <th scope="col" className="p-3"><span className="sr-only">{t("Aksi")}</span></th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p.id} className="border-t border-[#f1f2f5]">
                    <td className="p-3">
                      <strong>{p.nama}</strong>
                      <br />
                      <span className="text-xs text-fg-muted">
                        {p.nim} · {p.email}
                      </span>
                    </td>
                    <td className="p-3">{p.bidang || '-'}</td>
                    <td className="p-3">
                      <Chip tone={p.statusBerkas === 'terima' ? 'green' : p.statusBerkas === 'revisi' || p.statusBerkas === 'tolak' ? 'red' : 'gray'}>
                        {p.statusBerkas ?? t('menunggu')}
                      </Chip>
                    </td>
                    <td className="whitespace-nowrap p-3">{fmtTanggal(p.createdAt)}</td>
                    <td className="p-3">
                      <Chip tone={statusSeleksiTone[p.status]}>{t(statusSeleksiLabel[p.status])}</Chip>
                    </td>
                    <td className="whitespace-nowrap p-3 text-right">
                      {hapus === p.id ? (
                        <span className="inline-flex gap-2">
                          <button type="button" onClick={() => hapusItem(p.id)} className="min-h-11 cursor-pointer rounded-lg bg-[#a3162b] px-3 font-bold text-white">
                            {t('Ya, hapus')}
                          </button>
                          <button type="button" onClick={() => setHapus(null)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-3 font-bold">
                            {t('Batal')}
                          </button>
                        </span>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setBuka(p)}
                            className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 font-bold text-brand-blue"
                          >
                            {t('Periksa')}
                          </button>{' '}
                          {bisaHapus && (
                            <button
                              type="button"
                              onClick={() => setHapus(p.id)}
                              className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 font-bold text-[#a3162b]"
                            >
                              {t('Hapus')}
                            </button>
                          )}
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      {buka && (
        <Periksa
          item={buka}
          onClose={() => setBuka(null)}
          onSaved={(pesan) => {
            setBuka(null)
            setMsg(pesan ?? t('Status seleksi disimpan.'))
            setVersi((v) => v + 1)
          }}
        />
      )}
    </>
  )
}
