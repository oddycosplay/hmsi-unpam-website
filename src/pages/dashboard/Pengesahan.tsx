import { useBahasa } from '../../lib/bahasa'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorBox } from '../../components/auth/ui'
import { api } from '../../lib/api'
import { fmtJadwal, fmtTanggal, type Pengesahan, type TemplatePengesahan } from '../../lib/proposals'

export default function PengesahanPage() {
  const { t } = useBahasa()
  const { id } = useParams()
  const [p, setP] = useState<Pengesahan | null>(null)
  const [tpl, setTpl] = useState<TemplatePengesahan | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    void api<Pengesahan>(`/proposals/${id}/pengesahan`).then((r) => (r.ok ? setP(r.data) : setError(r.data.error ?? 'Lembar pengesahan tidak tersedia.')))
    void api<TemplatePengesahan>('/proposals/template-pengesahan').then((r) => {
      if (r.ok) setTpl(r.data)
    })
  }, [id])

  if (error)
    return (
      <>
        <ErrorBox>{error}</ErrorBox>
        <Link to={`/dashboard/proposal/${id}`} className="mt-4 inline-block font-bold text-brand-blue">
          Kembali ke proposal
        </Link>
      </>
    )
  if (!p) return <p className="text-fg-muted">{t("Memuat...")}</p>

  // Tanda tangan: pemeriksa yang benar-benar menyetujui, Ketua Umum selalu tampil, Pembina dan Kaprodi (jika ada).
  const pemeriksaTanpaPembinaKaprodi = (p.pemeriksa ?? []).filter((x) => x.tahap !== 'pembina' && x.tahap !== 'kaprodi')
  const ttd = [
    ...pemeriksaTanpaPembinaKaprodi.map((x) => ({ label: x.label, nama: x.nama })),
    ...(pemeriksaTanpaPembinaKaprodi.some((x) => x.tahap === 'ketum') ? [] : [{ label: 'Ketua Umum', nama: '[Nama Ketua Umum]' }]),
    { label: 'Pembimbing', nama: p.pembina || '[Nama Pembimbing]' },
    ...(p.kaprodi ? [{ label: 'Ketua Program Studi', nama: p.kaprodi }] : []),
  ]

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3 print:hidden">
        <Link to={`/dashboard/proposal/${p.id}`} className="flex min-h-11 items-center font-bold text-brand-blue no-underline">
          ← Kembali
        </Link>
        <button type="button" onClick={() => window.print()} className="min-h-11 cursor-pointer rounded-xl bg-brand-blue px-5 font-bold text-white">
          Cetak
        </button>
        {tpl?.berkasNama && (
          <a
            href="/api/proposals/template-pengesahan/unduh"
            className="flex min-h-11 items-center rounded-xl border-2 border-brand-blue bg-surface px-5 font-bold text-brand-blue no-underline"
          >
            Unduh template resmi ({tpl.berkasNama})
          </a>
        )}
      </div>
      <article className="mx-auto max-w-190 bg-surface p-12 shadow-[0_8px_30px_rgba(14,17,22,.12)] print:max-w-none print:p-0 print:shadow-none">
        <header className="flex items-center gap-4 border-b-2 border-ink pb-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-[#9aa1b0] text-center text-[10px] text-fg-muted">{t("[Logo HMSI]")}</div>
          <div>
            <div className="font-display text-lg font-extrabold">{t("Himpunan Mahasiswa Sistem Informasi")}</div>
            <div className="text-sm text-fg-muted">{t("Universitas Pamulang")}</div>
          </div>
        </header>
        <h1 className="my-8 text-center font-display text-2xl font-extrabold tracking-wide uppercase">{t("Lembar Pengesahan Proposal")}</h1>
        <table className="w-full text-[15px]">
          <tbody>
            {[
              ['Nama kegiatan', p.namaKegiatan],
              ['Bidang', p.bidang],
              ['Tanggal pelaksanaan', fmtJadwal(p.tanggalPelaksanaan, p.tanggalSelesai, p.jamMulai, p.jamSelesai)],
              ...(p.lokasi ? [['Lokasi', p.lokasi]] : []),
              ...(p.ketuaPelaksana ? [['Ketua pelaksana', p.ketuaPelaksana]] : []),
              ['Penanggung jawab', p.penanggungJawab],
              ['Disetujui pada', p.disetujuiAt ? fmtTanggal(p.disetujuiAt) : '-'],
            ].map(([k, v]) => (
              <tr key={k} className="align-top">
                <td className="w-48 py-1.5 font-bold">{k}</td>
                <td className="py-1.5">: {v}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-[15px]">
          Proposal kegiatan di atas telah diperiksa secara berjenjang dan disetujui oleh Pembina
          {p.kaprodi ? ' serta divalidasi oleh Ketua Program Studi' : ''} Himpunan Mahasiswa Sistem Informasi.
        </p>
        <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-12 text-center text-[15px]">
          {ttd.map((t) => (
            <div key={t.label}>
              <div className="min-h-12 sm:min-h-0">{t.label}</div>
              <div className="mt-20 font-bold">{t.nama}</div>
            </div>
          ))}
        </div>
      </article>
    </>
  )
}
