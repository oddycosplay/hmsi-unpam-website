"use client";
// Terinspirasi dari blok Card stack (bencho.dev). Kode ditulis ulang, bukan disalin.

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface CardStackProps {
  /** Teks atau label per kartu, dari depan ke belakang. */
  items?: { title: string; tone?: string }[];
  /** Jumlah derajat kipas saat tumpukan terbuka. */
  spread?: number;
  className?: string;
}

const DEFAULT_ITEMS = [
  { title: "Satu", tone: "bg-brand-blue" },
  { title: "Dua", tone: "bg-brand-red" },
  { title: "Tiga", tone: "bg-ink" },
  { title: "Empat", tone: "bg-slate-500" },
  { title: "Lima", tone: "bg-slate-700" },
];

/** Tumpukan kartu yang terbuka kipas saat disentuh, dan kartu paling depan dipindah ke belakang saat diklik. */
export function CardStack({ items = DEFAULT_ITEMS, spread = 12, className }: CardStackProps) {
  const reduced = useReducedMotion();
  const [hover, setHover] = useState(false);
  const [order, setOrder] = useState(() => items.map((_, i) => i));
  const mid = (items.length - 1) / 2;

  const cycle = () => setOrder((prev) => [...prev.slice(1), prev[0]]);

  return (
    <div
      className={cn("relative mx-auto h-56 w-44 select-none", className)}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      {order.map((idx, pos) => {
        const item = items[idx];
        const offset = pos - mid;
        const rotate = hover ? offset * (spread / Math.max(1, mid)) : offset * 1.5;
        const x = hover ? offset * 18 : offset * 2;
        const isFront = pos === 0;
        return (
          <motion.button
            key={idx}
            type="button"
            aria-label={`Kartu ${item.title}`}
            onClick={isFront ? cycle : undefined}
            className={cn(
              "absolute inset-0 flex cursor-pointer items-end rounded-xl border border-white/20 p-4 text-left text-sm font-semibold text-white shadow-lg",
              item.tone ?? "bg-ink",
              !isFront && "pointer-events-none",
            )}
            style={{ zIndex: items.length - pos, originY: 1 }}
            animate={{ rotate: rotate, x, y: hover ? -pos * 4 : -pos * 1 }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 26 }}
          >
            {item.title}
          </motion.button>
        );
      })}
    </div>
  );
}
