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

        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(48px, 12vw, 64px)", lineHeight: "0.92", letterSpacing: "0.01em", color: "var(--ink)", marginBottom: "6px" }}>
          Sign in
        </h1>
        <p className="mb-10 text-[14px] font-semibold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "var(--mist)" }}>
          Log in or restore access across devices
        </p>

        <div className="flex flex-col gap-3">

          {/* Google */}
          <button
            type="button"
            onClick={google}
            className="flex w-full items-center justify-center gap-3 rounded-full py-4 border cursor-pointer transition-all active:translate-y-px"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "15px", fontWeight: 700, letterSpacing: "0.03em", borderColor: "rgba(26,18,0,0.12)", background: "white", color: "var(--ink)", boxShadow: "0 2px 0 rgba(26,18,0,0.06)" }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M15.68 8.18c0-.57-.05-1.12-.14-1.64H8v3.1h4.3a3.67 3.67 0 0 1-1.6 2.41v2h2.58c1.51-1.39 2.4-3.44 2.4-5.87Z" fill="#4285F4"/>
              <path d="M8 16c2.16 0 3.97-.72 5.29-1.94l-2.58-2a4.8 4.8 0 0 1-7.16-2.53H.88v2.06A8 8 0 0 0 8 16Z" fill="#34A853"/>
              <path d="M3.55 9.53a4.8 4.8 0 0 1 0-3.06V4.41H.88a8 8 0 0 0 0 7.18l2.67-2.06Z" fill="#FBBC05"/>
              <path d="M8 3.18c1.18 0 2.24.41 3.07 1.2l2.3-2.3A8 8 0 0 0 .88 4.41l2.67 2.06A4.77 4.77 0 0 1 8 3.18Z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4">
            <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.08)" }} />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", letterSpacing: "0.14em", textTransform: "uppercase", color: "var(--mist)" }}>or</span>
            <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.08)" }} />
          </div>

          {/* Email input */}
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && email.trim() && !sending) send(); }}
            placeholder="your@email.com"
            type="email"
            autoComplete="email"
            className="w-full rounded-full px-6 py-4 border outline-none transition-colors text-[14px]"
            style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 600, borderColor: "rgba(26,18,0,0.12)", background: "white", color: "var(--ink)", boxShadow: "0 2px 0 rgba(26,18,0,0.04)" }}
          />

          {/* Send magic link */}
          <button
            type="button"
            onClick={send}
            disabled={sending || !email.trim()}
            className="w-full rounded-full py-5 border-none cursor-pointer disabled:opacity-40 active:translate-y-px"
            style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "20px", letterSpacing: "0.1em", background: "var(--orange)", color: "white", boxShadow: "0 4px 0 rgba(200,60,0,0.25)", transition: "all 0.15s" }}
          >
            {sending ? "Sending…" : "Send Magic Link"}
          </button>

          {/* Back */}
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full rounded-full py-4 border cursor-pointer active:translate-y-px"
            style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "18px", letterSpacing: "0.08em", background: "transparent", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", transition: "all 0.15s" }}
          >
            Back
          </button>

          {sent && (
            <div className="rounded-2xl px-5 py-4 text-[13px] leading-relaxed italic font-semibold" style={{ fontFamily: "'Fraunces', serif", background: "white", border: "1.5px solid rgba(26,18,0,0.08)", color: "var(--mist)" }}>
              Check your email and open the link to log in or restore your purchase.
            </div>
          )}

          {err && <p className="text-center text-[12px] font-bold" style={{ color: "var(--coral)" }}>{err}</p>}
        </div>
      </div>
    </main>
  );
}
