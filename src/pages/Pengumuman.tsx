import SectionHeading from '../components/SectionHeading'
import { BellIcon } from '../components/icons/BellIcon'
import type { Pengumuman as P } from '../lib/pengumuman'
import { fmtTanggal } from '../lib/proposals'
import { useApi } from '../lib/useApi'

export default function Pengumuman() {
  const { data, loading, error } = useApi<P[]>('/pengumuman')
  return (
    <div className="mx-auto max-w-[1280px] px-5 py-16 md:px-10">
      <SectionHeading icon={<BellIcon size={20} />} eyebrow="PENGUMUMAN" title="Pengumuman HMSI" description="Informasi penting untuk mahasiswa dan anggota. Pengumuman yang sudah lewat masa berlakunya tidak ditampilkan." />
      {loading ? (
        <p className="text-fg-muted">Memuat pengumuman...</p>
      ) : error ? (
        <p role="alert" className="text-[#a3162b]">{error}</p>
      ) : !data?.length ? (
        <p className="rounded-2xl border border-dashed border-edge p-8 text-fg-muted">Belum ada pengumuman saat ini.</p>
      ) : (
        <ul className="flex max-w-3xl flex-col gap-4">
          {data.map((p) => (
            <li key={p.id} className={`flex flex-col gap-2 rounded-2xl border bg-surface p-5 ${p.penting ? 'border-brand-red border-l-[6px]' : 'border-edge'}`}>
              <div className="flex flex-wrap items-center gap-2 text-[13px] text-fg-muted">
                {p.penting && <span className="rounded-full bg-[#fde8ea] px-3 py-0.5 text-xs font-bold text-[#a3162b]">Penting</span>}
                {p.terbitAt && <span>{fmtTanggal(p.terbitAt)}</span>}
                {p.berlakuSampai && <span>· berlaku sampai {fmtTanggal(p.berlakuSampai)}</span>}
              </div>
              <h2 className="text-lg font-bold leading-snug">{p.judul}</h2>
              <p className="whitespace-pre-line text-[15px]">{p.isi}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
