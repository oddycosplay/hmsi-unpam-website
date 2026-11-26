import { useBahasa } from '../lib/bahasa'
// Menu filter per tahun, diletakkan di samping kolom pencarian.
export const tahunDari = (tanggal?: string) => (tanggal ?? '').slice(0, 4)

export default function PilihTahun({ tahun, daftar, onGanti }: { tahun: string; daftar: string[]; onGanti: (tahun: string) => void }) {
  const { t } = useBahasa()
  return (
    <label className="flex flex-col gap-1.5">
      <span className="sr-only">{t('Filter tahun')}</span>
      <select
        value={tahun}
        onChange={(e) => onGanti(e.target.value)}
        className="h-11 cursor-pointer rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
      >
        <option value="semua">{t('Semua tahun')}</option>
        {daftar.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
    </label>
  )
}
