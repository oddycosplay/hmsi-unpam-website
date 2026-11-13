"use client";
// Terinspirasi dari blok Slingshot (bencho.dev). Kode ditulis ulang, bukan disalin.

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export interface SlingshotProps {
  /** Jarak tarik maksimum dalam piksel. */
  maxPull?: number;
  className?: string;
}

const W = 320;
const H = 200;
const ANCHOR = { x: W / 2, y: 150 };

/** Tarik bola ke belakang, lalu lepaskan. Bola meluncur ke arah tarikan dan kembali ke tempat semula dengan pegas. */
export function Slingshot({ maxPull = 90, className }: SlingshotProps) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const bx = useMotionValue(0);
  const by = useMotionValue(0);
  const sx = useSpring(bx, { stiffness: 380, damping: 14 });
  const sy = useSpring(by, { stiffness: 380, damping: 14 });
  const band = useTransform([sx, sy], ([x, y]: number[]) => `M ${ANCHOR.x - 60} ${ANCHOR.y - 10} Q ${ANCHOR.x + x / 2} ${ANCHOR.y + y / 2 + 30} ${ANCHOR.x + x} ${ANCHOR.y + y}`);

  const pull = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = ((e.clientX - rect.left) / rect.width) * W - ANCHOR.x;
    const py = ((e.clientY - rect.top) / rect.height) * H - ANCHOR.y;
    const d = Math.hypot(px, py);
    const k = d > maxPull ? maxPull / d : 1;
    bx.set(-px * k);
    by.set(-py * k);
  };

  const release = () => {
    setDragging(false);
    if (reduced) {
      bx.set(0);
      by.set(0);
      return;
    }
    // Lepaskan: bola terbang melewati tarikan lalu kembali ke pangkal.
    bx.set(bx.get() * -1.6);
    by.set(by.get() * -1.6);
    window.setTimeout(() => {
      bx.set(0);
      by.set(0);
    }, 260);
  };

  return (
    <div
      ref={ref}
      className={cn("relative mx-auto w-full max-w-sm touch-none select-none", className)}
      onPointerDown={(e) => {
        setDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId);
        pull(e);
      }}
      onPointerMove={(e) => dragging && pull(e)}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" aria-hidden>
        <rect x={0} y={0} width={W} height={H} rx={16} className="fill-soft" />
        <rect x={ANCHOR.x - 70} y={ANCHOR.y - 6} width={20} height={36} rx={4} className="fill-slate-400" />
        <rect x={ANCHOR.x + 50} y={ANCHOR.y - 6} width={20} height={36} rx={4} className="fill-slate-400" />
        <motion.path d={band} className="fill-none stroke-ink" strokeWidth={4} strokeLinecap="round" />
      </svg>
      <motion.div
        role="img"
        aria-label="Bola ketapel"
        className="absolute size-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-red shadow-md"
        style={{ left: `${((ANCHOR.x + 0) / W) * 100}%`, top: `${(ANCHOR.y / H) * 100}%`, x: sx, y: sy }}
      />
    </div>
  );
}
