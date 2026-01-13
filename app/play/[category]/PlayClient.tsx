"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import type { CategoryId } from "@/lib/cards";

type Props = {
  category: CategoryId;
  label: string;
};

type ApiCard = {
  id: string; // uuid from DB
  sourceId?: number | null;
  category: string;
  prompt: string;
};

export default function PlayClient({ category, label }: Props) {
  const [card, setCard] = useState<ApiCard | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const headingId = useMemo(() => `category-${category}`, [category]);

  const cardRegionRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mountedRef = useRef<boolean>(false);

  const fetchCard = useCallback(
    async (reason: "mount" | "next" | "retry") => {
      // Avoid spamming: if already loading, ignore "next" taps.
      if (loading && reason !== "mount") return;

      setLoading(true);
      setError("");

      // Cancel any in-flight request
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

        // Move focus to the card content (useful for keyboard / screen readers)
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
    mountedRef.current = true;
    fetchCard("mount");

    return () => {
      mountedRef.current = false;
      abortRef.current?.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  return (
    <main className="min-h-dvh bg-[#0b0b0b] px-4 pb-28 pt-5 text-white">
      <div className="mx-auto w-full max-w-xl">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <Link href="/play" className="shrink-0">
            <button
              className="rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-sm font-semibold text-white active:scale-[0.99]"
              type="button"
              aria-label="Change category"
            >
              Categories
            </button>
          </Link>

          <div className="min-w-0 text-center">
            <div className="text-[11px] tracking-[0.18em] opacity-70">
              DEEP END (LITE)
            </div>
            <h1
              id={headingId}
              className="mt-1 truncate text-base font-semibold tracking-tight"
              title={label}
            >
              {label}
            </h1>
          </div>

          <Link href="/end" className="shrink-0">
            <button
              className="rounded-xl border border-white/20 bg-transparent px-3 py-2 text-sm font-semibold text-white/90 active:scale-[0.99]"
              type="button"
              aria-label="End game"
            >
              End
            </button>
          </Link>
        </header>

        {/* Subtext */}
        <p className="mt-4 text-sm opacity-80">
          One card. No dodging. <span aria-hidden>😌</span>
        </p>

        {/* Card */}
        <section
          className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-5 shadow-sm"
          aria-labelledby={headingId}
        >
          <div
            ref={cardRegionRef}
            tabIndex={-1}
            className="outline-none"
            aria-live="polite"
          >
            {loading ? (
              <div className="animate-pulse">
                <div className="h-3 w-24 rounded bg-white/10" />
                <div className="mt-4 h-5 w-full rounded bg-white/10" />
                <div className="mt-3 h-5 w-11/12 rounded bg-white/10" />
                <div className="mt-3 h-5 w-3/4 rounded bg-white/10" />
                <div className="mt-3 h-5 w-2/3 rounded bg-white/10" />
              </div>
            ) : error ? (
              <div className="space-y-3">
                <p className="text-sm text-red-400">{error}</p>
                <button
                  className="w-full rounded-2xl border border-white/20 bg-white/5 px-4 py-3 text-base font-semibold active:scale-[0.99]"
                  onClick={() => fetchCard("retry")}
                  type="button"
                >
                  Try again
                </button>
              </div>
            ) : (
              <>
                <div className="text-xs opacity-65">
                  {card?.sourceId ? `Card #${card.sourceId}` : "\u00A0"}
                </div>

                <p className="mt-3 text-xl font-semibold leading-snug">
                  {card?.prompt}
                </p>

                <div className="mt-4 text-xs opacity-60">
                  Tip: screenshot the ones that hit.
                </div>
              </>
            )}
          </div>
        </section>

        <p className="mt-4 text-center text-xs opacity-65">
          Pro move: add this to your Home Screen.
        </p>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0b0b0b]/92 backdrop-blur">
        <div className="mx-auto flex w-full max-w-xl gap-3 px-4 py-3">
          <button
            className="w-full rounded-2xl border border-white/20 bg-white px-5 py-4 text-base font-extrabold text-[#0b0b0b] disabled:opacity-60 active:scale-[0.99]"
            onClick={() => fetchCard("next")}
            disabled={loading}
            type="button"
            aria-label="Next card"
          >
            {loading ? "Loading..." : "Next"}
          </button>
        </div>
      </div>
    </main>
  );
}

