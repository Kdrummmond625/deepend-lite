"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { canAccessDeck } from "@/lib/access";
import { getOrCreateSession, startRun } from "@/lib/session";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";

const CATEGORIES = [
  { id: "ask_assume",   label: "Ask or Assume",   sub: "The information isn't complete, and the meaning isn't confirmed" },
  { id: "guard_give",   label: "Guard or Give",   sub: "There's more underneath and access to it isn't guaranteed" },
  { id: "keep_release", label: "Keep or Release", sub: "Staying and ending both carry weight here" },
  { id: "push_pull",    label: "Push or Pull",    sub: "Something changed and the reason didn't come with it" },
  { id: "past_present", label: "Past or Present", sub: "What happened before and what stands now" },
  { id: "press_accept", label: "Press or Accept", sub: "How things are and whether they should stay that way" },
] as const;

export default function PlayPage() {
  const [signedIn, setSignedIn]       = useState(false);
  const [hasFullAccess, setHasFullAccess] = useState(false);
  const router = useRouter();

  async function signOut() {
    await supabaseBrowser.auth.signOut();
    window.location.href = "/play";
  }

  useEffect(() => {
    startRun();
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
    return () => { cancelled = true; };
  }, []);

  return (
    <main
      className="relative min-h-dvh overflow-hidden text-[#e8dcc0]"
      style={{ background: "#0b1914" }}
    >

      {/* ── BACKGROUND ── */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0" style={{ background: "#0b1914" }} />

        {/* teal top-right glow */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 70% 35% at 95% 5%, rgba(42,80,60,.12) 0%, transparent 55%)",
          }}
        />
        {/* rust bottom-left whisper */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 50% 28% at 5% 95%, rgba(192,64,48,.08) 0%, transparent 55%)",
          }}
        />

        {/* TOPO — same pattern as home, mask dims center more aggressively */}
        <svg
          className="absolute inset-0 h-full w-full"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <pattern
              id="topo-cat"
              x="0" y="0"
              width="800" height="320"
              patternUnits="userSpaceOnUse"
            >
              <g stroke="rgba(232,220,192,1)" strokeWidth="0.65" fill="none">
                <path d="M-20,40  C60,20  160,15  280,28  C400,41  500,55  620,42  C720,31  780,20  820,35" />
              
               
                
                <path d="M-20,140 C74,128 174,119 294,132 C414,145 508,151 628,138 C728,127 788,116 820,131" />
                <path d="M-20,165 C77,155 177,145 297,158 C417,171 510,175 630,162 C730,151 790,140 820,155" />
                
                
                <path d="M-20,240 C86,236 186,223 306,236 C426,249 516,247 636,234 C736,223 796,212 820,227" />
                <path d="M-20,265 C89,263 189,249 309,262 C429,275 518,271 638,258 C738,247 798,236 820,251" />
                
                <path d="M80,60  C118,38  178,44  214,68  C250,92  248,124 218,134 C188,144 142,132 110,106 C78,80  52,80  80,60Z"  opacity="0.7"/>
                <path d="M96,69  C130,51  182,56  214,77  C246,98  244,122 218,131 C192,140 148,129 118,106 C88,83  70,89  96,69Z"  opacity="0.45"/>
                <path d="M460,140 C494,120 534,126 554,148 C574,170 568,198 542,206 C516,214 482,200 462,176 C442,152 434,158 460,140Z" opacity="0.65"/>
                <path d="M680,55  C706,40  730,50  740,68  C750,86  740,106 720,110 C700,114 678,100 670,80  C662,60  658,68  680,55Z"  opacity="0.5"/>
              </g>
            </pattern>

            {/* center-heavy mask — more aggressive than home since there's more content */}
            <radialGradient id="cat-dim" cx="50%" cy="50%" r="55%" fx="50%" fy="50%">
              <stop offset="0%"   stopColor="white" stopOpacity="0.1" />
              <stop offset="50%"  stopColor="white" stopOpacity="0.4" />
              <stop offset="100%" stopColor="white" stopOpacity="1"   />
            </radialGradient>
            <mask id="topo-cat-mask">
              <rect width="100%" height="100%" fill="url(#cat-dim)" />
            </mask>
          </defs>

          <rect
            width="100%" height="100%"
            fill="url(#topo-cat)"
            opacity="0.16"
            mask="url(#topo-cat-mask)"
          />
        </svg>

        {/* grain */}
        <div
          className="absolute inset-0 opacity-[0.045] mix-blend-overlay"
          style={{
            backgroundImage: "url(/grain.png)",
            backgroundRepeat: "repeat",
            backgroundSize: "320px 320px",
          }}
        />
      </div>

      {/* ── CONTENT ── */}
      <div className="relative z-10 mx-auto w-full max-w-2xl px-8 pb-36 sm:px-12">

        {/* PAGE HEADER */}
        <header className="pt-14">
          <div
            className="text-[9px] tracking-[0.2em] uppercase text-[#5e5648] mt-10 mb-4"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            Choose your deck
          </div>
          <h1
            className="mt-1 leading-[0.9] tracking-[-0.02em]"
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: "clamp(44px, 11vw, 56px)",
              fontWeight: 800,
            }}
          >
            {/* "Cate" solid + "gories" outlined */}
            <span className="text-[#e8dcc0]">Cate</span>
            <span
              style={{
                color: "transparent",
                WebkitTextStroke: "1px rgba(232,220,192,.2)",
              }}
            >
              gories
            </span>
          </h1>
        </header>

        {/* DECK LIST */}
        <section className="mt-8 flex flex-col gap-3">
          {CATEGORIES.map((c, i) => {
            const allowed = canAccessDeck(c.id as any, { hasFullAccess });

            const target = allowed
              ? `/play/${c.id}`
              : !signedIn
              ? `/login?from=/play/${encodeURIComponent(c.id)}`
              : `/paywall?from=/play/${encodeURIComponent(c.id)}`;

            /* ── OPEN DECK ── */
            if (allowed) {
              return (
                <Link key={c.id} href={target} className="block group">
                  <div
                    className="relative flex items-center gap-4 overflow-hidden rounded-2xl border px-5 py-4 transition-all duration-200 group-hover:translate-x-1"
                    style={{
                      borderColor: "rgba(196,154,64,.2)",
                      background:
                        "linear-gradient(135deg, rgba(232,220,192,.095) 40%, rgba(232,220,192,.02) 100%)",
                    }}
                  >
                    {/* left rust bar — appears on hover */}
                    <div
                      className="absolute left-0 top-[15%] bottom-[15%] w-0.5 rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      style={{
                        background:
                          "linear-gradient(180deg, transparent, #c04030, transparent)",
                      }}
                    />

                    {/* ghost deck number */}
                    <div
                      className="w-8 shrink-0 leading-none"
                      style={{
                        fontFamily: "'Fraunces', serif",
                        fontSize: "30px",
                        fontWeight: 300,
                        color: "rgba(196,154,64,.25)",
                      }}
                    >
                      {i + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div
                        className="text-[18px] font-semibold leading-tight text-[#d45040]"
                        style={{ fontFamily: "'Fraunces', serif" }}
                      >
                        {c.label}
                      </div>
                      <div className="mt-1 text-[11px] leading-[1.4] text-[#e8dcc0]/65">
                        {c.sub}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <div
                        className="rounded-full border px-3 py-1 text-[8px] tracking-widest uppercase text-[#c49a40] transition-all duration-200 group-hover:border-[rgba(196,154,64,.35)]"
                        style={{
                          borderColor: "rgba(196,154,64,.22)",
                          background: "rgba(196,154,64,.1)",
                          fontFamily: "'DM Mono', monospace",
                        }}
                      >
                        Unlocked
                      </div>
                      <span
                        className="text-[15px] text-[#5e5648] transition-all duration-200 group-hover:translate-x-1 group-hover:text-[#d45040]"
                      >
                        →
                      </span>
                    </div>
                  </div>
                </Link>
              );
            }

            /* ── LOCKED DECK ── */
            return (
              <Link key={c.id} href={target} className="block group">
                <div
                  className="relative flex items-center gap-4 overflow-hidden rounded-2xl border px-5 py-3.5 opacity-55 transition-opacity duration-200 group-hover:opacity-70"
                  style={{
                    borderColor: "rgba(232,220,192,.07)",
                    background: "rgba(232,220,192,.022)",
                  }}
                >
                  {/* subtle left bar */}
                  <div
                    className="absolute left-0 top-[20%] bottom-[20%] w-0.5 rounded-full"
                    style={{ background: "rgba(232,220,192,.12)" }}
                  />

                  {/* ghost number */}
                  <div
                    className="w-7 shrink-0 leading-none"
                    style={{
                      fontFamily: "'Fraunces', serif",
                      fontSize: "26px",
                      fontWeight: 300,
                      color: "rgba(232,220,192,.1)",
                    }}
                  >
                    {i + 1}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className="text-[16px] font-semibold leading-tight text-[#e8dcc0]/35"
                      style={{ fontFamily: "'Fraunces', serif" }}
                    >
                      {c.label}
                    </div>
                    <div className="mt-1 text-[11px] leading-[1.3] text-[#e8dcc0]/50">
                      {c.sub}
                    </div>
                  </div>

                  {/* lock icon */}
                  <div className="shrink-0 text-[#e8dcc0]/20">
                    <svg width="12" height="14" viewBox="0 0 12 14" fill="none">
                      <rect x="1" y="6" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>
      </div>

      {/* ── BOTTOM BAR — logic unchanged ── */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-2xl px-8 pb-[max(14px,env(safe-area-inset-bottom))] sm:px-12">
          <div className="grid grid-cols-3 gap-2">

            <Link href="/" className="block">
              <button
                type="button"
                className="w-full rounded-full border border-[#e8dcc0]/14 bg-[#0b1914] py-4 text-[13px] font-semibold tracking-[0.04em] uppercase text-[#a89e84] transition-all active:translate-y-px hover:border-[#e8dcc0]/28 hover:text-[#e8dcc0]"
              >
                Home
              </button>
            </Link>

            <Link href="/end" className="block">
              <button
                type="button"
                className="w-full rounded-full border border-[#c04030] bg-[#c04030] py-4 text-[13px] font-bold tracking-[0.06em] uppercase text-[#e8dcc0] transition-all active:translate-y-px"
                style={{ boxShadow: "0 4px 18px rgba(192,64,48,.3), inset 0 1px 0 rgba(255,255,255,.1)" }}
              >
                End Game
              </button>
            </Link>

            {!signedIn ? (
              <Link
                href="/login?from=/play"
                className="flex items-center justify-center rounded-full border border-[#e8dcc0]/14 bg-[#0b1914] py-4 text-[13px] font-semibold tracking-[0.04em] uppercase text-[#a89e84] transition-all hover:border-[#e8dcc0]/28 hover:text-[#e8dcc0]"
              >
                Sign in
              </Link>
            ) : (
              <button
                type="button"
                onClick={signOut}
                className="w-full rounded-full border border-[#e8dcc0]/14 bg-transparent py-4 text-[13px] font-semibold tracking-[0.04em] uppercase text-[#a89e84] transition-all active:translate-y-px hover:border-[#e8dcc0]/28 hover:text-[#e8dcc0]"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}