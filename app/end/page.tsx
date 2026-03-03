"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { getOrCreateSession, getRunStats, clearRunStats } from "@/lib/session";

const FEEDBACK_FLAG = "deependLite.feedbackSubmitted";
const END_POLL_KEY  = "deependLite.endPoll";

const SOCIAL = {
  tiktok:    "https://www.tiktok.com/@deependthegame",
  instagram: "https://www.instagram.com/deependthegame",
};

type DynamicMode = "solo" | "two_player" | "group_3_plus";
type DeckId =
  | "ask_assume" | "guard_give" | "keep_release"
  | "push_pull"  | "past_present" | "press_accept";

function formatDuration(ms: number) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs  = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  if (hrs > 0)  return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

function Divider() {
  return (
    <div className="flex items-center gap-4 py-7">
      <div className="h-px flex-1 bg-[#e8dcc0]/6" />
      <div className="h-[3px] w-[3px] rounded-full bg-[#e8dcc0]/12" />
      <div className="h-px flex-1 bg-[#e8dcc0]/6" />
    </div>
  );
}

// ── CANVAS HELPERS ──────────────────────────────────────────────────────────────

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y,     x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h,     x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y,         x + r, y);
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

async function buildSessionCanvas(
  timePlayedLabel: string,
  cardsSeenTotal: number
): Promise<HTMLCanvasElement> {
  const W = 1080;
  const H = 1350;
  const canvas  = document.createElement("canvas");
  canvas.width  = W;
  canvas.height = H;
  const ctx     = canvas.getContext("2d")!;

  // Background
  ctx.fillStyle = "#0b1914";
  ctx.fillRect(0, 0, W, H);

  // Rust glow at top
  const rustGrad = ctx.createRadialGradient(W / 2, 0, 0, W / 2, 0, 520);
  rustGrad.addColorStop(0, "rgba(192,64,48,0.18)");
  rustGrad.addColorStop(1, "rgba(192,64,48,0)");
  ctx.fillStyle = rustGrad;
  ctx.fillRect(0, 0, W, 520);

  // Topographic lines
  ctx.strokeStyle = "rgba(232,220,192,0.07)";
  ctx.lineWidth   = 1.5;
  [120, 220, 320, 430, 550, 670, 790, 900, 1010, 1120, 1230].forEach((y, i) => {
    const wave = Math.sin(i * 1.3) * 18;
    ctx.beginPath();
    ctx.moveTo(0, y + wave);
    ctx.bezierCurveTo(270, y - 26 + wave, 540, y + 32 + wave, 810, y - 16 + wave);
    ctx.bezierCurveTo(900, y - 8  + wave, 990, y + 12 + wave, W,   y + wave);
    ctx.stroke();
  });

  // Oval contour shapes
  ctx.strokeStyle = "rgba(232,220,192,0.04)";
  ctx.lineWidth   = 1;
  for (let r = 50; r <= 160; r += 40) {
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2, r * 2.4, r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Logo
  // Place your logo at /public/logo.png in your Next.js project
  // 'screen' blend mode drops the pure black background
  // If you get a proper transparent PNG, change globalCompositeOperation to "source-over"
  const LOGO_SIZE = 240;
  const logoX     = (W - LOGO_SIZE) / 2;
  const logoY     = 48;

  const logoRadius = LOGO_SIZE / 2;
const logoCX    = logoX + logoRadius;
const logoCY    = logoY + logoRadius;


  try {
   const logoImg = await loadImage("/icon-HP-logo.png");
  ctx.save();
  // Clip to a circle — drops the black background cleanly, no blend artifacts
  ctx.beginPath();
  ctx.arc(logoCX, logoCY, logoRadius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(logoImg, logoX, logoY, LOGO_SIZE, LOGO_SIZE);
  ctx.restore();
} catch {
  // Fallback text wordmark if logo fails to load
  ctx.fillStyle     = "rgba(232,220,192,0.18)";
  ctx.textAlign     = "center";
  ctx.font          = "600 24px monospace";
  ctx.fillText("DEEP END", W / 2, 160);
}

  // "Good to Know" headline
  ctx.fillStyle = "#e8dcc0";
  ctx.textAlign = "center";
  ctx.font      = "800 100px Georgia, serif";
  ctx.fillText("Good to Know", W / 2, 410);

  // "Isn't it" italic
  ctx.fillStyle = "#c49a40";
  ctx.font      = "300 italic 52px Georgia, serif";
  ctx.fillText("Isn't it", W / 2, 488);

  // Gold rule
  const goldRule = ctx.createLinearGradient(140, 0, 940, 0);
  goldRule.addColorStop(0,   "transparent");
  goldRule.addColorStop(0.5, "rgba(196,154,64,0.32)");
  goldRule.addColorStop(1,   "transparent");
  ctx.fillStyle = goldRule;
  ctx.fillRect(140, 518, 800, 1);

  // Stat boxes
  const drawStatBox = (x: number, label: string, value: string) => {
    const bw = 460, bh = 188, by = 548, br = 22;

    ctx.fillStyle = "rgba(232,220,192,0.04)";
    roundRect(ctx, x, by, bw, bh, br);
    ctx.fill();

    ctx.strokeStyle = "rgba(232,220,192,0.09)";
    ctx.lineWidth   = 1;
    roundRect(ctx, x, by, bw, bh, br);
    ctx.stroke();

    const shimmer = ctx.createLinearGradient(x + 80, by, x + bw - 80, by);
    shimmer.addColorStop(0,   "transparent");
    shimmer.addColorStop(0.5, "rgba(196,154,64,0.28)");
    shimmer.addColorStop(1,   "transparent");
    ctx.fillStyle = shimmer;
    ctx.fillRect(x + 80, by, bw - 160, 1);

    ctx.fillStyle = "#e8dcc0";
    ctx.textAlign = "center";
    ctx.font      = "700 68px Georgia, serif";
    ctx.fillText(value, x + bw / 2, by + 108);

    ctx.fillStyle = "#5e5648";
    ctx.font      = "500 20px monospace";
    ctx.fillText(label.toUpperCase(), x + bw / 2, by + 152);
  };

  drawStatBox(60,  "Time Played", timePlayedLabel);
  drawStatBox(560, "Cards Seen",  String(cardsSeenTotal));

  // Tagline
  ctx.fillStyle = "rgba(232,220,192,0.20)";
  ctx.textAlign = "center";
  ctx.font      = "300 italic 34px Georgia, serif";
  ctx.fillText("Some things you find", W / 2, 860);
  ctx.fillText("Others find you", W / 2, 906);

  // Terracotta accent bar
  ctx.fillStyle = "#c04030";
  ctx.fillRect(0, H - 52, W, 6);

  // URL
  ctx.fillStyle = "rgba(232,220,192,0.22)";
  ctx.textAlign = "center";
  ctx.font      = "400 20px monospace";
  ctx.fillText("deependgame.com", W / 2, H - 20);

  return canvas;
}

// ── COMPONENT ──────────────────────────────────────────────────────────────────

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

  // ── Share handler ─────────────────────────────────────────────────────────
  async function handleShare() {
    const url =
      typeof window !== "undefined"
        ? window.location.origin + "/play"
        : "https://www.deependgame.com/play";

    const shareText = "A place you didn't know you wanted to be.";

    try {
      const canvas = await buildSessionCanvas(timePlayedLabel, cardsSeenTotal);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error("Canvas toBlob failed"))),
          "image/png"
        );
      });

      const file = new File([blob], "deep-end-session.png", { type: "image/png" });

      // Share with image — iOS 15+, Android Chrome
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: "Deep End", text: shareText, url, files: [file] });
        return;
      }

      // Share without image
      if (navigator.share) {
        await navigator.share({ title: "Deep End", text: shareText, url });
        return;
      }

      // Fallback — copy link
      await navigator.clipboard.writeText(url);
      setShareToast("Link copied.");
      setTimeout(() => setShareToast(null), 2000);

    } catch (e: any) {
      if (e?.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(url);
          setShareToast("Link copied.");
          setTimeout(() => setShareToast(null), 2000);
        } catch { /* silent */ }
      }
    }
  }

  // ── Effects ───────────────────────────────────────────────────────────────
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
      if (e.key === "Escape" && modalOpen && !saving) {
        setModalOpen(false); setError(null);
      }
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
        body: JSON.stringify({
          message: trimmed, sessionId, sessionStartedAt,
          path: window.location.pathname, company: "",
        }),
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
    const endedAt    = new Date().toISOString();
    const { runStartedAt, cardsSeen } = getRunStats();
    const durationMs = runStartedAt && Number.isFinite(runStartedAt)
      ? Date.now() - runStartedAt
      : null;
    const payload = {
      favoriteDeck, dynamicMode, saved: true, savedAt: endedAt,
      sessionId, sessionStartedAt, endedAt, durationMs,
      cardsSeenTotal: cardsSeen ?? cardsSeenTotal,
    };
    localStorage.setItem(END_POLL_KEY, JSON.stringify(payload));
    setPollSaved(true);
    try {
      await fetch("/api/end", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }).catch(() => null);
    } finally { setPollSaving(false); }
  }

  const dynamics = ["Friends", "Family", "Someone New", "Someone Close"];

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <main
      className="relative min-h-dvh overflow-hidden text-[#e8dcc0]"
      style={{ background: "#0b1914" }}
    >

      {/* BACKGROUND */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0" style={{ background: "#0b1914" }} />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 80% 40% at 50% 0%, rgba(192,64,48,.13) 0%, transparent 55%)",
          }}
        />
        <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="topo-end" x="0" y="0" width="800" height="320" patternUnits="userSpaceOnUse">
              <g stroke="rgba(232,220,192,1)" strokeWidth="0.65" fill="none">
                <path d="M-20,40  C60,20  160,15  280,28  C400,41  500,55  620,42  C720,31  780,20  820,35" />
                <path d="M-20,115 C71,101 171,93  291,106 C411,119 506,127 626,114 C726,103 786,92  820,107" />
                <path d="M-20,140 C74,128 174,119 294,132 C414,145 508,151 628,138 C728,127 788,116 820,131" />
                <path d="M-20,265 C89,263 189,249 309,262 C429,275 518,271 638,258 C738,247 798,236 820,251" />
                <path d="M-20,290 C92,290 192,275 312,288 C432,301 520,295 640,282 C740,271 800,260 820,275" />
                <path d="M80,60  C118,38  178,44  214,68  C250,92  248,124 218,134 C188,144 142,132 110,106 C78,80  52,80  80,60Z"  opacity="0.65"/>
                <path d="M460,140 C494,120 534,126 554,148 C574,170 568,198 542,206 C516,214 482,200 462,176 C442,152 434,158 460,140Z" opacity="0.55"/>
                <path d="M680,55  C706,40  730,50  740,68  C750,86  740,106 720,110 C700,114 678,100 670,80  C662,60  658,68  680,55Z"  opacity="0.45"/>
              </g>
            </pattern>
            <radialGradient id="end-dim" cx="50%" cy="40%" r="50%">
              <stop offset="0%"   stopColor="white" stopOpacity="0.1"  />
              <stop offset="60%"  stopColor="white" stopOpacity="0.5"  />
              <stop offset="100%" stopColor="white" stopOpacity="1"    />
            </radialGradient>
            <mask id="topo-end-mask">
              <rect width="100%" height="100%" fill="url(#end-dim)" />
            </mask>
          </defs>
          <rect width="100%" height="100%" fill="url(#topo-end)" opacity="0.16" mask="url(#topo-end-mask)" />
        </svg>
      </div>

      {/* CONTENT */}
      <div className="relative z-10 mx-auto w-full max-w-2xl px-8 pb-24 sm:px-12">

        {/* NAV */}
        <header className="flex items-center justify-between pt-14">
          <Link
            href="/play"
            onClick={() => clearRunStats()}
            className="rounded-full border border-[#e8dcc0]/10 px-4 py-1.75 text-[11px] font-bold tracking-[0.06em] uppercase text-[#e8dcc0]/40 transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0]/70"
          >
            ← Decks
          </Link>
          <Link
            href="/"
            className="rounded-full border border-[#e8dcc0]/10 px-4 py-1.75 text-[11px] font-bold tracking-[0.06em] uppercase text-[#e8dcc0]/40 transition-all hover:border-[#e8dcc0]/22 hover:text-[#e8dcc0]/70"
          >
            Home
          </Link>
        </header>

        {/* HERO HEADLINE */}
        <div className="mt-14 text-center">
          <h1
            className="leading-[0.88] tracking-[-0.02em]"
            style={{
              fontFamily: "'Fraunces', serif",
              fontSize: "clamp(52px, 14vw, 72px)",
              fontWeight: 800,
              color: "#e8dcc0",
            }}
          >
            Good to Know
          </h1>
          <div
            className="mt-2 text-[22px] italic text-[#c49a40]"
            style={{ fontFamily: "'Fraunces', serif", fontWeight: 300 }}
          >
            Isn't it
          </div>
        </div>

        {/* SESSION STATS */}
        <div className="mt-10 grid grid-cols-2 gap-3">
          {[
            { label: "Time played", value: timePlayedLabel },
            { label: "Cards seen",  value: String(cardsSeenTotal) },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="relative overflow-hidden rounded-2xl border border-[#e8dcc0]/7 bg-[#e8dcc0]/3 p-5 text-center"
            >
              <div
                className="absolute inset-x-[20%] top-0 h-px"
                style={{ background: "linear-gradient(90deg, transparent, rgba(196,154,64,.3), transparent)" }}
              />
              <div
                className="text-[32px] font-bold leading-none text-[#e8dcc0]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {value}
              </div>
              <div
                className="mt-2 text-[9px] tracking-[0.16em] uppercase text-[#5e5648]"
                style={{ fontFamily: "'DM Mono', monospace" }}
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
            className="flex items-center justify-center rounded-full border border-[#c04030] bg-[#c04030] py-4.5 text-[14px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all hover:-translate-y-0.5 active:translate-y-px"
            style={{ boxShadow: "0 6px 24px rgba(192,64,48,.3), inset 0 1px 0 rgba(255,255,255,.1)" }}
          >
            Play again
          </Link>
          <button
            type="button"
            onClick={handleShare}
            className="w-full rounded-full border border-[#e8dcc0]/14 bg-[#0b1914] py-4.5 text-[14px] font-bold tracking-[0.08em] uppercase text-[#a89e84] transition-all hover:border-[#e8dcc0]/28 hover:text-[#e8dcc0] active:translate-y-px"
          >
            Share
          </button>
        </div>

        {shareToast && (
          <p className="mt-2 text-center text-[11px] text-[#e8dcc0]/40" aria-live="polite">
            {shareToast}
          </p>
        )}

        <Divider />

        {/* PLAY WITH SECTION */}
        <div className="text-center bg-[#0b1914]">
          <div
            className="mb-5 text-[12px] tracking-[0.2em] uppercase text-[#5e5648]"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            Play with different people
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {dynamics.map((d) => (
              <span
                key={d}
                className="rounded-full border border-[#e8dcc0]/8 bg-[#e8dcc0]/3 px-5 py-2 text-[13px] text-[#a89e84]"
                style={{ fontFamily: "'Fraunces', serif" }}
              >
                {d}
              </span>
            ))}
          </div>
        </div>

        <Divider />

        {/* POLL */}
        <div className="rounded-2xl border border-[#e8dcc0]/7 bg-[#e8dcc0]/3 p-6">
          <div
            className="mb-5 text-[14px] tracking-[0.2em] uppercase text-[#5e5648]"
            style={{ fontFamily: "'DM Mono', monospace" }}
          >
            Help us improve
          </div>

          <div className="flex flex-col gap-3">
            <div>
              <label
                className="mb-2 block text-[12px] text-[#a89e84]"
                style={{ fontFamily: "'DM Mono', monospace" }}
              >
                Favorite deck
              </label>
              <select
                value={favoriteDeck}
                onChange={(e) => setFavoriteDeck(e.target.value as any)}
                className="w-full rounded-full border border-[#e8dcc0]/10 bg-[#0b1914] px-5 py-3 text-[13px] text-[#e8dcc0] outline-none focus:border-[#e8dcc0]/25"
              >
                <option value="">Select…</option>
                {deckOptions.map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label
                className="mb-2 block text-[12px] text-[#a89e84]"
                style={{ fontFamily: "'DM Mono', monospace" }}
              >
                Group type
              </label>
              <select
                value={dynamicMode}
                onChange={(e) => setDynamicMode(e.target.value as any)}
                className="w-full rounded-full border border-[#e8dcc0]/10 bg-[#0b1914] px-5 py-3 text-[13px] text-[#e8dcc0] outline-none focus:border-[#e8dcc0]/25"
              >
                <option value="">Select…</option>
                <option value="solo">Solo</option>
                <option value="two_player">2 players</option>
                <option value="group_3_plus">3+ group</option>
              </select>
            </div>

            {pollError && (
              <p className="text-center text-[12px] text-[#d45040]">{pollError}</p>
            )}

            <button
              type="button"
              onClick={savePoll}
              disabled={pollSaving || pollSaved || !favoriteDeck || !dynamicMode}
              className="w-full rounded-full border border-[#c04030] bg-[#c04030] py-4 text-[13px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] transition-all disabled:opacity-40 active:translate-y-px"
              style={{ boxShadow: "0 4px 16px rgba(192,64,48,.25), inset 0 1px 0 rgba(255,255,255,.1)" }}
            >
              {pollSaved ? "Received" : pollSaving ? "Sending…" : "Submit"}
            </button>
          </div>
        </div>

        <Divider />

        {/* FEEDBACK */}
        <div className="text-center">
          {!hasSubmitted ? (
            <button
              type="button"
              onClick={openFeedback}
              className="text-[13px] text-[#5e5648] underline decoration-[#5e5648]/50 underline-offset-4 transition-colors hover:text-[#a89e84]"
            >
              Something to improve? Leave feedback
            </button>
          ) : (
            <span className="text-[13px] text-[#5e5648]">
              {justThanks ? "Received — thanks." : "Feedback received"}
            </span>
          )}
        </div>

        {/* SOCIAL LINKS */}
        <div className="mt-6 flex justify-center gap-6">
          {[
            { label: "Instagram", href: SOCIAL.instagram },
            { label: "TikTok",    href: SOCIAL.tiktok    },
          ].map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              className="text-[11px] tracking-[0.06em] text-[#5e5648] underline underline-offset-4 transition-colors hover:text-[#a89e84]"
              style={{ fontFamily: "'DM Mono', monospace" }}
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
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => { if (saving) return; setModalOpen(false); setError(null); }}
            aria-label="Close feedback"
          />

          <div className="absolute inset-x-0 bottom-0 mx-auto w-full max-w-2xl px-8 pb-[max(14px,env(safe-area-inset-bottom))] sm:px-12">
            <div
              className="relative overflow-hidden rounded-[26px] border border-[#e8dcc0]/8"
              style={{
                background: "#081210",
                boxShadow: "0 -20px 60px rgba(0,0,0,.7), inset 0 1px 0 rgba(232,220,192,.04)",
              }}
            >
              <div className="mx-auto mt-3 h-0.75 w-10 rounded-full bg-[#e8dcc0]/9" />

              <div className="flex items-center justify-between px-6 pt-4">
                <div
                  className="text-[9px] tracking-[0.2em] uppercase text-[#5e5648]"
                  style={{ fontFamily: "'DM Mono', monospace" }}
                >
                  Feedback
                </div>
                <button
                  type="button"
                  onClick={() => { if (saving) return; setModalOpen(false); setError(null); }}
                  className="rounded-full border border-[#e8dcc0]/10 bg-[#e8dcc0]/5 px-4 py-1.5 text-[12px] font-semibold text-[#a89e84] transition-all hover:text-[#e8dcc0]"
                >
                  Close
                </button>
              </div>

              <div className="px-6 pb-6 pt-4">
                <p
                  className="mb-4 text-[20px] text-[#e8dcc0]"
                  style={{ fontFamily: "'Fraunces', serif", fontWeight: 600 }}
                >
                  What worked? What didn't?
                </p>

                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder="Type here…"
                  disabled={saving}
                  className="w-full resize-none rounded-2xl border border-[#e8dcc0]/10 bg-[#e8dcc0]/3 p-4 text-[14px] text-[#e8dcc0] placeholder:text-[#5e5648] outline-none focus:border-[#e8dcc0]/22"
                />

                {error && <p className="mt-2 text-[12px] text-[#d45040]">{error}</p>}

                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={submitFeedback}
                    disabled={saving}
                    className="flex-1 rounded-full border border-[#c04030] bg-[#c04030] py-4 text-[13px] font-bold tracking-[0.08em] uppercase text-[#e8dcc0] disabled:opacity-50"
                    style={{ boxShadow: "0 4px 16px rgba(192,64,48,.25)" }}
                  >
                    {saving ? "Sending…" : "Send"}
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (saving) return; setModalOpen(false); setError(null); }}
                    disabled={saving}
                    className="rounded-full border border-[#e8dcc0]/10 px-6 py-4 text-[13px] font-semibold text-[#a89e84] transition-all hover:text-[#e8dcc0] disabled:opacity-50"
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