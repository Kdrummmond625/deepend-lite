"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import type { CategoryId } from "@/lib/cards";
import { getOrCreateSession } from "@/lib/session";
import Image from "next/image";

/**
 * Colors (locked as requested)
 * bg:        #14302a
 * text:      #f3e3c3
 * border:    #d69b3b
 * accent:    #a93b29
 *
 * Styling goal: flatter, editorial UI (like reference)
 */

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
  const hasBlank = /_+/.test(p);
  const hasQ = /\?/.test(p);

  if (hasBlank) return "blank";
  if (hasQ) return "question";
  return "stance";
}

const TYPE_LABEL: Record<CardType, string> = {
  stance: "Pick a stance",
  blank: "Fill in the blank",
  question: "Question",
};

export default function PlayClient({ category, label }: Props) {
  const [card, setCard] = useState<ApiCard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tipsOpen, setTipsOpen] = useState(false);

  const headingId = useMemo(() => `category-${category}`, [category]);

  const cardRegionRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Prevent accidental double-draws (tap/click, strict mode quirks, etc.)
  const inFlightRef = useRef(false);

  // Create a stable session id (UUID) for shuffle-bag RNG
  const sessionId = useMemo(() => getOrCreateSession().sessionId, []);

  const fetchCard = useCallback(
    async (reason: "mount" | "next" | "retry") => {
      // Hard lock to prevent double-draws on "next"/"retry"
      if (inFlightRef.current && reason !== "mount") return;
      inFlightRef.current = true;

      setLoading(true);
      setError("");

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        if (!sessionId) {
          setCard(null);
          setError("Session not ready. Refresh the page.");
          return;
        }

        const res = await fetch(
          `/api/cards/random?category=${encodeURIComponent(
            category
          )}&session_id=${encodeURIComponent(sessionId)}`,
          { method: "GET", cache: "no-store", signal: controller.signal }
        );

        const json = await res.json().catch(() => null);

        if (!res.ok) {
          setCard(null);
          setError(json?.message ?? "Couldn’t load a card.");
          return;
        }

        setCard(json.card as ApiCard);
        setTimeout(() => cardRegionRef.current?.focus(), 0);
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        setCard(null);
        setError("Network hiccup. Try again.");
      } finally {
        setLoading(false);
        inFlightRef.current = false;
      }
    },
    [category, sessionId]
  );

  useEffect(() => {
    fetchCard("mount");
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const cardType: CardType = useMemo(() => {
    if (!card?.prompt) return "question";
    return card.type ?? inferCardType(card.prompt);
  }, [card]);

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

      <div className="relative z-10 mx-auto w-full max-w-xl px-4 pt-4 pb-28">
        {/* HUD */}
        <header className="relative">
          {/* top row buttons */}
          <div className="flex items-center justify-between gap-3">
            <Link href="/play" className="shrink-0">
              <button
                className="rounded-2xl border border-[#0f231f] bg-[#14302a] px-3.5 py-2.5 text-[13px] font-semibold text-[#f3e3c3] active:translate-y-[1px]"
                style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                type="button"
                aria-label="Change category"
              >
                ← Decks
              </button>
            </Link>

            <button
              type="button"
              onClick={() => setTipsOpen(true)}
              className="rounded-2xl border border-[#0f231f] bg-[#14302a] px-3.5 py-2.5 text-[13px] font-semibold text-[#f3e3c3] active:translate-y-[1px]"
              style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
              aria-label="Card type tips"
            >
              Tips
            </button>

            <Link href="/end" className="shrink-0">
              <button
                className="rounded-2xl border border-[#0f231f] bg-[#14302a] px-3.5 py-2.5 text-[13px] font-semibold text-[#f3e3c3]/90 active:translate-y-[1px]"
                style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.08)" }}
                type="button"
                aria-label="End game"
              >
                End
              </button>
            </Link>
          </div>

          {/* centered logo + title block */}
          <div className="mt-10 text-center">
            {/* centered logo */}
            <div className="mx-auto grid h-50 w-50 place-items-center overflow-hidden rounded-2xl">
              <Image
                src="/icon-HP-logo.png" // <-- change to your filename
                alt="Deep End"
                width={96}
                height={96}
                className="h-full w-full object-contain p-2"
                priority
              />
            </div>
 <div className="mt-4 mb-6 text-[16px] text-[#f3e3c3]/70">
              Card Type:{" "}
              <span className="text-[#a93b29]">{TYPE_LABEL[cardType]}</span>
            </div>
            <h1
              id={headingId}
              className="mt-4 mb-15 font-serif text-[40px] leading-[1.05] tracking-[-0.01em] text-[#f3e3c3]"
              title={label}
            >
              {label}
            </h1>

           
          </div>
        </header>

        {/* Card */}
        <section className="relative mt-">
          <div
            className="rounded-[26px] border-2 border-[#091715]/45 bg-[#0f2722]"
            style={{
              boxShadow:
                "inset 0 1px 0 rgba(243,227,195,0.10), inset 0 -1px 0 rgba(0,0,0,0.22)",
            }}
          >
            <div
              ref={cardRegionRef}
              tabIndex={-1}
              className="relative p-5 outline-none"
              aria-live="polite"
            >
              {loading ? (
                <div className="animate-pulse">
                  <div className="h-3 w-20 rounded bg-[#f3e3c3]/10" />
                  <div className="mt-4 h-6 w-full rounded bg-[#f3e3c3]/10" />
                  <div className="mt-3 h-6 w-11/12 rounded bg-[#f3e3c3]/10" />
                  <div className="mt-3 h-6 w-4/5 rounded bg-[#f3e3c3]/10" />
                  <div className="mt-3 h-6 w-2/3 rounded bg-[#f3e3c3]/10" />
                </div>
              ) : error ? (
                <div className="space-y-3">
                  <p className="text-sm text-[#a93b29]">{error}</p>
                  <button
                    className="w-full rounded-2xl border border-[#d69b3b] bg-[#14302a] px-4 py-3 text-[15px] font-semibold text-[#f3e3c3] active:translate-y-[1px]"
                    style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                    onClick={() => fetchCard("retry")}
                    type="button"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[11px] text-[#f3e3c3]/65">
                    <span className="font-medium">
                      {card?.sourceId ? `#${card.sourceId}` : "\u00A0"}
                    </span>
                  </div>

                  <p className="mt-3 mb-6 text-center font-serif text-[30px] leading-[1.05] tracking-[-0.015em] text-[#f3e3c3]">
                    {card?.prompt}
                  </p>
                </>
              )}
            </div>
          </div>

          <p className="mt-4 text-center text-[12px] text-[#f3e3c3]/45">
            Add Deep End to your home screen
          </p>
        </section>
      </div>

      {/* Bottom Controls */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-1 gap-2">
            <button
              className="rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-4 py-4 text-[15px] font-extrabold text-[#f3e3c3] disabled:opacity-60 active:translate-y-px"
              onClick={() => fetchCard("next")}
              disabled={loading}
              type="button"
              aria-label="Next card"
            >
              {loading ? "Shuffling…" : "Next"}
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Sheet: Card Types */}
      {tipsOpen && (
        <div className="fixed inset-0 z-60">
          <button
            className="absolute inset-0 bg-black/60"
            onClick={() => setTipsOpen(false)}
            aria-label="Close tips"
            type="button"
          />
          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div className="rounded-[28px] border-2 border-[#d69b3b] bg-[#0f2722] p-4">
              <div className="flex items-center justify-between">
                <div className="text-[11px] tracking-[0.24em] uppercase text-[#f3e3c3]/60"></div>
                <button
                  className="rounded-xl border border-[#14302a] bg-[#14302a] px-3 py-2 text-[13px] font-semibold text-[#f3e3c3] active:translate-y-[1px]"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                  onClick={() => setTipsOpen(false)}
                  type="button"
                >
                  Close
                </button>
              </div>

              <div className="mt-3 text-[15px] font-semibold text-[#f3e3c3]">
                Quick play tips:
              </div>

              <div className="mt-6 space-y-2 text-[13px] text-[#f3e3c3]/80">
                <div
                  className="rounded-2xl border border-[#0a1714] bg-[#14302a] p-3"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                >
                  <div className="font-semibold text-[#a93b29]">
                    Stay curious (it’s the cheat code)
                  </div>
                  <div className="mt-1">
                    Assume there’s more context than what you heard in the first
                    3 seconds ask before assuming intent
                  </div>
                </div>

                <div
                  className="rounded-2xl border border-[#0a1714] bg-[#14302a] p-3"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                >
                  <div className="font-semibold text-[#a93b29]">Pay Attention</div>
                  <div className="mt-1">
                    Some prompts build onto others. Challenge yourself to
                    catching when answers become inconsistent
                  </div>
                </div>

                <div
                  className="rounded-2xl  border border-[#0a1714] bg-[#14302a] p-3"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                >
                  <div className="font-semibold text-[#a93b29]">Call them out</div>
                  <div className="mt-1">
                    Players may repectfully call out answers that feel
                    inconsistent or untrue
                  </div>
                </div>

                <div
                  className="rounded-2xl border border-[#0d1e1a]  bg-[#14302a] p-3"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                >
                  <div className="font-semibold text-[#a93b29]">
                    Answer first Explain after
                  </div>
                  <div className="mt-1">
                    Give the answer in one line, then add context if needed.
                    Avoid turning the game into a TED Talk.
                  </div>
                </div>

                <div
                  className="rounded-2xl border border-[#0a1714] bg-[#14302a] p-3"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                >
                  <div className="font-semibold text-[#a93b29]">
                    Respect the pass (no interrogation)
                  </div>
                  <div className="mt-1">Safety makes honesty possible.</div>
                </div>
              </div>

              <div className="mt-6 text-[14px] text-center text-[#f3e3c3]/95">
                Have Fun
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
