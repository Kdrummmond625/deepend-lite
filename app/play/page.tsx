"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { canAccessDeck } from "@/lib/access";
import { getOrCreateSession, startRun } from "@/lib/session";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";
import PlayerSetup from "@/components/PlayerSetup";
import { getPlayers, clearPlayers, type Player } from "@/lib/players";

const CATEGORIES = [
  { id: "ask_assume",   label: "Ask or Assume",   sub: "The information isn't complete, and the meaning isn't confirmed" },
  { id: "guard_give",   label: "Guard or Give",   sub: "There's more underneath and access to it isn't guaranteed" },
  { id: "keep_release", label: "Keep or Release", sub: "Staying and ending both carry weight here" },
  { id: "push_pull",    label: "Push or Pull",    sub: "Something changed and the reason didn't come with it" },
  { id: "past_present", label: "Past or Present", sub: "What happened before and what stands now" },
  { id: "press_accept", label: "Press or Accept", sub: "How things are and whether they should stay that way" },
] as const;

export default function PlayPage() {
  const [signedIn, setSignedIn] = useState(false);
  const [hasFullAccess, setHasFullAccess] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [showSetup, setShowSetup] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  async function signOut() {
    await supabaseBrowser.auth.signOut();
    window.location.href = "/play";
  }

  useEffect(() => {
    startRun();
    setMounted(true);
    let cancelled = false;

    async function load() {
      try {
        const res  = await fetch("/api/access", { cache: "no-store" });
        const json = await res.json().catch(() => null);
        if (cancelled) return;
        setSignedIn(json?.signedIn === true);
        setHasFullAccess(json?.unlocked === true);
      } catch {
        if (cancelled) return;
        setSignedIn(false);
        setHasFullAccess(false);
      }
    }

    load();
    const saved = getPlayers();
    setPlayers(saved);
    if (saved.length === 0) setShowSetup(true);

    return () => { cancelled = true; };
  }, []);

  return (
    <main className="relative min-h-dvh overflow-hidden" style={{ background: "var(--warm-white)" }}>

      {/* Noise dots */}
      <div className="pointer-events-none fixed inset-0 z-0" style={{
        backgroundImage: "radial-gradient(circle, rgba(26,18,0,0.03) 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }} />

      <div className="relative z-10 mx-auto w-full max-w-2xl px-6 pb-36">

        {/* HEADER */}
        <header className="pt-12">
          <div className="flex items-center justify-between mb-5">
            <Link href="/">
              <button type="button" className="rounded-full px-4 py-2 border text-[10px] font-bold tracking-[0.15em] uppercase cursor-pointer" style={{ fontFamily: "'DM Mono', monospace", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", background: "transparent" }}>
                ← Home
              </button>
            </Link>
            <div className="w-20 h-20 rounded-xl overflow-hidden flex items-center justify-center" >
              <Image src="/icon-HP-logo.png" alt="Deep End" width={40} height={40} className="object-contain" />
            </div>
          </div>

          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: "9px", letterSpacing: "0.22em", textTransform: "uppercase", color: "var(--mist)", marginBottom: "8px" }}>
            Choose your deck
          </div>

          <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "clamp(48px, 12vw, 60px)", lineHeight: "0.9", letterSpacing: "0.02em", color: "var(--ink)", marginBottom: "0" }}>
            Choose<br />
            <span style={{ color: "var(--gold)" }}>your deck.</span>
          </h1>
        </header>

        {/* PLAYERS BAR */}
        {mounted && (
          <div className="mt-4 flex items-center justify-between rounded-2xl px-4 py-3" style={{ background: "var(--yellow)", marginLeft: "-4px", marginRight: "-4px" }}>
            {players.length > 0 ? (
              <>
                <div className="flex items-center gap-2 flex-wrap text-[13px] font-bold overflow-x-auto" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "var(--ink)" }}>
                  {players.map((p, i) => (
                    <span key={p.id} className="flex items-center gap-2">
                      {i > 0 && <span style={{ width: "3px", height: "3px", borderRadius: "50%", background: "rgba(26,18,0,0.3)", display: "inline-block" }} />}
                      {p.name}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <button type="button" onClick={() => setShowSetup(true)} className="text-[10px] tracking-[0.15em] uppercase border-none cursor-pointer rounded-full px-3 py-1.5" style={{ fontFamily: "'DM Mono', monospace", background: "rgba(26,18,0,0.1)", color: "var(--ink)" }}>
                    Edit
                  </button>
                  <button type="button" onClick={() => { clearPlayers(); setPlayers([]); }} className="text-[10px] tracking-[0.12em] uppercase border-none bg-transparent cursor-pointer" style={{ fontFamily: "'DM Mono', monospace", color: "rgba(26,18,0,0.4)" }}>
                    Solo
                  </button>
                </div>
              </>
            ) : (
              <button type="button" onClick={() => setShowSetup(true)} className="flex items-center gap-2 border-none bg-transparent cursor-pointer text-[13px] font-bold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "rgba(26,18,0,0.5)" }}>
                <span style={{ width: "24px", height: "24px", borderRadius: "50%", border: "2px solid rgba(26,18,0,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px", lineHeight: 1 }}>+</span>
                Add players
              </button>
            )}
          </div>
        )}

        {/* DECK LIST */}
        <section className="mt-4 flex flex-col gap-2">
          {CATEGORIES.map((c, i) => {
            const allowed = canAccessDeck(c.id as any, { hasFullAccess });
            const target = allowed
              ? `/play/${c.id}`
              : !signedIn
              ? `/login?from=/play/${encodeURIComponent(c.id)}`
              : `/paywall?from=/play/${encodeURIComponent(c.id)}`;

            if (allowed) {
              return (
                <Link key={c.id} href={target} className="block group">
                  <div
                    className="flex items-center gap-3 rounded-[18px] px-4 py-4 cursor-pointer transition-all duration-150 active:translate-y-0.5"
                    style={{ background: "white", border: "2px solid rgba(26,18,0,0.06)", boxShadow: "0 2px 0 rgba(26,18,0,0.05)" }}
                  >
                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "26px", lineHeight: "1", color: "rgba(26,18,0,0.1)", width: "36px", flexShrink: 0 }}>
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "20px", letterSpacing: "0.03em", color: "var(--orange)", lineHeight: "1", marginBottom: "2px" }}>{c.label}</div>
                      <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "13px", fontWeight: 600, color: "rgba(26,18,0,0.4)", lineHeight: "1.3" }}>{c.sub}</div>
                    </div>
                    <div style={{ width: "32px", height: "32px", borderRadius: "50%", background: "var(--orange)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px", flexShrink: 0 }}>→</div>
                  </div>
                </Link>
              );
            }

            return (
              <Link key={c.id} href={target} className="block group">
                <div
                  className="flex items-center gap-3 rounded-[18px] px-4 py-4 cursor-pointer transition-all duration-150"
                  style={{ background: "white", border: "2px solid rgba(26,18,0,0.04)", opacity: 0.5 }}
                >
                  <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "24px", lineHeight: "1", color: "rgba(26,18,0,0.08)", width: "36px", flexShrink: 0 }}>
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "18px", letterSpacing: "0.03em", color: "rgba(26,18,0,0.35)", lineHeight: "1", marginBottom: "2px" }}>{c.label}</div>
                    <div style={{ fontFamily: "'Barlow Condensed', sans-serif", fontSize: "13px", fontWeight: 600, color: "rgba(26,18,0,0.3)", lineHeight: "1.3" }}>{c.sub}</div>
                  </div>
                  <svg width="12" height="14" viewBox="0 0 12 14" fill="none" style={{ flexShrink: 0, color: "rgba(26,18,0,0.2)" }}>
                    <rect x="1" y="6" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.2" />
                    <path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                </div>
              </Link>
            );
          })}
        </section>
      </div>

      {/* BOTTOM BAR */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-2xl px-5 pb-[max(14px,env(safe-area-inset-bottom))]" style={{ background: "linear-gradient(transparent, var(--warm-white) 40%)", paddingTop: "20px" }}>
          <div className="grid grid-cols-3 gap-2">
            <Link href="/" className="block">
              <button type="button" className="w-full rounded-full py-4 border cursor-pointer active:translate-y-px" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "17px", letterSpacing: "0.06em", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", background: "transparent" }}>
                Home
              </button>
            </Link>
            <Link href="/end" className="block">
              <button type="button" className="w-full rounded-full py-4 border-none cursor-pointer active:translate-y-px" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "17px", letterSpacing: "0.06em", background: "var(--ink)", color: "var(--yellow)", boxShadow: "0 3px 0 rgba(26,18,0,0.2)" }}>
                End Game
              </button>
            </Link>
            {!signedIn ? (
              <Link href="/login?from=/play" className="flex items-center justify-center rounded-full border cursor-pointer py-4" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "17px", letterSpacing: "0.06em", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)" }}>
                Sign in
              </Link>
            ) : (
              <button type="button" onClick={signOut} className="w-full rounded-full border py-4 cursor-pointer active:translate-y-px" style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "17px", letterSpacing: "0.06em", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", background: "transparent" }}>
                Sign out
              </button>
            )}
          </div>
        </div>
      </div>

      {showSetup && (
        <PlayerSetup
          onDone={(p) => { setPlayers(p); setShowSetup(false); }}
          onSkip={() => { setPlayers([]); setShowSetup(false); }}
        />
      )}
    </main>
  );
}
