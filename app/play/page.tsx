import Link from "next/link";

const CATEGORIES = [
  { id: "ask_or_assume", label: "Ask or Assume" },
  { id: "guard_or_give", label: "Guard or Give" },
  { id: "keep_or_release", label: "Keep or Release" },
  { id: "push_or_pull", label: "Push or Pull" },
  { id: "past_or_present", label: "Past or Present" },
  { id: "press_or_accept", label: "Press or Accept" },
] as const;

export default function PlayPage() {
  return (
    <main style={{ padding: 24, maxWidth: 720, margin: "0 auto", fontFamily: "system-ui" }}>
      <h1>Choose a category</h1>
      <p>Select one to generate a random card.</p>

      <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
        {CATEGORIES.map((c) => (
          <Link key={c.id} href={`/play/${c.id}`}>
            <button style={{ padding: "12px 16px", cursor: "pointer", width: "100%" }}>
              {c.label}
            </button>
          </Link>
        ))}
      </div>

      <div style={{ marginTop: 24 }}>
        <Link href="/">
          <button style={{ padding: "10px 14px", cursor: "pointer" }}>Back to Home</button>
        </Link>
      </div>
    </main>
  );
}
