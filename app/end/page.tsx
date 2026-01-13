"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getOrCreateSession } from "@/lib/session"

const FEEDBACK_FLAG = "deependLite.feedbackSubmitted";

const SOCIAL = {
  tiktok: "https://www.tiktok.com/@underthesurfacewitkai",
  instagram: "https://www.instagram.com/deependthegame",
};

export default function EndPage() {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justThanks, setJustThanks] = useState(false);

  // ✅ Step 21: session tracking
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setHasSubmitted(localStorage.getItem(FEEDBACK_FLAG) === "1");

    // create/read a stable session for this device/session
    const s = getOrCreateSession();
    setSessionId(s.sessionId);
    setSessionStartedAt(s.startedAt);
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
      title: "One-Minute Deep End Challenge",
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

          // ✅ Step 21 payload
          sessionId,
          sessionStartedAt,
          path: typeof window !== "undefined" ? window.location.pathname : null,
        }),
      });

      if (!res.ok) {
        throw new Error(`Feedback failed (${res.status}).`);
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
    <main
      style={{
        minHeight: "100dvh",
        padding: 16,
        paddingBottom: 28,
        fontFamily: "system-ui",
        background: "#0b0b0b",
        color: "white",
      }}
    >
      <div style={{ maxWidth: 520, margin: "0 auto" }}>
        {/* Header */}
        <header style={{ paddingTop: 8 }}>
          <div style={{ fontSize: 12, opacity: 0.75, letterSpacing: 0.6 }}>
            DEEP END (LITE)
          </div>

          <h1 style={{ margin: "10px 0 0", fontSize: 28, lineHeight: 1.1 }}>
            Thanks for playing.
          </h1>

          <p style={{ marginTop: 10, opacity: 0.85, lineHeight: 1.5 }}>
            You just ran a live compatibility + comprehension test. That’s spicy.
          </p>
        </header>

        {/* Challenge Card */}
        <section
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 16,
            border: "1px solid rgba(255,255,255,0.14)",
            background: "rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.7, letterSpacing: 0.2 }}>
            {challenge.title}
          </div>
          <p style={{ marginTop: 10, fontSize: 16, lineHeight: 1.55, opacity: 0.95 }}>
            {challenge.body}
          </p>
        </section>

        {/* Primary Actions */}
        <section style={{ marginTop: 14, display: "grid", gap: 10 }}>
          <Link href="/play" style={{ textDecoration: "none" }}>
            <button
              style={{
                width: "100%",
                padding: "14px 16px",
                cursor: "pointer",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.16)",
                background: "white",
                color: "#0b0b0b",
                fontWeight: 800,
                fontSize: 15,
              }}
            >
              Play Again
            </button>
          </Link>

          {!hasSubmitted ? (
            <button
              onClick={openFeedback}
              style={{
                width: "100%",
                padding: "14px 16px",
                cursor: "pointer",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.16)",
                background: "rgba(255,255,255,0.06)",
                color: "rgba(255,255,255,0.92)",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              Leave Feedback
            </button>
          ) : (
            <div
              style={{
                padding: "12px 14px",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.14)",
                background: "rgba(255,255,255,0.06)",
                opacity: 0.95,
              }}
            >
              {justThanks ? "Feedback received. 🖤" : "Feedback received."}
            </div>
          )}

          <Link href="/" style={{ textDecoration: "none" }}>
            <button
              style={{
                width: "100%",
                padding: "14px 16px",
                cursor: "pointer",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.16)",
                background: "transparent",
                color: "rgba(255,255,255,0.9)",
                fontWeight: 650,
                fontSize: 15,
              }}
            >
              Back to Home
            </button>
          </Link>
        </section>

        {/* Socials */}
        <section style={{ marginTop: 16 }}>
          <div style={{ fontSize: 12, opacity: 0.7 }}>Socials</div>

          <div style={{ marginTop: 10, display: "grid", gap: 10 }}>
            <a
              href={SOCIAL.tiktok}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "none" }}
            >
              <button
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  cursor: "pointer",
                  borderRadius: 16,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.06)",
                  color: "white",
                  fontWeight: 650,
                  fontSize: 15,
                }}
              >
                TikTok
              </button>
            </a>

            <a
              href={SOCIAL.instagram}
              target="_blank"
              rel="noreferrer"
              style={{ textDecoration: "none" }}
            >
              <button
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  cursor: "pointer",
                  borderRadius: 16,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.06)",
                  color: "white",
                  fontWeight: 650,
                  fontSize: 15,
                }}
              >
                Instagram
              </button>
            </a>
          </div>
        </section>

        <footer style={{ marginTop: 18, fontSize: 12, opacity: 0.7, lineHeight: 1.4 }}>
          Heads up: this is a “lite” build—fast, simple, and a little ruthless.
        </footer>
      </div>

      {/* MODAL (bottom-sheet vibe) */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Leave feedback"
          onMouseDown={(e) => {
            if (saving) return;
            if (e.target === e.currentTarget) {
              setModalOpen(false);
              setError(null);
            }
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.66)",
            display: "grid",
            placeItems: "end center",
            padding: 12,
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: "min(720px, 100%)",
              background: "#111",
              color: "white",
              borderRadius: 18,
              padding: 14,
              boxShadow: "0 18px 60px rgba(0,0,0,0.45)",
              border: "1px solid rgba(255,255,255,0.14)",
              marginBottom: 8,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <h2 style={{ margin: 0, fontSize: 18 }}>Quick feedback</h2>

              <button
                onClick={() => {
                  if (saving) return;
                  setModalOpen(false);
                  setError(null);
                }}
                style={{
                  padding: "10px 12px",
                  cursor: "pointer",
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.06)",
                  color: "white",
                  fontWeight: 650,
                }}
              >
                Close
              </button>
            </div>

            <p style={{ marginTop: 10, opacity: 0.85, lineHeight: 1.45 }}>
              What should be better? What hit? What felt confusing?
            </p>

            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              placeholder="Type here…"
              style={{
                width: "100%",
                marginTop: 10,
                padding: 12,
                borderRadius: 14,
                border: "1px solid rgba(255,255,255,0.14)",
                background: "rgba(255,255,255,0.06)",
                color: "white",
                fontFamily: "inherit",
                fontSize: 16, // helps prevent iOS zoom
                lineHeight: 1.4,
                resize: "vertical",
                outline: "none",
              }}
              disabled={saving}
            />

            {error ? (
              <p style={{ marginTop: 10, color: "#ff6b6b", lineHeight: 1.4 }}>
                {error}
              </p>
            ) : null}

            <div style={{ marginTop: 12, display: "grid", gap: 10 }}>
              <button
                onClick={submitFeedback}
                disabled={saving}
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  cursor: "pointer",
                  borderRadius: 16,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "white",
                  color: "#0b0b0b",
                  fontWeight: 900,
                  fontSize: 15,
                  opacity: saving ? 0.8 : 1,
                }}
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
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  cursor: "pointer",
                  borderRadius: 16,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.06)",
                  color: "rgba(255,255,255,0.92)",
                  fontWeight: 700,
                  fontSize: 15,
                  opacity: saving ? 0.6 : 0.95,
                }}
              >
                Cancel
              </button>
            </div>

            <div style={{ marginTop: 10, fontSize: 12, opacity: 0.65 }}>
              Tip: you can be brutal. I can take it.
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
