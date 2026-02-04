"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { canAccessDeck } from "@/lib/access";
import { getOrCreateSession, startRun } from "@/lib/session";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { useRouter } from "next/navigation";


const CATEGORIES = [
  { id: "ask_assume", label: "Ask or Assume", sub: "Silence, mixed signals, and the stories we invent" },
  { id: "guard_give", label: "Guard or Give", sub: "Boundaries, access, and what you share" },
  { id: "keep_release", label: "Keep or Release", sub: "Attachments, closure, and what you’re carrying" },
  { id: "push_pull", label: "Push or Pull", sub: "Pursuit, distance, reassurance, and timing" },
  { id: "past_present", label: "Past or Present", sub: "Old patterns vs who you are now" },
  { id: "press_accept", label: "Press or Accept", sub: "Unspoken rules, fairness, and when to speak up" },
] as const;

export default function PlayPage() {
  const [signedIn, setSignedIn] = useState(false);
  const [hasFullAccess, setHasFullAccess] = useState(false);

  const router = useRouter();

async function signOut() {
  await supabaseBrowser.auth.signOut();
  window.location.href = "/play";
}

  useEffect(() => {
    startRun()
    let cancelled = false;

    async function load() {
      try {
        const res = await fetch("/api/access", { cache: "no-store" });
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
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
      <div className="pointer-events-none fixed inset-0 z-0 opacity-[0.94] mix-blend-overlay"
        style={{ backgroundImage: "url(/grain.png)", backgroundRepeat: "repeat", backgroundSize: "320px 320px" }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.55)]" />

      <div className="relative mx-auto w-full max-w-xl px-4 pt-6 pb-28">
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="mt-16 ml-3 font-serif text-[30px] leading-[1.02] tracking-[-0.02em] text-[#f3e3c3]">
              Categories
            </h1>
          </div>

          <div className="relative grid h-25 w-25 shrink-0 place-items-center overflow-hidden">
            <Image
              src="/icon-HP-logo.png"
              alt="Deep End"
              width={100}
              height={100}
              className="h-full w-full object-contain p-2"
              priority
            />
          </div>
        </header>

        <section className="mt-7 grid gap-3">
          {CATEGORIES.map((c, i) => {
            const allowed = canAccessDeck(c.id as any, { hasFullAccess });

            const target = allowed
              ? `/play/${c.id}`
              : !signedIn
                ? `/login?from=/play/${encodeURIComponent(c.id)}`
                : `/paywall?from=/play/${encodeURIComponent(c.id)}`;

            return (
              <Link key={c.id} href={target} className="block">
                <div
                  className="group rounded-[26px] border-2 border-[#856025]/45 bg-[#0f2722] px-4 py-4 transition-transform duration-150 active:translate-y-px"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10), inset 0 -1px 0 rgba(0,0,0,0.22)" }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] tracking-[0.26em] uppercase text-[#f3e3c3]/60">Deck</span>
                        <span className="h-1 w-1 rounded-full bg-[#d69b3b]/80" />
                        <span className="text-[10px] text-[#f3e3c3]/60">{String(i + 1).padStart(2, "0")}</span>

                        {!allowed ? (
                          <>
                            <span className="h-1 w-1 rounded-full bg-[#a93b29]/85" />
                            <span className="text-[10px] tracking-[0.22em] uppercase text-[#f3e3c3]/55">Locked</span>
                          </>
                        ) : (
                          <>
                            <span className="h-1 w-1 rounded-full bg-[#d69b3b]/80" />
                            <span className="text-[10px] tracking-[0.22em] uppercase text-[#f3e3c3]/55">Unlocked</span>
                          </>
                        )}
                      </div>

                      <div className="mt-2 text-[18px] font-semibold leading-tight text-[#a93b29]">
                        {c.label}
                      </div>

                      <div className="mt-1 text-[13px] leading-relaxed text-[#f3e3c3]/75">
                        {c.sub}
                      </div>
                    </div>

                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-[#d69b3b]"
                      style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                      aria-hidden="true"
                    >
                      <span className="text-[18px] leading-none">→</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </section>
      </div>
      {/* BOTTOM BAR (flat, no blur/glow) */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div className="grid grid-cols-3 gap-2">
              <Link href="/" className="block">
                <button
                  className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-[15px] font-semibold text-[#f3e3c3] active:translate-y-px"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                  type="button"
                >
                  Home
                </button>
              </Link>

              <Link href="/end" className="block">
                <button
                  className="w-full rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-4 py-4 text-[15px] font-semibold text-[#f3e3c3] active:translate-y-px"
                  type="button"
                >
                  End Game
                </button>
              </Link>
              {!signedIn ? (
  <Link
    href="/login?from=/play"
    className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-center text-[15px] font-semibold text-[#f3e3c3]"
  >
    Sign in
  </Link>
) : (
  <button
    onClick={signOut}
    className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-[15px] font-semibold text-[#f3e3c3]"
    type="button"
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
