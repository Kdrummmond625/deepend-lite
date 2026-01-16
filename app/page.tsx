"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";

type Mode = "typing" | "deleting";
type HowTab = "ways" | "steps" | "types";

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
      "Truth becomes subjective",
    ],
    []
  );

  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [mode, setMode] = useState<Mode>("typing");

  // Modal state
  const [howOpen, setHowOpen] = useState(false);
  const [howTab, setHowTab] = useState<HowTab>("ways");
  const [openType, setOpenType] = useState<string | null>("1) Stance");

  const sheetRef = useRef<HTMLDivElement | null>(null);

  // ----- TIMING (slower, cleaner) -----
  const TYPE_MS = 70; // typing speed
  const DELETE_MS = 38; // delete speed (a bit faster than typing)
  const HOLD_FULL_MS = 900; // pause when a line is fully typed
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

  // Focus sheet on open + allow ESC to close
  useEffect(() => {
    if (!howOpen) return;
    const t = setTimeout(() => sheetRef.current?.focus(), 0);

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setHowOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [howOpen]);

  // Helpers (inside Home so they can use state without extra props)
  function TabButton({
    label,
    value,
  }: {
    label: string;
    value: HowTab;
  }) {
    const active = howTab === value;

    return (
      <button
        type="button"
        onClick={() => setHowTab(value)}
        className={[
          "rounded-2xl border px-3 py-2 text-[13px] font-semibold active:translate-y-px",
          active
            ? "border-[#7d2c20] bg-[#a93b29] text-[#f3e3c3]"
            : "border-[#091715]/60 bg-[#14302a] text-[#f3e3c3]/85",
        ].join(" ")}
        style={
          active ? { boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" } : undefined
        }
        aria-pressed={active}
      >
        {label}
      </button>
    );
  }

  function TypeAccordion({
    title,
    subtitle,
    exampleTitle,
    exampleBody,
    tip,
  }: {
    title: string;
    subtitle: string;
    exampleTitle: string;
    exampleBody: string;
    tip: string;
  }) {
    const isOpen = openType === title;

    return (
      <div className="rounded-2xl border border-[#091715]/60 bg-[#14302a]/35">
        <button
          type="button"
          onClick={() => setOpenType(isOpen ? null : title)}
          className="flex w-full items-start justify-between gap-4 p-4 text-left"
          aria-expanded={isOpen}
        >
          <div>
            <div className="text-[15px] font-semibold text-[#f3e3c3]">
              {title}
            </div>
            <div className="mt-1 text-[13px] leading-relaxed text-[#f3e3c3]/75">
              {subtitle}
            </div>
          </div>

          <div
            className="mt-1 grid h-7 w-7 place-items-center rounded-xl border border-[#091715]/60 bg-[#0f2722] text-[#f3e3c3]/75"
            aria-hidden="true"
          >
            {isOpen ? "–" : "+"}
          </div>
        </button>

        {isOpen ? (
          <div className="px-4 pb-4">
            <div className="h-px bg-[#091715]/60" />
            <div className="mt-3 text-[13px] leading-relaxed text-[#f3e3c3]/85">
              <div className="font-semibold text-[#f3e3c3]">{exampleTitle}</div>
              <div className="mt-1 text-[#f3e3c3]/80">{exampleBody}</div>
              <div className="mt-3 text-[#f3e3c3]/75">{tip}</div>
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  function openHowToPlay() {
    setHowTab("ways");
    setOpenType("1) Stance");
    setHowOpen(true);
  }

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
            {/* LOGO */}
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

            {/* Static headline */}
            <h1 className="mt-7 text-center font-serif text-[44px] leading-[0.92] tracking-[-0.02em] text-[#f3e3c3]">
              {headerLine1}
              <br />
              {headerLine2}
            </h1>

            {/* Type + delete (one line only, not pill-stacked) */}
            <div className="mt-6 text-center">
              <div className="text-[15px] leading-relaxed text-[#f3e3c3]/80">
                {typed}
                <span className="ml-1 inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse bg-[#a93b29]" />
              </div>
            </div>

            {/* Start line */}
            <div className="mt-10 text-center font-serif text-[34px] leading-[0.98] tracking-[-0.02em] text-[#f3e3c3]">
              Find out…
              <br />
              Press play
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

            {/* Replace About The Game with How to Play (modal) */}
            <button
              type="button"
              onClick={openHowToPlay}
              className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-5 py-4 text-[15px] font-semibold text-[#f3e3c3] active:translate-y-px"
              style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
            >
              How to play
            </button>
          </div>
        </div>
      </div>

      {/* HOW TO PLAY MODAL (tabbed bottom sheet) */}
      {howOpen ? (
        <div className="fixed inset-0 z-[60]">
          {/* overlay */}
          <button
            type="button"
            aria-label="Close"
            onClick={() => setHowOpen(false)}
            className="absolute inset-0 bg-black/55"
          />

          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div
              ref={sheetRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="How to play Deep End (Lite)"
              className="rounded-[26px] border border-[#091715]/60 bg-[#0f2722] shadow-[0_30px_140px_rgba(0,0,0,0.55)] outline-none"
              onMouseDown={(e) => {
                // prevent accidental close when clicking inside
                e.stopPropagation();
              }}
              style={{
                boxShadow:
                  "inset 0 1px 0 rgba(243,227,195,0.10), 0 30px 140px rgba(0,0,0,0.55)",
              }}
            >
              {/* Header (sticky) */}
              <div className="sticky top-0 z-10 rounded-t-[26px] border-b border-[#091715]/60 bg-[#0f2722] px-4 pt-4 pb-3">
                <div className="flex items-center justify-between">
                  <div className="text-[11px] tracking-[0.24em] uppercase text-[#f3e3c3]/70">
                    How to play
                  </div>
                  <button
                    type="button"
                    onClick={() => setHowOpen(false)}
                    className="rounded-2xl border border-[#091715]/60 bg-[#14302a] px-3 py-2 text-[13px] font-semibold text-[#f3e3c3] active:translate-y-px"
                  >
                    Close
                  </button>
                </div>

                {/* Tabs */}
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <TabButton label="Ways" value="ways" />
                  <TabButton label="Steps" value="steps" />
                  <TabButton label="Card types" value="types" />
                </div>
              </div>

              {/* Content (scroll) */}
              <div className="max-h-[70vh] overflow-y-auto px-4 pb-4">
                {/* WAYS */}
                {howTab === "ways" ? (
                  <div className="pt-4">
                    <p className="text-[14px] leading-relaxed text-[#f3e3c3]/80">
                      Decide how you want to play.
                    </p>

                    <div className="mt-4 space-y-3">
                      <div className="rounded-2xl border border-[#091715]/60 bg-[#14302a]/35 p-4">
                        <div className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#f3e3c3]/80">
                          Solo
                        </div>
                        <div className="mt-2 text-[14px] leading-relaxed text-[#f3e3c3]/85">
                          Use Deep End prompts to journal or for solo self reflection.
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#091715]/60 bg-[#14302a]/35 p-4">
                        <div className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#f3e3c3]/80">
                          2 players
                        </div>
                        <div className="mt-2 text-[14px] leading-relaxed text-[#f3e3c3]/85">
                          For when you want to get closer to someone.
                        </div>
                      </div>

                      <div className="rounded-2xl border border-[#091715]/60 bg-[#14302a]/35 p-4">
                        <div className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#f3e3c3]/80">
                          3+ players
                        </div>
                        <div className="mt-2 text-[14px] leading-relaxed text-[#f3e3c3]/85">
                          Playing with 3+ players makes the game more like a game — hear
                          multiple perspectives at once.
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* STEPS */}
                {howTab === "steps" ? (
                  <div className="pt-4">
                    <div className="rounded-2xl border border-[#091715]/60 bg-[#14302a]/35 p-4">
                      <div className="text-[12px] font-semibold tracking-[0.14em] uppercase text-[#f3e3c3]/80">
                        How to play
                      </div>

                      <ol className="mt-3 space-y-2 pl-5 text-[14px] leading-relaxed text-[#f3e3c3]/85 list-decimal">
                        <li>Decide how you want to play</li>
                        <li>Pick your category</li>
                        <li>Respond to your card</li>
                         <li>Other players take turns answering</li>
                         <li>Repeat steps 2-4</li>
                      </ol>

                      <p className="mt-4 text-[13px] leading-relaxed text-[#f3e3c3]/75">
                        The game is made to spark conversation talk if you want. Just don’t
                        turn every card into a speech.
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* CARD TYPES */}
                {howTab === "types" ? (
                  <div className="pt-4 space-y-3">
                    <TypeAccordion
                      title="1) Stance"
                      subtitle="This card asks you to pick a side."
                      exampleTitle="Example: Ask or Assume"
                      exampleBody={`Answer: "I assume."`}
                      tip="Tip: answer first. Keep the explanation light unless someone asks for more information."
                    />

                    <TypeAccordion
                      title="2) Fill in the blank"
                      subtitle="Finish the sentence."
                      exampleTitle="Example: I know I’ve had enough when __"
                      exampleBody={`Answer: "I start complaining regularly."`}
                      tip="Tip: pull from your lived experience or what you believe you will do."
                    />

                    <TypeAccordion
                      title="3) Questions"
                      subtitle="This one is simple: answer the question. Add as much or little context as needed."
                      exampleTitle="Example: Does it hurt more to stay or start over?"
                      exampleBody={`Answer: "Start over." I find it difficult to remove people from my life.`}
                      tip="Tip: be honest when you answer people can and may call you out."
                    />

                  </div>
                ) : null}
              </div>

              {/* Footer */}
              <div className="border-t border-[#091715]/60 px-4 py-3">
                <Link href="/play" className="block">
                  <button
                    type="button"
                    className="w-full rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-5 py-3.5 text-[15px] font-extrabold text-[#f3e3c3] active:translate-y-px"
                    style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                    onClick={() => setHowOpen(false)}
                  >
                    Start Game
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
