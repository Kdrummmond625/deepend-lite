"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { getOrCreateSession, getRunStats, clearRunStats } from "@/lib/session";

const FEEDBACK_FLAG = "deependLite.feedbackSubmitted";
const END_POLL_KEY = "deependLite.endPoll";

const SOCIAL = {
  tiktok: "https://www.tiktok.com/@deependthegame",
  instagram: "https://www.instagram.com/deependthegame",
  buyCoffee: "https://www.buymeacoffee.com/deependthegame",
};

type DynamicMode = "solo" | "two_player" | "group_3_plus";
type DeckId =
  | "ask_assume"
  | "guard_give"
  | "keep_release"
  | "push_pull"
  | "past_present"
  | "press_accept";

function formatDuration(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export default function EndPage() {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justThanks, setJustThanks] = useState(false);

  const session = useMemo(() => getOrCreateSession(), []);
  const sessionId = session.sessionId;
  const sessionStartedAt = session.startedAt; // kept for feedback payload (optional)

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  // session stats (from /play -> /end, not auth session time)
  const [timePlayedLabel, setTimePlayedLabel] = useState<string>("—");
  const [cardsSeenTotal, setCardsSeenTotal] = useState<number>(0);

  // poll
  const [favoriteDeck, setFavoriteDeck] = useState<DeckId | "">("");
  const [dynamicMode, setDynamicMode] = useState<DynamicMode | "">("");
  const [pollSaved, setPollSaved] = useState(false);
  const [pollSaving, setPollSaving] = useState(false);
  const [pollError, setPollError] = useState<string | null>(null);

  const deckOptions = useMemo(
    () =>
      [
        { id: "ask_assume", label: "Ask or Assume" },
        { id: "guard_give", label: "Guard or Give" },
        { id: "keep_release", label: "Keep or Release" },
        { id: "push_pull", label: "Push or Pull" },
        { id: "past_present", label: "Past or Present" },
        { id: "press_accept", label: "Press or Accept" },
      ] as const,
    []
  );

  async function handleShare() {
    const url =
      typeof window !== "undefined"
        ? window.location.origin + "/play"
        : "https://www.deependthegame.com/play";

    const data = { title: "Deep End (Lite)", text: "Play a round:", url };

    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }

      await navigator.clipboard.writeText(url);
      setShareToast("Link copied.");
      setTimeout(() => setShareToast(null), 2000);
    } catch {
      // no-op
    }
  }

  useEffect(() => {
    setHasSubmitted(localStorage.getItem(FEEDBACK_FLAG) === "1");

    // run stats from /play start -> now (end)
    const { runStartedAt, cardsSeen } = getRunStats();
    setCardsSeenTotal(cardsSeen ?? 0);

    if (runStartedAt) {
      setTimePlayedLabel(formatDuration(Date.now() - runStartedAt));
    } else {
      setTimePlayedLabel("—");
    }

    // restore poll if exists
    const rawPoll = localStorage.getItem(END_POLL_KEY);
    if (rawPoll) {
      try {
        const p = JSON.parse(rawPoll);
        if (p?.favoriteDeck) setFavoriteDeck(p.favoriteDeck);
        if (p?.dynamicMode) setDynamicMode(p.dynamicMode);
        if (p?.saved) setPollSaved(true);
      } catch {
        // ignore
      }
    }
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const t = setTimeout(() => textareaRef.current?.focus(), 0);
    return () => clearTimeout(t);
  }, [modalOpen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && modalOpen && !saving) {
        setModalOpen(false);
        setError(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, saving]);

  function openFeedback() {
    if (hasSubmitted) return;
    setError(null);
    setMessage("");
    setModalOpen(true);
  }

  async function submitFeedback() {
    setError(null);

    const trimmed = message.trim();
    if (!trimmed) {
      setError("Add at least one sentence.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          sessionId,
          sessionStartedAt,
          path: window.location.pathname,
          company: "",
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(json?.message ?? `Feedback failed (${res.status}).`);
      }

      localStorage.setItem(FEEDBACK_FLAG, "1");
      setHasSubmitted(true);
      setModalOpen(false);
      setMessage("");
      setJustThanks(true);
      setTimeout(() => setJustThanks(false), 2000);
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function savePoll() {
    setPollError(null);

    if (!favoriteDeck || !dynamicMode) {
      setPollError("Select both fields.");
      return;
    }

    setPollSaving(true);

    const endedAt = new Date().toISOString();
    const { runStartedAt, cardsSeen } = getRunStats();
    const durationMs =
      runStartedAt && Number.isFinite(runStartedAt) ? Date.now() - runStartedAt : null;

    const payload = {
      favoriteDeck,
      dynamicMode,
      saved: true,
      savedAt: endedAt,
      sessionId,
      sessionStartedAt,
      endedAt,
      durationMs,
      cardsSeenTotal: cardsSeen ?? cardsSeenTotal,
    };

    localStorage.setItem(END_POLL_KEY, JSON.stringify(payload));
    setPollSaved(true);

    // optional server write (works only if you created /api/end)
    try {
      await fetch("/api/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => null);
    } finally {
      setPollSaving(false);
    }
  }

  const dynamics = ["Friends", "Family", "Strangers", "Romantic partners"];

  return (
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
      {/* BACKDROP */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[#14302a]" />
        <div
          className="absolute inset-0 opacity-[0.14] mix-blend-overlay"
          style={{
            backgroundImage: "url(/grain.png)",
            backgroundRepeat: "repeat",
            backgroundSize: "320px 320px",
          }}
        />
        <div className="absolute inset-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.55)]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-xl px-4 pt-4 pb-28">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <Link
            href="/play"
            onClick={() => clearRunStats()}
            className="shrink-0 rounded-2xl border border-[#d69b3b] bg-[#0f2722] px-3.5 py-2.5 text-[13px] font-semibold text-[#f3e3c3] active:translate-y-px"
            style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
            aria-label="Back to decks"
          >
            ← Decks
          </Link>

          <Link
            href="/"
            className="shrink-0 rounded-2xl border border-[#0f231f] bg-[#14302a] px-3.5 py-2.5 text-[13px] font-semibold text-[#f3e3c3]/85 active:translate-y-px"
            style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.08)" }}
            aria-label="Home"
          >
            Home
          </Link>
        </header>

        {/* Main Card */}
        <section className="relative mt-8">
          <div
            className="rounded-[26px] bg-[#0f2722] px-5 py-6"
            style={{
              boxShadow:
                "inset 0 1px 0 rgba(243,227,195,0.10), inset 0 -1px 0 rgba(0,0,0,0.22)",
            }}
          >
            <h1 className="mt-6 mb-6 text-center font-serif text-[24px] leading-[1.15] tracking-[-0.01em] text-[#f3e3c3]">
              Answers change faster than you’d expect
            </h1>

            {/* Session stats */}
            <div className="mt-2 rounded-[18px] border border-[#091715]/60 bg-[#14302a]/16 p-4">
              <div className="text-center text-[12px] tracking-[0.22em] uppercase text-[#f3e3c3]/65">
                Your Deep End Session
              </div>

              <div className="mt-3 grid gap-2">
                <div className="flex items-center justify-between">
                  <div className="text-[13px] text-[#f3e3c3]/75">Time played</div>
                  <div className="text-[13px] font-semibold text-[#f3e3c3]">
                    {timePlayedLabel}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-[13px] text-[#f3e3c3]/75">Cards seen</div>
                  <div className="text-[13px] font-semibold text-[#f3e3c3]">
                    {cardsSeenTotal}
                  </div>
                </div>
              </div>
            </div>

            {/* Dynamics chips (info only) */}
            <div className="mt-5 rounded-[18px] border border-[#091715]/60 bg-[#14302a]/16 p-4">
              <div className="text-center text-[14px] tracking-[0.22em] uppercase text-[#f3e3c3]/65">
                Play Deep End in different dynamics
              </div>

              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {dynamics.map((d) => (
                  <span
                    key={d}
                    className="rounded-full bg-transparent px-3 py-1 text-[13px] font-semibold text-[#f3e3c3]/85"
                  >
                    {d}
                  </span>
                ))}
              </div>
            </div>

            {/* Logo */}
            <div className="mt-7 flex justify-center">
              <div className="grid h-60 w-60 place-items-center overflow-hidden rounded-2xl">
                <Image
                  src="/icon-HP-logo.png"
                  alt="Deep End"
                  width={100}
                  height={100}
                  className="h-full w-full object-contain p-2"
                  priority
                />
              </div>
            </div>

            {/* Poll */}
            <div className="mt-6 rounded-[18px] border border-[#091715]/60 bg-[#14302a]/14 p-4">
              <div className="text-center text-[12px] tracking-[0.22em] uppercase text-[#f3e3c3]/65">
                Quick poll
              </div>

              <div className="mt-3 grid gap-3">
                <div className="grid gap-2">
                  <label className="text-[13px] text-[#f3e3c3]/75">Favorite deck</label>
                  <select
                    value={favoriteDeck}
                    onChange={(e) => setFavoriteDeck(e.target.value as any)}
                    className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-3 text-[14px] text-[#f3e3c3]"
                  >
                    <option value="">Select…</option>
                    {deckOptions.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-2">
                  <label className="text-[13px] text-[#f3e3c3]/75">Group type</label>
                  <select
                    value={dynamicMode}
                    onChange={(e) => setDynamicMode(e.target.value as any)}
                    className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-3 text-[14px] text-[#f3e3c3]"
                  >
                    <option value="">Select…</option>
                    <option value="solo">Solo</option>
                    <option value="two_player">2-player</option>
                    <option value="group_3_plus">3+ group</option>
                  </select>
                </div>

                {pollError ? (
                  <div className="text-center text-[13px] text-[#a93b29]">{pollError}</div>
                ) : null}

                <button
                  onClick={savePoll}
                  disabled={pollSaving || !favoriteDeck || !dynamicMode}
                  className="w-full rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-4 py-4 text-[15px] font-extrabold text-[#f3e3c3] disabled:opacity-60 active:translate-y-px"
                  type="button"
                >
                  {pollSaved ? "Saved" : pollSaving ? "Saving…" : "Save"}
                </button>
              </div>
            </div>

            <div className="mx-auto mt-6 h-px w-16 bg-[#d69b3b]/70" />

            <div className="mt-6 text-center font-serif text-[18px] leading-[1.25] text-[#f3e3c3]">
              The same questions. Different people. Better conversations.
            </div>

            {/* Actions */}
            <div className="mt-7 grid grid-cols-2 gap-2">
              <Link
                href="/play"
                onClick={() => clearRunStats()}
                className="w-full rounded-2xl border border-[#0f231f] bg-[#f3e3c3] px-4 py-4 text-center text-[15px] font-extrabold text-[#0f2722] active:translate-y-px"
                aria-label="Play again"
              >
                Play Again
              </Link>

              <button
                onClick={handleShare}
                className="w-full rounded-2xl border border-[#d69b3b] bg-[#14302a] px-4 py-4 text-[15px] font-extrabold text-[#f3e3c3] active:translate-y-px"
                style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                type="button"
              >
                Share
              </button>
            </div>

            {shareToast ? (
              <div className="mt-3 text-center text-[12px] text-[#f3e3c3]/70" aria-live="polite">
                {shareToast}
              </div>
            ) : null}

            {/* Feedback */}
            <div className="mt-6 rounded-[18px] border border-[#091715]/60 bg-[#14302a]/14 p-4">
              <div className="text-center text-[12px] tracking-[0.22em] uppercase text-[#f3e3c3]/65">
                One thing to improve
              </div>

              <div className="mt-3">
                {!hasSubmitted ? (
                  <button
                    onClick={openFeedback}
                    className="w-full rounded-2xl border border-[#091715]/60 bg-transparent px-4 py-3 text-[14px] font-semibold text-[#f3e3c3] active:translate-y-px"
                    type="button"
                  >
                    Leave feedback
                  </button>
                ) : (
                  <div className="grid place-items-center rounded-2xl border border-[#d69b3b] bg-transparent px-4 py-3 text-[13px] font-semibold text-[#f3e3c3]/80">
                    {justThanks ? "Received." : "Feedback received."}
                  </div>
                )}
              </div>
            </div>

            {/* Follow / Support */}
            <div className="mt-6 text-center text-[13px] text-[#f3e3c3]/75">
              <div className="text-[12px] tracking-[0.22em] uppercase text-[#f3e3c3]/55">
                Follow / Support
              </div>

              <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-2">
                <a
                  href={SOCIAL.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#d69b3b]/60 underline-offset-4"
                >
                  Instagram
                </a>
                <span className="text-[#f3e3c3]/35">•</span>
                <a
                  href={SOCIAL.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#d69b3b]/60 underline-offset-4"
                >
                  TikTok
                </a>
                <span className="text-[#f3e3c3]/35">•</span>
                <a
                  href={SOCIAL.buyCoffee}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-[#d69b3b]/60 underline-offset-4"
                >
                  Buy me a coffee
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Feedback Modal */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Leave feedback"
          className="fixed inset-0 z-[60]"
          onMouseDown={(e) => {
            if (saving) return;
            if (e.target === e.currentTarget) {
              setModalOpen(false);
              setError(null);
            }
          }}
        >
          <button
            className="absolute inset-0 bg-black/60"
            onClick={() => {
              if (saving) return;
              setModalOpen(false);
              setError(null);
            }}
            aria-label="Close feedback"
            type="button"
          />

          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div
              className="rounded-[26px] border-2 border-[#856025] bg-[#0f2722] p-4"
              style={{
                boxShadow:
                  "inset 0 1px 0 rgba(243,227,195,0.10), inset 0 -1px 0 rgba(0,0,0,0.22)",
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-[11px] tracking-[0.24em] uppercase text-[#f3e3c3]/65">
                  Feedback
                </div>
                <button
                  className="rounded-xl border border-[#d69b3b] bg-[#14302a] px-3 py-2 text-[13px] font-semibold text-[#f3e3c3] active:translate-y-px"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                  onClick={() => {
                    if (saving) return;
                    setModalOpen(false);
                    setError(null);
                  }}
                  type="button"
                >
                  Close
                </button>
              </div>

              <div className="mt-3 text-[15px] font-semibold text-[#f3e3c3]">
                What worked? What didn’t?
              </div>

              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                placeholder="Type here…"
                disabled={saving}
                className="mt-3 w-full resize-y rounded-2xl border border-[#d69b3b] bg-[#14302a] p-3 text-[15px] text-[#f3e3c3] placeholder:text-[#f3e3c3]/40 outline-none focus:border-[#d69b3b]"
              />

              {error ? <p className="mt-3 text-[13px] text-[#a93b29]">{error}</p> : null}

              <div className="mt-3 grid gap-2">
                <button
                  onClick={submitFeedback}
                  disabled={saving}
                  className="w-full rounded-2xl border border-[#0f231f] bg-[#f3e3c3] px-4 py-4 text-[15px] font-extrabold text-[#0f2722] disabled:opacity-60 active:translate-y-px"
                  type="button"
                >
                  {saving ? "Sending..." : "Send"}
                </button>

                <button
                  onClick={() => {
                    if (saving) return;
                    setModalOpen(false);
                    setError(null);
                  }}
                  disabled={saving}
                  className="w-full rounded-2xl border border-[#d69b3b] bg-[#14302a] px-4 py-4 text-[15px] font-extrabold text-[#f3e3c3] disabled:opacity-60 active:translate-y-px"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                  type="button"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
