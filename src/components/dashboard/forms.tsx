import { useEffect, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { useBahasa } from '../../lib/bahasa'

const base =
  'rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25'

export function Select({ label, id, children, ...rest }: { label: string; id: string; children: ReactNode } & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-bold">
        {label}
      </label>
      <select id={id} {...rest} className={`h-12 ${base}`}>
        {children}
      </select>
    </div>
  )
}

export function Textarea({ label, id, hint, ...rest }: { label: string; id: string; hint?: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { t } = useBahasa()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-bold">
        {label}
      </label>
      <textarea id={id} {...rest} className={`py-3 ${base}`} />
      {hint && <span className="text-xs text-fg-muted">{t(hint)}</span>}
    </div>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useBahasa()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex max-h-[92vh] w-full max-w-160 flex-col gap-4 overflow-y-auto rounded-[20px] bg-surface p-7 shadow-[0_24px_64px_rgba(14,17,22,.35)]"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-2xl font-extrabold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t('Tutup formulir')} className="h-11 w-11 shrink-0 cursor-pointer rounded-full border border-edge bg-surface text-xl">
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function RowActions({ onEdit, onDelete, busy }: { onEdit: () => void; onDelete: () => void; busy?: boolean }) {
  const { t } = useBahasa()
  return (
    <span className="flex flex-1 items-center gap-2">
      <button type="button" onClick={onEdit} disabled={busy} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-brand-blue dark:text-blue-400">
        {t('Ubah')}
      </button>
      <button type="button" onClick={onDelete} disabled={busy} className="min-h-11 cursor-pointer rounded-lg border border-edge bg-surface px-4 text-sm font-bold text-[#a3162b] dark:text-rose-400">
        {t('Hapus')}
      </button>
    </span>
  )
}
