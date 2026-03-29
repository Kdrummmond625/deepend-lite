"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getOrCreateSession } from "@/lib/session";

type Status = "checking" | "ok" | "timeout";

export default function PaywallSuccessPage() {
  const router    = useRouter();
  const [status, setStatus] = useState<Status>("checking");
  const sessionId = useMemo(() => getOrCreateSession().sessionId, []);

  useEffect(() => {
    let cancelled = false;
    let attempts  = 0;
    const MAX_ATTEMPTS = 20;

    async function poll() {
      if (!sessionId) { setStatus("timeout"); return; }
      try {
        const res  = await fetch(`/api/access?session_id=${encodeURIComponent(sessionId)}`, { method: "GET", cache: "no-store" });
        const json = await res.json().catch(() => null);
        if (cancelled) return;
        if (json?.unlocked === true) {
          setStatus("ok");
          router.replace("/play");
          return;
        }
      } catch { /* keep polling */ }
      attempts += 1;
      if (attempts >= MAX_ATTEMPTS) { setStatus("timeout"); return; }
      setTimeout(poll, 500);
    }

    poll();
    return () => { cancelled = true; };
  }, [router, sessionId]);

  return (
    <main className="relative min-h-dvh overflow-hidden flex flex-col justify-center" style={{ background: "var(--cream)" }}>

      {/* Noise dots */}
      <div className="pointer-events-none fixed inset-0 z-0" style={{
        backgroundImage: "radial-gradient(circle, rgba(26,18,0,0.04) 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }} />

      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-0 overflow-hidden select-none" style={{
        fontFamily: "'Bebas Neue', sans-serif", fontSize: "60vw", lineHeight: "0.85",
        color: "rgba(26,18,0,0.04)", letterSpacing: "-0.02em",
      }}>DE</div>

      <div className="relative z-10 mx-auto w-full max-w-2xl px-7 py-16">

        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--mist)", marginBottom: "12px" }}>
          {status === "timeout" ? "Something's off" : "One moment"}
        </div>

        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(44px, 11vw, 56px)", lineHeight: "0.92", letterSpacing: "0.01em", color: "var(--ink)", marginBottom: "10px" }}>
          {status === "timeout" ? "Not confirmed yet" : "Unlocking…"}
        </h1>

        <p className="mb-8 text-[14px] italic font-semibold" style={{ fontFamily: "'Fraunces', serif", color: "var(--mist)" }}>
          {status === "timeout"
            ? "Your payment may have gone through. Give it a moment and try again."
            : "Returning you to the decks."}
        </p>

        <div className="rounded-2xl p-6" style={{ background: "white", border: "1.5px solid rgba(26,18,0,0.08)", boxShadow: "0 2px 0 rgba(26,18,0,0.05)" }}>
          {status === "checking" && (
            <div className="flex items-center gap-4">
              <div className="flex gap-1.5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="rounded-full" style={{ width: "8px", height: "8px", background: "var(--orange)", animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`, opacity: 0.7 }} />
                ))}
              </div>
              <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "12px", color: "var(--mist)" }}>
                Checking access…
              </div>
            </div>
          )}

          {status === "timeout" && (
            <div className="flex flex-col gap-3">
              <div className="mb-1 text-[13px] italic font-semibold" style={{ fontFamily: "'Fraunces', serif", color: "var(--mist)" }}>
                If you completed payment, your access should appear shortly.
              </div>
              <button type="button" onClick={() => window.location.reload()} className="w-full rounded-full py-4 border-none cursor-pointer active:translate-y-px" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "20px", letterSpacing: "0.08em", background: "var(--orange)", color: "white", boxShadow: "0 4px 0 rgba(200,60,0,0.25)" }}>
                Try again
              </button>
              <button type="button" onClick={() => router.replace("/play")} className="w-full rounded-full py-3 border cursor-pointer" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "17px", letterSpacing: "0.06em", background: "transparent", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)" }}>
                Go to decks
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes bounce { 0%,80%,100%{transform:scale(0.6);opacity:.4} 40%{transform:scale(1);opacity:1} }
      `}</style>
    </main>
  );
}
