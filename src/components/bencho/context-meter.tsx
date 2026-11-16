"use client";
// Terinspirasi dari blok Context meter (bencho.dev). Kode ditulis ulang, bukan disalin.

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ContextSegment {
  label: string;
  value: number;
  color: string;
}

export interface ContextMeterProps {
  segments?: ContextSegment[];
  /** Ukuran total jendela konteks (misalnya dalam ribuan token). */
  total?: number;
  className?: string;
}

const DEFAULT_SEGMENTS: ContextSegment[] = [
  { label: "Sistem", value: 12, color: "bg-slate-500" },
  { label: "Alat", value: 18, color: "bg-brand-blue" },
  { label: "Percakapan", value: 40, color: "bg-brand-red" },
  { label: "Lainnya", value: 10, color: "bg-amber-400" },
];

/** Batang bertumpuk yang menunjukkan pemakaian jendela konteks. Arahkan kursor ke segmen untuk menyorotnya. */
export function ContextMeter({ segments = DEFAULT_SEGMENTS, total = 200, className }: ContextMeterProps) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const used = segments.reduce((sum, s) => sum + s.value, 0);
  const pct = Math.round((used / total) * 100);

  return (
    <div className={cn("w-full max-w-md space-y-3", className)}>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold">Konteks terpakai</span>
        <span className="text-fg-muted">
          {used}k dari {total}k ({pct}%)
        </span>
      </div>
      <div className="flex h-4 w-full overflow-hidden rounded-full bg-subtle">
        {segments.map((s, i) => (
          <motion.div
            key={s.label}
            onPointerEnter={() => setActive(i)}
            onPointerLeave={() => setActive(null)}
            className={cn("h-full cursor-pointer", s.color)}
            initial={false}
            animate={{ width: `${(s.value / total) * 100}%`, opacity: active === null || active === i ? 1 : 0.35 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
        {segments.map((s, i) => (
          <li key={s.label} className={cn("flex items-center gap-1.5", active === i && "font-semibold text-fg")}>
            <span className={cn("inline-block h-2.5 w-2.5 rounded-full", s.color)} aria-hidden />
            {s.label} {s.value}k
          </li>
        ))}
      </ul>
    </div>
  );
}
