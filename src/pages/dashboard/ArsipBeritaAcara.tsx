import { useBahasa } from '../../lib/bahasa'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ErrorBox } from '../../components/auth/ui'
import { Card, PageTitle } from '../../components/dashboard/bits'
import { Modal } from '../../components/dashboard/forms'
import { luaranLabel, rupiah, type BaRow, type Luaran } from '../../lib/beritaAcara'
import { useAuth } from '../../lib/auth'
import { fmtTanggal } from '../../lib/proposals'
import { normKodeBidang } from '../../lib/types'
import { useApi } from '../../lib/useApi'

// Entri arsip publik yang berasal dari berita, agenda, atau program kerja, bukan dari berita acara.
type Terdokumentasi = { id: string; namaKegiatan: string; bidang: string; tanggal: string; periode: string; luaran: Luaran; sumber: string; beritaId?: string; albumId?: string }

const input = 'h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'

export default function ArsipBeritaAcara() {
  const { t } = useBahasa()
  const { data, loading, error } = useApi<BaRow[]>('/berita-acara?arsip=1')
  const [q, setQ] = useState('')
  const [bidang, setBidang] = useState('')
  const [periode, setPeriode] = useState('')
  const [luaran, setLuaran] = useState<Luaran | ''>('')
  const [buka, setBuka] = useState<BaRow | null>(null)
  const { user } = useAuth()
  const arsipPublik = useApi<{ items?: Terdokumentasi[] } | Terdokumentasi[]>('/arsip')
  const semuaDok = (Array.isArray(arsipPublik.data) ? arsipPublik.data : (arsipPublik.data?.items ?? [])).filter(
    (r) => r.sumber !== 'berita_acara' && (user?.role !== 'pengurus' || !user.bidang || r.bidang === user.bidang || (!!normKodeBidang(user.bidang) && normKodeBidang(r.bidang) === normKodeBidang(user.bidang))),
  )

  const bidangList = Array.from(new Set([...(data ?? []), ...semuaDok].map((r) => r.bidang))).sort()
  const periodeList = Array.from(new Set([...(data ?? []), ...semuaDok].map((r) => r.periode).filter(Boolean) as string[])).sort().reverse()
  const terdokumentasi = semuaDok.filter(
    (r) => (!q || r.namaKegiatan.toLowerCase().includes(q.toLowerCase())) && (!bidang || r.bidang === bidang) && (!periode || r.periode === periode) && (!luaran || r.luaran === luaran),
  )
  const rows = (data ?? []).filter(
    (r) =>
      (!q || `${r.namaKegiatan} ${r.penanggungJawab}`.toLowerCase().includes(q.toLowerCase())) &&
      (!bidang || r.bidang === bidang) &&
      (!periode || r.periode === periode) &&
      (!luaran || r.ba?.luaran === luaran),
  )
  const params = new URLSearchParams()
  if (q) params.set('q', q)
  if (bidang) params.set('bidang', bidang)
  if (periode) params.set('periode', periode)
  if (luaran) params.set('luaran', luaran)

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle title={t("Arsip Berita Acara")} text={t("Berita acara yang sudah ditandai lengkap. Telusuri menurut periode, bidang, dan jenis luaran.")} />
        <a href={`/api/berita-acara/arsip.csv?${params}`} className="inline-flex min-h-12 items-center rounded-xl bg-[#e8eefb] px-6 font-bold text-brand-blue no-underline">
          {t('Unduh CSV')}
        </a>
      </div>
      <Card>
        <div className="mb-4 grid gap-3 md:grid-cols-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ar-q" className="text-[13px] font-bold">
              {t('Cari kegiatan')}
            </label>
            <input id="ar-q" type="search" placeholder={t("Nama kegiatan atau penanggung jawab")} value={q} onChange={(e) => setQ(e.target.value)} className={input} />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ar-p" className="text-[13px] font-bold">
              {t('Periode kepengurusan')}
            </label>
            <select id="ar-p" value={periode} onChange={(e) => setPeriode(e.target.value)} className={input}>
              <option value="">{t("Semua periode")}</option>
              {periodeList.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ar-b" className="text-[13px] font-bold">
              {t('Bidang')}
            </label>
            <select id="ar-b" value={bidang} onChange={(e) => setBidang(e.target.value)} className={input}>
              <option value="">{t("Semua bidang")}</option>
              {bidangList.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="ar-l" className="text-[13px] font-bold">
              {t('Jenis luaran')}
            </label>
            <select id="ar-l" value={luaran} onChange={(e) => setLuaran(e.target.value as Luaran | '')} className={input}>
              <option value="">{t("Semua luaran")}</option>
              {(Object.keys(luaranLabel) as Luaran[]).map((k) => (
                <option key={k} value={k}>
                  {t(luaranLabel[k])}
                </option>
              ))}
            </select>
          </div>
        </div>
        {loading ? (
          <p className="text-fg-muted">{t("Memuat...")}</p>
        ) : error ? (
          <ErrorBox>{error && t(error)}</ErrorBox>
        ) : !rows.length ? (
          <p className="py-4 text-fg-muted">{data?.length ? t('Tidak ada berita acara yang cocok.') : t('Belum ada berita acara yang lengkap.')}</p>
        ) : (
          <>
            <p className="mb-2 text-xs text-fg-muted">{t('Menampilkan')}{' '}{rows.length}{' '}{t('berita acara')}</p>
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-170 border-collapse text-sm">
                <caption className="sr-only">{t("Berita acara tersimpan")}</caption>
                <thead>
                  <tr className="bg-subtle text-left text-[13px] text-fg-muted">
                    <th scope="col" className="p-3 font-semibold">{t("Kegiatan")}</th>
                    <th scope="col" className="p-3 font-semibold">{t("Bidang")}</th>
                    <th scope="col" className="p-3 font-semibold">{t("Tanggal")}</th>
                    <th scope="col" className="p-3 font-semibold">{t("Luaran")}</th>
                    <th scope="col" className="p-3 text-right font-semibold">{t("Total biaya")}</th>
                    <th scope="col" className="p-3"><span className="sr-only">{t("Aksi")}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.proposalId} className="border-t border-[#f1f2f5]">
                      <td className="p-3">
                        <strong>{r.namaKegiatan}</strong>
                        <br />
                        <span className="text-xs text-fg-muted">
                          {t('PJ:')}{' '}{r.penanggungJawab}
                          {r.periode ? ` · Periode ${r.periode}` : ''}
                        </span>
                      </td>
                      <td className="p-3">{r.bidang}</td>
                      <td className="whitespace-nowrap p-3">{fmtTanggal(r.tanggal)}</td>
                      <td className="p-3">{r.ba ? t(luaranLabel[r.ba.luaran]) : '-'}</td>
                      <td className="whitespace-nowrap p-3 text-right tabular-nums">{rupiah(r.ba?.totalBiaya)}</td>
                      <td className="p-3 text-right">
                        <button type="button" onClick={() => setBuka(r)} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 font-bold text-brand-blue">
                          {t('Buka')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </Card>
      {terdokumentasi.length > 0 && (
        <Card className="mt-6">
          <h2 className="text-lg font-bold">{t('Kegiatan terdokumentasi')}</h2>
          <p className="mb-2 text-sm text-fg-muted">{t('Kegiatan yang sudah tercatat di berita, galeri, agenda, atau program kerja, tetapi belum punya berita acara.')}</p>
          <ul>
            {terdokumentasi.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center gap-3 border-t border-[#f1f2f5] py-3 text-sm">
                <span className="flex min-w-60 flex-1 flex-col">
                  <strong>{r.namaKegiatan}</strong>
                  <span className="text-xs text-fg-muted">
                    {r.bidang} · {fmtTanggal(r.tanggal)}
                  </span>
                </span>
                {r.beritaId && (
                  <Link to={`/berita/${r.beritaId}`} className="inline-flex min-h-11 items-center font-bold text-brand-blue">
                    {t('Baca berita')}
                  </Link>
                )}
                {r.albumId && (
                  <Link to={`/galeri/${r.albumId}`} className="inline-flex min-h-11 items-center font-bold text-brand-blue">
                    {t('Lihat galeri')}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
      {buka?.ba && (
        <Modal title={buka.namaKegiatan} onClose={() => setBuka(null)}>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-fg-muted">{t("Bidang")}</dt>
              <dd className="font-semibold">{buka.bidang}</dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">{t("Penanggung jawab")}</dt>
              <dd className="font-semibold">{buka.penanggungJawab}</dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">{t("Tanggal")}</dt>
              <dd className="font-semibold">{fmtTanggal(buka.tanggal)}</dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">{t("Jumlah peserta")}</dt>
              <dd className="font-semibold">{buka.ba.jumlahPeserta ?? '-'}</dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">{t("Total biaya")}</dt>
              <dd className="font-semibold">{rupiah(buka.ba.totalBiaya)}</dd>
            </div>
            <div>
              <dt className="text-xs text-fg-muted">{t("Luaran")}</dt>
              <dd className="font-semibold">
                {t(luaranLabel[buka.ba.luaran])}
                {buka.ba.luaranJudul ? `: ${buka.ba.luaranJudul}` : ''}
              </dd>
            </div>
            {buka.ba.publikasiJudul && (
              <div>
                <dt className="text-xs text-fg-muted">{t("Terhubung ke publikasi")}</dt>
                <dd className="font-semibold">{buka.ba.publikasiJudul}</dd>
              </div>
            )}
          </dl>
          {buka.ba.luaranLink && (
            <a href={buka.ba.luaranLink} target="_blank" rel="noopener noreferrer" className="font-bold text-brand-blue">
              {t('Buka tautan luaran')}
            </a>
          )}
          <div>
            <h3 className="mb-1 text-xs font-bold tracking-wide text-fg-muted uppercase">{t("Ringkasan")}</h3>
            <p className="whitespace-pre-line text-sm">{buka.ba.ringkasan}</p>
          </div>
          {buka.ba.catatan && (
            <div>
              <h3 className="mb-1 text-xs font-bold tracking-wide text-fg-muted uppercase">{t("Catatan")}</h3>
              <p className="whitespace-pre-line text-sm">{buka.ba.catatan}</p>
            </div>
          )}
        </Modal>
      )}
    </>
  )
}
