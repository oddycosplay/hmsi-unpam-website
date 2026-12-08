import { useState } from 'react'
import { useBahasa } from '../../lib/bahasa'
import { useApi } from '../../lib/useApi'

export const daftarPeserta = (teks: string) => teks.split(/[\n,]/).map((n) => n.trim()).filter(Boolean)

// Ketik nama, pilih yang hadir. Nama di luar daftar bisa ditambahkan dengan Enter.
export default function PilihPeserta({ nilai, onChange }: { nilai: string; onChange: (teks: string) => void }) {
  const { t } = useBahasa()
  const pengurus = useApi<string[]>('/notulensi/pengurus')
  const [cari, setCari] = useState('')
  const hadir = daftarPeserta(nilai)
  const q = cari.trim().toLowerCase()
  const saran = q ? (pengurus.data ?? []).filter((n) => n.toLowerCase().includes(q) && !hadir.includes(n)).slice(0, 6) : []

  function tambah(nama: string) {
    if (nama && !hadir.includes(nama)) onChange([...hadir, nama].join('\n'))
    setCari('')
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="n-peserta" className="text-[13px] font-bold">
        {t('Peserta yang hadir')} ({hadir.length})
      </label>
      {hadir.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {hadir.map((n) => (
            <li key={n} className="flex items-center gap-1 rounded-full border border-edge bg-subtle pl-3 text-sm font-semibold">
              {n}
              <button type="button" aria-label={`${t('Hapus')} ${n}`} onClick={() => onChange(hadir.filter((x) => x !== n).join('\n'))} className="h-11 w-11 cursor-pointer rounded-full border-0 bg-transparent text-lg">
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id="n-peserta"
        value={cari}
        autoComplete="off"
        placeholder={t('Ketik nama pengurus')}
        onChange={(e) => setCari(e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter') return
          e.preventDefault()
          tambah(saran[0] ?? cari.trim())
        }}
        className="h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
      />
      {q && (
        <div className="flex flex-col rounded-[10px] border border-edge bg-surface p-1">
          {saran.map((n) => (
            <button key={n} type="button" onClick={() => tambah(n)} className="min-h-11 cursor-pointer rounded-lg border-0 bg-transparent px-3 text-left text-sm font-semibold hover:bg-subtle">
              {n}
            </button>
          ))}
          {!saran.length && (
            <button type="button" onClick={() => tambah(cari.trim())} className="min-h-11 cursor-pointer rounded-lg border-0 bg-transparent px-3 text-left text-sm hover:bg-subtle">
              {t('Tambahkan')} “{cari.trim()}”
            </button>
          )}
        </div>
      )}
      <span className="text-xs text-fg-muted">{t('Cukup pilih yang hadir; yang tidak hadir tidak perlu diisi.')}</span>
    </div>
  )
}
