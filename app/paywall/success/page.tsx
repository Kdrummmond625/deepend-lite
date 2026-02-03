// app/paywall/success/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { getOrCreateSession } from "@/lib/session";

type Status = "checking" | "ok" | "timeout";

export default function PaywallSuccessPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>("checking");

  const sessionId = useMemo(() => getOrCreateSession().sessionId, []);

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    const MAX_ATTEMPTS = 20; // ~10s at 500ms

    async function poll() {
      if (!sessionId) {
        setStatus("timeout");
        return;
      }

      try {
        const res = await fetch(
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
      } catch {
        // ignore; keep polling
      }

      attempts += 1;
      if (attempts >= MAX_ATTEMPTS) {
        setStatus("timeout");
        return;
      }

      setTimeout(poll, 500);
    }

    poll();
    return () => {
      cancelled = true;
    };
  }, [router, sessionId]);

  return (
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
      {/* grain */}
      <div
        className="pointer-events-none fixed inset-0 z-0 opacity-[0.14] mix-blend-overlay"
        style={{
          backgroundImage: "url(/grain.png)",
          backgroundRepeat: "repeat",
          backgroundSize: "320px 320px",
        }}
      />
      <div className="pointer-events-none fixed inset-0 z-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.55)]" />

      <div className="relative z-10 mx-auto w-full max-w-xl px-4 pt-14 pb-10">
        <h1 className="font-serif text-[34px] leading-[1.05]">
          Unlocking…
        </h1>

        <p className="mt-3 text-[14px] text-[#f3e3c3]/75">
          Returning you to the decks.
        </p>

        <div className="mt-10 rounded-[26px] border-2 border-[#091715]/45 bg-[#0f2722] p-4">
          {status === "checking" && (
            <div className="text-[14px] text-[#f3e3c3]/80">
              Checking access…
            </div>
          )}

          {status === "timeout" && (
            <div className="space-y-3">
              <div className="text-[14px] text-[#f3e3c3]/80">
                Not confirmed yet.
              </div>
              <button
                className="w-full rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-4 py-4 text-[15px] font-extrabold text-[#f3e3c3] active:translate-y-px"
                type="button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
              <button
                className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-[15px] font-semibold text-[#f3e3c3] active:translate-y-px"
                type="button"
                onClick={() => router.replace("/play")}
              >
                Go to decks
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
