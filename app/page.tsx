"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type HowTab = "ways" | "steps" | "types";

export default function Home() {
  const supportingLine = "A Digital Conversation game";

  // Modal state — unchanged
  const [howOpen, setHowOpen] = useState(false);
  const [howTab, setHowTab] = useState<HowTab>("ways");
  const [openType, setOpenType] = useState<string | null>("1) Stance");

  const sheetRef = useRef<HTMLDivElement | null>(null);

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

  function TabButton({ label, value }: { label: string; value: HowTab }) {
    const active = howTab === value;
    return (
      <button
        type="button"
        onClick={() => setHowTab(value)}
        className={[
          "flex-1 rounded-full border py-2 text-[11px] font-bold tracking-[0.05em] uppercase transition-all active:translate-y-px",
          active
            ? "border-[#c04030] bg-[#c04030] text-[#e8dcc0]"
            : "border-[#e8dcc0]/8 bg-transparent text-[#5e5648]",
        ].join(" ")}
        style={active ? { boxShadow: "0 4px 16px rgba(192,64,48,.3)" } : undefined}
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
      <div className="rounded-2xl border border-[#e8dcc0]/7 bg-[#e8dcc0]/3">
        <button
          type="button"
          onClick={() => setOpenType(isOpen ? null : title)}
          className="flex w-full items-start justify-between gap-4 p-4 text-left"
          aria-expanded={isOpen}
        >
          <div>
            <div
              className="text-[19px] font-semibold text-[#e8dcc0]"
              style={{ fontFamily: "'Fraunces', serif" }}
            >
              {title}
            </div>
            <div className="mt-1 text-[12px] text-[#5e5648]">{subtitle}</div>
          </div>
          <div className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#e8dcc0]/10 bg-[#e8dcc0]/5 text-[#5e5648]">
            {isOpen ? "−" : "+"}
          </div>
        </button>
        {isOpen && (
          <div className="px-4 pb-4">
            <div className="h-px bg-[#e8dcc0]/6" />
            <div className="mt-3 text-[13px] leading-relaxed">
              <div
                className="italic text-[#e8dcc0]/80"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {exampleTitle}
              </div>
              <div
                className="mt-1 font-mono text-[11px] tracking-[0.08em] text-[#d45040]"
                style={{ fontFamily: "'DM Mono', monospace" }}
              >
                {exampleBody}
              </div>
              <div className="mt-3 text-[12px] text-[#5e5648]">{tip}</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  function openHowToPlay() {
    setHowTab("ways");
    setOpenType("1) Stance");
    setHowOpen(true);
  }

  return (
    <main className="relative min-h-dvh overflow-hidden text-[#e8dcc0]"
      style={{ background: "#0b1914" }}>

      {/* ── BACKGROUND ATMOSPHERE ── */}
      <div className="pointer-events-none fixed inset-0 z-0">
        {/* base color */}
        <div className="absolute inset-0" style={{ background: "#0b1914" }} />

        {/* rust glow top */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 100% 55% at 50% 0%, rgba(192,64,48,.18) 0%, transparent 60%)",
          }}
        />
        {/* teal accent bottom-left */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 40% at 8% 100%, rgba(42,80,60,.12) 0%, transparent 55%)",
          }}
        />

        {/*
          TOPO LINES — full coverage SVG pattern tiling across entire screen.
          A soft radial gradient mask dims (not erases) lines behind the
          text/button zone. Lines remain visible everywhere, just quieter at center.
        */}
        <svg
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            {/* The repeating topo pattern — same as the HTML mockup */}
            <pattern
              id="topo-home"
              x="0" y="0"
              width="800" height="320"
              patternUnits="userSpaceOnUse"
            >
              <g stroke="rgba(232,220,192,1)" strokeWidth="0.65" fill="none">
                {/* horizontal contour lines spanning full width */}
                <path d="M-20,40  C60,20  160,15  280,28  C400,41  500,55  620,42  C720,31  780,20  820,35" />
                <path d="M-20,115 C71,101 171,93  291,106 C411,119 506,127 626,114 C726,103 786,92  820,107" />
                <path d="M-20,140 C74,128 174,119 294,132 C414,145 508,151 628,138 C728,127 788,116 820,131" />
                
                <path d="M-20,190 C80,182 180,171 300,184 C420,197 512,199 632,186 C732,175 792,164 820,179" />
                <path d="M-20,215 C83,209 183,197 303,210 C423,223 514,223 634,210 C734,199 794,188 820,203" />
                

                {/* organic closed-curve clusters — terrain depth */}
                <path d="M80,60  C118,38  178,44  214,68  C250,92  248,124 218,134 C188,144 142,132 110,106 C78,80  52,80  80,60Z"  opacity="0.75"/>
                <path d="M96,69  C130,51  182,56  214,77  C246,98  244,122 218,131 C192,140 148,129 118,106 C88,83  70,89  96,69Z"   opacity="0.5"/>
                <path d="M112,78 C142,64  184,68  212,86  C240,104 238,120 216,128 C194,136 154,126 126,106 C98,86  88,96  112,78Z"  opacity="0.32"/>
                <path d="M460,140 C494,120 534,126 554,148 C574,170 568,198 542,206 C516,214 482,200 462,176 C442,152 434,158 460,140Z" opacity="0.7"/>
                <path d="M474,149 C504,132 538,137 556,156 C574,175 568,197 544,204 C520,211 488,199 470,178 C452,157 448,164 474,149Z" opacity="0.45"/>
                <path d="M680,55  C706,40  730,50  740,68  C750,86  740,106 720,110 C700,114 678,100 670,80  C662,60  658,68  680,55Z"  opacity="0.55"/>
                <path d="M200,200 C228,184 264,190 278,208 C292,226 286,248 264,254 C242,260 218,246 206,226 C194,206 178,214 200,200Z" opacity="0.6"/>
              </g>
            </pattern>

            {/*
              Mask: white everywhere (shows lines) but a soft radial at center
              blends to a lower opacity — lines dim behind text, not disappear.
              The center goes to ~30% opacity lines, edges stay at 100%.
            */}
            <radialGradient id="topo-dim" cx="50%" cy="48%" r="38%" fx="50%" fy="48%">
              <stop offset="0%"   stopColor="white" stopOpacity="0.18" />
              <stop offset="60%"  stopColor="white" stopOpacity="0.55" />
              <stop offset="100%" stopColor="white" stopOpacity="1" />
            </radialGradient>
            <mask id="topo-home-mask">
              <rect width="100%" height="100%" fill="url(#topo-dim)" />
            </mask>
          </defs>

          {/* tiled pattern at base opacity */}
          <rect
            width="100%" height="100%"
            fill="url(#topo-home)"
            opacity="0.18"
            mask="url(#topo-home-mask)"
          />
        </svg>

        
      </div>

      {/* ── CONTENT ── */}
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-8 sm:px-12">

        {/* NAV */}
        <header className="flex items-center justify-between pt-14">
          <div
            className="text-[10px] tracking-[0.22em] uppercase text-[#5e5648]"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            Deep End
          </div>
          <Link
            href="/legal"
            className="text-[10px] tracking-[0.14em] uppercase text-[#5e5648] transition-colors hover:text-[#a89e84]"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            Legal
          </Link>
        </header>

        {/* HERO — logo + headline */}
        <div className="flex flex-1 flex-col items-center justify-center text-center">

          {/* LOGO with halo rings */}
          <div className="relative mb-9 flex items-center justify-center">
            {/* outer halo */}
            <div
              className="absolute rounded-full border border-[rgba(192,64,48,0.07)]"
              style={{
                inset: "-48px",
                animation: "haloPulse 4s ease-in-out 0.9s infinite",
              }}
            />
            {/* inner halo */}
            <div
              className="absolute rounded-full border border-[rgba(192,64,48,0.1)]"
              style={{
                inset: "-26px",
                animation: "haloPulse 4s ease-in-out infinite",
              }}
            />
            <div
              style={{
                animation: "logoFloat 6s ease-in-out infinite",
                filter:
                  "drop-shadow(0 16px 52px rgba(192,64,48,.5)) drop-shadow(0 5px 12px rgba(0,0,0,.7))",
              }}
            >
              <Image
                src="/icon-HP-logo.png"
                alt="Deep End"
                width={150}
                height={150}
                className="relative z-10 rounded-full"
                priority
              />
            </div>
          </div>

          {/* HEADLINE */}
          <h1
  className="mt-10 mb-3 leading-[0.91] tracking-[-0.02em] text-[#e8dcc0]"
  style={{
    fontFamily: "'Fraunces', serif",
    fontSize: "clamp(50px, 14vw, 60px)",
    fontWeight: 800,
  }}
>
  <span
    className="inline-block bg-[#0b1914] px-[14px] py-[8px]"
    style={{ WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}
  >
    Uncover
  </span>
  <br />
  <span
    className="inline-block bg-[#0b1914] px-[14px] py-[8px]"
    style={{ WebkitBoxDecorationBreak: "clone", boxDecorationBreak: "clone" }}
  >
    what stays
  </span>
  <br />
  <em
    className="inline-block bg-[#0b1914] px-[14px] py-[8px]"
    style={{
      WebkitBoxDecorationBreak: "clone",
      boxDecorationBreak: "clone",
      fontStyle: "italic",
      fontWeight: 600,
      color: "transparent",
      WebkitTextStroke: "1.5px #c49a40",
    }}
  >
    unspoken
  </em>
</h1>


          {/* SUBHEAD */}
          <p
            className="text-[13px] tracking-[0.2em] uppercase text-[#5e5648]"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            {supportingLine}
          </p>
        </div>

        {/* CTA BUTTONS — generous breathing room */}
        <div className="flex flex-col gap-3 pb-[max(56px,env(safe-area-inset-bottom))] pt-14">
          <Link href="/play" className="block">
            <button
              type="button"
              className="relative w-full overflow-hidden rounded-full border border-[#c04030] bg-[#c04030] py-4.5 text-[14px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all active:translate-y-px hover:-translate-y-0.5"
              style={{
                boxShadow:
                  "0 6px 24px rgba(192,64,48,.35), inset 0 1px 0 rgba(255,255,255,.12)",
              }}
            >
              Play
            </button>
          </Link>

          {/* divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e8dcc0]/7" />
            <span
              className="text-[9px] tracking-[0.14em] uppercase text-[#5e5648]"
              style={{ fontFamily: "'DM Mono', monospace" }}
            >
              or
            </span>
            <div className="h-px flex-1 bg-[#e8dcc0]/7" />
          </div>

          <button
            type="button"
            onClick={openHowToPlay}
            className="w-full rounded-full bg-[#0b1914] border border-[#e8dcc0]/14  py-4 text-[13px] font-semibold tracking-[0.06em] uppercase text-[#a89e84] transition-all active:translate-y-px hover:border-[#e8dcc0]/28 hover:text-[#e8dcc0]"
          >
            How to play
          </button>
        </div>
      </div>

      {/* ── HOW TO PLAY MODAL — logic unchanged, restyled ── */}
      {howOpen && (
        <div className="fixed inset-0 z-60">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setHowOpen(false)}
            className="absolute inset-0 bg-black/55"
          />

          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-8 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div
              ref={sheetRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="How to play Deep End"
              className="rounded-[26px] border border-[#e8dcc0]/8 outline-none"
              style={{
                background: "#081210",
                boxShadow: "0 -20px 60px rgba(0,0,0,.6), inset 0 1px 0 rgba(232,220,192,.04)",
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              {/* sheet handle */}
              <div className="mx-auto mt-3 h-0.75 w-10 rounded-full bg-[#e8dcc0]/9" />

              {/* header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-4">
                <div
                  className="text-[13px] tracking-[0.18em] uppercase text-[#5e5648]"
                  style={{ fontFamily: "'DM Mono', monospace" }}
                >
                  How to play
                </div>
                <button
                  type="button"
                  onClick={() => setHowOpen(false)}
                  className="rounded-full border border-[#e8dcc0]/10 bg-[#e8dcc0]/5 px-4 py-1.5 text-[12px] font-semibold text-[#a89e84] transition-all hover:text-[#e8dcc0]"
                >
                  Close
                </button>
              </div>

              {/* tabs */}
              <div className="flex gap-2 px-5 pt-3">
                <TabButton label="Ways" value="ways" />
                <TabButton label="Steps" value="steps" />
                <TabButton label="Card types" value="types" />
              </div>

              {/* tab content */}
              <div className="max-h-[60vh] overflow-y-auto px-5 pb-4">

                {howTab === "ways" && (
                  <div className="flex flex-col gap-2 pt-4">
                    {[
                      { mode: "Solo", desc: "Some questions dont need an audience" },
                      { mode: "2 Players", desc: "Same card, two answers, one gap between them" },
                      { mode: "3+ Players", desc: "The more people in the room, the more you realize you've all been living differently" },
                    ].map(({ mode, desc }) => (
                      <div
                        key={mode}
                        className="relative overflow-hidden rounded-2xl border border-[#e8dcc0]/7 bg-[#e8dcc0]/3 p-4"
                      >
                        {/* gold top shimmer */}
                        <div
                          className="absolute inset-x-6 top-0 h-px"
                          style={{
                            background:
                              "linear-gradient(90deg, transparent, rgba(196,154,64,.2), transparent)",
                          }}
                        />
                        <div
                          className="mb-2 text-[9px] tracking-[0.18em] uppercase text-[#c49a40]"
                          style={{ fontFamily: "'DM Mono', monospace" }}
                        >
                          {mode}
                        </div>
                        <div
                          className="text-[17px] leading-[1.4] text-[#a89e84]"
                          style={{ fontFamily: "'Fraunces', serif" }}
                        >
                          {desc}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {howTab === "steps" && (
                  <div className="flex flex-col pt-4">
                    {[
                      "Decide how you want to play",
                      "Pick your category",
                      "Respond to your card",
                      "Other players take turns answering",
                      "Repeat steps 2–4",
                    ].map((step, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-4 border-b border-[#e8dcc0]/5 py-3 last:border-0"
                      >
                        <div
                          className="w-9 shrink-0 leading-none text-[#c04030]/20"
                          style={{
                            fontFamily: "'Fraunces', serif",
                            fontSize: "38px",
                            fontWeight: 800,
                          }}
                        >
                          {i + 1}
                        </div>
                        <div
                          className="pt-2 text-[18px] leading-[1.35] text-[#a89e84]"
                          style={{ fontFamily: "'Fraunces', serif" }}
                        >
                          {step}
                        </div>
                      </div>
                    ))}
                    <p
                      className="mt-3 border-l-2 border-[#6a5220] pl-3 text-[14px] italic leading-relaxed text-[#5e5648]"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      The game is made to spark conversation — talk if you want. Just don't
                      turn every card into a speech.
                    </p>
                  </div>
                )}

                {howTab === "types" && (
                  <div className="flex flex-col gap-2 pt-4">
                    <TypeAccordion
                      title="1) Stance"
                      subtitle="This card asks you to pick a side."
                      exampleTitle='Example: "You hear laughter after you walk out the room."'
                      exampleBody='Answer: "I assume."'
                      tip="Answer first. Keep the explanation light unless someone asks for more."
                    />
                    <TypeAccordion
                      title="3) Questions"
                      subtitle="Answer the question. Add as much or as little context as needed."
                      exampleTitle='Example: "Does it hurt more to stay or start over?"'
                      exampleBody='Answer: "Start over."'
                      tip="Answer honestly. People may call you out."
                    />
                  </div>
                )}
              </div>

              {/* footer CTA */}
              <div className="border-t border-[#e8dcc0]/5 px-5 py-4">
                <Link href="/play" className="block" onClick={() => setHowOpen(false)}>
                  <button
                    type="button"
                    className="w-full rounded-full border border-[#c04030] bg-[#c04030] py-[17px] text-[14px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all active:translate-y-px"
                    style={{ boxShadow: "0 6px 24px rgba(192,64,48,.3), inset 0 1px 0 rgba(255,255,255,.1)" }}
                  >
                    Start Game
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── KEYFRAME ANIMATIONS ── */}
      <style>{`
        @keyframes haloPulse {
          0%, 100% { transform: scale(1); opacity: .8; }
          50% { transform: scale(1.05); opacity: .4; }
        }
        @keyframes logoFloat {
          0%, 100% { transform: translateY(0) rotate(-.3deg); }
          50% { transform: translateY(-8px) rotate(.3deg); }
        }
      `}</style>
    </main>
  );
}