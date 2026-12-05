import { useBahasa } from '../../lib/bahasa'
import { useState } from 'react'
import { Card, Chip, PageTitle } from '../../components/dashboard/bits'
import { api } from '../../lib/api'
import { jabatanLabel, roleLabel, type Jabatan, type Role } from '../../lib/types'
import { useApi } from '../../lib/useApi'

interface AkunLog {
  id: string
  nama: string
  email: string
  role: Role
  jabatan: Jabatan | null
  bolehMasuk: boolean
  terakhirMasuk: string | null
  terakhirAktif: string | null
  trafikHariIni: number
  trafik7Hari: number
}
interface OnlineItem {
  id: string
  nama: string
  role: Role
  jabatan: Jabatan | null
  terakhirAktif: string
  jumlahHariIni: number
}
interface KejadianItem {
  id?: string
  user_id?: string | null
  nama: string
  email: string
  peristiwa: 'masuk' | 'keluar' | 'gagal'
  ip: string
  agen: string
  created_at: string
  ipDiblokir?: boolean
}
interface BlockedIpItem {
  ip: string
  reason: string
  created_at: string
}
interface AuditItem {
  nama: string
  metode: string
  jalur: string
  status: number
  created_at: string
}
interface LogResponse {
  hariIni: string
  onlineMenit: number
  online: OnlineItem[]
  akun: AkunLog[]
  kejadian: KejadianItem[]
  blockedIps?: BlockedIpItem[]
}

const waktu = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso)) : 'Belum pernah'

const peristiwaLabel = { masuk: 'Masuk', keluar: 'Keluar', gagal: 'Gagal masuk' } as const
const peristiwaTone = { masuk: 'green', keluar: 'gray', gagal: 'red' } as const

// Khusus super admin: siapa yang sedang online, riwayat masuk dan keluar, trafik per akun, dan izin masuk per akun.
export default function LogLogin() {
  const { t } = useBahasa()
  const { data, loading, error, reload } = useApi<LogResponse>('/super/log-sesi')
  const audit = useApi<AuditItem[]>('/super/audit')
  const [pesan, setPesan] = useState('')
  const [cari, setCari] = useState('')

  async function ubahIzin(a: AkunLog) {
    const r = await api(`/super/akun/${a.id}/izin-masuk`, { method: 'PATCH', body: { bolehMasuk: !a.bolehMasuk } })
    setPesan(r.ok ? `${a.nama} ${a.bolehMasuk ? 'tidak lagi boleh masuk' : 'boleh masuk kembali'}.` : (r.data.error ?? t('Izin gagal diubah.')))
    reload()
  }

  async function blokirAkses(ip: string) {
    if (!ip) return
    const r = await api('/super/ip/blokir', { method: 'POST', body: { ip, alasan: 'Aktivitas mencurigakan dari riwayat masuk/keluar' } })
    setPesan(r.ok ? `IP ${ip} berhasil diblokir.` : (r.data.error ?? t('Gagal memblokir IP.')))
    reload()
  }

  async function openAkses(ip: string) {
    if (!ip) return
    const r = await api('/super/ip/buka', { method: 'POST', body: { ip } })
    setPesan(r.ok ? `Akses IP ${ip} berhasil dibuka kembali.` : (r.data.error ?? t('Gagal membuka akses IP.')))
    reload()
  }

  if (loading) return <p className="text-fg-muted">{t("Memuat log...")}</p>
  if (error || !data) return <p role="alert" className="text-[#a3162b]">{error || t('Log tidak tersedia.')}</p>

  const kata = cari.trim().toLowerCase()
  const akunTampil = data.akun.filter((a) => !kata || a.nama.toLowerCase().includes(kata) || a.email.toLowerCase().includes(kata))

  return (
    <>
      <PageTitle title={t("Log login & hak akses masuk")} text={`${t('Akun yang aktif dalam')} ${data.onlineMenit} ${t('menit terakhir dihitung online. Trafik adalah jumlah permintaan ke sistem.')}`} />
      {pesan && <p role="status" className="mb-4 rounded-xl bg-[#e8eefb] px-4 py-3 text-sm font-semibold text-[#1e3a8a]">{pesan && t(pesan)}</p>}

      <Card className="mb-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{t("Sedang online")}</h2>
          <Chip tone="green">{data.online.length}{' '}{t('akun')}</Chip>
        </div>
        {data.online.length === 0 ? (
          <p className="text-sm text-fg-muted">{t('Tidak ada akun yang aktif dalam')}{' '}{data.onlineMenit}{' '}{t('menit terakhir.')}</p>
        ) : (
          <ul className="flex flex-col">
            {data.online.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center gap-3 border-b border-[#f1f2f5] py-2.5 text-sm last:border-0">
                <span className="flex-1 font-semibold">{o.nama}</span>
                <span className="text-fg-muted">{t(roleLabel[o.role])}{o.jabatan ? ` · ${t(jabatanLabel[o.jabatan])}` : ''}</span>
                <span className="text-fg-muted">{t('Aktif')}{' '}{waktu(o.terakhirAktif)}</span>
                <span className="font-semibold tabular-nums">{o.jumlahHariIni}{' '}{t('permintaan hari ini')}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card className="mb-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">{t("Akun, izin masuk, dan trafik")}</h2>
          <input
            type="search"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            placeholder={t("Cari nama atau email")}
            aria-label={t("Cari akun")}
            className="min-h-11 w-full rounded-[10px] border border-[#9aa1b0] bg-surface px-3 text-[15px] sm:w-72"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm [&_td]:px-3 [&_th]:px-3 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th:last-child]:pr-0">
            <thead className="text-xs uppercase text-fg-muted">
              <tr>
                <th className="py-2">{t("Akun")}</th>
                <th>{t("Peran")}</th>
                <th>{t("Terakhir masuk")}</th>
                <th>{t("Terakhir aktif")}</th>
                <th className="text-right">{t("Trafik hari ini")}</th>
                <th className="text-right">{t("Trafik 7 hari")}</th>
                <th>{t("Boleh masuk")}</th>
              </tr>
            </thead>
            <tbody>
              {akunTampil.map((a) => (
                <tr key={a.id} className="border-t border-[#f1f2f5]">
                  <td className="py-2.5">
                    <span className="block font-semibold">{a.nama}</span>
                    <span className="text-xs text-fg-muted">{a.email}</span>
                  </td>
                  <td>{t(roleLabel[a.role])}{a.jabatan ? ` · ${t(jabatanLabel[a.jabatan])}` : ''}</td>
                  <td>{waktu(a.terakhirMasuk)}</td>
                  <td>{waktu(a.terakhirAktif)}</td>
                  <td className="text-right tabular-nums">{a.trafikHariIni}</td>
                  <td className="text-right tabular-nums">{a.trafik7Hari}</td>
                  <td>
                    <button
                      type="button"
                      aria-pressed={a.bolehMasuk}
                      onClick={() => ubahIzin(a)}
                      className={`min-h-11 cursor-pointer rounded-full border px-4 text-sm font-bold ${a.bolehMasuk ? 'border-[#1f7a4d] bg-[#e8f6ee] text-[#1f7a4d]' : 'border-[#a3162b] bg-[#fdecef] text-[#a3162b]'}`}
                    >
                      {a.bolehMasuk ? t('Boleh') : t('Dinonaktifkan')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-fg-muted">{t("Untuk mengubah peran atau jabatan, buka menu Peran akun.")}</p>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-bold">{t("Riwayat masuk dan keluar")}</h2>
        {data.kejadian.length === 0 ? (
          <p className="text-sm text-fg-muted">{t("Belum ada kejadian tercatat.")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm [&_td]:px-3 [&_th]:px-3 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th:last-child]:pr-0">
              <thead className="text-xs uppercase text-fg-muted">
                <tr>
                  <th className="py-2">{t("Waktu")}</th>
                  <th>{t("Akun")}</th>
                  <th>{t("Kejadian")}</th>
                  <th>{t('IP')}</th>
                  <th>{t("Perangkat")}</th>
                  <th>{t("Eksekusi")}</th>
                </tr>
              </thead>
              <tbody>
                {data.kejadian.map((k, i) => (
                  <tr key={`${k.created_at}-${i}`} className="border-t border-[#f1f2f5]">
                    <td className="py-2">{waktu(k.created_at)}</td>
                    <td>
                      <span className="block font-semibold">{k.nama || '-'}</span>
                      <span className="text-xs text-fg-muted">{k.email}</span>
                    </td>
                    <td><Chip tone={peristiwaTone[k.peristiwa]}>{t(peristiwaLabel[k.peristiwa])}</Chip></td>
                    <td className="text-xs">
                      <span className="block font-mono">{k.ip || '-'}</span>
                      {k.ipDiblokir && <span className="inline-block rounded bg-[#fdecef] px-1.5 py-0.5 text-[10px] font-bold text-[#a3162b]">{t('Diblokir')}</span>}
                    </td>
                    <td className="max-w-[260px] truncate text-xs text-fg-muted" title={k.agen}>{k.agen || '-'}</td>
                    <td>
                      {k.ip ? (
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            disabled={Boolean(k.ipDiblokir)}
                            onClick={() => blokirAkses(k.ip)}
                            className="min-h-9 cursor-pointer rounded-lg border border-[#a3162b] bg-[#fdecef] px-2.5 text-xs font-bold text-[#a3162b] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            {t('Blokir')}
                          </button>
                          <button
                            type="button"
                            disabled={!k.ipDiblokir}
                            onClick={() => openAkses(k.ip)}
                            className="min-h-9 cursor-pointer rounded-lg border border-[#1f7a4d] bg-[#e8f6ee] px-2.5 text-xs font-bold text-[#1f7a4d] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            {t('Open Akses')}
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-fg-muted">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Card className="mt-6">
        <h2 className="mb-3 text-lg font-bold">{t("Perubahan data terbaru")}</h2>
        {!audit.data?.length ? (
          <p className="text-sm text-fg-muted">{t("Belum ada perubahan tercatat.")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm [&_td]:px-3 [&_th]:px-3 [&_td:first-child]:pl-0 [&_th:first-child]:pl-0 [&_td:last-child]:pr-0 [&_th:last-child]:pr-0">
              <thead className="text-xs uppercase text-fg-muted">
                <tr>
                  <th className="py-2">{t("Waktu")}</th>
                  <th>{t("Pelaku")}</th>
                  <th>{t("Aksi")}</th>
                  <th>{t("Jalur")}</th>
                  <th>{t("Hasil")}</th>
                </tr>
              </thead>
              <tbody>
                {audit.data.map((a, i) => (
                  <tr key={`${a.created_at}-${i}`} className="border-t border-[#f1f2f5]">
                    <td className="py-2">{waktu(a.created_at)}</td>
                    <td>{a.nama || t('Tidak dikenal')}</td>
                    <td className="font-semibold">{a.metode}</td>
                    <td className="max-w-[320px] truncate text-xs text-fg-muted" title={a.jalur}>{a.jalur}</td>
                    <td>{a.status < 400 ? t('Berhasil') : `${t('Gagal (')}${a.status})`}</td>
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
