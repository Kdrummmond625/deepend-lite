"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type HowTab = "ways" | "steps" | "types";

const LINES = [
  "You don't know what's driving it.",
  "You've seen this before. You still don't get it.",
  "Familiar doesn't mean understood.",
  "You're reading the behavior. Not the meaning.",
  "The pattern isn't the whole story.",
];

const PREVIEW_CARDS = [
  { text: '"Which causes more friction: assumptions left untested or questions asked too soon?"' },
  { text: '"When you let go do you do it gradually or all at once?"' },
  { text: '"Do you seek closeness when anxious or create space?"' },
];

export default function Home() {
  const supportingLine = "A Digital Conversation game";

  // ── Typing animation ──────────────────────────────────────────────────────
  const [lineIndex, setLineIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const line = LINES[lineIndex] ?? "";
    let t: ReturnType<typeof setTimeout>;
    if (!deleting) {
      if (charIndex < line.length) {
        t = setTimeout(() => setCharIndex((c) => c + 1), 52);
      } else {
        t = setTimeout(() => setDeleting(true), 1600);
      }
    } else {
      if (charIndex > 0) {
        t = setTimeout(() => setCharIndex((c) => c - 1), 26);
      } else {
        t = setTimeout(() => {
          setDeleting(false);
          setLineIndex((i) => (i + 1) % LINES.length);
        }, 350);
      }
    }
    return () => clearTimeout(t);
  }, [deleting, charIndex, lineIndex]);

  const typed = (LINES[lineIndex] ?? "").slice(0, charIndex);

  // ── Modal state — unchanged ───────────────────────────────────────────────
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
        className="flex-1 rounded-full py-2 text-[11px] font-bold tracking-[0.05em] uppercase transition-all active:translate-y-px"
        style={{
          fontFamily: "'DM Mono', monospace",
          border: active ? "2px solid #FF5C1A" : "2px solid rgba(26,18,0,0.1)",
          background: active ? "#FF5C1A" : "transparent",
          color: active ? "#fff" : "#8a7a60",
          boxShadow: active ? "0 4px 16px rgba(255,92,26,0.25)" : "none",
        }}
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
      <div
        className="rounded-2xl overflow-hidden"
        style={{ border: "1.5px solid rgba(26,18,0,0.08)", background: "white" }}
      >
        <button
          type="button"
          onClick={() => setOpenType(isOpen ? null : title)}
          className="flex w-full items-start justify-between gap-4 p-4 text-left"
          aria-expanded={isOpen}
        >
          <div>
            <div
              className="text-[18px] font-bold"
              style={{ fontFamily: "'Bebas Neue', sans-serif", color: "#1A1200", letterSpacing: "0.03em" }}
            >
              {title}
            </div>
            <div
              className="mt-1 text-[12px] font-semibold"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#8a7a60" }}
            >
              {subtitle}
            </div>
          </div>
          <div
            className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full font-bold"
            style={{ border: "1.5px solid rgba(26,18,0,0.12)", color: "#8a7a60" }}
          >
            {isOpen ? "−" : "+"}
          </div>
        </button>
        {isOpen && (
          <div className="px-4 pb-4">
            <div className="h-px" style={{ background: "rgba(26,18,0,0.06)" }} />
            <div className="mt-3 text-[13px] leading-relaxed">
              <div
                className="italic font-semibold"
                style={{ fontFamily: "'Fraunces', serif", color: "#1A1200" }}
              >
                {exampleTitle}
              </div>
              <div
                className="mt-1 text-[11px] tracking-[0.08em]"
                style={{ fontFamily: "'DM Mono', monospace", color: "#FF5C1A" }}
              >
                {exampleBody}
              </div>
              <div
                className="mt-3 text-[12px] font-semibold"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#8a7a60" }}
              >
                {tip}
              </div>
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
    <main
      className="relative min-h-dvh overflow-hidden flex flex-col"
      style={{ background: "#FFF8ED" }}
    >

      {/* Noise dot background */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(26,18,0,0.04) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      />

      {/* Big background DE letters */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-0 overflow-hidden select-none"
        style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: "55vw",
          lineHeight: "0.85",
          color: "rgba(26,18,0,0.04)",
          letterSpacing: "-0.02em",
        }}
      >
        DE
      </div>

      {/* NAV */}
      <header className="relative z-10 flex items-center justify-between px-6 pt-6 pb-2">
        <div className="flex items-center gap-2">
          <div
            className="w-15 h-15 rounded-xl flex items-center justify-center overflow-hidden"
           
          >
            <Image
              src="/icon-HP-logo.png"
              alt="Deep End"
              width={40}
              height={40}
              className="object-contain"
            />
          </div>
          <span
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "22px",
              letterSpacing: "0.05em",
              color: "#1A1200",
            }}
          >
            Deep End
          </span>
        </div>
        <Link href="/legal">
          <span
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "10px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#8a7a60",
            }}
          >
            Legal
          </span>
        </Link>
      </header>

      {/* HERO */}
      <div className="relative z-10 flex-1 flex flex-col px-6 pt-4">

        {/* Eyebrow */}
        <div
          style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.28em",
            textTransform: "uppercase",
            color: "#8a7a60",
            marginBottom: "12px",
          }}
        >
          A Conversation Game
        </div>

        {/* Dare headline */}
        <h1
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(68px, 20vw, 88px)",
            lineHeight: "0.88",
            letterSpacing: "0.01em",
            color: "#1A1200",
            marginBottom: "16px",
          }}
        >
          You think<br />
          you know<br />
          <span style={{ color: "#FF5C1A" }}>them.</span>
        </h1>

        {/* Animated contradiction box */}
        <div
          className="rounded-2xl p-4 mb-5 flex items-center"
          style={{ background: "#1A1200", minHeight: "64px" }}
        >
          <p
            style={{
              fontFamily: "'Fraunces', serif",
              fontStyle: "italic",
              fontWeight: 700,
              fontSize: "17px",
              lineHeight: "1.35",
              color: "#FFD447",
            }}
          >
            {typed}
            <span
              style={{
                display: "inline-block",
                width: "2px",
                height: "1em",
                marginLeft: "2px",
                verticalAlign: "middle",
                background: "#FF5C1A",
                animation: "cur 0.7s infinite",
              }}
            />
          </p>
        </div>

        {/* Floating preview cards */}
        <div className="relative h-24 -mx-6 overflow-hidden mb-2">
          {PREVIEW_CARDS.map((card, i) => (
            <div
              key={i}
              className="absolute rounded-2xl px-3 py-2 text-[12px] leading-snug max-w-[175px]"
              style={{
                background: i === 1 ? "#1A1200" : "rgba(26,18,0,0.07)",
                color: i === 1 ? "#FFF8ED" : "#1A1200",
                border: i === 1 ? "none" : "1.5px solid rgba(26,18,0,0.1)",
                fontFamily: "'Fraunces', serif",
                fontStyle: "italic",
                fontWeight: 600,
                top: i === 0 ? "10px" : i === 1 ? "5px" : "18px",
                left: i === 0 ? "20px" : i === 1 ? "155px" : undefined,
                right: i === 2 ? "10px" : undefined,
                transform: `rotate(${i === 0 ? "-3deg" : i === 1 ? "2deg" : "-2deg"})`,
                animation: `float${i} 4s ease-in-out infinite`,
                animationDelay: `${i * 0.5}s`,
                boxShadow: "0 2px 8px rgba(26,18,0,0.1)",
              }}
            >
              {card.text}
            </div>
          ))}
        </div>
      </div>

      {/* CTAs */}
      <div className="relative z-10 px-6 pb-12 flex flex-col gap-3">
        <Link href="/play" className="block">
          <button
            type="button"
            className="w-full rounded-full py-5 border-none cursor-pointer active:translate-y-[3px]"
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "22px",
              letterSpacing: "0.1em",
              background: "#FF5C1A",
              color: "#FFD447",
              boxShadow: "0 4px 0 rgba(26,18,0,0.25)",
              transition: "all 0.15s",
            }}
          >
            Play Now
          </button>
        </Link>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.08)" }} />
          <span
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "9px",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#8a7a60",
            }}
          >
            or
          </span>
          <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.08)" }} />
        </div>

        <button
          type="button"
          onClick={openHowToPlay}
          className="w-full rounded-full py-4 border cursor-pointer active:translate-y-px"
          style={{
            fontFamily: "'DM Mono', monospace",
            fontSize: "11px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            background: "transparent",
            color: "#8a7a60",
            borderColor: "rgba(26,18,0,0.12)",
            transition: "all 0.15s",
          }}
        >
          How to Play
        </button>
      </div>

      {/* ── HOW TO PLAY MODAL — logic unchanged, restyled ── */}
      {howOpen && (
        <div className="fixed inset-0 z-60">
          <button
            type="button"
            aria-label="Close"
            onClick={() => setHowOpen(false)}
            className="absolute inset-0"
            style={{ background: "rgba(26,18,0,0.55)" }}
          />

          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-5 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div
              ref={sheetRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="How to play Deep End"
              className="rounded-[28px] outline-none"
              style={{
                background: "#FFFDF7",
                borderTop: "3px solid #FFD447",
                boxShadow: "0 -20px 60px rgba(26,18,0,0.2)",
              }}
              onMouseDown={(e) => e.stopPropagation()}
            >
              {/* handle */}
              <div
                className="mx-auto mt-3 h-1 w-10 rounded-full"
                style={{ background: "rgba(26,18,0,0.1)" }}
              />

              {/* header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-3">
                <span
                  style={{
                    fontFamily: "'Bebas Neue', sans-serif",
                    fontSize: "26px",
                    letterSpacing: "0.05em",
                    color: "#1A1200",
                  }}
                >
                  How to Play
                </span>
                <button
                  type="button"
                  onClick={() => setHowOpen(false)}
                  className="rounded-full px-4 py-1.5 text-[12px] font-semibold border cursor-pointer"
                  style={{
                    fontFamily: "'DM Mono', monospace",
                    borderColor: "rgba(26,18,0,0.12)",
                    color: "#8a7a60",
                    background: "transparent",
                  }}
                >
                  Close
                </button>
              </div>

              {/* tabs */}
              <div className="flex gap-2 px-5 pb-3">
                <TabButton label="Ways" value="ways" />
                <TabButton label="Steps" value="steps" />
                <TabButton label="Card types" value="types" />
              </div>

              {/* tab content */}
              <div className="max-h-[58vh] overflow-y-auto px-5 pb-4">

                {howTab === "ways" && (
                  <div className="flex flex-col gap-2 pt-2">
                    {[
                      { mode: "Solo", desc: "Some questions dont need an audience" },
                      { mode: "2 Players", desc: "Same card, two answers, one gap between them" },
                      { mode: "3+ Players", desc: "The more people in the room, the more you realize you've all been living differently" },
                    ].map(({ mode, desc }) => (
                      <div
                        key={mode}
                        className="rounded-2xl p-4"
                        style={{ background: "white", border: "1.5px solid rgba(26,18,0,0.07)" }}
                      >
                        <div
                          style={{
                            fontFamily: "'DM Mono', monospace",
                            fontSize: "9px",
                            letterSpacing: "0.18em",
                            textTransform: "uppercase",
                            color: "#FF5C1A",
                            marginBottom: "6px",
                          }}
                        >
                          {mode}
                        </div>
                        <div
                          style={{
                            fontFamily: "'Fraunces', serif",
                            fontSize: "16px",
                            lineHeight: "1.4",
                            color: "#1A1200",
                            fontWeight: 600,
                          }}
                        >
                          {desc}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {howTab === "steps" && (
                  <div className="flex flex-col pt-2">
                    {[
                      "Decide how you want to play",
                      "Pick your category",
                      "Respond to your card",
                      "Other players take turns answering",
                      "Repeat steps 2–4",
                    ].map((step, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-4 py-3"
                        style={{ borderBottom: i < 4 ? "1px solid rgba(26,18,0,0.06)" : "none" }}
                      >
                        <div
                          style={{
                            fontFamily: "'Bebas Neue', sans-serif",
                            fontSize: "36px",
                            lineHeight: "1",
                            color: "rgba(255,92,26,0.2)",
                            width: "36px",
                            flexShrink: 0,
                          }}
                        >
                          {i + 1}
                        </div>
                        <div
                          className="pt-1"
                          style={{
                            fontFamily: "'Fraunces', serif",
                            fontSize: "17px",
                            lineHeight: "1.35",
                            color: "#1A1200",
                            fontWeight: 600,
                          }}
                        >
                          {step}
                        </div>
                      </div>
                    ))}
                    <p
                      className="mt-3 pl-3 text-[13px] italic leading-relaxed font-semibold"
                      style={{
                        fontFamily: "'Fraunces', serif",
                        color: "#8a7a60",
                        borderLeft: "2px solid #FF5C1A",
                      }}
                    >
                      The game is made to spark conversation — talk if you want. Just don't
                      turn every card into a speech.
                    </p>
                  </div>
                )}

                {howTab === "types" && (
                  <div className="flex flex-col gap-2 pt-2">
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
              <div className="px-5 py-4" style={{ borderTop: "1px solid rgba(26,18,0,0.06)" }}>
                <Link href="/play" className="block" onClick={() => setHowOpen(false)}>
                  <button
                    type="button"
                    className="w-full rounded-full py-[17px] border-none cursor-pointer active:translate-y-px"
                    style={{
                      fontFamily: "'Bebas Neue', sans-serif",
                      fontSize: "22px",
                      letterSpacing: "0.08em",
                      background: "#FF5C1A",
                      color: "white",
                      boxShadow: "0 4px 0 rgba(200,60,0,0.3)",
                    }}
                  >
                    Start Game
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes cur { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes float0 { 0%,100%{transform:rotate(-3deg) translateY(0)} 50%{transform:rotate(-3deg) translateY(-5px)} }
        @keyframes float1 { 0%,100%{transform:rotate(2deg) translateY(0)} 50%{transform:rotate(2deg) translateY(-7px)} }
        @keyframes float2 { 0%,100%{transform:rotate(-2deg) translateY(0)} 50%{transform:rotate(-2deg) translateY(-4px)} }
      `}</style>
    </main>
  );
}