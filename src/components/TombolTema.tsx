import { useState } from 'react'
import { pasangTema, temaAktif, type Tema } from '../lib/tema'

// Tombol ganti tema terang/gelap untuk navbar.
export default function TombolTema() {
  const [tema, setTema] = useState<Tema>(temaAktif)
  const berikutnya: Tema = tema === 'gelap' ? 'terang' : 'gelap'
  return (
    <button
      type="button"
      onClick={() => {
        pasangTema(berikutnya)
        setTema(berikutnya)
      }}
      aria-label={berikutnya === 'gelap' ? 'Ganti ke mode gelap' : 'Ganti ke mode terang'}
      title={berikutnya === 'gelap' ? 'Mode gelap' : 'Mode terang'}
      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border border-edge bg-surface text-fg"
    >
      <span aria-hidden="true">{tema === 'gelap' ? '☀' : '☾'}</span>
    </button>
  )
}
