import type { ReactNode } from 'react'

export function PageTitle({ title, text }: { title: string; text?: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-[34px] font-extrabold tracking-tight">{title}</h1>
      {text && <p className="mt-1 text-fg-muted">{text}</p>}
    </div>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-2xl border border-edge bg-surface p-6 ${className}`}>{children}</section>
}

export function Stat({ label, value, note, color }: { label: string; value: string | number; note: string; color: string }) {
  return (
    <div className="flex flex-1 basis-52 flex-col gap-1 rounded-2xl border border-edge bg-surface p-5" style={{ borderTop: `4px solid ${color}` }}>
      <span className="text-[13px] font-bold text-fg-muted">{label}</span>
      <span className="font-display text-4xl font-extrabold leading-tight">{value}</span>
      <span className="text-[13px] text-fg-muted">{note}</span>
    </div>
  )
}

const chips = {
  blue: 'bg-[#e8eefb] text-[#1e3a8a]',
  green: 'bg-[#e4f4ea] text-[#14532d]',
  red: 'bg-[#fdecef] text-[#a3162b]',
  gray: 'bg-[#f1f2f5] text-[#3a4152]',
}

export function Chip({ tone, children }: { tone: keyof typeof chips; children: ReactNode }) {
  return <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-bold ${chips[tone]}`}>{children}</span>
}
