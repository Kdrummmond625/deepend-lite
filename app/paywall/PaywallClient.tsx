"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

const LOCKED_DECKS = [
  "Guard or Give",
  "Keep or Release",
  "Push or Pull",
  "Past or Present",
  "Press or Accept",
];

export default function PaywallClient() {
  const [loading,   setLoading]   = useState(false);
  const [authState, setAuthState] = useState<"loading" | "signed_out" | "signed_in">("loading");

  const sp     = useSearchParams();
  const router = useRouter();

  const backTo = useMemo(() => "/play", []);

  const deckTarget = useMemo(() => {
    const raw = (sp.get("from") || "").trim();
    if (raw.startsWith("/play")) return raw;
    return "/play";
  }, [sp]);

  const returnToPaywall = useMemo(
    () => `/paywall?from=${encodeURIComponent(deckTarget)}`,
    [deckTarget]
  );

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data } = await supabaseBrowser.auth.getUser();
      if (!alive) return;
      setAuthState(data.user ? "signed_in" : "signed_out");
    })();
    const { data: authListener } = supabaseBrowser.auth.onAuthStateChange(
      (_event, session) => { setAuthState(session?.user ? "signed_in" : "signed_out"); }
    );
    return () => { alive = false; authListener.subscription.unsubscribe(); };
  }, []);

  async function unlock() {
    if (authState !== "signed_in") {
      router.push(`/login?from=${encodeURIComponent(returnToPaywall)}`);
      return;
    }
    setLoading(true);
    const res  = await fetch("/api/stripe/checkout", { method: "POST" });
    const json = await res.json().catch(() => null);
    setLoading(false);
    if (res.ok && json?.url) window.location.href = json.url;
  }

  return (
    <main className="relative min-h-dvh overflow-hidden flex flex-col justify-center" style={{ background: "var(--cream)" }}>

      {/* Noise dots */}
      <div className="pointer-events-none fixed inset-0 z-0" style={{
        backgroundImage: "radial-gradient(circle, rgba(26,18,0,0.04) 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }} />

      {/* Big BG text */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-0 overflow-hidden select-none" style={{
        fontFamily: "'Bebas Neue', sans-serif", fontSize: "60vw", lineHeight: "0.85",
        color: "rgba(26,18,0,0.04)", letterSpacing: "-0.02em",
      }}>DE</div>

      <div className="relative z-10 mx-auto w-full max-w-2xl px-7 py-16">

        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--mist)", marginBottom: "12px" }}>
          Full access
        </div>

        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(44px, 11vw, 56px)", lineHeight: "0.92", letterSpacing: "0.01em", color: "var(--ink)", marginBottom: "6px" }}>
          This deck opens<br />with full access
        </h1>
        <p className="mb-6 text-[14px] font-semibold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "var(--mist)" }}>
          One-time unlock. Every deck, no subscription.
        </p>

        {/* Locked decks list */}
        <div className="mb-5 rounded-2xl p-5" style={{ background: "white", border: "1.5px solid rgba(26,18,0,0.08)", boxShadow: "0 2px 0 rgba(26,18,0,0.05)" }}>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", letterSpacing: "0.2em", textTransform: "uppercase", color: "var(--mist)", marginBottom: "14px" }}>
            Unlocks 5 remaining decks
          </div>
          <div className="flex flex-col gap-3">
            {LOCKED_DECKS.map((deck, i) => (
              <div key={deck} className="flex items-center gap-3">
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "20px", color: "rgba(26,18,0,0.1)", width: "24px", flexShrink: 0, lineHeight: 1 }}>
                  {i + 2}
                </div>
                <div className="flex-1 text-[15px] font-bold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "rgba(26,18,0,0.35)" }}>
                  {deck}
                </div>
                <svg width="10" height="12" viewBox="0 0 12 14" fill="none" style={{ flexShrink: 0, color: "rgba(26,18,0,0.15)" }}>
                  <rect x="1" y="6" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {authState === "signed_out" && (
            <Link href={`/login?from=${encodeURIComponent(returnToPaywall)}`} className="flex w-full items-center justify-center rounded-full py-4 border cursor-pointer" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "18px", letterSpacing: "0.06em", borderColor: "rgba(26,18,0,0.12)", background: "white", color: "var(--ink)", boxShadow: "0 2px 0 rgba(26,18,0,0.05)" }}>
              Sign in to unlock
            </Link>
          )}

          <button
            type="button"
            onClick={unlock}
            disabled={loading || authState === "loading"}
            className="w-full rounded-full py-5 border-none cursor-pointer disabled:opacity-40 active:translate-y-px"
            style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "22px", letterSpacing: "0.08em", background: "var(--orange)", color: "white", boxShadow: "0 4px 0 rgba(200,60,0,0.25)", transition: "all 0.15s" }}
          >
            {loading ? "Opening checkout…" : "Unlock full access"}
          </button>

          <Link href={backTo} className="flex w-full items-center justify-center rounded-full py-4 border cursor-pointer" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "18px", letterSpacing: "0.06em", borderColor: "rgba(26,18,0,0.12)", background: "transparent", color: "var(--mist)" }}>
            Back to decks
          </Link>
        </div>
      </div>
    </main>
  );
}
