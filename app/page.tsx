import Link from "next/link";

export default function Home() {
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
        <header style={{ paddingTop: 12 }}>
          <div style={{ fontSize: 12, opacity: 0.75, letterSpacing: 0.6 }}>
            DEEP END (LITE)
          </div>

          <h1 style={{ margin: "10px 0 0", fontSize: 34, lineHeight: 1.05 }}>
            A card pull that tells on you.
          </h1>

          <p style={{ marginTop: 12, opacity: 0.88, lineHeight: 1.45, fontSize: 15 }}>
            Pick a category. Pull a random prompt. Answer out loud or type it in Notes.
            Keep going until you hit something real.
          </p>
        </header>

        <section
          style={{
            marginTop: 18,
            padding: 14,
            borderRadius: 16,
            border: "1px solid rgba(255,255,255,0.14)",
            background: "rgba(255,255,255,0.06)",
          }}
        >
          <div style={{ fontSize: 12, opacity: 0.7 }}>How to play</div>
          <ol style={{ margin: "10px 0 0", paddingLeft: 18, lineHeight: 1.5, opacity: 0.92 }}>
            <li>Choose a category.</li>
            <li>Read the card.</li>
            <li>Answer honestly (or notice what you avoid).</li>
            <li>Hit Next and repeat.</li>
          </ol>
        </section>

        <section style={{ marginTop: 16, display: "grid", gap: 10 }}>
          <Link href="/play" style={{ textDecoration: "none" }}>
            <button
              style={{
                width: "100%",
                padding: "16px 16px",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.16)",
                background: "white",
                color: "#0b0b0b",
                cursor: "pointer",
                fontSize: 16,
                fontWeight: 700,
              }}
            >
              Start
            </button>
          </Link>

          <Link href="/end" style={{ textDecoration: "none" }}>
            <button
              style={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.16)",
                background: "transparent",
                color: "rgba(255,255,255,0.9)",
                cursor: "pointer",
                fontSize: 15,
                fontWeight: 650,
              }}
            >
              See the challenge + socials
            </button>
          </Link>
        </section>

        <footer style={{ marginTop: 18, fontSize: 12, opacity: 0.7, lineHeight: 1.4 }}>
          Heads up: this is a “lite” build—fast, simple, and a little ruthless.
        </footer>
      </div>
    </main>
  );
}
