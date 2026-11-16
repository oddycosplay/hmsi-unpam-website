"use client";
// Terinspirasi dari blok ASCII wake (bencho.dev). Kode ditulis ulang, bukan disalin.

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

export interface AsciiWakeProps {
  cols?: number;
  rows?: number;
  className?: string;
}

// Karakter dari paling tipis ke paling tebal. Jejak yang baru dibuat tampil lebih tebal lalu memudar.
const RAMP = [".", ":", "+", "*", "#", "@"];

/** Jejak karakter yang mengikuti kursor di atas kisi titik. Area yang baru disentuh menebal lalu kembali menjadi titik. */
export function AsciiWake({ cols = 48, rows = 14, className }: AsciiWakeProps) {
  const reduced = useReducedMotion();
  const heat = useRef<Float32Array>(new Float32Array(cols * rows));
  const [frame, setFrame] = useState(0);
  const [lines, setLines] = useState<string[]>([]);
  const last = useRef<{ c: number; r: number } | null>(null);

  // Peluruhan jejak: setiap tick mengurangi panas, dan tampilan hanya diperbarui saat ada yang berubah.
  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      const h = heat.current;
      let changed = false;
      for (let i = 0; i < h.length; i += 1) {
        if (h[i] > 0) {
          h[i] = Math.max(0, h[i] - 0.08);
          changed = true;
        }
      }
      if (changed) setFrame((f) => f + 1);
    }, 60);
    return () => window.clearInterval(id);
  }, [reduced]);

  useEffect(() => {
    const h = heat.current;
    const out: string[] = [];
    for (let r = 0; r < rows; r += 1) {
      let line = "";
      for (let c = 0; c < cols; c += 1) {
        const v = h[r * cols + c];
        const k = Math.min(RAMP.length - 1, Math.floor(v * RAMP.length));
        line += v > 0.02 ? RAMP[k] : " ";
      }
      out.push(line);
    }
    setLines(out);
  }, [frame, cols, rows]);

  const paint = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const c = Math.floor(((e.clientX - rect.left) / rect.width) * cols);
    const r = Math.floor(((e.clientY - rect.top) / rect.height) * rows);
    const h = heat.current;
    const from = last.current ?? { c, r };
    const steps = Math.max(Math.abs(c - from.c), Math.abs(r - from.r), 1);
    for (let s = 0; s <= steps; s += 1) {
      const x = Math.round(from.c + ((c - from.c) * s) / steps);
      const y = Math.round(from.r + ((r - from.r) * s) / steps);
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= cols || yy >= rows) continue;
          const i = yy * cols + xx;
          h[i] = Math.min(1, h[i] + (dx === 0 && dy === 0 ? 0.9 : 0.4));
        }
      }
    }
    last.current = { c, r };
    setFrame((f) => f + 1);
  };

  return (
    <div
      className={cn("inline-block cursor-crosshair select-none rounded-xl bg-surface p-4 font-mono text-[11px] leading-[1.15] text-fg", className)}
      onPointerMove={paint}
      onPointerLeave={() => (last.current = null)}
      aria-hidden
    >
      <pre className="m-0">{lines.join("\n")}</pre>
    </div>
  );
}
