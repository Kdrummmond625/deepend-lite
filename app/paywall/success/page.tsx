// app/paywall/success/page.tsx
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
        const res  = await fetch(
          `/api/access?session_id=${encodeURIComponent(sessionId)}`,
          { method: "GET", cache: "no-store" }
        );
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
    <main
      className="relative min-h-dvh overflow-hidden text-[#e8dcc0]"
      style={{ background: "#0b1914" }}
    >
      {/* ── BACKGROUND ── */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0" style={{ background: "#0b1914" }} />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 45% at 50% 0%, rgba(192,64,48,.12) 0%, transparent 55%)",
          }}
        />
        <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="topo-success" x="0" y="0" width="800" height="320" patternUnits="userSpaceOnUse">
              <g stroke="rgba(232,220,192,1)" strokeWidth="0.65" fill="none">
                <path d="M-20,40  C60,20  160,15  280,28  C400,41  500,55  620,42  C720,31  780,20  820,35" />
                <path d="M-20,65  C65,47  165,41  285,54  C405,67  502,79  622,66  C722,55  782,44  820,59" />
                <path d="M-20,90  C68,74  168,67  288,80  C408,93  504,103 624,90  C724,79  784,68  820,83" />
                <path d="M-20,115 C71,101 171,93  291,106 C411,119 506,127 626,114 C726,103 786,92  820,107" />
                <path d="M-20,140 C74,128 174,119 294,132 C414,145 508,151 628,138 C728,127 788,116 820,131" />
                <path d="M80,60 C118,38 178,44 214,68 C250,92 248,124 218,134 C188,144 142,132 110,106 C78,80 52,80 80,60Z" opacity="0.6"/>
              </g>
            </pattern>
            <radialGradient id="success-dim" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="white" stopOpacity="0.1" />
              <stop offset="100%" stopColor="white" stopOpacity="1"   />
            </radialGradient>
            <mask id="topo-success-mask">
              <rect width="100%" height="100%" fill="url(#success-dim)" />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="url(#topo-success)" opacity="0.14" mask="url(#topo-success-mask)" />
        </svg>
        <div
          className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
          style={{ backgroundImage: "url(/grain.png)", backgroundRepeat: "repeat", backgroundSize: "320px 320px" }}
        />
      </div>

      {/* ── CONTENT ── */}
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center px-8 py-16 sm:px-12">

        <div
          className="mb-4 text-[9px] tracking-[0.22em] uppercase text-[#5e5648]"
          style={{ fontFamily: "'DM Mono', monospace" }}
        >
          {status === "timeout" ? "Something's off" : "One moment"}
        </div>

        <h1
          className="mb-3 leading-[0.92] tracking-[-0.02em] text-[#e8dcc0]"
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "clamp(40px, 9vw, 56px)",
            fontWeight: 800,
          }}
        >
          {status === "timeout" ? "Not confirmed yet" : "Unlocking…"}
        </h1>

        <p
          className="mb-10 text-[14px] leading-relaxed text-[#5e5648]"
          style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic" }}
        >
          {status === "timeout"
            ? "Your payment may have gone through. Give it a moment and try again."
            : "Returning you to the decks."}
        </p>

        {/* status indicator card */}
        <div className="rounded-2xl border border-[#e8dcc0]/7 bg-[#e8dcc0]/3 p-6">
          {status === "checking" && (
            <div className="flex items-center gap-4">
              {/* animated dots */}
              <div className="flex gap-1.25">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-1.5 w-1.5 rounded-full bg-[#c04030]"
                    style={{
                      animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                      opacity: 0.7,
                    }}
                  />
                ))}
              </div>
              <div
                className="text-[13px] text-[#5e5648]"
                style={{ fontFamily: "'DM Mono', monospace" }}
              >
                Checking access…
              </div>
            </div>
          )}

          {status === "timeout" && (
            <div className="flex flex-col gap-3">
              <div
                className="mb-1 text-[13px] text-[#a89e84]"
                style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic" }}
              >
                If you completed payment, your access should appear shortly.
              </div>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full rounded-full border border-[#c04030] bg-[#c04030] py-4 text-[13px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all active:translate-y-px"
                style={{ boxShadow: "0 4px 16px rgba(192,64,48,.25), inset 0 1px 0 rgba(255,255,255,.1)" }}
              >
                Try again
              </button>
              <button
                type="button"
                onClick={() => router.replace("/play")}
                className="w-full rounded-full border border-[#e8dcc0]/10 bg-transparent py-3.75 text-[13px] font-semibold tracking-[0.04em] uppercase text-[#a89e84] transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0]"
              >
                Go to decks
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: .4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </main>
  );
}