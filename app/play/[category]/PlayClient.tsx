"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CategoryId } from "@/lib/cards";
import { getOrCreateSession, incrementCardsSeen } from "@/lib/session";
import { recordCardSeen } from "@/lib/telemetry";
import { getPlayers, getActiveIndex, advancePlayer, type Player } from "@/lib/players";
import PlayerStrip from "@/components/PlayerStrip";
import PassScreen from "@/components/PassScreen";

type CardType = "stance" | "blank" | "question";
type Props = { category: CategoryId; label: string; };
type ApiCard = { id: string; sourceId?: number | null; category: string; prompt: string; type?: CardType; };

function inferCardType(prompt?: string): CardType {
  const p = (prompt ?? "").trim();
  if (/_+/.test(p)) return "blank";
  if (/\?/.test(p))  return "question";
  return "stance";
}

const TYPE_LABEL: Record<CardType, string> = { stance: "Stance", blank: "Fill in the blank", question: "Question" };
const DECK_SIZE = 50;
const TIMER_SECONDS = 60;

export default function PlayClient({ category, label }: Props) {
  const [history, setHistory] = useState<ApiCard[]>([]);
  const [idx, setIdx]         = useState(-1);
  const card = idx >= 0 ? history[idx] : null;

  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState("");
  const [tipsOpen, setTipsOpen]       = useState(false);
  const [deckEndOpen, setDeckEndOpen] = useState(false);

  // Player state
  const [players, setPlayersState] = useState<Player[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [phase, setPhase] = useState<"pass" | "card">("card");

  // Timer
  const [timerSec, setTimerSec] = useState(TIMER_SECONDS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const headingId     = useMemo(() => `category-${category}`, [category]);
  const cardRegionRef = useRef<HTMLDivElement | null>(null);
  const abortRef      = useRef<AbortController | null>(null);
  const inFlightRef   = useRef(false);
  const idxRef        = useRef(idx);
  const historyLenRef = useRef(history.length);

  useEffect(() => { idxRef.current = idx; }, [idx]);
  useEffect(() => { historyLenRef.current = history.length; }, [history.length]);

  const sessionId = useMemo(() => getOrCreateSession().sessionId, []);
  const cardNum = idx + 1;

  useEffect(() => {
    if (cardNum >= DECK_SIZE && !loading) setDeckEndOpen(true);
  }, [cardNum, loading]);

  // Load players
  useEffect(() => {
    const saved = getPlayers();
    setPlayersState(saved);
    setActiveIndex(getActiveIndex());
    if (saved.length > 1) setPhase("pass");
  }, []);

  // Timer
  function startTimer() {
    clearTimerFn();
    setTimerSec(TIMER_SECONDS);
    timerRef.current = setInterval(() => {
      setTimerSec((s) => { if (s <= 1) { clearTimerFn(); return 0; } return s - 1; });
    }, 1000);
  }

  function clearTimerFn() {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }

  useEffect(() => () => clearTimerFn(), []);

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
      clearTimerFn();

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        if (!sessionId) { setError("Session not ready. Refresh the page."); return; }
        const res  = await fetch(`/api/cards/random?category=${encodeURIComponent(category)}&session_id=${encodeURIComponent(sessionId)}`, { method: "GET", cache: "no-store", signal: controller.signal });
        const json = await res.json().catch(() => null);
        if (!res.ok) { setError(json?.message ?? "Couldn't load a card."); return; }
        const next = json.card as ApiCard;
        const currentIdx = idxRef.current;
        setHistory((prev) => [...prev.slice(0, currentIdx + 1), next]);
        setIdx(currentIdx + 1);
        incrementCardsSeen();
        recordCardSeen(category);
        setTimeout(() => cardRegionRef.current?.focus(), 0);
        startTimer();
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        setError("Network hiccup. Try again.");
      } finally {
        setLoading(false);
        inFlightRef.current = false;
      }
    },
    [category, sessionId] // eslint-disable-line
  );

  useEffect(() => {
    setHistory([]); setIdx(-1); idxRef.current = -1; historyLenRef.current = 0;
    fetchCard("mount");
    return () => abortRef.current?.abort();
  }, [fetchCard]);

  const cardType: CardType = useMemo(() => {
    if (!card?.prompt) return "question";
    return card.type ?? inferCardType(card.prompt);
  }, [card]);

  function restartDeck() {
    setDeckEndOpen(false);
    setHistory([]); setIdx(-1); idxRef.current = -1; historyLenRef.current = 0;
    fetchCard("mount");
  }

  function goNext() {
    if (players.length > 1) {
      advancePlayer();
      setActiveIndex((activeIndex + 1) % players.length);
      setPhase("pass");
      clearTimerFn();
    } else {
      fetchCard("next");
    }
  }

  function onPlayerReady() {
    setPhase("card");
    fetchCard("next");
  }

  const timerPct = Math.max(0, (timerSec / TIMER_SECONDS) * 100);
  const isUrgent = timerSec <= 15 && timerSec > 0;
  const timerColor = isUrgent ? "var(--coral)" : "var(--orange)";
  const activePlayer = players.length > 0 ? players[activeIndex % players.length] : null;
  const nextPlayerName = players.length > 1 ? players[(activeIndex + 1) % players.length]?.name : null;

  return (
    <main className="relative min-h-dvh overflow-hidden flex flex-col" style={{ background: "var(--warm-white)" }}>

      {/* Noise dots */}
      <div className="pointer-events-none fixed inset-0 z-0" style={{
        backgroundImage: "radial-gradient(circle, rgba(26,18,0,0.03) 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }} />

      {/* Pass screen */}
      {phase === "pass" && activePlayer && <PassScreen player={activePlayer} onReady={onPlayerReady} />}

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5">

        {/* TOP BAR */}
        <header className="flex items-center justify-between gap-3 pt-10">
          <Link href="/play">
            <button type="button" className="rounded-full px-4 py-2 border text-[10px] font-bold tracking-[0.12em] uppercase cursor-pointer" style={{ fontFamily: "'DM Mono', monospace", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", background: "transparent" }}>
              ← Decks
            </button>
          </Link>
          <button type="button" onClick={() => setTipsOpen(true)} className="rounded-full px-4 py-2 border text-[10px] font-bold tracking-[0.12em] uppercase cursor-pointer" style={{ fontFamily: "'DM Mono', monospace", background: "var(--ink)", color: "var(--yellow)", border: "none" }}>
            Tips
          </button>
          <Link href="/end">
            <button type="button" className="rounded-full px-4 py-2 border text-[10px] font-bold tracking-[0.12em] uppercase cursor-pointer" style={{ fontFamily: "'DM Mono', monospace", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", background: "transparent" }}>
              End
            </button>
          </Link>
        </header>

        {/* PLAYER STRIP */}
        {players.length > 1 && (
          <div className="mt-3 -mx-5">
            <PlayerStrip players={players} activeIndex={activeIndex} />
          </div>
        )}

        {/* PROGRESS BAR */}
        <div className="mt-4 h-[3px] w-full overflow-hidden rounded-full" style={{ background: "rgba(26,18,0,0.07)" }}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(cardNum * 2, 100)}%`, background: "var(--orange)" }} />
        </div>

        {/* CARD STAGE */}
        <div className="flex flex-1 flex-col items-stretch justify-center gap-4 py-6">

          {/* Deck label */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.07)" }} />
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--mist)" }}>{label}</div>
            <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.07)" }} />
          </div>

          {/* THE CARD */}
          <div
            ref={cardRegionRef}
            tabIndex={-1}
            aria-live="polite"
            aria-labelledby={headingId}
            className="relative w-full overflow-hidden rounded-[22px] outline-none"
            style={{
              background: "var(--orange)",
              boxShadow: "0 6px 0 rgba(200,60,0,0.3), 0 20px 60px rgba(255,92,26,0.15)",
            }}
          >
            {/* Arc decorations */}
            <div className="pointer-events-none absolute" style={{ top: "-60px", right: "-60px", width: "160px", height: "160px", borderRadius: "50%", border: "28px solid rgba(255,255,255,0.08)" }} />
            <div className="pointer-events-none absolute" style={{ bottom: "-40px", left: "-40px", width: "110px", height: "110px", borderRadius: "50%", border: "20px solid rgba(255,255,255,0.06)" }} />

            {/* Watermark logo */}
            <Image src="/icon-HP-logo.png" alt="" width={95} height={95} aria-hidden="true" className="absolute bottom-2 right-1 z-0 object-contain" style={{ opacity: 0.1 }} />

            <div className="relative z-10 p-7">
              {/* Type tag */}
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "var(--yellow)", animation: "blink 2s ease-in-out infinite", flexShrink: 0 }} />
                  <div className="rounded-full px-3 py-1 text-[9px] tracking-[0.15em] uppercase" style={{ fontFamily: "'DM Mono', monospace", background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.85)" }}>
                    {TYPE_LABEL[cardType]}
                  </div>
                </div>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", letterSpacing: "0.1em", color: "rgba(255,255,255,0.3)" }}>
                  {card?.sourceId ? `#${card.sourceId}` : "\u00A0"}
                </div>
              </div>

              {loading ? (
                <div className="animate-pulse space-y-3 py-2">
                  <div className="h-5 w-full rounded" style={{ background: "rgba(255,255,255,0.15)" }} />
                  <div className="h-5 w-11/12 rounded" style={{ background: "rgba(255,255,255,0.15)" }} />
                  <div className="h-5 w-4/5 rounded" style={{ background: "rgba(255,255,255,0.15)" }} />
                  <div className="h-5 w-2/3 rounded" style={{ background: "rgba(255,255,255,0.15)" }} />
                </div>
              ) : error ? (
                <div className="space-y-3 py-2">
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>{error}</p>
                  <button type="button" onClick={() => fetchCard("retry")} className="w-full rounded-full py-3 text-[13px] font-bold border-none cursor-pointer" style={{ background: "rgba(255,255,255,0.2)", color: "white", fontFamily: "'Barlow Condensed', sans-serif" }}>Retry</button>
                </div>
              ) : (
                <p id={headingId} className="mb-6 leading-snug" style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(22px, 5.5vw, 28px)", fontWeight: 700, color: "white", lineHeight: "1.25" }}>
                  {card?.prompt}
                </p>
              )}

              <div className="pt-4" style={{ borderTop: "1px solid rgba(255,255,255,0.15)" }}>
                <div style={{ fontFamily: "'Fraunces', serif", fontSize: "15px", fontStyle: "italic", color: "rgba(255,255,255,0.4)" }}>{label}</div>
              </div>
            </div>
          </div>

          {/* TIMER */}
          {players.length > 1 && phase === "card" && !loading && !error && (
            <div className="px-1">
              <div className="flex items-center justify-between mb-1.5">
                <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--mist)" }}>
                  {timerSec === 0 ? "Time's up" : "Time to respond"}
                </span>
                <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "22px", color: timerColor, transition: "color 0.5s" }}>{timerSec}s</span>
              </div>
              <div className="h-[4px] rounded-full overflow-hidden" style={{ background: "rgba(26,18,0,0.08)" }}>
                <div className="h-full rounded-full" style={{ width: `${timerPct}%`, background: timerColor, transition: "width 1s linear, background 0.5s" }} />
              </div>
            </div>
          )}

          <p className="text-center text-[11px]" style={{ fontFamily: "'DM Mono', monospace", color: "rgba(26,18,0,0.3)" }}>
            Add Deep End to your home screen
          </p>
        </div>

        {/* NAV BUTTONS */}
        <div className="flex flex-col gap-2 pb-[max(44px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={goNext}
            disabled={loading || phase === "pass"}
            className="w-full rounded-full py-5 border-none cursor-pointer disabled:opacity-50 active:translate-y-[3px] flex items-center justify-center gap-2"
            style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "20px", letterSpacing: "0.08em", background: "var(--ink)", color: "var(--yellow)", boxShadow: "0 4px 0 rgba(26,18,0,0.2)", transition: "all 0.15s" }}
          >
            {loading ? "Shuffling…" : nextPlayerName ? <>Pass the phone → <span style={{ color: "var(--orange)" }}>{nextPlayerName}</span></> : "Next"}
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={prevCard}
              disabled={loading || idx <= 0}
              className="flex-1 rounded-full py-4 border cursor-pointer disabled:opacity-40 active:translate-y-[2px]"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "17px", letterSpacing: "0.06em", background: "transparent", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", transition: "all 0.15s" }}
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => { clearTimerFn(); setTimerSec(90); startTimer(); }}
              className="flex-1 rounded-full py-4 border-none cursor-pointer active:translate-y-[2px]"
              style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "17px", letterSpacing: "0.06em", background: "var(--yellow)", color: "var(--ink)", boxShadow: "0 3px 0 rgba(26,18,0,0.12)", transition: "all 0.15s" }}
            >
              🔥 Go Deeper
            </button>
          </div>
        </div>
      </div>

      {/* TIPS SHEET */}
      {tipsOpen && (
        <div className="fixed inset-0 z-60">
          <button type="button" className="absolute inset-0" style={{ background: "rgba(26,18,0,0.55)" }} onClick={() => setTipsOpen(false)} aria-label="Close tips" />
          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-5 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div className="rounded-[28px] overflow-hidden" style={{ background: "var(--warm-white)", borderTop: "3px solid var(--yellow)", boxShadow: "0 -20px 60px rgba(26,18,0,0.2)" }}>
              <div className="mx-auto mt-3 h-1 w-10 rounded-full" style={{ background: "rgba(26,18,0,0.1)" }} />
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "26px", letterSpacing: "0.05em", color: "var(--ink)" }}>Quick Tips</span>
                <button type="button" onClick={() => setTipsOpen(false)} className="rounded-full px-4 py-1.5 text-[12px] font-semibold border cursor-pointer" style={{ fontFamily: "'DM Mono', monospace", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", background: "transparent" }}>Close</button>
              </div>
              <div className="flex flex-col px-5 pb-5">
                {[
                  { title: "Stay curious — it's the cheat code", body: "Assume there's more context than what you heard in the first 3 seconds. Ask before assuming intent." },
                  { title: "Pay attention", body: "Some prompts build onto others. Notice when answers start to contradict." },
                  { title: "Call them out", body: "Respectfully flag answers that feel inconsistent or untrue." },
                  { title: "Answer first. Explain after.", body: "One line, then context. Don't turn it into a TED Talk." },
                  { title: "Respect the pass", body: "Safety makes honesty possible." },
                ].map((tip, i) => (
                  <div key={i} className="flex gap-4 py-3" style={{ borderBottom: i < 4 ? "1px solid rgba(26,18,0,0.06)" : "none" }}>
                    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "10px", color: "var(--orange)", width: "24px", flexShrink: 0, paddingTop: "3px" }}>{String(i + 1).padStart(2, "0")}</div>
                    <div>
                      <div className="mb-1 text-[12px] font-bold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "var(--orange)", letterSpacing: "0.02em" }}>{tip.title}</div>
                      <div className="text-[12px] leading-relaxed font-semibold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "var(--mist)" }}>{tip.body}</div>
                    </div>
                  </div>
                ))}
                <p className="mt-3 text-center text-[16px] italic font-semibold" style={{ fontFamily: "'Fraunces', serif", color: "var(--mist)" }}>Have fun</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DECK END MODAL */}
      {deckEndOpen && (
        <div className="fixed inset-0 z-60">
          <div className="absolute inset-0" style={{ background: "rgba(26,18,0,0.55)" }} />
          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-5 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div className="rounded-[28px]" style={{ background: "var(--warm-white)", borderTop: "3px solid var(--yellow)", boxShadow: "0 -20px 60px rgba(26,18,0,0.2)" }}>
              <div className="mx-auto mt-3 h-1 w-10 rounded-full" style={{ background: "rgba(26,18,0,0.1)" }} />
              <div className="px-6 pb-6 pt-4">
                <div className="mb-2 text-[9px] tracking-[0.2em] uppercase" style={{ fontFamily: "'DM Mono', monospace", color: "var(--mist)" }}>
                  You've seen all {DECK_SIZE} cards
                </div>
                <h2 className="mb-1" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(28px, 7vw, 36px)", letterSpacing: "0.02em", color: "var(--ink)", lineHeight: "0.95" }}>
                  That's the whole deck.
                </h2>
                <p className="mb-5 text-[14px] italic font-semibold" style={{ fontFamily: "'Fraunces', serif", color: "var(--mist)" }}>
                  Pick a new one or run it back.
                </p>
                <div className="flex flex-col gap-2">
                  <Link href="/play" className="block">
                    <button type="button" className="w-full rounded-full py-[17px] border-none cursor-pointer active:translate-y-px" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "20px", letterSpacing: "0.08em", background: "var(--orange)", color: "white", boxShadow: "0 4px 0 rgba(200,60,0,0.25)" }}>
                      Change decks
                    </button>
                  </Link>
                  <button type="button" onClick={restartDeck} className="w-full rounded-full py-4 border cursor-pointer" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "18px", letterSpacing: "0.06em", background: "transparent", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)" }}>
                    Keep going
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.3} }
      `}</style>
    </main>
  );
}
