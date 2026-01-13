import Link from "next/link";

const CATEGORIES = [
  { id: "ask_assume", label: "Ask or Assume", sub: "Curiosity vs certainty" },
  { id: "guard_give", label: "Guard or Give", sub: "Boundaries vs openness" },
  { id: "keep_release", label: "Keep or Release", sub: "Attachment vs letting go" },
  { id: "push_pull", label: "Push or Pull", sub: "Distance vs closeness" },
  { id: "past_present", label: "Past or Present", sub: "History vs now" },
  { id: "press_accept", label: "Press or Accept", sub: "Challenge vs adapt" },
] as const;

export default function PlayPage() {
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
        <header style={{ paddingTop: 8 }}>
          <div style={{ fontSize: 12, opacity: 0.75, letterSpacing: 0.6 }}>
            DEEP END (LITE)
          </div>
          <h1 style={{ margin: "8px 0 0", fontSize: 28, lineHeight: 1.1 }}>
            Choose a category
          </h1>
          <p style={{ marginTop: 10, opacity: 0.85, lineHeight: 1.4 }}>
            Pick one. Get a random card. Stay honest.
          </p>
        </header>

        <section style={{ marginTop: 16, display: "grid", gap: 12 }}>
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              href={`/play/${c.id}`}
              style={{ textDecoration: "none" }}
            >
              <div
                role="button"
                tabIndex={0}
                style={{
                  width: "100%",
                  borderRadius: 16,
                  padding: 14,
                  border: "1px solid rgba(255,255,255,0.14)",
                  background: "rgba(255,255,255,0.06)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  cursor: "pointer",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 16, fontWeight: 650, lineHeight: 1.2 }}>
                    {c.label}
                  </div>
                  <div style={{ marginTop: 6, fontSize: 13, opacity: 0.8 }}>
                    {c.sub}
                  </div>
                </div>

                <div
                  aria-hidden
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 999,
                    display: "grid",
                    placeItems: "center",
                    border: "1px solid rgba(255,255,255,0.18)",
                    background: "rgba(0,0,0,0.25)",
                    flexShrink: 0,
                    fontSize: 18,
                  }}
                >
                  →
                </div>
              </div>
            </Link>
          ))}
        </section>

        <footer style={{ marginTop: 18 }}>
          <div
            style={{
              display: "grid",
              gap: 10,
              marginTop: 14,
            }}
          >
            <Link href="/" style={{ textDecoration: "none" }}>
              <button
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: 14,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "rgba(255,255,255,0.04)",
                  color: "white",
                  cursor: "pointer",
                  fontSize: 15,
                  fontWeight: 600,
                }}
              >
                Back to Home
              </button>
            </Link>

            <Link href="/end" style={{ textDecoration: "none" }}>
              <button
                style={{
                  width: "100%",
                  padding: "14px 16px",
                  borderRadius: 14,
                  border: "1px solid rgba(255,255,255,0.16)",
                  background: "transparent",
                  color: "rgba(255,255,255,0.9)",
                  cursor: "pointer",
                  fontSize: 15,
                  fontWeight: 600,
                  opacity: 0.95,
                }}
              >
                End Game
              </button>
            </Link>
          </div>

          <div style={{ marginTop: 14, fontSize: 12, opacity: 0.7, lineHeight: 1.4 }}>
            Tip: if a category makes you avoid it… that might be the one.
          </div>
        </footer>
      </div>
    </main>
  );
}
