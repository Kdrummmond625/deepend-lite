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
    <main className="min-h-dvh bg-[#0b0b0b] px-4 pb-10 pt-6 text-white">
      <div className="mx-auto w-full max-w-xl">
        <header className="pt-2">
          <div className="text-xs tracking-[0.18em] opacity-70">
            DEEP END (LITE)
          </div>

          <h1 className="mt-3 text-3xl font-semibold leading-[1.1] tracking-tight">
            Choose a category
          </h1>

          <p className="mt-3 text-[15px] leading-relaxed opacity-90">
            Pick one. Get a random card. Stay honest.
          </p>
        </header>

        <section className="mt-5 grid gap-3">
          {CATEGORIES.map((c) => (
            <Link key={c.id} href={`/play/${c.id}`} className="block">
              <div className="flex w-full items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/5 p-4 active:scale-[0.99]">
                <div className="min-w-0">
                  <div className="text-base font-semibold leading-tight">
                    {c.label}
                  </div>
                  <div className="mt-1 text-[13px] opacity-75">{c.sub}</div>
                </div>

                <div
                  aria-hidden
                  className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-full border border-white/20 bg-black/25 text-lg"
                >
                  →
                </div>
              </div>
            </Link>
          ))}
        </section>

        <section className="mt-6 grid gap-3">
          <Link href="/" className="block">
            <button
              type="button"
              className="w-full rounded-2xl border border-white/20 bg-white/5 px-5 py-4 text-[15px] font-semibold text-white active:scale-[0.99]"
            >
              Back to Home
            </button>
          </Link>

          <Link href="/end" className="block">
            <button
              type="button"
              className="w-full rounded-2xl border border-white/20 bg-transparent px-5 py-4 text-[15px] font-semibold text-white/90 active:scale-[0.99]"
            >
              End Game
            </button>
          </Link>
        </section>

        <p className="mt-6 text-xs leading-relaxed opacity-70">
          Tip: if a category makes you avoid it… that might be the one.
        </p>
      </div>
    </main>
  );
}
