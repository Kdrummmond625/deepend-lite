"use client";

import Link from "next/link";
import { useState } from "react";

type SubmitState = "idle" | "submitting" | "success" | "error";

export default function EndPage() {
  const [message, setMessage] = useState("");
  const [state, setState] = useState<SubmitState>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setState("submitting");
    setError(null);

    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Failed to submit feedback");
      }

      setState("success");
      setMessage("");
    } catch (err: any) {
      setState("error");
      setError(err?.message || "Something went wrong");
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 720, margin: "0 auto", fontFamily: "system-ui" }}>
      <h1>End Game</h1>
      <p>Thanks for playing. Want to leave feedback?</p>

      <form onSubmit={onSubmit} style={{ marginTop: 16 }}>
        <label style={{ display: "block", fontSize: 14, marginBottom: 8 }}>
          Feedback (optional)
        </label>

        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          placeholder="What worked? What didn’t? Any card ideas?"
          style={{
            width: "100%",
            padding: 12,
            borderRadius: 12,
            border: "1px solid rgba(0,0,0,0.2)",
            fontFamily: "inherit",
          }}
        />

        <div style={{ display: "flex", gap: 12, marginTop: 12, alignItems: "center" }}>
          <button
            type="submit"
            disabled={state === "submitting"}
            style={{ padding: "12px 16px", cursor: "pointer" }}
          >
            {state === "submitting" ? "Sending..." : "Submit feedback"}
          </button>

          <Link href="/">
            <button type="button" style={{ padding: "12px 16px", cursor: "pointer" }}>
              Back to Home
            </button>
          </Link>
        </div>

        {state === "success" && (
          <p style={{ marginTop: 12 }}>✅ Feedback sent. Thank you.</p>
        )}

        {state === "error" && (
          <p style={{ marginTop: 12 }}>❌ {error}</p>
        )}
      </form>
    </main>
  );
}
