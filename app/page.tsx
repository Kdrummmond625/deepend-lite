"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Mode = "typing" | "deleting";

export default function Home() {
  // Header stays present at all times (no typing)
  const headerLine1 = "What happens";
  const headerLine2 = "when?";

  // Only these lines type + delete backwards, looping forever
  const lines = useMemo(
    () => [
      "Things get layered",
      "Patterns get louder",
      "Comfort hides intent",
      "& Truth becomes subjective",
    ],
    []
  );

  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [mode, setMode] = useState<Mode>("typing");

  // ----- TIMING (slower, cleaner) -----
  const TYPE_MS = 70;        // typing speed
  const DELETE_MS = 38;      // delete speed (a bit faster than typing)
  const HOLD_FULL_MS = 900;  // pause when a line is fully typed
  const HOLD_EMPTY_MS = 220; // pause after fully deleted

  useEffect(() => {
    const current = lines[lineIndex] ?? "";
    let t: ReturnType<typeof setTimeout>;

    if (mode === "typing") {
      if (charIndex < current.length) {
        t = setTimeout(() => setCharIndex((c) => c + 1), TYPE_MS);
      } else {
        t = setTimeout(() => setMode("deleting"), HOLD_FULL_MS);
      }
    } else {
      if (charIndex > 0) {
        t = setTimeout(() => setCharIndex((c) => c - 1), DELETE_MS);
      } else {
        t = setTimeout(() => {
          setMode("typing");
          setLineIndex((i) => (i + 1) % lines.length);
        }, HOLD_EMPTY_MS);
      }
    }

    return () => clearTimeout(t);
  }, [mode, charIndex, lineIndex, lines]);

  const currentLine = lines[lineIndex] ?? "";
  const typed = currentLine.slice(0, charIndex);

  return (
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
      {/* BACKDROP (flat + grain) */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[#14302a]" />

        {/* Grain overlay (PNG) */}
        <div
          className="absolute inset-0 opacity-[0.14] mix-blend-overlay"
          style={{
            backgroundImage: "url(/grain.png)",
            backgroundRepeat: "repeat",
            backgroundSize: "320px 320px",
          }}
        />

        {/* Optional vignette */}
        <div className="absolute inset-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.55)]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-xl px-4 pt-4 pb-32">
        {/* HUD */}
        <header className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[11px] tracking-[0.24em] uppercase text-[#f3e3c3]/70">
              Deep End (Lite)
            </div>
            <div className="mt-1 text-[12px] text-[#f3e3c3]/60">
              Session: <span className="text-[#f3e3c3]/70">Ready</span>
            </div>
          </div>
        </header>

        <div className="mt-12">
          <div
            className="rounded-[26px] border-4 border-[#091715]/50 bg-[#0f2722] px-5 py-6"
            style={{
              boxShadow:
                "inset 0 1px 0 rgba(243,227,195,0.10), inset 0 -1px 0 rgba(0,0,0,0.22)",
            }}
          >
            {/* LOGO replaces Deep End text */}
            <div className="flex justify-center">
              <div className="relative grid h-65 w-65 place-items-center overflow-hidden">
                <Image
                  src="/icon-HP-logo.png"
                  alt="Deep End"
                  width={160}
                  height={160}
                  className="h-full w-full object-contain p-3"
                  priority
                />
              </div>
            </div>

            {/* Static headline (always present) */}
            <h6 className="mt-7 text-center font-serif text-[44px] leading-[0.92] tracking-[-0.02em] text-[#f3e3c3]">
              {headerLine1}
              <br />
              {headerLine2}
            </h6>

            {/* Type + delete backwards (one line at a time) */}
            <div className="mt-5 space-y-2 text-center text-[15px] leading-relaxed text-[#f3e3c3]/80">
              {lines.map((_, i) => {
                const isActive = i === lineIndex;
                return (
                  <p key={i}>
                    {isActive ? typed : ""}
                    {isActive ? (
                      <span className="ml-1 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-[#a93b29]" />
                    ) : null}
                  </p>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Dock */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className="grid gap-2">
            <Link href="/play" className="block">
              <button
                type="button"
                className="w-full rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-5 py-4 text-[15px] font-extrabold text-[#f3e3c3] active:translate-y-px"
                style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
              >
                Play
              </button>
            </Link>

            <Link href="/end" className="block">
              <button
                type="button"
                className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-5 py-4 text-[15px] font-semibold text-[#f3e3c3] active:translate-y-px"
                style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
              >
                About The Game
              </button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
