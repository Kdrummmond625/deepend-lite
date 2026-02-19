"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function LoginPage() {
  const sp     = useSearchParams();
  const router = useRouter();

  const [email,   setEmail]   = useState("");
  const [sending, setSending] = useState(false);
  const [sent,    setSent]    = useState(false);
  const [err,     setErr]     = useState<string | null>(null);

  const from = useMemo(() => {
    const raw = (sp.get("from") || "/play").trim();
    if (raw.startsWith("/")) return raw;
    return "/play";
  }, [sp]);

  async function send() {
    setErr(null);
    setSending(true);
    const base       = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const redirectTo = `${base}/auth/callback?next=${encodeURIComponent(from)}`;
    const { error }  = await supabaseBrowser.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo },
    });
    setSending(false);
    if (error) { setErr(error.message); return; }
    setSent(true);
  }

  async function google() {
    setErr(null);
    const base       = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const redirectTo = `${base}/auth/callback?next=${encodeURIComponent(from)}`;
    const { error }  = await supabaseBrowser.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) setErr(error.message);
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
            <pattern id="topo-login" x="0" y="0" width="800" height="320" patternUnits="userSpaceOnUse">
              <g stroke="rgba(232,220,192,1)" strokeWidth="0.65" fill="none">
                <path d="M-20,90  C68,74  168,67  288,80  C408,93  504,103 624,90  C724,79  784,68  820,83" />
                <path d="M-20,115 C71,101 171,93  291,106 C411,119 506,127 626,114 C726,103 786,92  820,107" />
                <path d="M-20,140 C74,128 174,119 294,132 C414,145 508,151 628,138 C728,127 788,116 820,131" />
                <path d="M-20,165 C77,155 177,145 297,158 C417,171 510,175 630,162 C730,151 790,140 820,155" />
                <path d="M80,60 C118,38 178,44 214,68 C250,92 248,124 218,134 C188,144 142,132 110,106 C78,80 52,80 80,60Z" opacity="0.6"/>
                <path d="M460,140 C494,120 534,126 554,148 C574,170 568,198 542,206 C516,214 482,200 462,176 C442,152 434,158 460,140Z" opacity="0.5"/>
              </g>
            </pattern>
            <radialGradient id="login-dim" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="white" stopOpacity="0.1" />
              <stop offset="100%" stopColor="white" stopOpacity="1"   />
            </radialGradient>
            <mask id="topo-login-mask">
              <rect width="100%" height="100%" fill="url(#login-dim)" />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="url(#topo-login)" opacity="0.14" mask="url(#topo-login-mask)" />
        </svg>
        <div
          className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
          style={{ backgroundImage: "url(/grain.png)", backgroundRepeat: "repeat", backgroundSize: "320px 320px" }}
        />
      </div>

      {/* ── CONTENT ── */}
      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-2xl flex-col justify-center px-8 py-16 sm:px-12">

        {/* headline */}
        <h1
          className="mb-2 leading-[0.92] tracking-[-0.02em] text-[#e8dcc0]"
          style={{
            fontFamily: "'Fraunces', serif",
            fontSize: "clamp(38px, 9vw, 52px)",
            fontWeight: 800,
          }}
        >
          Sign in
        </h1>
        <p className="mt-5 mb-10 text-[14px] leading-relaxed text-[#5e5648]">
          Log in or restore access across devices
        </p>

        <div className="flex flex-col gap-3">

          {/* Google */}
          <button
            type="button"
            onClick={google}
            className="flex w-full items-center justify-center gap-3 rounded-full border border-[#e8dcc0]/12 bg-[#e8dcc0]/4 py-4.25 text-[13px] font-semibold tracking-[0.04em] text-[#a89e84] transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0] active:translate-y-px"
          >
            {/* minimal Google G mark */}
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M15.68 8.18c0-.57-.05-1.12-.14-1.64H8v3.1h4.3a3.67 3.67 0 0 1-1.6 2.41v2h2.58c1.51-1.39 2.4-3.44 2.4-5.87Z" fill="#4285F4"/>
              <path d="M8 16c2.16 0 3.97-.72 5.29-1.94l-2.58-2a4.8 4.8 0 0 1-7.16-2.53H.88v2.06A8 8 0 0 0 8 16Z" fill="#34A853"/>
              <path d="M3.55 9.53a4.8 4.8 0 0 1 0-3.06V4.41H.88a8 8 0 0 0 0 7.18l2.67-2.06Z" fill="#FBBC05"/>
              <path d="M8 3.18c1.18 0 2.24.41 3.07 1.2l2.3-2.3A8 8 0 0 0 .88 4.41l2.67 2.06A4.77 4.77 0 0 1 8 3.18Z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          {/* divider */}
          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-[#e8dcc0]/7" />
            <span
              className="text-[9px] tracking-[0.14em] uppercase text-[#5e5648]"
              style={{ fontFamily: "'DM Mono', monospace" }}
            >
              or
            </span>
            <div className="h-px flex-1 bg-[#e8dcc0]/7" />
          </div>

          {/* email input */}
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && email.trim() && !sending) send(); }}
            placeholder="your@email.com"
            type="email"
            autoComplete="email"
            className="w-full rounded-full border border-[#e8dcc0]/10 bg-[#e8dcc0]/3 px-6 py-4.25 text-[14px] text-[#e8dcc0] outline-none placeholder:text-[#5e5648] focus:border-[#e8dcc0]/22 transition-colors"
          />

          {/* magic link button */}
          <button
            type="button"
            onClick={send}
            disabled={sending || !email.trim()}
            className="w-full rounded-full border border-[#c04030] bg-[#c04030] py-4.5 text-[14px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all disabled:opacity-40 active:translate-y-px hover:-translate-y-0.5"
            style={{ boxShadow: "0 6px 24px rgba(192,64,48,.3), inset 0 1px 0 rgba(255,255,255,.1)" }}
          >
            {sending ? "Sending…" : "Send magic link"}
          </button>

          {/* back */}
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full rounded-full border border-[#e8dcc0]/10 bg-transparent py-4 text-[13px] font-semibold tracking-[0.04em] uppercase text-[#a89e84] transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0] active:translate-y-px"
          >
            Back
          </button>

          {/* sent confirmation */}
          {sent && (
            <div
              className="rounded-2xl border border-[#e8dcc0]/8 bg-[#e8dcc0]/4 px-5 py-4 text-[13px] leading-relaxed text-[#a89e84]"
              style={{ fontFamily: "'Fraunces', serif", fontStyle: "italic" }}
            >
              Check your email and open the link to log in or restore your purchase.
            </div>
          )}

          {/* error */}
          {err && (
            <p className="text-center text-[12px] text-[#d45040]">{err}</p>
          )}
        </div>
      </div>
    </main>
  );
}