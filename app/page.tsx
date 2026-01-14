"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

export default function Home() {
  const segments = useMemo(
    () => [
      "What happens when?",
      "Things get layered.",
      "Patterns get louder.",
      "Comfort hides intent.",
      "& Truth becomes subjective.",
    ],
    []
  );

  const [segIndex, setSegIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [typed, setTyped] = useState<string[]>(() => segments.map(() => ""));
  const [resetTick, setResetTick] = useState(0);

  // ----- TIMING (slower) -----
  const TYPE_MS_HEADER = 65; // header line speed
  const TYPE_MS_BODY = 55;   // body line speed
  const PAUSE_BETWEEN_LINES_MS = 650;
  const PAUSE_AT_END_MS = 2600;

  useEffect(() => {
    let timer: any;

    const current = segments[segIndex] ?? "";
    const doneWithSegment = charIndex >= current.length;
    const doneWithAll = doneWithSegment && segIndex >= segments.length - 1;

    // finished all -> pause -> reset -> loop
    if (doneWithAll) {
      timer = setTimeout(() => {
        setTyped(segments.map(() => ""));
        setSegIndex(0);
        setCharIndex(0);
        setResetTick((v) => v + 1);
      }, PAUSE_AT_END_MS);
      return () => clearTimeout(timer);
    }

    // finished this segment -> pause -> next
    if (doneWithSegment) {
      timer = setTimeout(() => {
        setSegIndex((v) => Math.min(v + 1, segments.length - 1));
        setCharIndex(0);
      }, PAUSE_BETWEEN_LINES_MS);
      return () => clearTimeout(timer);
    }

    // type next character
    const speed = segIndex === 0 ? TYPE_MS_HEADER : TYPE_MS_BODY;

    timer = setTimeout(() => {
      const nextChar = current[charIndex];
      setTyped((prev) => {
        const copy = [...prev];
        copy[segIndex] = (copy[segIndex] ?? "") + nextChar;
        return copy;
      });
      setCharIndex((v) => v + 1);
    }, speed);

    return () => clearTimeout(timer);
  }, [charIndex, segIndex, segments, resetTick]);

  const headerTyped = (typed[0] ?? "").split("\n");
  const showCaret = (i: number) => segIndex === i;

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
              <div className="relative grid h-65 w-65 place-items-center overflow-hidden ">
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

            <h6 className="mt-7 text-center font-serif text-[44px] leading-[0.92] tracking-[-0.02em] text-[#f3e3c3]">
              {headerTyped[0] ?? ""}
              <br />
              {headerTyped[1] ?? ""}
              {showCaret(0) ? (
                <span className="ml-1 inline-block h-[0.95em] w-[2px] translate-y-[2px] animate-pulse bg-[#a93b29]" />
              ) : null}
            </h6>

            <div className="mt-5 space-y-2 text-center text-[15px] leading-relaxed text-[#f3e3c3]/80">
              <p>
                {typed[1] ?? ""}
                {showCaret(1) ? (
                  <span className="ml-1 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-[#a93b29]" />
                ) : null}
              </p>
              <p>
                {typed[2] ?? ""}
                {showCaret(2) ? (
                  <span className="ml-1 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-[#a93b29]" />
                ) : null}
              </p>
              <p>
                {typed[3] ?? ""}
                {showCaret(3) ? (
                  <span className="ml-1 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-[#a93b29]" />
                ) : null}
              </p>
              <p>
                {typed[4] ?? ""}
                {showCaret(4) ? (
                  <span className="ml-1 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-[#a93b29]" />
                ) : null}
              </p>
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
