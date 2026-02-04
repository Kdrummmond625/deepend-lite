"use client";

import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function PaywallClient() {
  const [loading, setLoading] = useState(false);
  const [authState, setAuthState] = useState<"loading" | "signed_out" | "signed_in">("loading");

  const sp = useSearchParams();
  const router = useRouter();

  const backTo = useMemo(() => "/play", []);

  // This is the deck route they were trying to access (ex: /play/press_accept)
  
  const deckTarget = useMemo(() => {
    const raw = (sp.get("from") || "").trim();
    if (raw.startsWith("/play")) return raw;
    return "/play";
  }, [sp]);

  // IMPORTANT: after login, come back to PAYWALL (not to /play)
  const returnToPaywall = useMemo(() => {
    return `/paywall?from=${encodeURIComponent(deckTarget)}`;
  }, [deckTarget]);

  useEffect(() => {
    let alive = true;

    (async () => {
      const { data } = await supabaseBrowser.auth.getUser();
      if (!alive) return;
      setAuthState(data.user ? "signed_in" : "signed_out");
    })();

    const { data: authListener } = supabaseBrowser.auth.onAuthStateChange((_event, session) => {
      setAuthState(session?.user ? "signed_in" : "signed_out");
    });

    return () => {
      alive = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function unlock() {
    if (authState !== "signed_in") {
      router.push(`/login?from=${encodeURIComponent(returnToPaywall)}`);
      return;
    }

    setLoading(true);

    const res = await fetch("/api/stripe/checkout", { method: "POST" });
    const json = await res.json().catch(() => null);

    setLoading(false);

    if (res.ok && json?.url) window.location.href = json.url;
  }

  return (
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
      <div className="relative z-10 mx-auto w-full max-w-xl px-4 pt-14 pb-10">
        <h1 className="font-serif text-[34px] leading-[1.05]">This deck opens with full access.</h1>
        <p className="mt-3 text-[14px] text-[#f3e3c3]/75">One-time unlock. All decks.</p>

        <div className="mt-10 grid gap-3">
          {authState !== "signed_in" && (
            <Link
              href={`/login?from=${encodeURIComponent(returnToPaywall)}`}
              className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-center text-[15px] font-semibold text-[#f3e3c3] active:translate-y-px"
            >
              Sign in to unlock
            </Link>
          )}

          <button
            onClick={unlock}
            disabled={loading || authState === "loading"}
            className="w-full rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-4 py-4 text-[15px] font-extrabold text-[#f3e3c3] disabled:opacity-60 active:translate-y-px"
            type="button"
          >
            {loading ? "Opening checkout…" : "Unlock full access"}
          </button>

          <Link
            href={backTo}
            className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-center text-[15px] font-semibold text-[#f3e3c3] active:translate-y-px"
          >
            Back to decks
          </Link>
        </div>
      </div>
    </main>
  );
}
