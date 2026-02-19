/** app/play/[category]/PlayClient.tsx */

"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CategoryId } from "@/lib/cards";
import { getOrCreateSession, incrementCardsSeen } from "@/lib/session";
import { recordCardSeen } from "@/lib/telemetry";

type CardType = "stance" | "blank" | "question";

type Props = {
  category: CategoryId;
  label: string;
};

type ApiCard = {
  id: string;
  sourceId?: number | null;
  category: string;
  prompt: string;
  type?: CardType;
};

function inferCardType(prompt?: string): CardType {
  const p = (prompt ?? "").trim();
  if (/_+/.test(p)) return "blank";
  if (/\?/.test(p))  return "question";
  return "stance";
}

const TYPE_LABEL: Record<CardType, string> = {
  stance:   "Stance",
  blank:    "Fill in the blank",
  question: "Question",
};

export default function PlayClient({ category, label }: Props) {
  const [history, setHistory] = useState<ApiCard[]>([]);
  const [idx, setIdx]         = useState(-1);
  const card = idx >= 0 ? history[idx] : null;

  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");
  const [tipsOpen, setTipsOpen] = useState(false);

  const headingId      = useMemo(() => `category-${category}`, [category]);
  const cardRegionRef  = useRef<HTMLDivElement | null>(null);
  const abortRef       = useRef<AbortController | null>(null);
  const inFlightRef    = useRef(false);
  const idxRef         = useRef(idx);
  const historyLenRef  = useRef(history.length);

  useEffect(() => { idxRef.current = idx; },            [idx]);
  useEffect(() => { historyLenRef.current = history.length; }, [history.length]);

  const sessionId = useMemo(() => getOrCreateSession().sessionId, []);

  const prevCard = useCallback(() => {
    setIdx((v) => (v > 0 ? v - 1 : v));
    setTimeout(() => cardRegionRef.current?.focus(), 0);
  }, []);

  const fetchCard = useCallback(
    async (reason: "mount" | "next" | "retry") => {
      if (reason === "next" && idxRef.current < historyLenRef.current - 1) {
        setIdx((v) => v + 1);
        setTimeout(() => cardRegionRef.current?.focus(), 0);
        return;
      }
      if (inFlightRef.current && reason !== "mount") return;
      inFlightRef.current = true;
      setLoading(true);
      setError("");

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        if (!sessionId) { setError("Session not ready. Refresh the page."); return; }

        const res  = await fetch(
          `/api/cards/random?category=${encodeURIComponent(category)}&session_id=${encodeURIComponent(sessionId)}`,
          { method: "GET", cache: "no-store", signal: controller.signal }
        );
        const json = await res.json().catch(() => null);

        if (!res.ok) { setError(json?.message ?? "Couldn't load a card."); return; }

        const next       = json.card as ApiCard;
        const currentIdx = idxRef.current;

        setHistory((prev) => [...prev.slice(0, currentIdx + 1), next]);
        setIdx(currentIdx + 1);
        incrementCardsSeen();
        recordCardSeen(category);
        setTimeout(() => cardRegionRef.current?.focus(), 0);
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        setError("Network hiccup. Try again.");
      } finally {
        setLoading(false);
        inFlightRef.current = false;
      }
    },
    [category, sessionId]
  );

  useEffect(() => {
    setHistory([]);
    setIdx(-1);
    idxRef.current       = -1;
    historyLenRef.current = 0;
    fetchCard("mount");
    return () => abortRef.current?.abort();
  }, [fetchCard]);

  const cardType: CardType = useMemo(() => {
    if (!card?.prompt) return "question";
    return card.type ?? inferCardType(card.prompt);
  }, [card]);

  const cardNum = idx + 1;

  return (
    <main
      className="relative min-h-dvh overflow-hidden text-[#e8dcc0]"
      style={{ background: "#081410" }}
    >

      {/* ── BACKGROUND — near-black, card is the only hero ── */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0" style={{ background: "#081410" }} />
        {/* rust glow — very faint, top center */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 40% at 50% 0%, rgba(192,64,48,.1) 0%, transparent 55%)",
          }}
        />
        {/* deeper green depth from below */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 45% at 50% 110%, rgba(20,44,32,.7) 0%, transparent 60%)",
          }}
        />

        {/* TOPO — edge-only, center heavily masked so card stays hero */}
        <svg
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern
              id="topo-card"
              x="0" y="0"
              width="800" height="320"
              patternUnits="userSpaceOnUse"
            >
              <g stroke="rgba(232,220,192,1)" strokeWidth="0.65" fill="none">
                <path d="M-20,140 C74,128 174,119 294,132 C414,145 508,151 628,138 C728,127 788,116 820,131" />
                <path d="M-20,165 C77,155 177,145 297,158 C417,171 510,175 630,162 C730,151 790,140 820,155" />
                
                <path d="M-20,240 C86,236 186,223 306,236 C426,249 516,247 636,234 C736,223 796,212 820,227" />
                <path d="M-20,265 C89,263 189,249 309,262 C429,275 518,271 638,258 C738,247 798,236 820,251" />
                <path d="M-20,290 C92,290 192,275 312,288 C432,301 520,295 640,282 C740,271 800,260 820,275" />
                <path d="M80,60  C118,38  178,44  214,68  C250,92  248,124 218,134 C188,144 142,132 110,106 C78,80  52,80  80,60Z"  opacity="0.7"/>
                <path d="M460,140 C494,120 534,126 554,148 C574,170 568,198 542,206 C516,214 482,200 462,176 C442,152 434,158 460,140Z" opacity="0.6"/>
                <path d="M680,55  C706,40  730,50  740,68  C750,86  740,106 720,110 C700,114 678,100 670,80  C662,60  658,68  680,55Z"  opacity="0.5"/>
              </g>
            </pattern>

            {/*
              Heavy center mask — card zone gets ~8% line opacity,
              edges get full opacity. Lines present but not competing.
            */}
            <radialGradient id="card-dim" cx="50%" cy="48%" r="42%" fx="50%" fy="48%">
              <stop offset="0%"   stopColor="white" stopOpacity="0.08" />
              <stop offset="55%"  stopColor="white" stopOpacity="0.35" />
              <stop offset="100%" stopColor="white" stopOpacity="1"    />
            </radialGradient>
            <mask id="topo-card-mask">
              <rect width="100%" height="100%" fill="url(#card-dim)" />
            </mask>
          </defs>

          <rect
            width="100%" height="100%"
            fill="url(#topo-card)"
            opacity="0.14"
            mask="url(#topo-card-mask)"
          />
        </svg>

        {/* grain */}
        <div
          className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
          style={{
            backgroundImage: "url(/grain.png)",
            backgroundRepeat: "repeat",
            backgroundSize: "320px 320px",
          }}
        />
      </div>

      {/* ── CONTENT ── */}
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-8 sm:px-12">

        {/* TOP BAR */}
        <header className="flex items-center justify-between gap-3 pt-14">
          <Link href="/play">
            <button
              type="button"
              className="rounded-full border border-[#e8dcc0]/10 px-4 py-[7px] text-[11px] font-bold tracking-[0.06em] uppercase text-[#e8dcc0]/40 transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0]/70"
              aria-label="Change category"
            >
              ← Decks
            </button>
          </Link>

          <button
            type="button"
            onClick={() => setTipsOpen(true)}
            className="rounded-full border border-[#e8dcc0]/10 px-4 py-[7px] text-[11px] font-bold tracking-[0.06em] uppercase text-[#e8dcc0]/40 transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0]/70"
          >
            Tips
          </button>

          <Link href="/end">
            <button
              type="button"
              className="rounded-full border border-[#e8dcc0]/10 px-4 py-[7px] text-[11px] font-bold tracking-[0.06em] uppercase text-[#e8dcc0]/40 transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0]/70"
              aria-label="End game"
            >
              End
            </button>
          </Link>
        </header>

        {/* PROGRESS BAR */}
        <div className="mt-4 h-px w-full overflow-hidden rounded-full bg-[#e8dcc0]/5">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(cardNum * 2, 100)}%`,
              background: "linear-gradient(90deg, rgba(192,64,48,.4), #c04030)",
            }}
          />
        </div>

        {/* CARD STAGE */}
        <div className="flex flex-1 flex-col items-stretch justify-center gap-5 py-8">

          {/* deck label ribbon */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#e8dcc0]/6" />
            <div
              className="text-[9px] tracking-[0.2em] uppercase text-[#e8dcc0]/28"
              style={{ fontFamily: "'DM Mono', monospace" }}
            >
              {label}
            </div>
            <div className="h-px flex-1 bg-[#e8dcc0]/6" />
          </div>

          {/* THE PHYSICAL CARD */}
          <div
            ref={cardRegionRef}
            tabIndex={-1}
            aria-live="polite"
            aria-labelledby={headingId}
            className="relative w-full overflow-hidden rounded-[22px] outline-none"
            style={{
              background: "linear-gradient(148deg, #1e3d2d 0%, #162e22 40%, #102018 100%)",
              boxShadow: [
                "inset 0 2px 0 rgba(232,220,192,.06)",
                "inset 0 -1px 0 rgba(0,0,0,.3)",
                "0 2px 0 rgba(0,0,0,.5)",
                "0 20px 70px rgba(0,0,0,.75)",
                "0 40px 90px rgba(0,0,0,.5)",
                "0 0 0 1px rgba(196,154,64,.15)",
                "0 0 60px rgba(192,64,48,.04)",
              ].join(", "),
              transform: "perspective(900px) rotateX(1deg)",
            }}
          >
            {/* gold top shimmer */}
            <div
              className="absolute inset-x-[8%] top-0 h-px"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(196,154,64,.8), rgba(196,154,64,.3), transparent)",
                opacity: 0.7,
              }}
            />

            {/* ambient inner glow */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: [
                  "radial-gradient(ellipse at 50% -15%, rgba(196,154,64,.07) 0%, transparent 60%)",
                  "radial-gradient(ellipse at 0% 0%, rgba(232,220,192,.04) 0%, transparent 45%)",
                ].join(", "),
              }}
            />

            {/* topo lines printed ON the card */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full"
              preserveAspectRatio="xMidYMid slice"
              style={{ opacity: 0.07 }}
            >
              <g stroke="rgba(232,220,192,1)" strokeWidth="0.75" fill="none">
                <path d="M-10,55  C40,35  100,30  170,42  C240,54  290,65  344,52" />
                <path d="M-10,78  C42,59  102,53  172,65  C242,77  292,86  344,74" />
                <path d="M-10,100 C44,82  104,76  174,88  C244,100 294,108 344,96" />
                <path d="M-10,122 C46,106 106,100 176,112 C246,124 296,130 344,118" />
                <path d="M-10,144 C48,129 108,123 178,135 C248,147 298,152 344,140" />
                <path d="M-10,166 C50,152 110,146 180,158 C250,170 300,174 344,162" />
                <path d="M50,28  C80,12  124,16  150,34  C176,52  174,76  150,84  C126,92  96,80   72,60  C48,40   28,40   50,28Z"  opacity="0.8"/>
                <path d="M64,36  C90,23  126,26  148,41  C170,56  168,74  148,81  C128,88  98,78   78,60  C58,44   44,46   64,36Z"  opacity="0.55"/>
                <path d="M220,100 C250,86  288,92  306,114 C324,136 318,160 294,166 C270,172 240,158 224,134 C208,110 196,114 220,100Z" opacity="0.7"/>
              </g>
            </svg>

            {/* CARD CONTENT */}
            <div className="relative z-10 p-8">

              {/* top meta row */}
              <div className="mb-7 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {/* pulsing dot + type label */}
                  <div
                    className="h-[5px] w-[5px] rounded-full bg-[#d45040]"
                    style={{ animation: "blink 2s ease-in-out infinite" }}
                  />
                  <div
                    className="rounded-full border border-[#c04030]/22 bg-[#c04030]/10 px-3 py-[5px] text-[9px] tracking-[0.15em] uppercase text-[#d45040]"
                    style={{ fontFamily: "'DM Mono', monospace" }}
                  >
                    {TYPE_LABEL[cardType]}
                  </div>
                </div>
                <div
                  className="text-[9px] tracking-[0.1em] text-[#e8dcc0]/25"
                  style={{ fontFamily: "'DM Mono', monospace" }}
                >
                  {card?.sourceId ? `#${card.sourceId}` : "\u00A0"}
                </div>
              </div>

              {/* PROMPT */}
              {loading ? (
                <div className="animate-pulse space-y-3 py-2">
                  <div className="h-5 w-full rounded bg-[#e8dcc0]/8" />
                  <div className="h-5 w-11/12 rounded bg-[#e8dcc0]/8" />
                  <div className="h-5 w-4/5 rounded bg-[#e8dcc0]/8" />
                  <div className="h-5 w-2/3 rounded bg-[#e8dcc0]/8" />
                </div>
              ) : error ? (
                <div className="space-y-3 py-2">
                  <p className="text-sm text-[#d45040]">{error}</p>
                  <button
                    type="button"
                    onClick={() => fetchCard("retry")}
                    className="w-full rounded-full border border-[#c04030] bg-[#c04030] py-3 text-[13px] font-bold text-[#e8dcc0]"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <p
                  id={headingId}
                  className="mb-7 leading-[1.3] tracking-[-0.01em] text-[#e8dcc0]"
                  style={{
                    fontFamily: "'Fraunces', serif",
                    fontSize: "clamp(22px, 5vw, 28px)",
                    fontWeight: 700,
                  }}
                >
                  {card?.prompt}
                </p>
              )}

              {/* card footer — deck name prominent */}
              <div
                className="border-t border-[#e8dcc0]/7 pt-4"
              >
                <div
                  className="text-[17px] font-semibold italic text-[#e8dcc0]/40"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {label}
                </div>
              </div>
            </div>
          </div>

          {/* below-card hint */}
          <p
            className="text-center text-[11px] text-[#e8dcc0]/20"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            Add Deep End to your home screen
          </p>
        </div>

        {/* NAV BUTTONS */}
        <div className="flex items-center justify-between gap-3 pb-[max(44px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={prevCard}
            disabled={loading || idx <= 0}
            className="flex-1 max-w-[200px] rounded-full border border-[#162a20] bg-[#0b1914] py-[18px] text-[14px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all disabled:opacity-60 active:translate-y-px hover:-translate-y-0.5"
           
          >
            Prev
          </button>

          <button
            type="button"
            onClick={() => fetchCard("next")}
            disabled={loading}
            className="flex-1 max-w-[200px] rounded-full border border-[#c04030] bg-[#c04030] py-[18px] text-[14px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all disabled:opacity-60 active:translate-y-px hover:-translate-y-0.5"
            style={{
              boxShadow:
                "0 6px 24px rgba(192,64,48,.35), inset 0 1px 0 rgba(255,255,255,.12)",
            }}
          >
            {loading ? "Shuffling…" : "Next"}
          </button>
        </div>
      </div>

      {/* ── TIPS SHEET ── */}
      {tipsOpen && (
        <div className="fixed inset-0 z-60">
          <button
            type="button"
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setTipsOpen(false)}
            aria-label="Close tips"
          />
          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-8 pb-[max(14px,env(safe-area-inset-bottom))] sm:px-12">
            <div
              className="relative overflow-hidden rounded-[26px] border border-[#e8dcc0]/8"
              style={{
                background: "#081210",
                boxShadow: "0 -20px 60px rgba(0,0,0,.7), inset 0 1px 0 rgba(232,220,192,.04)",
              }}
            >
              {/* faint topo echo in the sheet */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full"
                style={{ opacity: 0.06 }}
                preserveAspectRatio="xMidYMid slice"
              >
                <g stroke="rgba(232,220,192,1)" strokeWidth="0.6" fill="none">
                  <path d="M-10,60  C60,42  140,50  240,45  C340,40  410,55  490,48" />
                  <path d="M-10,88  C62,72  142,78  242,72  C342,66  412,80  490,74" />
                  <path d="M-10,116 C64,102 144,106 244,100 C344,94  414,105 490,100" />
                  <path d="M-10,144 C66,132 146,134 246,128 C346,122 416,130 490,126" />
                </g>
              </svg>

              {/* handle */}
              <div className="mx-auto mt-3 h-[3px] w-10 rounded-full bg-[#e8dcc0]/9" />

              {/* header */}
              <div className="flex items-center justify-between px-6 pt-4">
                <div
                  className="text-[9px] tracking-[0.2em] uppercase text-[#5e5648]"
                  style={{ fontFamily: "'DM Mono', monospace" }}
                >
                  Quick play tips
                </div>
                <button
                  type="button"
                  onClick={() => setTipsOpen(false)}
                  className="rounded-full border border-[#e8dcc0]/10 bg-[#e8dcc0]/5 px-4 py-1.5 text-[12px] font-semibold text-[#a89e84] transition-all hover:text-[#e8dcc0]"
                >
                  Close
                </button>
              </div>

              {/* tips list */}
              <div className="relative z-10 flex flex-col px-6 pb-6 pt-4">
                {[
                  {
                    title: "Stay curious — it's the cheat code",
                    body: "Assume there's more context than what you heard in the first 3 seconds. Ask before assuming intent.",
                  },
                  {
                    title: "Pay attention",
                    body: "Some prompts build onto others. Notice when answers start to contradict.",
                  },
                  {
                    title: "Call them out",
                    body: "Respectfully flag answers that feel inconsistent or untrue.",
                  },
                  {
                    title: "Answer first. Explain after.",
                    body: "One line, then context. Don't turn it into a TED Talk.",
                  },
                  {
                    title: "Respect the pass",
                    body: "Safety makes honesty possible.",
                  },
                ].map((tip, i) => (
                  <div
                    key={i}
                    className="flex gap-4 border-b border-[#e8dcc0]/5 py-[13px] last:border-0"
                  >
                    <div
                      className="w-6 shrink-0 pt-[3px] text-[10px] text-[#d45040]/80"
                      style={{ fontFamily: "'DM Mono', monospace" }}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div>
                      <div
                        className="mb-[3px] text-[12px] font-bold tracking-[0.02em] text-[#d45040]"
                        style={{ fontFamily: "'Syne', sans-serif" }}
                      >
                        {tip.title}
                      </div>
                      <div className="text-[12px] leading-[1.5] text-[#a89e84]">
                        {tip.body}
                      </div>
                    </div>
                  </div>
                ))}

                <p
                  className="mt-4 text-center text-[17px] italic text-[#5e5648]"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  Have fun
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* keyframes */}
      <style>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: .3; }
        }
      `}</style>
    </main>
  );
}