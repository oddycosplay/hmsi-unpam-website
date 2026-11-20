"use client";
// Terinspirasi dari blok Card swap (bencho.dev). Kode ditulis ulang, bukan disalin.

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface CardSwapProps {
  items?: { title: string; tone?: string }[];
  /** Jika true, kartu depan berpindah ke belakang setiap beberapa detik. */
  auto?: boolean;
  className?: string;
}

const DEFAULT_ITEMS = [
  { title: "Kartu 1", tone: "bg-brand-blue" },
  { title: "Kartu 2", tone: "bg-brand-red" },
  { title: "Kartu 3", tone: "bg-ink" },
];

/** Tumpukan kartu dalam kedalaman. Tekan kartu depan untuk memindahkannya ke belakang. */
export function CardSwap({ items = DEFAULT_ITEMS, auto = false, className }: CardSwapProps) {
  const reduced = useReducedMotion();
  const [front, setFront] = useState(0);
  const [running, setRunning] = useState(auto);
  const n = items.length;

  const next = () => setFront((f) => (f + 1) % n);

  useEffect(() => {
    if (!running || reduced) return;
    const id = window.setInterval(next, 2600);
    return () => window.clearInterval(id);
    // next berubah setiap render, tetapi cukup memakai n sebagai pemicu ulang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, reduced, n]);

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      <div className="relative h-56 w-56">
        {items.map((item, i) => {
          // Posisi relatif terhadap kartu depan: 0 = depan, n-1 = paling belakang.
          const rel = (i - front + n) % n;
          return (
            <motion.button
              key={item.title}
              type="button"
              aria-label={`${item.title}${rel === 0 ? ", kartu depan" : ""}`}
              onClick={rel === 0 ? next : undefined}
              className={cn(
                "absolute inset-0 flex cursor-pointer items-end rounded-2xl border border-white/20 p-5 text-left text-base font-semibold text-white shadow-xl",
                item.tone ?? "bg-ink",
                rel !== 0 && "pointer-events-none",
              )}
              style={{ zIndex: n - rel }}
              animate={{
                y: rel * -14,
                scale: 1 - rel * 0.06,
                rotate: rel === 0 ? 0 : rel * 2,
                opacity: rel >= 3 ? 0 : 1,
              }}
              transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 300, damping: 28 }}
            >
              {item.title}
            </motion.button>
          );
        })}
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-fg-muted">
        <input type="checkbox" checked={running} onChange={(e) => setRunning(e.target.checked)} className="size-4" />
        Otomatis
      </label>
    </div>
  );
}
