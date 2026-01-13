"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminUnlockPage() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function unlock() {
    setError(null);
    const t = token.trim();
    if (!t) return setError("Enter the admin token.");

    setSaving(true);
    try {
      const res = await fetch("/api/admin/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: t }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok) {
        setError(json?.message ?? `Unlock failed (${res.status}).`);
        return;
      }

      // Cookie is set — now go to admin
      router.push("/admin/feedback");
      router.refresh();
    } catch {
      setError("Network hiccup. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 520, margin: "0 auto", fontFamily: "system-ui" }}>
      <h1 style={{ margin: 0 }}>Admin Unlock</h1>
      <p style={{ marginTop: 10, opacity: 0.8 }}>
        Enter your admin token once. We’ll store access in a secure cookie.
      </p>

      <input
        value={token}
        onChange={(e) => setToken(e.target.value)}
        placeholder="ADMIN_TOKEN"
        style={{
          width: "100%",
          marginTop: 14,
          padding: 12,
          borderRadius: 12,
          border: "1px solid rgba(0,0,0,0.2)",
          fontSize: 16,
        }}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        disabled={saving}
      />

      {error ? (
        <p style={{ marginTop: 10, color: "crimson" }}>{error}</p>
      ) : null}

      <button
        onClick={unlock}
        disabled={saving}
        style={{
          width: "100%",
          marginTop: 12,
          padding: "12px 14px",
          borderRadius: 12,
          border: "1px solid rgba(0,0,0,0.2)",
          cursor: "pointer",
          fontWeight: 700,
        }}
      >
        {saving ? "Unlocking..." : "Unlock"}
      </button>
    </main>
  );
}
