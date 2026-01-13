import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-dvh bg-[#0b0b0b] px-4 pb-10 pt-6 text-white">
      <div className="mx-auto w-full max-w-xl">
        <header className="pt-2">
          <div className="text-xs tracking-[0.18em] opacity-70">
            DEEP END (LITE)
          </div>

          <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight">
            A card pull that tells on you.
          </h1>

          <p className="mt-4 text-[15px] leading-relaxed opacity-90">
            Pick a category. Pull a random prompt. Answer out loud or type it in
            Notes. Keep going until you hit something real.
          </p>
        </header>

        <section className="mt-6 rounded-2xl border border-white/15 bg-white/5 p-4">
          <div className="text-xs opacity-70">How to play</div>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-[15px] leading-relaxed opacity-90">
            <li>Choose a category.</li>
            <li>Read the card.</li>
            <li>Answer honestly (or notice what you avoid).</li>
            <li>Hit Next and repeat.</li>
          </ol>
        </section>

        <section className="mt-5 grid gap-3">
          <Link href="/play" className="block">
            <button
              type="button"
              className="w-full rounded-2xl bg-white px-5 py-4 text-base font-semibold text-[#0b0b0b] active:scale-[0.99]"
            >
              Start
            </button>
          </Link>

          <Link href="/end" className="block">
            <button
              type="button"
              className="w-full rounded-2xl border border-white/20 bg-transparent px-5 py-4 text-[15px] font-semibold text-white/90 active:scale-[0.99]"
            >
              See the challenge + socials
            </button>
          </Link>
        </section>

        <footer className="mt-6 text-xs leading-relaxed opacity-70">
          Heads up: this is a “lite” build—fast, simple, and a little ruthless.
        </footer>
      </div>
    </main>
  );
}
