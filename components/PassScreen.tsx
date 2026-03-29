"use client";

import type { Player } from "@/lib/players";

interface Props {
  player: Player;
  onReady: () => void;
}

export default function PassScreen({ player, onReady }: Props) {
  return (
    <div
      className="fixed inset-0 z-40 flex flex-col items-center justify-center px-5"
      style={{ background: "var(--cream)" }}
    >
      {/* Noise dots */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(26,18,0,0.04) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div
        className="relative w-full rounded-[28px] flex flex-col items-center text-center gap-4 px-7 py-12 overflow-hidden"
        style={{
          background: "var(--yellow)",
          boxShadow: "0 6px 0 rgba(26,18,0,0.12)",
        }}
      >
        {/* Inner noise */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(26,18,0,0.04) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />

        <div
          className="text-[10px] tracking-[0.3em] uppercase relative z-10"
          style={{ fontFamily: "var(--font-mono)", color: "rgba(26,18,0,0.4)" }}
        >
          Pass the phone to
        </div>

        <h2
          className="leading-none relative z-10"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(52px, 15vw, 72px)",
            color: "var(--ink)",
            letterSpacing: "0.02em",
          }}
        >
          {player.name}
        </h2>

        {/* Bouncing phone */}
        <div
          className="w-18 h-18 rounded-[18px] flex items-center justify-center text-4xl relative z-10"
          style={{
            background: "var(--ink)",
            width: "72px",
            height: "72px",
            animation: "passBounce 2s ease-in-out infinite",
          }}
        >
          📱
        </div>

        <p
          className="text-[16px] font-semibold max-w-[220px] leading-snug relative z-10"
          style={{ fontFamily: "var(--font-condensed)", color: "rgba(26,18,0,0.45)" }}
        >
          Hand it over. They flip the card when ready.
        </p>

        <button
          type="button"
          onClick={onReady}
          className="w-full rounded-full py-5 text-[20px] tracking-wide border-none cursor-pointer relative z-10 active:translate-y-[3px]"
          style={{
            fontFamily: "var(--font-display)",
            background: "var(--ink)",
            color: "var(--yellow)",
            boxShadow: "0 4px 0 rgba(26,18,0,0.2)",
            transition: "all 0.15s",
          }}
        >
          I&rsquo;ve got it — show the card
        </button>
      </div>

      <style>{`
        @keyframes passBounce {
          0%,100%{transform:translateY(0) rotate(-2deg)}
          50%{transform:translateY(-10px) rotate(2deg)}
        }
      `}</style>
    </div>
  );
}
