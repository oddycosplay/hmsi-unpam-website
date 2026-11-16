import type { ReactNode } from 'react'

type Props = {
  eyebrow: string
  title: string
  description?: string
  dark?: boolean
  // Ikon animasi opsional di depan label, mis. <BellIcon size={20} />.
  icon?: ReactNode
}

export default function SectionHeading({ eyebrow, title, description, dark, icon }: Props) {
  return (
    <div className="mb-8">
      <div className={`flex items-center gap-2 text-[13px] font-bold tracking-[0.1em] ${dark ? 'text-rose-300' : 'text-brand-red'}`}>
        {icon}
        <span>{eyebrow}</span>
      </div>
      <h2 className="mt-1 font-display text-3xl font-extrabold tracking-tight md:text-[40px]">{title}</h2>
      {description && (
        <p className={`mt-2 max-w-2xl ${dark ? 'text-slate-300' : 'text-fg-muted'}`}>{description}</p>
      )}
    </div>
  )
}
