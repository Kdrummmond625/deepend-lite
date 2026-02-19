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
            <pattern id="topo-pw" x="0" y="0" width="800" height="320" patternUnits="userSpaceOnUse">
              <g stroke="rgba(232,220,192,1)" strokeWidth="0.65" fill="none">
                <path d="M-20,40  C60,20  160,15  280,28  C400,41  500,55  620,42  C720,31  780,20  820,35" />
                <path d="M-20,65  C65,47  165,41  285,54  C405,67  502,79  622,66  C722,55  782,44  820,59" />
                <path d="M-20,90  C68,74  168,67  288,80  C408,93  504,103 624,90  C724,79  784,68  820,83" />
                <path d="M-20,115 C71,101 171,93  291,106 C411,119 506,127 626,114 C726,103 786,92  820,107" />
                <path d="M-20,140 C74,128 174,119 294,132 C414,145 508,151 628,138 C728,127 788,116 820,131" />
                <path d="M-20,165 C77,155 177,145 297,158 C417,171 510,175 630,162 C730,151 790,140 820,155" />
                <path d="M80,60 C118,38 178,44 214,68 C250,92 248,124 218,134 C188,144 142,132 110,106 C78,80 52,80 80,60Z" opacity="0.6"/>
                <path d="M460,140 C494,120 534,126 554,148 C574,170 568,198 542,206 C516,214 482,200 462,176 C442,152 434,158 460,140Z" opacity="0.5"/>
              </g>
            </pattern>
            <radialGradient id="pw-dim" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="white" stopOpacity="0.1" />
              <stop offset="100%" stopColor="white" stopOpacity="1"   />
            </radialGradient>
            <mask id="topo-pw-mask">
              <rect width="100%" height="100%" fill="url(#pw-dim)" />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="url(#topo-pw)" opacity="0.14" mask="url(#topo-pw-mask)" />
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
          Full access
        </div>

        <h1
          className="mb-2 leading-[0.92] tracking-[-0.02em] text-[#e8dcc0]"
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "clamp(36px, 8vw, 48px)",
            fontWeight: 800,
          }}
        >
          This deck opens
          <br />with full access
        </h1>
        <p className="mb-8 text-[14px] leading-relaxed text-[#5e5648]">
          One-time unlock. Every deck, no subscription.
        </p>

        {/* locked decks preview */}
        <div className="mb-6 rounded-2xl border border-[#e8dcc0]/7 bg-[#e8dcc0]/3 p-5">
          <div
            className="mb-4 text-[9px] tracking-[0.2em] uppercase text-[#5e5648]"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            Unlocks 5 remaining decks
          </div>
          <div className="flex flex-col gap-[10px]">
            {LOCKED_DECKS.map((deck, i) => (
              <div key={deck} className="flex items-center gap-3">
                <div
                  className="w-6 shrink-0 leading-none text-[#c49a40]/20"
                  style={{ fontFamily: "'Fraunces', serif", fontSize: "22px", fontWeight: 300 }}
                >
                  {i + 2}
                </div>
                <div
                  className="flex-1 text-[15px] font-semibold text-[#e8dcc0]/45"
                  style={{ fontFamily: "'Fraunces', serif" }}
                >
                  {deck}
                </div>
                <svg width="10" height="12" viewBox="0 0 12 14" fill="none" className="shrink-0 text-[#e8dcc0]/15">
                  <rect x="1" y="6" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                </svg>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {authState === "signed_out" && (
            <Link
              href={`/login?from=${encodeURIComponent(returnToPaywall)}`}
              className="flex w-full items-center justify-center rounded-full border border-[#e8dcc0]/12 bg-[#e8dcc0]/4 py-[17px] text-[13px] font-semibold tracking-[0.04em] uppercase text-[#a89e84] transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0]"
            >
              Sign in to unlock
            </Link>
          )}

          <button
            type="button"
            onClick={unlock}
            disabled={loading || authState === "loading"}
            className="w-full rounded-full border border-[#c04030] bg-[#c04030] py-[18px] text-[14px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all disabled:opacity-40 active:translate-y-px hover:-translate-y-0.5"
            style={{ boxShadow: "0 6px 24px rgba(192,64,48,.3), inset 0 1px 0 rgba(255,255,255,.1)" }}
          >
            {loading ? "Opening checkout…" : "Unlock full access"}
          </button>

          <Link
            href={backTo}
            className="flex w-full items-center justify-center rounded-full border border-[#e8dcc0]/10 bg-transparent py-[16px] text-[13px] font-semibold tracking-[0.04em] uppercase text-[#a89e84] transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0]"
          >
            Back to decks
          </Link>
        </div>
      </div>
    </main>
  );
}