"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useCallback, useRef } from "react";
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

  const loadCard = useCallback(async () => {
    // prevent double fetch spam
    if (loading) return;

    setLoading(true);
    setError("");

    // cancel any in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch(
        `/api/cards/random?category=${encodeURIComponent(category)}`,
        {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        }
      );

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        setError(json?.message ?? "Couldn’t load a card.");
        setCard(null);
        return;
      }

      setCard(json.card as ApiCard);

      // shift screen reader / keyboard focus to the card region
      setTimeout(() => {
        cardRegionRef.current?.focus();
      }, 0);
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setError("Network hiccup. Try again.");
      setCard(null);
    } finally {
      setLoading(false);
    }
  }, [category, loading]);

  useEffect(() => {
    // first load should fetch even though loading starts true
    setLoading(true);
    setError("");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    (async () => {
      try {
        const res = await fetch(
          `/api/cards/random?category=${encodeURIComponent(category)}`,
          { method: "GET", cache: "no-store", signal: controller.signal }
        );

        const json = await res.json().catch(() => null);

        if (!res.ok) {
          setError(json?.message ?? "Couldn’t load a card.");
          setCard(null);
          return;
        }

        setCard(json.card as ApiCard);
      } catch (e: any) {
        if (e?.name === "AbortError") return;
        setError("Network hiccup. Try again.");
        setCard(null);
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [category]);

  return (
    <main className="min-h-dvh bg-white px-4 pb-28 pt-5">
      <div className="mx-auto w-full max-w-xl">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <Link href="/play" className="shrink-0">
            <button
              className="rounded-xl border px-3 py-2 text-sm font-medium active:scale-[0.99]"
              type="button"
              aria-label="Change category"
            >
              Categories
            </button>
          </Link>

          <div className="text-center">
            <div className="text-xs opacity-60">Deep End Lite</div>
            <h1
              id={headingId}
              className="text-base font-semibold tracking-tight"
            >
              {label}
            </h1>
          </div>

          <Link href="/end" className="shrink-0">
            <button
              className="rounded-xl border px-3 py-2 text-sm font-medium active:scale-[0.99]"
              type="button"
              aria-label="End game"
            >
              End
            </button>
          </Link>
        </header>

        {/* Subtext */}
        <p className="mt-4 text-sm opacity-75">
          One card. No dodging. <span aria-hidden>😌</span>
        </p>

        {/* Card */}
        <section
          className="mt-4 rounded-2xl border p-5 shadow-sm"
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
                <div className="h-3 w-24 rounded bg-black/10" />
                <div className="mt-4 h-5 w-full rounded bg-black/10" />
                <div className="mt-3 h-5 w-11/12 rounded bg-black/10" />
                <div className="mt-3 h-5 w-3/4 rounded bg-black/10" />
                <div className="mt-3 h-5 w-2/3 rounded bg-black/10" />
              </div>
            ) : error ? (
              <div className="space-y-3">
                <p className="text-sm text-red-600">{error}</p>
                <button
                  className="w-full rounded-xl border px-4 py-3 text-base font-medium"
                  onClick={() => {
                    // allow retry even if loading state got stuck
                    setLoading(false);
                    loadCard();
                  }}
                  type="button"
                >
                  Try again
                </button>
              </div>
            ) : (
              <>
                <div className="text-xs opacity-60">
                  {card?.sourceId ? `Card #${card.sourceId}` : " "}
                </div>
                <p className="mt-3 text-xl font-medium leading-snug">
                  {card?.prompt}
                </p>

                <div className="mt-4 text-xs opacity-55">
                  Tip: screenshot the ones that hit.
                </div>
              </>
            )}
          </div>
        </section>

        {/* Helper */}
        <p className="mt-4 text-center text-xs opacity-60">
          Pro move: add this to your Home Screen.
        </p>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white/95 backdrop-blur">
        <div className="mx-auto flex w-full max-w-xl gap-3 px-4 py-3">
          <button
            className="w-full rounded-2xl border px-5 py-4 text-base font-semibold disabled:opacity-50 active:scale-[0.99]"
            onClick={() => {
              // if loading started true (initial mount), don't block later taps
              if (loading) return;
              loadCard();
            }}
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
