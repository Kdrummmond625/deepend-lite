"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { getOrCreateSession, getRunStats, clearRunStats } from "@/lib/session";

const FEEDBACK_FLAG = "deependLite.feedbackSubmitted";
const END_POLL_KEY  = "deependLite.endPoll";

const SOCIAL = {
  tiktok:    "https://www.tiktok.com/@deependthegame",
  instagram: "https://www.instagram.com/deependthegame",
};

type DynamicMode = "solo" | "two_player" | "group_3_plus";
type DeckId = "ask_assume" | "guard_give" | "keep_release" | "push_pull" | "past_present" | "press_accept";

function formatDuration(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs  = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0)  return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

// ── Canvas helpers (logic unchanged, colors updated) ──────────────────────────

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload  = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load: ${src}`));
    img.src = src;
  });
}

async function buildSessionCanvas(timePlayedLabel: string, cardsSeenTotal: number): Promise<HTMLCanvasElement> {
  const W = 1080, H = 1350;
  const canvas  = document.createElement("canvas");
  canvas.width  = W;
  canvas.height = H;
  const ctx     = canvas.getContext("2d")!;

  // Background — warm cream
  ctx.fillStyle = "#FFF8ED";
  ctx.fillRect(0, 0, W, H);

  // Orange glow at top
  const glow = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 520);
  glow.addColorStop(0, "rgba(255,92,26,0.15)");
  glow.addColorStop(1, "rgba(255,92,26,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, 520);

  // Dot grid
  ctx.fillStyle = "rgba(26,18,0,0.04)";
  for (let x = 20; x < W; x += 20) {
    for (let y = 20; y < H; y += 20) {
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Logo
  const LOGO_SIZE = 200;
  const logoX = (W - LOGO_SIZE) / 2;
  const logoY = 60;
  try {
    const logoImg = await loadImage("/icon-HP-logo.png");
    ctx.save();
    ctx.beginPath();
    ctx.arc(logoX + LOGO_SIZE / 2, logoY + LOGO_SIZE / 2, LOGO_SIZE / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(logoImg, logoX, logoY, LOGO_SIZE, LOGO_SIZE);
    ctx.restore();
  } catch {
    ctx.fillStyle = "rgba(26,18,0,0.1)";
    ctx.textAlign = "center";
    ctx.font = "600 24px monospace";
    ctx.fillText("DEEP END", W / 2, 160);
  }

  // "Good to Know" headline
  ctx.fillStyle = "#1A1200";
  ctx.textAlign = "center";
  ctx.font = "800 96px Georgia, serif";
  ctx.fillText("Good to Know", W / 2, 410);

  // "Isn't it" — gold
  ctx.fillStyle = "#B8860B";
  ctx.font = "300 italic 50px Georgia, serif";
  ctx.fillText("Isn't it", W / 2, 478);

  // Orange rule
  const rule = ctx.createLinearGradient(140, 0, 940, 0);
  rule.addColorStop(0, "transparent");
  rule.addColorStop(0.5, "rgba(255,92,26,0.35)");
  rule.addColorStop(1, "transparent");
  ctx.fillStyle = rule;
  ctx.fillRect(140, 510, 800, 2);

  // Stat boxes
  const drawStatBox = (x: number, label: string, value: string) => {
    const bw = 460, bh = 188, by = 540, br = 22;
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    roundRect(ctx, x, by, bw, bh, br);
    ctx.fill();
    ctx.strokeStyle = "rgba(26,18,0,0.08)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, by, bw, bh, br);
    ctx.stroke();
    const shimmer = ctx.createLinearGradient(x + 80, by, x + bw - 80, by);
    shimmer.addColorStop(0, "transparent");
    shimmer.addColorStop(0.5, "rgba(255,92,26,0.25)");
    shimmer.addColorStop(1, "transparent");
    ctx.fillStyle = shimmer;
    ctx.fillRect(x + 80, by, bw - 160, 2);
    ctx.fillStyle = "#1A1200";
    ctx.textAlign = "center";
    ctx.font = "700 68px Georgia, serif";
    ctx.fillText(value, x + bw / 2, by + 108);
    ctx.fillStyle = "#8a7a60";
    ctx.font = "500 20px monospace";
    ctx.fillText(label.toUpperCase(), x + bw / 2, by + 152);
  };

  drawStatBox(60,  "Time Played", timePlayedLabel);
  drawStatBox(560, "Cards Seen",  String(cardsSeenTotal));

  // Tagline
  ctx.fillStyle = "rgba(26,18,0,0.2)";
  ctx.textAlign = "center";
  ctx.font = "300 italic 34px Georgia, serif";
  ctx.fillText("Some things you find", W / 2, 860);
  ctx.fillText("Others find you", W / 2, 906);

  // Orange bottom bar
  ctx.fillStyle = "#FF5C1A";
  ctx.fillRect(0, H - 52, W, 6);

  // URL
  ctx.fillStyle = "rgba(26,18,0,0.25)";
  ctx.textAlign = "center";
  ctx.font = "400 20px monospace";
  ctx.fillText("deependgame.com", W / 2, H - 20);

  return canvas;
}

// ── Component ──────────────────────────────────────────────────────────────────

export default function EndPage() {
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [modalOpen,    setModalOpen]    = useState(false);
  const [message,      setMessage]      = useState("");
  const [saving,       setSaving]       = useState(false);
  const [error,        setError]        = useState<string | null>(null);
  const [justThanks,   setJustThanks]   = useState(false);

  const session          = useMemo(() => getOrCreateSession(), []);
  const sessionId        = session.sessionId;
  const sessionStartedAt = session.startedAt;

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [shareToast, setShareToast] = useState<string | null>(null);

  const [timePlayedLabel, setTimePlayedLabel] = useState<string>("—");
  const [cardsSeenTotal,  setCardsSeenTotal]  = useState<number>(0);

  const [favoriteDeck, setFavoriteDeck] = useState<DeckId | "">("");
  const [dynamicMode,  setDynamicMode]  = useState<DynamicMode | "">("");
  const [pollSaved,    setPollSaved]    = useState(false);
  const [pollSaving,   setPollSaving]   = useState(false);
  const [pollError,    setPollError]    = useState<string | null>(null);

  const deckOptions = useMemo(() => [
    { id: "ask_assume",   label: "Ask or Assume"   },
    { id: "guard_give",   label: "Guard or Give"   },
    { id: "keep_release", label: "Keep or Release" },
    { id: "push_pull",    label: "Push or Pull"    },
    { id: "past_present", label: "Past or Present" },
    { id: "press_accept", label: "Press or Accept" },
  ] as const, []);

  async function handleShare() {
    const url = typeof window !== "undefined" ? window.location.origin + "/play" : "https://www.deependgame.com/play";
    const shareText = "A place you didn't know you wanted to be.";
    try {
      const canvas = await buildSessionCanvas(timePlayedLabel, cardsSeenTotal);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))), "image/png");
      });
      const file = new File([blob], "deep-end-session.png", { type: "image/png" });
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: "Deep End", text: shareText, url, files: [file] });
        return;
      }
      if (navigator.share) { await navigator.share({ title: "Deep End", text: shareText, url }); return; }
      await navigator.clipboard.writeText(url);
      setShareToast("Link copied.");
      setTimeout(() => setShareToast(null), 2000);
    } catch (e: any) {
      if (e?.name !== "AbortError") {
        try { await navigator.clipboard.writeText(url); setShareToast("Link copied."); setTimeout(() => setShareToast(null), 2000); } catch { /* silent */ }
      }
    }
  }

  useEffect(() => {
    setHasSubmitted(localStorage.getItem(FEEDBACK_FLAG) === "1");
    const { runStartedAt, cardsSeen } = getRunStats();
    setCardsSeenTotal(cardsSeen ?? 0);
    setTimePlayedLabel(runStartedAt ? formatDuration(Date.now() - runStartedAt) : "—");
    const rawPoll = localStorage.getItem(END_POLL_KEY);
    if (rawPoll) {
      try {
        const p = JSON.parse(rawPoll);
        if (p?.favoriteDeck) setFavoriteDeck(p.favoriteDeck);
        if (p?.dynamicMode)  setDynamicMode(p.dynamicMode);
        if (p?.saved)        setPollSaved(true);
      } catch { /* ignore */ }
    }
  }, []);

  useEffect(() => {
    if (!modalOpen) return;
    const t = setTimeout(() => textareaRef.current?.focus(), 0);
    return () => clearTimeout(t);
  }, [modalOpen]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && modalOpen && !saving) { setModalOpen(false); setError(null); }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, saving]);

  function openFeedback() {
    if (hasSubmitted) return;
    setError(null); setMessage(""); setModalOpen(true);
  }

  async function submitFeedback() {
    setError(null);
    const trimmed = message.trim();
    if (!trimmed) { setError("Add at least one sentence."); return; }
    setSaving(true);
    try {
      const res  = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, sessionId, sessionStartedAt, path: window.location.pathname, company: "" }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message ?? `Feedback failed (${res.status}).`);
      localStorage.setItem(FEEDBACK_FLAG, "1");
      setHasSubmitted(true); setModalOpen(false); setMessage(""); setJustThanks(true);
      setTimeout(() => setJustThanks(false), 2000);
    } catch (e: any) {
      setError(e?.message ?? "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function savePoll() {
    setPollError(null);
    if (!favoriteDeck || !dynamicMode) { setPollError("Select both fields."); return; }
    setPollSaving(true);
    const endedAt = new Date().toISOString();
    const { runStartedAt, cardsSeen } = getRunStats();
    const durationMs = runStartedAt && Number.isFinite(runStartedAt) ? Date.now() - runStartedAt : null;
    const payload = { favoriteDeck, dynamicMode, saved: true, savedAt: endedAt, sessionId, sessionStartedAt, endedAt, durationMs, cardsSeenTotal: cardsSeen ?? cardsSeenTotal };
    localStorage.setItem(END_POLL_KEY, JSON.stringify(payload));
    setPollSaved(true);
    try {
      await fetch("/api/end", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).catch(() => null);
    } finally { setPollSaving(false); }
  }

  const dynamics = ["Friends", "Family", "Someone New", "Someone Close"];

  return (
    <main className="relative min-h-dvh overflow-hidden" style={{ background: "#FFF8ED" }}>

      {/* Noise dots */}
      <div className="pointer-events-none fixed inset-0 z-0" style={{
        backgroundImage: "radial-gradient(circle, rgba(26,18,0,0.04) 1px, transparent 1px)",
        backgroundSize: "20px 20px",
      }} />

      {/* Orange glow at top */}
      <div className="pointer-events-none fixed inset-0 z-0" style={{
        background: "radial-gradient(ellipse 80% 40% at 50% 0%, rgba(255,92,26,0.1) 0%, transparent 55%)",
      }} />

      {/* Big BG text */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-0 overflow-hidden select-none" style={{
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: "55vw",
        lineHeight: "0.85",
        color: "rgba(26,18,0,0.04)",
        letterSpacing: "-0.02em",
      }}>
        DE
      </div>

      <div className="relative z-10 mx-auto w-full max-w-2xl px-6 pb-28">

        {/* NAV */}
        <header className="flex items-center justify-between pt-12">
          <Link href="/play" onClick={() => clearRunStats()}>
            <button type="button" className="rounded-full px-4 py-2 border text-[10px] font-bold tracking-[0.12em] uppercase cursor-pointer" style={{ fontFamily: "'DM Mono', monospace", borderColor: "rgba(26,18,0,0.12)", color: "#8a7a60", background: "transparent" }}>
              ← Decks
            </button>
          </Link>
          <Link href="/">
            <button type="button" className="rounded-full px-4 py-2 border text-[10px] font-bold tracking-[0.12em] uppercase cursor-pointer" style={{ fontFamily: "'DM Mono', monospace", borderColor: "rgba(26,18,0,0.12)", color: "#8a7a60", background: "transparent" }}>
              Home
            </button>
          </Link>
        </header>

        {/* HERO — full-bleed orange band */}
        <div
          className="mt-8 -mx-6 px-6 py-10 text-center relative overflow-hidden"
          style={{ background: "#FF5C1A" }}
        >
          {/* Arc decoration */}
          <div className="pointer-events-none absolute" style={{ top: "-80px", right: "-80px", width: "220px", height: "220px", borderRadius: "50%", border: "40px solid rgba(255,255,255,0.07)" }} />
          <div className="pointer-events-none absolute" style={{ bottom: "-50px", left: "-50px", width: "150px", height: "150px", borderRadius: "50%", border: "28px solid rgba(255,255,255,0.06)" }} />

          <h1
            className="relative z-10"
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "clamp(52px, 14vw, 80px)",
              lineHeight: "0.88",
              letterSpacing: "0.02em",
              color: "white",
            }}
          >
            Good to Know
          </h1>
          <div
            className="mt-2 relative z-10"
            style={{
              fontFamily: "'Fraunces', serif",
              fontStyle: "italic",
              fontWeight: 300,
              fontSize: "22px",
              color: "#FFD447",
            }}
          >
            Isn't it
          </div>
        </div>

        {/* SESSION STATS */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            { label: "Time played", value: timePlayedLabel },
            { label: "Cards seen",  value: String(cardsSeenTotal) },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="relative overflow-hidden rounded-2xl p-5 text-center"
              style={{ background: "white", border: "1.5px solid rgba(26,18,0,0.07)", boxShadow: "0 3px 0 rgba(26,18,0,0.06)" }}
            >
              {/* orange top shimmer */}
              <div className="absolute inset-x-[20%] top-0 h-[2px]" style={{ background: "linear-gradient(90deg, transparent, rgba(255,92,26,0.4), transparent)" }} />
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: "40px",
                  lineHeight: "1",
                  letterSpacing: "0.02em",
                  color: "#1A1200",
                }}
              >
                {value}
              </div>
              <div
                className="mt-2"
                style={{
                  fontFamily: "'DM Mono', monospace",
                  fontSize: "9px",
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#8a7a60",
                }}
              >
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* PLAY AGAIN + SHARE */}
        <div className="mt-3 grid grid-cols-2 gap-3">
          <Link
            href="/play"
            onClick={() => clearRunStats()}
            className="flex items-center justify-center rounded-full py-4 border-none cursor-pointer active:translate-y-px"
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "20px",
              letterSpacing: "0.08em",
              background: "#FF5C1A",
              color: "white",
              boxShadow: "0 4px 0 rgba(200,60,0,0.25)",
            }}
          >
            Play again
          </Link>
          <button
            type="button"
            onClick={handleShare}
            className="w-full rounded-full py-4 border cursor-pointer active:translate-y-px"
            style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: "20px",
              letterSpacing: "0.08em",
              borderColor: "rgba(26,18,0,0.12)",
              background: "white",
              color: "#1A1200",
              boxShadow: "0 3px 0 rgba(26,18,0,0.06)",
            }}
          >
            Share
          </button>
        </div>

        {shareToast && (
          <p className="mt-2 text-center text-[11px]" style={{ fontFamily: "'DM Mono', monospace", color: "#8a7a60" }} aria-live="polite">
            {shareToast}
          </p>
        )}

        {/* DIVIDER */}
        <div className="flex items-center gap-4 py-7">
          <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.07)" }} />
          <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "rgba(26,18,0,0.12)" }} />
          <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.07)" }} />
        </div>

        {/* PLAY WITH SECTION */}
        <div className="text-center">
          <div
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "10px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#8a7a60",
              marginBottom: "14px",
            }}
          >
            Play with different people
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {dynamics.map((d) => (
              <span
                key={d}
                className="rounded-full px-5 py-2 text-[13px] font-bold"
                style={{
                  fontFamily: "'Barlow Condensed', sans-serif",
                  background: "white",
                  border: "1.5px solid rgba(26,18,0,0.09)",
                  color: "#8a7a60",
                  boxShadow: "0 2px 0 rgba(26,18,0,0.05)",
                }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        {/* DIVIDER */}
        <div className="flex items-center gap-4 py-7">
          <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.07)" }} />
          <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "rgba(26,18,0,0.12)" }} />
          <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.07)" }} />
        </div>

        {/* POLL */}
        <div
          className="rounded-2xl p-6 relative overflow-hidden"
          style={{ background: "white", border: "1.5px solid rgba(26,18,0,0.07)", boxShadow: "0 3px 0 rgba(26,18,0,0.05)" }}
        >
          {/* orange left accent bar */}
          <div className="absolute left-0 top-[15%] bottom-[15%] w-[3px] rounded-full" style={{ background: "#FF5C1A" }} />

          <div
            style={{
              fontFamily: "'DM Mono', monospace",
              fontSize: "10px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#8a7a60",
              marginBottom: "16px",
            }}
          >
            Help us improve
          </div>
          <div className="flex flex-col gap-3">
            <div>
              <label className="mb-2 block text-[11px] font-semibold" style={{ fontFamily: "'DM Mono', monospace", color: "#8a7a60" }}>
                Favorite deck
              </label>
              <select
                value={favoriteDeck}
                onChange={(e) => setFavoriteDeck(e.target.value as any)}
                className="w-full rounded-full px-5 py-3 border outline-none text-[13px] font-bold"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", borderColor: "rgba(26,18,0,0.12)", background: "#FFF8ED", color: "#1A1200" }}
              >
                <option value="">Select…</option>
                {deckOptions.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-2 block text-[11px] font-semibold" style={{ fontFamily: "'DM Mono', monospace", color: "#8a7a60" }}>
                Group type
              </label>
              <select
                value={dynamicMode}
                onChange={(e) => setDynamicMode(e.target.value as any)}
                className="w-full rounded-full px-5 py-3 border outline-none text-[13px] font-bold"
                style={{ fontFamily: "'Barlow Condensed', sans-serif", borderColor: "rgba(26,18,0,0.12)", background: "#FFF8ED", color: "#1A1200" }}
              >
                <option value="">Select…</option>
                <option value="solo">Solo</option>
                <option value="two_player">2 players</option>
                <option value="group_3_plus">3+ group</option>
              </select>
            </div>
            {pollError && <p className="text-center text-[12px] font-bold" style={{ color: "#FF3D5A" }}>{pollError}</p>}
            <button
              type="button"
              onClick={savePoll}
              disabled={pollSaving || pollSaved || !favoriteDeck || !dynamicMode}
              className="w-full rounded-full py-4 border-none cursor-pointer disabled:opacity-40 active:translate-y-px"
              style={{
                fontFamily: "'Bebas Neue', sans-serif",
                fontSize: "20px",
                letterSpacing: "0.08em",
                background: "#FF5C1A",
                color: "white",
                boxShadow: "0 4px 0 rgba(200,60,0,0.2)",
              }}
            >
              {pollSaved ? "Received" : pollSaving ? "Sending…" : "Submit"}
            </button>
          </div>
        </div>

        {/* DIVIDER */}
        <div className="flex items-center gap-4 py-7">
          <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.07)" }} />
          <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "rgba(26,18,0,0.12)" }} />
          <div className="h-px flex-1" style={{ background: "rgba(26,18,0,0.07)" }} />
        </div>

        {/* FEEDBACK */}
        <div className="text-center">
          {!hasSubmitted ? (
            <button
              type="button"
              onClick={openFeedback}
              className="text-[13px] font-semibold underline underline-offset-4 cursor-pointer border-none bg-transparent"
              style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#8a7a60", textDecorationColor: "rgba(138,122,96,0.4)" }}
            >
              Something to improve? Leave feedback
            </button>
          ) : (
            <span className="text-[13px] font-semibold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "#8a7a60" }}>
              {justThanks ? "Received — thanks." : "Feedback received"}
            </span>
          )}
        </div>

        {/* SOCIAL */}
        <div className="mt-5 flex justify-center gap-6">
          {[
            { label: "Instagram", href: SOCIAL.instagram },
            { label: "TikTok",    href: SOCIAL.tiktok    },
          ].map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] font-semibold underline underline-offset-4"
              style={{ fontFamily: "'DM Mono', monospace", color: "#8a7a60", textDecorationColor: "rgba(138,122,96,0.4)", letterSpacing: "0.06em" }}
            >
              {label}
            </a>
          ))}
        </div>
      </div>

      {/* FEEDBACK MODAL */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Leave feedback"
          className="fixed inset-0 z-60"
          onMouseDown={(e) => {
            if (saving) return;
            if (e.target === e.currentTarget) { setModalOpen(false); setError(null); }
          }}
        >
          <button
            type="button"
            className="absolute inset-0 cursor-pointer"
            style={{ background: "rgba(26,18,0,0.55)" }}
            onClick={() => { if (saving) return; setModalOpen(false); setError(null); }}
            aria-label="Close feedback"
          />
          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-5 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div
              className="rounded-[28px] overflow-hidden"
              style={{ background: "#FFFDF7", borderTop: "3px solid #FFD447", boxShadow: "0 -20px 60px rgba(26,18,0,0.2)" }}
            >
              <div className="mx-auto mt-3 h-1 w-10 rounded-full" style={{ background: "rgba(26,18,0,0.1)" }} />
              <div className="flex items-center justify-between px-5 pt-4 pb-2">
                <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "26px", letterSpacing: "0.05em", color: "#1A1200" }}>
                  Feedback
                </span>
                <button
                  type="button"
                  onClick={() => { if (saving) return; setModalOpen(false); setError(null); }}
                  className="rounded-full px-4 py-1.5 text-[12px] font-semibold border cursor-pointer"
                  style={{ fontFamily: "'DM Mono', monospace", borderColor: "rgba(26,18,0,0.12)", color: "#8a7a60", background: "transparent" }}
                >
                  Close
                </button>
              </div>
              <div className="px-5 pb-6">
                <p className="mb-4 text-[18px] font-bold" style={{ fontFamily: "'Fraunces', serif", color: "#1A1200" }}>
                  What worked? What didn't?
                </p>
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder="Type here…"
                  disabled={saving}
                  className="w-full resize-none rounded-2xl p-4 border outline-none text-[14px]"
                  style={{ fontFamily: "'Barlow Condensed', sans-serif", fontWeight: 600, borderColor: "rgba(26,18,0,0.12)", background: "white", color: "#1A1200" }}
                />
                {error && <p className="mt-2 text-[12px] font-bold" style={{ color: "#FF3D5A" }}>{error}</p>}
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={submitFeedback}
                    disabled={saving}
                    className="flex-1 rounded-full py-4 border-none cursor-pointer disabled:opacity-50 active:translate-y-px"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "20px", letterSpacing: "0.08em", background: "#FF5C1A", color: "white", boxShadow: "0 4px 0 rgba(200,60,0,0.2)" }}
                  >
                    {saving ? "Sending…" : "Send"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (saving) return; setModalOpen(false); setError(null); }}
                    disabled={saving}
                    className="rounded-full px-6 py-4 border cursor-pointer disabled:opacity-50"
                    style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "18px", letterSpacing: "0.06em", borderColor: "rgba(26,18,0,0.12)", background: "transparent", color: "#8a7a60" }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}