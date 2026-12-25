import { useEffect, useState } from "react";

/** Decorative Sube/Baja duel: green and red lines keep crossing a dashed target line, looping behind the logo. */
export function DuelLines() {
  const up = "M0 34 C25 14 50 14 75 30 S125 50 150 26 S200 8 225 28 S275 46 300 34";
  const down = "M0 30 C25 48 50 46 75 32 S125 12 150 34 S200 52 225 32 S275 16 300 30";
  return <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-60">
    <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-hot-foreground/40" />
    <svg viewBox="0 0 300 64" preserveAspectRatio="none" className="duel-scroll absolute inset-y-0 left-0 h-full w-[200%]">
      {[0, 300].map((x) => <g key={x} transform={`translate(${x / 2} 0) scale(0.5 1)`}>
        <path d={up} fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={down} fill="none" stroke="var(--destructive)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>)}
    </svg>
  </span>;
}

/** Seconds left in the current 5-minute round (rounds start on 5-minute marks); client-only to avoid hydration drift. */
export function useRoundClock() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => { const tick = () => setLeft(300 - (Math.floor(Date.now() / 1000) % 300)); tick(); const id = setInterval(tick, 1000); return () => clearInterval(id); }, []);
  return left == null ? "5:00" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
}