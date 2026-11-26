import { INGGRIS_AKTIF, useBahasa } from '../lib/bahasa'

// Pilihan bahasa ID / EN untuk navbar.
export default function TombolBahasa() {
  const { t } = useBahasa()
  const { bahasa, setBahasa } = useBahasa()
  return (
    <div role="group" aria-label={t('Pilih bahasa')} className="flex h-11 items-center rounded-[10px] border border-edge bg-surface p-0.5 text-sm font-bold text-fg">
      {(['id', 'en'] as const).map((b) => (
        <button
          key={b}
          type="button"
          aria-pressed={bahasa === b}
          disabled={b === 'en' && !INGGRIS_AKTIF}
          title={b === 'en' && !INGGRIS_AKTIF ? t('Bahasa Inggris masih dalam pengembangan') : undefined}
          onClick={() => setBahasa(b)}
          className={`min-h-10 cursor-pointer rounded-[8px] px-3 disabled:cursor-not-allowed disabled:opacity-40 ${bahasa === b ? 'bg-brand-blue text-white' : ''}`}
        >
          {b === 'id' ? t('ID') : t('EN')}
        </button>
      ))}
    </div>
  )
}
