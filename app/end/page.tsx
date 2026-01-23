"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { getOrCreateSession } from "@/lib/session";

const FEEDBACK_FLAG = "deependLite.feedbackSubmitted";


 

const SOCIAL = {
  tiktok: "https://www.tiktok.com/@deependthegame",
  instagram: "https://www.instagram.com/deependthegame",
  BuyCofee: "https://www.buymeacoffee.com/deependthegame",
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
const [shareToast, setShareToast] = useState<string | null>(null);

async function handleShare() {
  const url =
    typeof window !== "undefined"
      ? window.location.origin + "/play"
      : "https://www.deependthegame.com/play";

  const data = {
    title: "Deep End (Lite)",
    text:
      "The web version will only be live for a limited time — don’t miss out. Play Deep End (Lite):",
    url,
  };

  try {
    if (navigator.share) {
      await navigator.share(data);
      return;
    }

    // fallback: copy link
    await navigator.clipboard.writeText(url);
    setShareToast("Link copied.");
    setTimeout(() => setShareToast(null), 2000);
  } catch {
    // user canceled share sheet or blocked permission—do nothing
  }
}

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
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
      {/* BACKDROP (flat + grain) */}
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

      <div className="relative z-10 mx-auto w-full max-w-xl px-4 pt-4 pb-32">
        {/* HUD */}
        <header className="relative">
          <div className="flex items-center justify-between gap-3">
            <Link href="/play" className="shrink-0">
              <button
                className="rounded-2xl border border-[#d69b3b] bg-[#0f2722] px-3.5 py-2.5 text-[13px] font-semibold text-[#f3e3c3] active:translate-y-px"
                style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                type="button"
                aria-label="Back to decks"
              >
                ← Decks
              </button>
            </Link>

            <Link href="/" className="shrink-0">
              <button
                className="rounded-2xl border border-[#0f231f] bg-[#14302a] px-3.5 py-2.5 text-[13px] font-semibold text-[#f3e3c3]/90 active:translate-y-px"
                style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.08)" }}
                type="button"
                aria-label="Home"
              >
                Home
              </button>
            </Link>
          </div>

          {/* Centered logo (matches your Play styling) */}
          
        </header>

        {/* Exit Prompt Card (flat, editorial) */}
        <section className="relative mt-8">
          <div
            className="rounded-[26px] bg-[#0f2722] px-5 py-5"
            style={{
              boxShadow:
                "inset 0 1px 0 rgba(243,227,195,0.10), inset 0 -1px 0 rgba(0,0,0,0.22)",
            }}
          >

            <h2 className="mt-4 text-center font-serif text-[22px] leading-[1.15] tracking-[-0.01em] text-[#f3e3c3]">
              <span className="text-[#f3e3c3]/90 font-medium">
                Thank you for playing
              </span>{" "}
            </h2>

            <div className="mt-10 text-center">
            <div className="mx-auto grid h-40 w-40 place-items-center overflow-hidden ">
              <Image
                src="/icon-HP-logo.png"
                alt="Deep End"
                width={96}
                height={96}
                className="h-full w-full object-contain p-2"
                priority
              />
            </div>
          </div>

            <div className="mx-auto mt-4 h-px w-16 bg-[#d69b3b]/70" />

            <div className="mt-5 space-y-3 text-[18px] leading-relaxed text-[#f3e3c3]/75">
              <p>
                I made this game to promote emotional honesty in relationships. A
                space where people can tell the small truths, listen
                better, and learn to understand the people they share their life's with.
              </p>

              <p>
                My hope for Deep End is to help people experience life together
                with more awareness,respect, and fewer misunderstandings
                that could’ve been avoided with curiosity led conversations.
              </p>
            </div>

            {/* Limited-time + share ask */}
<div className="mt-8 rounded-[22px] p-4">
  <div className="text-[16px] text-center underline underline-offset-4 tracking-[0.22em] uppercase text-[#a93b29]">
    The web version will only be live for a limited time - Dont miss out
  </div>

  <ul className="mt-5 space-y-3 text-[14px] leading-relaxed text-[#f3e3c3]/80">
  <li>
    <span className="font-semibold text-[#f3e3c3]">Follow</span> for updates + drops
  </li>
  <li>
    <span className="font-semibold text-[#f3e3c3]">Post</span> your moment using{" "}
    <span className="font-semibold text-[#a93b29]">#deependthegame</span>
  </li>
  <li>
    <span className="font-semibold text-[#f3e3c3]">Share</span> the game with friends and family
  </li>
  <li>
    <span className="font-semibold text-[#f3e3c3]">Support</span> the launch of the physical deck
  </li>
</ul>


  {/* Actions */}
  <div className="mt-6 grid grid-cols-2 gap-2">
    {/* Share (native share sheet on phones) */}
    <button
      onClick={handleShare}
      className="w-full rounded-xl border-2 border-[#0f2722]/45 bg-[#14302a] px-3 py-2.5 text-[12px] font-semibold text-[#f3e3c3] active:translate-y-px"
      style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
      type="button"
    >
      Share
    </button>

    <a href={SOCIAL.instagram} target="_blank" rel="noreferrer" className="block">
      <button
        className="w-full rounded-xl border-2 border-[#0f2722]/45 bg-[#14302a] px-3 py-2.5 text-[12px] font-semibold text-[#f3e3c3] active:translate-y-px"
        style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
        type="button"
      >
        Instagram
      </button>
    </a>

    <a href={SOCIAL.tiktok} target="_blank" rel="noreferrer" className="block">
      <button
        className="w-full rounded-xl border-2 border-[#0f2722]/45 bg-[#14302a] px-3 py-2.5 text-[12px] font-semibold text-[#f3e3c3] active:translate-y-px"
        style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
        type="button"
      >
        TikTok
      </button>
    </a>

    {/* Make Support span full width so it feels primary */}
    <a
      href={SOCIAL.BuyCofee}
      target="_blank"
      rel="noreferrer"
      className="block "
    >
      <button
        className="w-full rounded-xl border-2 border-[#0f2722]/45 bg-[#14302a] px-3 py-2.5 text-[10px] font-semibold text-[#f3e3c3] active:translate-y-px"
        style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
        type="button"
      >
        Support the Physical Game
      </button>
    </a>
  </div>

  {shareToast ? (
    <div className="mt-3 text-center text-[12px] text-[#f3e3c3]/70">
      {shareToast}
    </div>
  ) : null}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Dock (flat) */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div className="grid grid-cols-2 gap-2">
              <Link href="/play" className="block">
                <button
                  className="w-full rounded-2xl border border-[#0f231f] bg-[#f3e3c3] px-4 py-4 text-[15px] font-extrabold text-[#0f2722] active:translate-y-px"
                  type="button"
                >
                  Play Again
                </button>
              </Link>

              {!hasSubmitted ? (
                <button
                  onClick={openFeedback}
                  className="w-full rounded-2xl border border-[#14302a] bg-[#14302a] px-4 py-4 text-[15px] font-extrabold text-[#f3e3c3] active:translate-y-px"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                  type="button"
                >
                  Feedback
                </button>
              ) : (
                <div className="grid place-items-center rounded-2xl border border-[#d69b3b] bg-[#14302a] px-4 py-4 text-[13px] font-semibold text-[#f3e3c3]/80">
                  {justThanks ? "Feedback received. 🖤" : "Feedback received."}
                </div>
              )}
            </div>
        </div>
      </div>

      {/* Modal -> Bottom Sheet (flat, matches theme) */}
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
            <div
              className="rounded-[26px] border-2 border-[#856025] bg-[#0f2722] p-4"
              style={{
                boxShadow:
                  "inset 0 1px 0 rgba(243,227,195,0.10), inset 0 -1px 0 rgba(0,0,0,0.22)",
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="text-[11px] tracking-[0.24em] uppercase text-[#f3e3c3]/65">
                  Quick feedback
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
                Tell me what you think...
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

              {error ? (
                <p className="mt-3 text-[13px] text-[#a93b29]">{error}</p>
              ) : null}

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

              <div className="mt-3 text-[12px] text-[#f3e3c3]/60">
                Tip: you can be brutal. I can take it.
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
