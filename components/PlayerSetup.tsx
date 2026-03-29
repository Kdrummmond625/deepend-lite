"use client";

import { useEffect, useRef, useState } from "react";
import { getPlayers, makePlayer, setPlayers, type Player } from "@/lib/players";

interface Props {
  onDone: (players: Player[]) => void;
  onSkip: () => void;
}

const MAX_PLAYERS = 8;

export default function PlayerSetup({ onDone, onSkip }: Props) {
  const [rows, setRows] = useState<string[]>(["", ""]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const existing = getPlayers();
    if (existing.length > 0) setRows(existing.map((p) => p.name));
  }, []);

  function updateRow(i: number, val: string) {
    setRows((prev) => { const n = [...prev]; n[i] = val; return n; });
  }

  function addRow() {
    if (rows.length >= MAX_PLAYERS) return;
    setRows((prev) => [...prev, ""]);
    setTimeout(() => inputRefs.current[rows.length]?.focus(), 50);
  }

  function removeRow(i: number) {
    if (rows.length <= 2) return;
    setRows((prev) => prev.filter((_, idx) => idx !== i));
  }

  function handleStart() {
    const named = rows.map((r) => r.trim()).filter((r) => r.length > 0);
    if (named.length === 0) { onSkip(); return; }
    const p = named.map(makePlayer);
    setPlayers(p);
    onDone(p);
  }

  function handleKeyDown(e: React.KeyboardEvent, i: number) {
    if (e.key === "Enter") {
      e.preventDefault();
      if (i < rows.length - 1) inputRefs.current[i + 1]?.focus();
      else addRow();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      {/* Backdrop */}
      <button
        type="button"
        className="absolute inset-0"
        style={{ background: "rgba(26,18,0,0.65)" }}
        onClick={onSkip}
        aria-label="Skip"
      />

      {/* Sheet */}
      <div
        className="relative mx-auto w-full max-w-xl"
        style={{
          borderRadius: "28px 28px 0 0",
          borderTop: "3px solid var(--yellow)",
          background: "var(--warm-white)",
          padding: "20px 20px 40px",
        }}
      >
        {/* Handle */}
        <div
          className="mx-auto mb-5 rounded-full"
          style={{ width: "40px", height: "4px", background: "rgba(26,18,0,0.1)" }}
        />

        <h2
          className="leading-[0.9] mb-1"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "42px",
            color: "var(--ink)",
            letterSpacing: "0.02em",
          }}
        >
          Who&rsquo;s{" "}
          <span style={{ color: "var(--orange)" }}>playing?</span>
        </h2>

        <p
          className="text-[15px] font-semibold mb-5"
          style={{ fontFamily: "var(--font-condensed)", color: "rgba(26,18,0,0.4)" }}
        >
          Add names — the game passes to each person.
        </p>

        {/* Rows */}
        <div className="flex flex-col gap-2.5 mb-3">
          {rows.map((val, i) => (
            <div
              key={i}
              className="flex items-center gap-2.5 rounded-2xl px-4 py-3"
              style={{
                background: "white",
                border: "2px solid rgba(26,18,0,0.08)",
                transition: "border-color 0.2s",
              }}
              onFocusCapture={(e) => (e.currentTarget.style.borderColor = "var(--orange)")}
              onBlurCapture={(e) => (e.currentTarget.style.borderColor = "rgba(26,18,0,0.08)")}
            >
              <span
                className="text-[22px] leading-none min-w-[24px]"
                style={{ fontFamily: "var(--font-display)", color: "var(--orange)" }}
              >
                {i + 1}
              </span>
              <input
                ref={(el) => { inputRefs.current[i] = el; }}
                type="text"
                value={val}
                onChange={(e) => updateRow(i, e.target.value)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                placeholder={i === 0 ? "First player…" : i === 1 ? "Second player…" : `Player ${i + 1}…`}
                maxLength={20}
                className="flex-1 border-none outline-none text-[17px] font-bold"
                style={{
                  fontFamily: "var(--font-condensed)",
                  background: "transparent",
                  color: "var(--ink)",
                  caretColor: "var(--orange)",
                }}
                autoComplete="off"
                spellCheck={false}
              />
              {rows.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeRow(i)}
                  className="w-7 h-7 rounded-full flex items-center justify-center text-sm border-none cursor-pointer"
                  style={{ background: "rgba(26,18,0,0.06)", color: "rgba(26,18,0,0.35)" }}
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add player */}
        {rows.length < MAX_PLAYERS && (
          <button
            type="button"
            onClick={addRow}
            className="flex items-center gap-3 w-full rounded-2xl px-4 py-3 mb-4 border-none cursor-pointer text-[15px] font-bold transition-colors"
            style={{
              fontFamily: "var(--font-condensed)",
              background: "transparent",
              border: "2px dashed rgba(26,18,0,0.12)",
              color: "rgba(26,18,0,0.3)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--orange)";
              e.currentTarget.style.color = "var(--orange)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "rgba(26,18,0,0.12)";
              e.currentTarget.style.color = "rgba(26,18,0,0.3)";
            }}
          >
            <span
              className="w-6 h-6 rounded-full border-2 flex items-center justify-center text-base leading-none"
              style={{ borderColor: "currentColor" }}
            >
              +
            </span>
            Add another player
            <span
              className="ml-auto text-[11px]"
              style={{ fontFamily: "var(--font-mono)", opacity: 0.4 }}
            >
              {rows.length}/{MAX_PLAYERS}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={handleStart}
          className="w-full rounded-full py-5 text-[24px] tracking-wide border-none cursor-pointer mb-2.5 active:translate-y-[3px]"
          style={{
            fontFamily: "var(--font-display)",
            background: "var(--orange)",
            color: "white",
            boxShadow: "0 4px 0 rgba(200,60,0,0.3)",
            transition: "all 0.15s",
          }}
        >
          Let&rsquo;s Go
        </button>

        <button
          type="button"
          onClick={onSkip}
          className="w-full rounded-full py-3 border-none bg-transparent cursor-pointer text-[11px] tracking-[0.2em] uppercase"
          style={{ fontFamily: "var(--font-mono)", color: "rgba(26,18,0,0.3)" }}
        >
          Skip — just the cards
        </button>
      </div>
    </div>
  );
}
