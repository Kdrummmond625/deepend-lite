import Link from "next/link";

export default function Home() {
  return (
    <main style={{ padding: 24, maxWidth: 720, margin: "0 auto", fontFamily: "system-ui" }}>
      <h1>Deep End Lite</h1>

      <p>
        A lightweight web version of Deep End. Choose a category, generate a random card, and keep going.
      </p>

      <Link href="/play">
        <button style={{ padding: "12px 16px", cursor: "pointer" }}>Start</button>
      </Link>
    </main>
  );
}
