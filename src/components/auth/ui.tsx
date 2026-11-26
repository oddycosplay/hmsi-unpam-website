import { useBahasa } from '../../lib/bahasa'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

export function Heading({ eyebrow, title, text }: { eyebrow?: string; title: string; text?: string }) {
  return (
    <div>
      {eyebrow && <div className="text-[13px] font-bold tracking-[0.08em] text-brand-blue">{eyebrow}</div>}
      <h1 className="mt-1 font-display text-[34px] font-extrabold tracking-tight">{title}</h1>
      {text && <p className="mt-1.5 text-fg-muted">{text}</p>}
    </div>
  )
}

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
}

export function Field({ label, hint, id, ...rest }: FieldProps) {
  const { t } = useBahasa()
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-bold">
        {label}
      </label>
      <input
        id={id}
        {...rest}
        className="h-12 rounded-[10px] border border-[#9aa1b0] bg-surface px-3.5 text-[15px] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/25"
      />
      {hint && <span className="text-xs text-fg-muted">{t(hint)}</span>}
    </div>
  )
}

export function PrimaryButton({ children, disabled, type = 'submit' }: { children: ReactNode; disabled?: boolean; type?: 'submit' | 'button' }) {
  return (
    <button
      type={type}
      disabled={disabled}
      className="flex min-h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-brand-blue font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
    </button>
  )
}

export function OutlineLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="flex min-h-12 items-center justify-center rounded-xl border-2 border-ink bg-surface font-bold text-fg no-underline">
      {children}
    </Link>
  )
}

export function ErrorBox({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-xl bg-[#fdecef] px-4 py-3 text-sm font-semibold text-[#7a0f20]">
      {children}
    </div>
  )
}

export function NoteBox({ children }: { children: ReactNode }) {
  return <div className="rounded-xl bg-subtle px-4 py-3.5 text-[13px] text-fg-muted">{children}</div>
}

export function StatusIcon({ tone, children }: { tone: 'blue' | 'green'; children: ReactNode }) {
  const cls = tone === 'green' ? 'bg-[#e4f4ea] text-[#14532d]' : 'bg-[#e8eefb] text-brand-blue'
  return <span className={`flex h-16 w-16 items-center justify-center rounded-full ${cls}`}>{children}</span>
}

export const CheckIcon = (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5 9-10" />
  </svg>
)

export const MailIcon = (
  <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </svg>
)
