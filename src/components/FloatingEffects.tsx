"use client";

import React, { useMemo } from "react";
import type { AnimationStyle } from "@/lib/types";

interface FloatingEffectsProps {
  mode: AnimationStyle;
  accentColor?: string;
  isDark?: boolean;
  count?: number;
  contained?: boolean;
}

const SYMBOLS: Record<AnimationStyle, string[]> = {
  hearts: ["♥", "♡", "💕", "❤"],
  flowers: ["🌸", "🌷", "✿", "❀"],
  sparkles: ["✦", "✧", "✨", "⋆"],
  confetti: ["●", "◆", "✦", "▲"],
  minimal: ["·", "✦"],
};

const CONFETTI_COLORS = ["#F43F5E", "#F59E0B", "#EC4899", "#14B8A6", "#8B5CF6", "#FB7185"];

function seeded(index: number, offset: number) {
  const x = Math.sin(index * 12.9898 + offset * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function FloatingEffects({
  mode,
  accentColor,
  isDark = false,
  count = 16,
  contained = false,
}: FloatingEffectsProps) {
  const particles = useMemo(() => {
    const actualCount = mode === "minimal" ? 8 : count;
    const pool = SYMBOLS[mode] || SYMBOLS.hearts;
    return Array.from({ length: actualCount }, (_, i) => {
      const left = seeded(i, 1) * 96 + 2;
      const delay = seeded(i, 2) * 10;
      const duration = mode === "minimal" ? 18 + seeded(i, 3) * 10 : 10 + seeded(i, 3) * 9;
      const size = mode === "confetti" ? 10 + seeded(i, 4) * 8 : 13 + seeded(i, 4) * 14;
      const drift = (seeded(i, 5) - 0.5) * 60;
      const spin = (seeded(i, 6) - 0.5) * 90;
      const glyph = pool[i % pool.length];
      const color =
        mode === "confetti"
          ? CONFETTI_COLORS[i % CONFETTI_COLORS.length]
          : accentColor || (isDark ? "rgba(255, 220, 232, 0.72)" : "rgba(223, 58, 109, 0.52)");

      return { id: i, left, delay, duration, size, drift, spin, glyph, color };
    });
  }, [mode, accentColor, isDark, count]);

  return (
    <div
      aria-hidden="true"
      className={`${
        contained ? "absolute" : "fixed"
      } inset-0 overflow-hidden pointer-events-none select-none z-0`}
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="particle-float absolute bottom-0"
          style={
            {
              left: `${p.left}%`,
              fontSize: `${p.size}px`,
              color: p.color,
              "--delay": `${-p.delay}s`,
              "--duration": `${p.duration}s`,
              "--drift": `${p.drift}px`,
              "--spin": `${p.spin}deg`,
              top: contained ? undefined : undefined,
            } as React.CSSProperties
          }
        >
          {p.glyph}
        </span>
      ))}
    </div>
  );
}
