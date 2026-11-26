import { useState } from 'react'
import { pasangTema, temaAktif, type Tema } from '../lib/tema'
import { useBahasa } from '../lib/bahasa'

// Tombol ganti tema terang/gelap untuk navbar.
export default function TombolTema() {
  const { t } = useBahasa()
  const [tema, setTema] = useState<Tema>(temaAktif)
  const berikutnya: Tema = tema === 'gelap' ? 'terang' : 'gelap'
  return (
    <button
      type="button"
      onClick={() => {
        pasangTema(berikutnya)
        setTema(berikutnya)
      }}
      aria-label={berikutnya === 'gelap' ? t('Ganti ke mode gelap') : t('Ganti ke mode terang')}
      title={berikutnya === 'gelap' ? t('Mode gelap') : t('Mode terang')}
      className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-[10px] border border-edge bg-surface text-fg"
    >
      <span aria-hidden="true">{tema === 'gelap' ? '☀' : '☾'}</span>
    </button>
  )
}
