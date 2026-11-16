"use client";
// Terinspirasi dari blok Rolling counter (bencho.dev). Kode ditulis ulang, bukan disalin.

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface RollingCounterProps {
  initial?: number;
  min?: number;
  max?: number;
  className?: string;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/** Angka yang digit-digitnya berguling seperti odometer. Tekan tombol untuk mengubah, tahan untuk mempercepat. */
export function RollingCounter({ initial = 0, min = -999, max = 999, className }: RollingCounterProps) {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(initial);
  const hold = useRef<number | null>(null);
  const holdTimer = useRef<number | null>(null);

  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const step = (d: number) => setValue((v) => clamp(v + d));

  const stopHold = () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    if (hold.current) window.clearInterval(hold.current);
    holdTimer.current = null;
    hold.current = null;
  };

  useEffect(() => stopHold, []);

  const startHold = (d: number) => (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    step(d);
    // Setelah jeda awal, ubah nilai lebih cepat selama tombol ditahan.
    holdTimer.current = window.setTimeout(() => {
      hold.current = window.setInterval(() => step(d), 60);
    }, 350);
  };

  const abs = Math.abs(value).toString().padStart(3, "0");
  const digits = abs.split("").map(Number);

  return (
    <div className={cn("inline-flex select-none flex-col items-center gap-3", className)}>
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Kurangi"
          onPointerDown={startHold(-1)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-subtle text-xl font-bold"
        >
          −
        </button>
        <div className="flex items-center text-4xl font-bold tabular-nums" aria-live="polite" aria-label={`Nilai ${value}`}>
          {value < 0 && <span className="mr-1">−</span>}
          {digits.map((d, i) => (
            <div key={i} className="relative h-12 w-9 overflow-hidden">
              <motion.div
                className="absolute inset-x-0 top-0 flex flex-col items-center"
                initial={false}
                animate={{ y: `${-d * 3}rem` }}
                transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 220, damping: 26 }}
              >
                {DIGITS.map((n) => (
                  <span key={n} className="flex h-12 items-center">
                    {n}
                  </span>
                ))}
              </motion.div>
            </div>
          ))}
        </div>
        <button
          type="button"
          aria-label="Tambah"
          onPointerDown={startHold(1)}
          onPointerUp={stopHold}
          onPointerLeave={stopHold}
          className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-subtle text-xl font-bold"
        >
          +
        </button>
      </div>
    </div>
  );
}
