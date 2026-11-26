import { useBahasa } from '../../lib/bahasa'
import { useCallback, useEffect, useState } from 'react'
import { Card, Chip, PageTitle, Stat } from '../../components/dashboard/bits'
import { useAuth } from '../../lib/auth'
import {
  BIDANG_BAKU,
  DEPARTEMEN_PER_BIDANG,
  eAdminUser,
  jabatanLabel,
  normKodeBidang,
  peranTeks,
  roleLabel,
  type AccountStatus,
  type Jabatan,
  type Profile,
  type RequestedRole,
} from '../../lib/types'

const tabs: { key: AccountStatus; label: string }[] = [
  { key: 'pending', label: 'Menunggu' },
  { key: 'approved', label: 'Disetujui' },
  { key: 'rejected', label: 'Ditolak' },
]

const fmt = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })

export default function Admin() {
  const { t } = useBahasa()
  const { listProfiles, decide } = useAuth()
  const [tab, setTab] = useState<AccountStatus>('pending')
  const [rows, setRows] = useState<Profile[]>([])
  const [counts, setCounts] = useState({ pending: 0, approved: 0, rejected: 0 })
  const [selected, setSelected] = useState<Profile | null>(null)
  const [role, setRole] = useState<RequestedRole>('pengurus')
  const [jabatan, setJabatan] = useState<Jabatan | ''>('')
  const [bidang, setBidang] = useState('')
  const [departemen, setDepartemen] = useState('')
  const [nim, setNim] = useState('')
  const [alasan, setAlasan] = useState('')
  const [msg, setMsg] = useState('')

  const refresh = useCallback(async () => {
    const [p, a, r] = await Promise.all([listProfiles('pending'), listProfiles('approved'), listProfiles('rejected')])
    setCounts({ pending: p.length, approved: a.length, rejected: r.length })
    const list = tab === 'pending' ? p : tab === 'approved' ? a : r
    setRows(list)
    setSelected((cur) => list.find((x) => x.id === cur?.id) ?? list[0] ?? null)
  }, [listProfiles, tab])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (selected) {
      setRole(selected.role && !eAdminUser(selected.role) ? (selected.role as RequestedRole) : selected.peranDiajukan)
      setJabatan(selected.jabatan ?? '')
      setBidang(selected.bidang ?? '')
      setDepartemen(selected.departemen ?? '')
      setNim(selected.nim ?? '')
      setAlasan('')
    }
  }, [selected])

  const kodeBidangAktif = normKodeBidang(bidang)
  const daftarDepartemen = kodeBidangAktif ? DEPARTEMEN_PER_BIDANG[kodeBidangAktif] : []

  async function act(p: Profile, approve: boolean) {
    if (!approve && !alasan.trim()) {
      setMsg(t('Tulis alasan penolakan terlebih dulu.'))
      return
    }
    const res = await decide(p.id, approve, role, alasan.trim(), jabatan || null, bidang.trim(), departemen.trim(), nim.trim())
    const peran = role === 'pengurus' && jabatan ? `${roleLabel[role]} · ${jabatanLabel[jabatan]}` : roleLabel[role]
    setMsg(
      res.error ??
        (approve
          ? p.status === 'approved'
            ? `Peran ${p.nama} diubah menjadi ${peran}.`
            : `Akun ${p.nama} disetujui sebagai ${peran}.`
          : `Akun ${p.nama} ditolak.`),
    )
    await refresh()
  }

  return (
    <>
      <PageTitle title={t("Persetujuan Akun")} text={t("Periksa pendaftar baru, pastikan perannya sesuai, lalu setujui atau tolak.")} />
      <div className="mb-6 flex flex-wrap gap-4">
        <Stat label={t("Menunggu persetujuan")} value={counts.pending} note="Perlu diperiksa" color="#d7263d" />
        <Stat label={t("Akun disetujui")} value={counts.approved} note="Akun aktif" color="#14532d" />
        <Stat label={t("Akun ditolak")} value={counts.rejected} note="Dengan alasan tercatat" color="#9aa1b0" />
      </div>
      {msg && (
        <div role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">
          {msg && t(msg)}
        </div>
      )}
      <div className="flex flex-wrap items-start gap-6">
        <Card className="min-w-0 flex-[1.6_1_520px]">
          <div className="mb-4 flex flex-wrap gap-2">
            {tabs.map((tb) => (
              <button
                key={tb.key}
                type="button"
                onClick={() => setTab(tb.key)}
                className={`cursor-pointer rounded-full border-2 px-4 py-2 text-sm font-semibold ${tab === tb.key ? 'border-brand-blue bg-[#e8eefb] text-[#1e3a8a]' : 'border-edge bg-surface'}`}
              >
                {t(tb.label)}
              </button>
            ))}
          </div>
          {rows.length === 0 ? (
            <p className="py-8 text-center text-fg-muted">{t("Tidak ada akun pada daftar ini.")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-edge text-left text-xs tracking-wide text-fg-muted">
                    <th className="py-2.5">{t("PENDAFTAR")}</th>
                    <th>{t("PERAN")}</th>
                    <th>{t("TANGGAL")}</th>
                    <th>{t("STATUS")}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((p) => (
                    <tr key={p.id} onClick={() => setSelected(p)} className={`cursor-pointer border-b border-[#f1f2f5] ${selected?.id === p.id ? 'bg-[#f5f8fe]' : ''}`}>
                      <td className="py-3.5">
                        <b>{p.nama}</b>
                        <div className="text-[13px] text-fg-muted">
                          {p.nim} · @{p.username ?? '-'} · {p.email}
                        </div>
                      </td>
                      <td className="font-semibold">{peranTeks(p).split(' · ').map(t).join(' · ')}</td>
                      <td className="text-fg-muted">{fmt(p.createdAt)}</td>
                      <td>
                        <Chip tone={p.status === 'approved' ? 'green' : p.status === 'rejected' ? 'red' : 'blue'}>
                          {p.status === 'approved' ? t('Disetujui') : p.status === 'rejected' ? t('Ditolak') : t('Menunggu')}
                        </Chip>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="flex min-w-0 flex-[1_1_320px] flex-col gap-3.5">
          <h2 className="text-lg font-bold">{t("Detail pendaftar")}</h2>
          {!selected ? (
            <p className="text-fg-muted">{t("Pilih pendaftar dari daftar.")}</p>
          ) : (
            <>
              <div className="flex flex-col">
                <b>{selected.nama}</b>
                <span className="text-[13px] text-fg-muted">
                  {selected.nim} · @{selected.username ?? '-'} · {selected.email}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <Chip tone="gray">{t('Bidang')}{' '}{selected.bidang || '-'}</Chip>
                {selected.departemen && <Chip tone="gray">{selected.departemen}</Chip>}
                <Chip tone="blue">{t('Mengajukan')}{' '}{t(roleLabel[selected.peranDiajukan])}</Chip>
                <Chip tone="gray">{t('Status')}{' '}{selected.statusAnggota ?? t('aktif')}</Chip>
                <Chip tone="gray">{t('Posisi')}{' '}{selected.posisi ?? t('Anggota')}</Chip>
              </div>
              {selected.status === 'pending' || selected.status === 'approved' ? (
                <>
                  {selected.status === 'approved' && <p className="text-sm text-fg-muted">{t('Disetujui sebagai')}{' '}{peranTeks(selected).split(' · ').map(t).join(' · ')}.</p>}
                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={selected.status === 'pending' ? 'peran' : 'peran-ubah'} className="text-[13px] font-bold">
                      {t('Peran yang diberikan')}
                    </label>
                    <select
                      id={selected.status === 'pending' ? 'peran' : 'peran-ubah'}
                      value={role}
                      onChange={(e) => setRole(e.target.value as RequestedRole)}
                      className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                    >
                      <option value="pengurus">{t("Pengurus")}</option>
                      <option value="pembina">{t("Pembina")}</option>
                      <option value="kaprodi">{t("Kaprodi")}</option>
                    </select>
                  </div>
                  {role === 'pengurus' && (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor={selected.status === 'pending' ? 'jabatan' : 'jabatan-ubah'} className="text-[13px] font-bold">
                          {t('Jabatan pemeriksa proposal')}
                        </label>
                        <select
                          id={selected.status === 'pending' ? 'jabatan' : 'jabatan-ubah'}
                          value={jabatan}
                          onChange={(e) => setJabatan(e.target.value as Jabatan | '')}
                          className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                        >
                          <option value="">{t("Tanpa jabatan pemeriksa")}</option>
                          <option value="sekum">{t("Sekretaris Umum")}</option>
                          <option value="bendahara">{t("Bendahara")}</option>
                          <option value="ketum">{t("Ketua Umum")}</option>
                          <option value="wakil_kabid">{t("Wakil Sekretaris Bidang")}</option>
                        </select>
                        <p className="text-xs text-fg-muted">
                          {t('Pemegang jabatan memeriksa proposal berurutan sebelum Pembimbing & Pembina: Sekretaris Umum, Bendahara, Ketua Umum.')}
                        </p>
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-nim" className="text-[13px] font-bold">
                          {t('NIM (diisi saat menyetujui)')}
                        </label>
                        <input
                          id="admin-nim"
                          value={nim}
                          onChange={(e) => setNim(e.target.value)}
                          placeholder={t("Contoh: 2110000000")}
                          className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="admin-bidang" className="text-[13px] font-bold">
                          {t('Bidang pengurus')}
                        </label>
                        <input
                          id="admin-bidang"
                          list="admin-daftar-bidang"
                          value={bidang}
                          onChange={(e) => {
                            setBidang(e.target.value)
                            setDepartemen('')
                          }}
                          placeholder={t("Pilih atau ketik bidang")}
                          className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                        />
                        <datalist id="admin-daftar-bidang">
                          {BIDANG_BAKU.map((b) => (
                            <option key={b.kode} value={b.nama}>
                              {b.singkat}
                            </option>
                          ))}
                        </datalist>
                      </div>
                      {daftarDepartemen.length > 0 && (
                        <div className="flex flex-col gap-1.5">
                          <label htmlFor="admin-departemen" className="text-[13px] font-bold">
                            {t('Departemen')}
                          </label>
                          <select
                            id="admin-departemen"
                            value={departemen}
                            onChange={(e) => setDepartemen(e.target.value)}
                            className="h-11 rounded-[10px] border border-[#9aa1b0] bg-surface px-3"
                          >
                            <option value="">{t("Tanpa departemen khusus")}</option>
                            {daftarDepartemen.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </>
                  )}
                  {selected.status === 'pending' ? (
                    <>
                      <div className="flex flex-col gap-1.5">
                        <label htmlFor="alasan" className="text-[13px] font-bold">
                          {t('Alasan penolakan (bila ditolak)')}
                        </label>
                        <textarea
                          id="alasan"
                          value={alasan}
                          onChange={(e) => setAlasan(e.target.value)}
                          placeholder={t("Contoh: NIM tidak ditemukan di data pengurus.")}
                          className="min-h-20 rounded-[10px] border border-[#9aa1b0] p-3"
                        />
                      </div>
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => act(selected, true)}
                          className="min-h-12 flex-1 cursor-pointer rounded-xl border-0 bg-[#14532d] font-bold text-white"
                        >
                          {t('Setujui akun')}
                        </button>
                        <button
                          type="button"
                          onClick={() => act(selected, false)}
                          className="min-h-12 flex-1 cursor-pointer rounded-xl border-2 border-[#a3162b] bg-surface font-bold text-[#a3162b]"
                        >
                          {t('Tolak')}
                        </button>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => act(selected, true)}
                      className="min-h-12 cursor-pointer rounded-xl border-0 bg-brand-blue font-bold text-white"
                    >
                      {t('Simpan perubahan peran')}
                    </button>
                  )}
                </>
              ) : (
                <p className="text-sm text-fg-muted">{t('Ditolak. Alasan:')}{' '}{selected.alasan ?? '-'}</p>
              )}
            </>
          )}
        </Card>
      </div>
    </>
  )
}
