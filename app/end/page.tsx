"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const FEEDBACK_FLAG = "deependLite.feedbackSubmitted";

// put your real links/handles here
const SOCIAL = {
  tiktok: "https://www.tiktok.com/@underthesurfacewitkai",
  instagram: "https://www.instagram.com/underthesurfacewitkai",
};

export default function EndPage() {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justThanks, setJustThanks] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setHasSubmitted(localStorage.getItem(FEEDBACK_FLAG) === "1");
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    // focus the textarea when modal opens
    const t = setTimeout(() => textareaRef.current?.focus(), 0);
    return () => clearTimeout(t);
  }, [modalOpen]);

  useEffect(() => {
    // ESC closes the modal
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
    // You can swap this text any time — it’s just a good “Deep End”-ish prompt.
    return {
      title: "One-Minute Deep End Challenge",
      body:
        "Pick the card that made you hesitate. Say the honest version out loud — then say the version you *usually* perform. Notice the gap. That gap is the whole game.",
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
        body: JSON.stringify({ message: trimmed }),
      });

      if (!res.ok) {
        throw new Error(`Feedback failed (${res.status}).`);
      }

      localStorage.setItem(FEEDBACK_FLAG, "1");
      setHasSubmitted(true);
      setModalOpen(false);
      setJustThanks(true);

      // optional: clear the thanks after a bit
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
        padding: 24,
        maxWidth: 760,
        margin: "0 auto",
        fontFamily: "system-ui",
      }}
    >
      <h1 style={{ margin: 0 }}>Thanks for playing.</h1>
      <p style={{ marginTop: 10, opacity: 0.85 }}>
        You just ran a live compatibility + comprehension test. That’s spicy.
      </p>

      <section
        style={{
          marginTop: 16,
          padding: 16,
          border: "1px solid rgba(0,0,0,0.15)",
          borderRadius: 12,
        }}
      >
        <div style={{ fontSize: 12, opacity: 0.7 }}>{challenge.title}</div>
        <p style={{ marginTop: 10, fontSize: 16, lineHeight: 1.5 }}>
          {challenge.body}
        </p>
      </section>

      <section style={{ marginTop: 16 }}>
        <div style={{ fontSize: 12, opacity: 0.7 }}>Socials</div>
        <div style={{ marginTop: 10, display: "flex", gap: 10, flexWrap: "wrap" }}>
          <a href={SOCIAL.tiktok} target="_blank" rel="noreferrer">
            <button style={{ padding: "10px 14px", cursor: "pointer" }}>
              TikTok
            </button>
          </a>
          <a href={SOCIAL.instagram} target="_blank" rel="noreferrer">
            <button style={{ padding: "10px 14px", cursor: "pointer" }}>
              Instagram
            </button>
          </a>
        </div>
      </section>

      <section style={{ marginTop: 18 }}>
        {!hasSubmitted ? (
          <button
            onClick={openFeedback}
            style={{ padding: "12px 16px", cursor: "pointer" }}
          >
            Leave Feedback
          </button>
        ) : (
          <div style={{ opacity: 0.85 }}>
            {justThanks ? "Feedback received. 🖤" : "Feedback received."}
          </div>
        )}
      </section>

      {/* MODAL */}
      {modalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Leave feedback"
          onMouseDown={(e) => {
            // click outside closes (but not while saving)
            if (saving) return;
            if (e.target === e.currentTarget) {
              setModalOpen(false);
              setError(null);
            }
          }}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "grid",
            placeItems: "center",
            padding: 16,
            zIndex: 50,
          }}
        >
          <div
            style={{
              width: "min(680px, 100%)",
              background: "grey",
              borderRadius: 14,
              padding: 16,
              boxShadow: "0 18px 60px rgba(0,0,0,0.35)",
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
                style={{ padding: "8px 10px", cursor: "pointer" }}
              >
                Close
              </button>
            </div>

            <p style={{ marginTop: 10, opacity: 0.85 }}>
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
                borderRadius: 12,
                border: "1px solid rgba(0,0,0,0.2)",
                fontFamily: "inherit",
                fontSize: 14,
                resize: "vertical",
              }}
              disabled={saving}
            />

            {error ? <p style={{ marginTop: 10 }}>{error}</p> : null}

            <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
              <button
                onClick={submitFeedback}
                disabled={saving}
                style={{ padding: "12px 16px", cursor: "pointer" }}
              >
                {saving ? "Sending..." : "Send"}
              </button>

              <button
                onClick={() => {
                  if (saving) return;
                  setModalOpen(false);
                  setError(null);
                }}
                style={{ padding: "12px 16px", cursor: "pointer", opacity: 0.9 }}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
