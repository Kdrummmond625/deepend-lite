"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function LoginPage() {
  const sp = useSearchParams();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const from = useMemo(() => {
    const raw = (sp.get("from") || "/play").trim();
    if (raw.startsWith("/")) return raw;
    return "/play";
  }, [sp]);

  async function send() {
    setErr(null);
    setSending(true);

    const base = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const redirectTo = `${base}/auth/callback?next=${encodeURIComponent(from)}`;

    const { error } = await supabaseBrowser.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: redirectTo },
    });

    setSending(false);

    if (error) {
      setErr(error.message);
      return;
    }

    setSent(true);
  }

  async function google() {
    setErr(null);

    const base = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    const redirectTo = `${base}/auth/callback?next=${encodeURIComponent(from)}`;

    const { error } = await supabaseBrowser.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });

    if (error) setErr(error.message);
  }

  function back() {
    router.push(from);
  }

  return (
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
      <div className="mx-auto w-full max-w-xl px-4 pt-14 pb-10">
        <h1 className="font-serif text-[34px] leading-[1.05]">Sign in</h1>
        <p className="mt-2 text-[14px] text-[#f3e3c3]/75">
          Magic link to login or restore access across devices.
        </p>

        <div className="mt-8 grid gap-3">
          {/* NEW: Google (no change to your supabaseBrowser usage pattern) */}
          <button
            onClick={google}
            className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-[15px] font-semibold text-[#f3e3c3]"
            type="button"
          >
            Continue with Google
          </button>

          <div className="my-1 text-center text-[12px] text-[#f3e3c3]/50">
            or
          </div>

          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full rounded-2xl border border-[#0f231f] bg-[#0e211d] px-4 py-4 text-[15px] text-[#f3e3c3] outline-none"
          />

          <button
            onClick={send}
            disabled={sending || !email.trim()}
            className="w-full rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-4 py-4 text-[15px] font-extrabold text-[#f3e3c3] disabled:opacity-60"
            type="button"
          >
            {sending ? "Sending…" : "Send magic link"}
          </button>

          {/* uses your existing from logic */}
          <button
            onClick={() => router.back()}
            className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-[15px] font-semibold text-[#f3e3c3]"
            type="button"
          >
            Back
          </button>

          {sent && (
            <p className="mt-2 text-[13px] text-[#f3e3c3]/75">
              Check your email and open the link to login or restore purchase.
            </p>
          )}

          {err && <p className="mt-2 text-[13px] text-[#f3e3c3]">{err}</p>}
        </div>
      </div>
    </main>
  );
}
