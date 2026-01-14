"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getOrCreateSession } from "@/lib/session";

const FEEDBACK_FLAG = "deependLite.feedbackSubmitted";

const SOCIAL = {
  tiktok: "https://www.tiktok.com/@deependthegame",
  instagram: "https://www.instagram.com/deependthegame",
};

export default function EndPage() {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justThanks, setJustThanks] = useState(false);

  const session = useMemo(() => getOrCreateSession(), []);
  const sessionId = session.sessionId;
  const sessionStartedAt = session.startedAt;

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setHasSubmitted(localStorage.getItem(FEEDBACK_FLAG) === "1");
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

  const challenge = useMemo(() => {
    return {
      title: "Exit Prompt",
      body:
        "Pick the card that made you hesitate. Say the honest version out loud — then say the version you usually perform. Notice the gap. That gap is the whole game.",
    };
  }, []);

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
      setError("Type something first — even one sentence.");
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
      setTimeout(() => setJustThanks(false), 2500);
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-dvh text-white">
      {/* BACKDROP (match Play screen) */}
      <div className="fixed inset-0 bg-[#070A0F]">
        <div className="absolute inset-0 [background:radial-gradient(900px_600px_at_50%_-10%,rgba(255,255,255,0.08),transparent_60%)]" />
        <div className="absolute -top-40 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full blur-3xl [background:radial-gradient(circle,rgba(190,34,34,0.22),transparent_62%)]" />
        <div className="absolute bottom-[-320px] left-[15%] h-[860px] w-[860px] rounded-full blur-3xl [background:radial-gradient(circle,rgba(20,110,150,0.16),transparent_66%)]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="absolute inset-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.92)]" />
      </div>

      <div className="relative mx-auto w-full max-w-xl px-4 pt-4 pb-32">
        {/* HUD */}
        <header className="relative">
          <div className="flex items-center justify-between gap-3">
            <Link href="/play" className="shrink-0">
              <button
                className="rounded-2xl border border-white/12 bg-white/[0.04] px-3.5 py-2.5 text-[13px] font-semibold text-white/85 backdrop-blur active:translate-y-[1px]"
                type="button"
                aria-label="Back to decks"
              >
                ← Decks
              </button>
            </Link>

            <Link href="/" className="shrink-0">
              <button
                className="rounded-2xl border border-white/12 bg-transparent px-3.5 py-2.5 text-[13px] font-semibold text-white/75 backdrop-blur active:translate-y-[1px]"
                type="button"
                aria-label="Home"
              >
                Home
              </button>
            </Link>
          </div>
        </header>

        {/* Exit Prompt Card */}
        <section className="relative mt-14">
  <div className="absolute -inset-x-2 -inset-y-3 rounded-[28px] bg-black/30 blur-xl" />

  <div className="relative overflow-hidden rounded-[28px] border border-white/12 bg-white/[0.035] shadow-[0_28px_120px_rgba(0,0,0,0.65)] backdrop-blur-2xl">
    <div className="pointer-events-none absolute inset-0 [background:linear-gradient(135deg,rgba(255,255,255,0.10),transparent_35%,rgba(0,0,0,0.15))]" />
    <div className="pointer-events-none absolute inset-0 rounded-[28px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]" />

    <div className="relative p-5">
      <div className="flex items-center justify-between text-[11px] text-white/50">
        <span className="font-medium text-white/60">DEEP END (LITE)</span>
        <span className="tracking-[0.22em] uppercase text-white/35">End Page</span>
      </div>

      <h2 className="mt-4 font-serif text-[22px] leading-[1.15] tracking-[-0.01em] text-[#F3E8D3]">
        <span className="text-white/80 font-medium">Thank you for playing Deep End.</span>{" "}
      </h2>

      
      <div className="mt-5 space-y-3 text-[13px] leading-relaxed text-white/65">
        <p>
          
          I built this game to build emotional honesty without forcing it. A space where people can tell the truth
          in small pieces, listen better, and skip past small talk.”
        </p>

        <p>
         My hope for Deep End is to help people experience life together with more awareness, more respect, and fewer misunderstandings that could’ve been avoided with curiosity led conversations.
        </p>
      </div>

      {/* Limited-time + share ask */}
      <div className="mt-10 rounded-2xl border border-white/10 bg-white/3 p-4">
        <div className="text-[11px] tracking-[0.22em] uppercase text-white/45">
          The web version will only be live for a limited time. 
        </div>

        <div className="mt-2 text-[13px] leading-relaxed text-white/70">
          If you enjoyed the game, sharing it would truly help 
          send it to a friend or family member, play it in a group, or post an IG story / TikTok about what you noticed while playing.
        </div>

        {/* Social buttons (compact, side-by-side) */}
        <div className="mt-4 flex gap-2">
          <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" className="flex-1">
            <button
              className="w-full rounded-xl border border-white/12 bg-white/4 px-3 py-2.5 text-[12px] font-semibold text-white/85 active:translate-y-px"
              type="button"
            >
              Instagram
            </button>
          </a>

          <a href={SOCIAL.tiktok} target="_blank" rel="noreferrer" className="flex-1">
            <button
              className="w-full rounded-xl border border-white/12 bg-white/4 px-3 py-2.5 text-[12px] font-semibold text-white/85 active:translate-y-px"
              type="button"
            >
              TikTok
            </button>
          </a>
        </div>

        <p className="mt-3 text-[12px] leading-relaxed text-white/50">
          Any feedback you leave is appreciated it helps shape the final build.
        </p>
      </div>
    </div>
  </div>

  <p className="mt-4 text-center text-[12px] text-white/45">
    Thanks for being part of the early run.
  </p>
</section>
        
      </div>

      {/* Bottom Dock (app controls) */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className="rounded-[26px] border border-white/12 bg-black/70 p-3 shadow-[0_30px_130px_rgba(0,0,0,0.78)] backdrop-blur-2xl">
            <div className="grid grid-cols-2 gap-2">
              <Link href="/play" className="block">
                <button
                  className="w-full rounded-2xl bg-[#F3E8D3] px-4 py-4 text-[15px] font-extrabold text-black active:translate-y-px"
                  type="button"
                >
                  Play Again
                </button>
              </Link>

              {!hasSubmitted ? (
                <button
                  onClick={openFeedback}
                  className="w-full rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-4 text-[15px] font-extrabold text-white/85 active:translate-y-px"
                  type="button"
                >
                  Feedback
                </button>
              ) : (
                <div className="grid place-items-center rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 text-[13px] font-semibold text-white/70">
                  {justThanks ? "Feedback received. 🖤" : "Feedback received."}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal -> Bottom Sheet (match Tips sheet) */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Leave feedback"
          className="fixed inset-0 z-60"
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
            <div className="rounded-[28px] border border-white/12 bg-[#0A0D13]/95 p-4 shadow-[0_40px_160px_rgba(0,0,0,0.85)] backdrop-blur-2xl">
              <div className="flex items-center justify-between gap-3">
                <div className="text-[11px] tracking-[0.24em] uppercase text-white/50">
                  Quick feedback
                </div>
                <button
                  className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] font-semibold text-white/80 active:translate-y-[1px]"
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

              <div className="mt-3 text-[15px] font-semibold text-white/85">
                Tell me what you think...
              </div>

              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={6}
                placeholder="Type here…"
                disabled={saving}
                className="mt-3 w-full resize-y rounded-2xl border border-white/12 bg-white/[0.04] p-3 text-[15px] text-white/90 placeholder:text-white/35 outline-none focus:border-white/18"
              />

              {error ? (
                <p className="mt-3 text-[13px] text-red-300">{error}</p>
              ) : null}

              <div className="mt-3 grid gap-2">
                <button
                  onClick={submitFeedback}
                  disabled={saving}
                  className="w-full rounded-2xl bg-[#F3E8D3] px-4 py-4 text-[15px] font-extrabold text-black disabled:opacity-60 active:translate-y-px"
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
                  className="w-full rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-4 text-[15px] font-extrabold text-white/85 disabled:opacity-60 active:translate-y-px"
                  type="button"
                >
                  Cancel
                </button>
              </div>

              <div className="mt-3 text-[12px] text-white/45">
                Tip: you can be brutal. I can take it.
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

