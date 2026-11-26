import { useBahasa } from '../../lib/bahasa'
import { useState } from 'react'
import { eAdminUser } from '../../lib/types'
import { ErrorBox } from '../../components/auth/ui'
import { Card, Chip, PageTitle, Stat } from '../../components/dashboard/bits'
import { useAuth } from '../../lib/auth'
import { fmtTanggal } from '../../lib/proposals'
import { normKodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'

interface KegiatanBakat {
  agendaId: string
  namaKegiatan: string
  tanggal: string
  labelBakat: string
  hadir: boolean
}

interface MahasiswaBakat {
  nim: string
  nama: string
  email: string
  bakat: string[]
  jumlahKegiatan: number
  kegiatan: KegiatanBakat[]
}

interface DataBakatRes {
  kategoriBakat: string[]
  totalMahasiswaUnik: number
  mahasiswa: MahasiswaBakat[]
}

const input = 'h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'

export default function DataBakat() {
  const { t } = useBahasa()
  const { user } = useAuth()
  const [bakat, setBakat] = useState('')
  const [q, setQ] = useState('')

  const qs = new URLSearchParams({
    ...(bakat ? { bakat } : {}),
    ...(q.trim() ? { q: q.trim() } : {}),
  }).toString()

  const { data, loading, error } = useApi<DataBakatRes>(`/kelola/bakat${qs ? `?${qs}` : ''}`)
  const bolehEkspor = eAdminUser(user?.role) || ['MB', 'HUMINKOM'].includes(normKodeBidang(user?.bidang))

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle
          title={t("Basis Data Bakat Mahasiswa")}
          text={t("Dihimpun otomatis dari pendaftaran mahasiswa pada kegiatan/agenda yang memiliki label bakat (dikelompokkan unik menurut NIM).")}
        />
        {bolehEkspor && (
          <a
            href={`/api/kelola/bakat.csv${qs ? `?${qs}` : ''}`}
            className="inline-flex min-h-12 items-center rounded-xl bg-[#e8eefb] px-6 font-bold text-brand-blue no-underline"
          >
            {t('Unduh CSV Bakat')}
          </a>
        )}
      </div>

      {data && (
        <div className="mb-6 flex flex-wrap gap-4">
          <Stat label={t("Mahasiswa terdata unik")} value={data.totalMahasiswaUnik} note="Berdasarkan NIM unik" color="#1e40af" />
          <Stat label={t("Kategori minat & bakat")} value={data.kategoriBakat.length} note="Dari agenda berlabel bakat" color="#14532d" />
        </div>
      )}

      <Card>
        <div className="mb-4 grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="bk-q" className="text-[13px] font-bold">
              {t('Cari nama, NIM, atau bakat')}
            </label>
            <input
              id="bk-q"
              type="search"
              placeholder={t("Ketik nama atau NIM mahasiswa...")}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className={input}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="bk-kat" className="text-[13px] font-bold">
              {t('Kategori bakat')}
            </label>
            <select id="bk-kat" value={bakat} onChange={(e) => setBakat(e.target.value)} className={input}>
              <option value="">{t("Semua kategori bakat")}</option>
              {(data?.kategoriBakat ?? []).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !data?.mahasiswa.length ? (
          <p className="py-4 text-fg-muted">
            {t('Belum ada data bakat mahasiswa yang cocok. Tambahkan label bakat saat membuat kegiatan di menu')}{' '}<b>{t("Kelola Agenda")}</b>{' '}{t('agar pendaftar terhimpun otomatis.')}
          </p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-170 border-collapse text-sm">
              <caption className="sr-only">{t("Daftar mahasiswa berdasarkan minat dan bakat")}</caption>
              <thead>
                <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                  <th scope="col" className="p-3 font-semibold">{t("Mahasiswa")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Minat & Bakat")}</th>
                  <th scope="col" className="p-3 font-semibold">{t("Riwayat Kegiatan")}</th>
                </tr>
              </thead>
              <tbody>
                {data.mahasiswa.map((m) => (
                  <tr key={m.nim} className="border-t border-[#f1f2f5] align-top">
                    <td className="p-3">
                      <strong>{m.nama}</strong>
                      <div className="text-xs text-fg-muted">
                        {m.nim} · {m.email}
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1.5">
                        {m.bakat.map((b) => (
                          <Chip key={b} tone="blue">
                            {b}
                          </Chip>
                        ))}
                      </div>
                    </td>
                    <td className="p-3 text-xs">
                      <ul className="flex flex-col gap-1">
                        {m.kegiatan.map((k, idx) => (
                          <li key={`${k.agendaId}-${idx}`}>
                            <b>{k.namaKegiatan}</b> ({fmtTanggal(k.tanggal)}) -{' '}
                            <span className={k.hadir ? 'font-bold text-[#14532d]' : 'text-fg-muted'}>{k.hadir ? t('Hadir') : t('Terdaftar')}</span>
                          </li>
                        ))}
                      </ul>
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
