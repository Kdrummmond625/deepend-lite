"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import type { CategoryId } from "@/lib/cards";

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
  type?: CardType; // if later added in DB/API, UI will use it automatically
};

function inferCardType(prompt?: string): CardType {
  const p = (prompt ?? "").trim();
  const hasBlank = /_+/.test(p); // matches _, __, ____ etc
  const hasQ = /\?/.test(p);

  if (hasBlank) return "blank";
  if (hasQ) return "question";
  return "stance"; // no _ and no ?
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

  const fetchCard = useCallback(
    async (reason: "mount" | "next" | "retry") => {
      if (loading && reason !== "mount") return;

      setLoading(true);
      setError("");

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(
          `/api/cards/random?category=${encodeURIComponent(category)}`,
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
      }
    },
    [category, loading]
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
    <main className="min-h-dvh text-white">
      {/* BACKDROP */}
      <div className="fixed inset-0 bg-[#070A0F]">
        <div className="absolute inset-0 [background:radial-gradient(900px_600px_at_50%_-10%,rgba(255,255,255,0.08),transparent_60%)]" />
        <div className="absolute -top-40 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full blur-3xl [background:radial-gradient(circle,rgba(190,34,34,0.22),transparent_62%)]" />
        <div className="absolute bottom-[-320px] left-[15%] h-[860px] w-[860px] rounded-full blur-3xl [background:radial-gradient(circle,rgba(20,110,150,0.16),transparent_66%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="absolute inset-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.92)]" />
      </div>

      <div className="relative mx-auto w-full max-w-xl px-4 pt-4 pb-28">
        {/* HUD */}
        <header className="relative">
          <div className="flex items-center justify-between gap-3">
            <Link href="/play" className="shrink-0">
              <button
                className="rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-[13px] font-semibold text-white/85 backdrop-blur active:translate-y-[1px]"
                type="button"
                aria-label="Change category"
              >
                ← Decks
              </button>
            </Link>

            <button
              type="button"
              onClick={() => setTipsOpen(true)}
              className="rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-[13px] font-semibold text-white/85 backdrop-blur active:translate-y-[1px]"
              aria-label="Card type tips"
            >
              Tips
            </button>

            <Link href="/end" className="shrink-0">
              <button
                className="rounded-2xl border border-white/12 bg-transparent px-3.5 py-2.5 text-[13px] font-semibold text-white/75 backdrop-blur active:translate-y-[1px]"
                type="button"
                aria-label="End game"
              >
                End
              </button>
            </Link>
          </div>

          {/* Deck + Type = prominent */}
          <div className="mt-26 text-center">
            <div className="text-[14px] tracking-[0.24em] uppercase text-white/45">
              Deep End (Lite)
            </div>

            <h1
              id={headingId}
              className="mt-2 font-[family-name:var(--font-serif)] text-[40px] leading-[1.05] tracking-[-0.01em] text-[#F3E8D3]"
              title={label}
            >
              {label}
            </h1>

            <div className="mt-2 mb-30 text-[12px] text-white/55">
              Card Type:{" "}
              <span className="text-white/85">{TYPE_LABEL[cardType]}</span>
            </div>
          </div>
        </header>

        {/* Card */}
        <section className="relative mt-6">
          <div className="absolute -inset-x-2 -inset-y-3 rounded-[28px] bg-black/30 blur-xl" />

          <div className="relative overflow-hidden rounded-[28px] border border-white/12 bg-white/[0.035] shadow-[0_28px_120px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-0 [background:linear-gradient(135deg,rgba(255,255,255,0.10),transparent_35%,rgba(0,0,0,0.15))]" />
            <div className="pointer-events-none absolute inset-0 rounded-[28px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]" />

            <div
              ref={cardRegionRef}
              tabIndex={-1}
              className="relative p-5 outline-none"
              aria-live="polite"
            >
              {loading ? (
                <div className="animate-pulse">
                  <div className="h-3 w-20 rounded bg-white/10" />
                  <div className="mt-4 h-6 w-full rounded bg-white/10" />
                  <div className="mt-3 h-6 w-11/12 rounded bg-white/10" />
                  <div className="mt-3 h-6 w-4/5 rounded bg-white/10" />
                  <div className="mt-3 h-6 w-2/3 rounded bg-white/10" />
                </div>
              ) : error ? (
                <div className="space-y-3">
                  <p className="text-sm text-red-300">{error}</p>
                  <button
                    className="w-full rounded-2xl border border-white/14 bg-white/[0.04] px-4 py-3 text-[15px] font-semibold text-white/90 active:translate-y-[1px]"
                    onClick={() => fetchCard("retry")}
                    type="button"
                  >
                    Retry
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[11px] text-white/50">
                    <span className="font-medium">
                      {card?.sourceId ? `#${card.sourceId}` : "\u00A0"}
                    </span>
                  </div>

                  <p className="mt-3 mb-6 text-center font-serif text-[30px] leading-[1.05] tracking-[-0.015em] text-[#F3E8D3]">
                    {card?.prompt}
                  </p>

                </>
              )}
            </div>
          </div>

          <p className="mt-4 text-center text-[12px] text-white/45">
            Add Deep End to your home screen
          </p>
        </section>
      </div>

      {/* Bottom Controls */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className="rounded-[26px] border border-white/12 bg-black/70 p-3 shadow-[0_30px_130px_rgba(0,0,0,0.78)] backdrop-blur-2xl">
            {/* single button => single column */}
            <div className="grid grid-cols-1 gap-2">
              <button
                className="rounded-2xl bg-[#F3E8D3] px-4 py-4 text-[15px] font-extrabold text-black disabled:opacity-60 active:translate-y-px"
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
            <div className="rounded-[28px] border border-white/12 bg-[#0A0D13]/95 p-4 shadow-[0_40px_160px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
              <div className="flex items-center justify-between">
                <div className="text-[11px] tracking-[0.24em] uppercase text-white/50">
                   
                </div>
                <button
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] font-semibold text-white/80 active:translate-y-[1px]"
                  onClick={() => setTipsOpen(false)}
                  type="button"
                >
                  Close
                </button>
              </div>

              <div className="mt-3 text-[15px] font-semibold text-white/85">
  Quick play tips:
</div>

<div className="mt-6 space-y-2 text-[13px] text-white/70">

<div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
    <div className="font-semibold text-white/85">Pick a stance</div>
    <div className="mt-1">
      Which one do you do… or maybe both?
    </div>
  </div>
  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
    <div className="font-semibold text-white/85">Fill in the blank</div>
    <div className="mt-1">
      Finish the sentence
    </div>
  </div>
  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
    <div className="font-semibold text-white/85">Questions</div>
    <div className="mt-1">
      Answer the question
    </div>
  </div>

  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
    <div className="font-semibold text-white/85">Stay curious (it’s the cheat code).</div>
    <div className="mt-1">
      Assume there’s more context than what you heard in the first 3 seconds.
    </div>
  </div>

  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
    <div className="font-semibold text-white/85">Receipt Rule</div>
    <div className="mt-1">
      If you make a claim about someone/something, add one specific example. Not a rant. A receipt.
    </div>
  </div>

  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
    <div className="font-semibold text-white/85">Answer first. Explain after.</div>
    <div className="mt-1">
      Give the answer in one line, then add context if asked. This keeps the game from turning into TED Talks.
    </div>
  </div>

  <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
    <div className="font-semibold text-white/85">Respect the pass (no interrogation)</div>
    <div className="mt-1">
      Safety makes honesty possible. Pressure kills the vibe.
    </div>
  </div>
</div>

<div className="mt-6 text-[12px] text-center text-white/45">
  Have Fun
</div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
