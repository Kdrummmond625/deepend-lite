"use client";

import type { Player } from "@/lib/players";

interface Props {
  players: Player[];
  activeIndex: number;
}

export default function PlayerStrip({ players, activeIndex }: Props) {
  if (players.length === 0) return null;

  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto px-4 py-2.5"
      style={{ scrollbarWidth: "none", borderBottom: "1.5px solid rgba(26,18,0,0.06)" }}
    >
      {players.map((p, i) => {
        const isActive = i === activeIndex % players.length;
        return (
          <div
            key={p.id}
            className="flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[14px] font-bold transition-all duration-300"
            style={{
              fontFamily: "var(--font-condensed)",
              background: isActive ? "var(--ink)" : "white",
              border: isActive ? "2px solid var(--ink)" : "2px solid rgba(26,18,0,0.08)",
              color: isActive ? "var(--yellow)" : "rgba(26,18,0,0.35)",
            }}
          >
            <span
              className="rounded-full"
              style={{
                width: "6px",
                height: "6px",
                background: isActive ? "var(--yellow)" : "rgba(26,18,0,0.2)",
                animation: isActive ? "pdot 1.4s infinite" : "none",
                flexShrink: 0,
              }}
            />
            {p.name}
          </div>
        );
      })}
      <style>{`
        @keyframes pdot {
          0%,100%{transform:scale(1);opacity:1}
          50%{transform:scale(0.5);opacity:0.3}
        }
      `}</style>
    </div>
  );
}
