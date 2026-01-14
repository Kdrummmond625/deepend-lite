import Link from "next/link";

const CATEGORIES = [
  { id: "ask_assume", label: "Ask or Assume", sub: "Silence, mixed signals, and the stories we invent" },
  { id: "guard_give", label: "Guard or Give", sub: "Boundaries, access, and what you share" },
  { id: "keep_release", label: "Keep or Release", sub: "Attachments, closure, and what you’re carrying" },
  { id: "push_pull", label: "Push or Pull", sub: "Pursuit, distance, reassurance, and timing" },
  { id: "past_present", label: "Past or Present", sub: "Old patterns vs who you are now" },
  { id: "press_accept", label: "Press or Accept", sub: "Unspoken rules, fairness, and when to speak up" },
] as const;

export default function PlayPage() {
  return (
    <main className="min-h-dvh bg-[#070A0F] text-white">
      {/* background */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 [background:radial-gradient(900px_600px_at_50%_0%,rgba(255,255,255,0.06),transparent_60%)]" />
        <div className="absolute -top-40 left-1/2 h-[520px] w-[520px] -translate-x-1/2 rounded-full blur-3xl [background:radial-gradient(circle,rgba(190,34,34,0.22),transparent_62%)]" />
        <div className="absolute bottom-[-260px] left-[18%] h-[760px] w-[760px] rounded-full blur-3xl [background:radial-gradient(circle,rgba(20,110,150,0.18),transparent_65%)]" />
        <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="absolute inset-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.9)]" />
      </div>

      {/* content */}
      <div className="relative mx-auto w-full max-w-xl px-4 pt-5 pb-28">
        {/* top bar */}
        <header className="flex items-center justify-between">
          <div>
            <div className="text-[11px] tracking-[0.22em]  uppercase text-white/55">
              Deep End (Lite)
            </div>
            <h1 className="mt-8 mb-1 font-serif text-[34px] leading-[0.98] tracking-[-0.02em] text-[#F3E8D3]">
              Choose a category
            </h1>
           {/*} <p className="mt-3 text-[15px] leading-relaxed text-white/70">
              Pick one. Get a random card. Stay honest.
            </p> */}
          </div>

          {/* logo placeholder (swap later) */}
          <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/12 bg-white/[0.04] backdrop-blur-xl">
            <span className="text-xs font-semibold tracking-wide text-[#F3E8D3]">
              DE
            </span>
          </div>
        </header>

        {/* deck grid */}
        <section className="mt-6 grid gap-3">
          {CATEGORIES.map((c, i) => (
            <Link key={c.id} href={`/play/${c.id}`} className="block">
              <div className="group relative overflow-hidden rounded-3xl border border-white/12 bg-white/[0.035] p-4 shadow-[0_24px_90px_rgba(0,0,0,0.55)] backdrop-blur-2xl active:translate-y-[1px]">
                {/* accent sweep */}
                <div className="pointer-events-none absolute inset-0 opacity-60">
                  <div
                    className="absolute -left-20 top-0 h-full w-52 rotate-[18deg] blur-2xl"
                    style={{
                      background:
                        i % 2 === 0
                          ? "radial-gradient(circle, rgba(190,34,34,0.22), transparent 65%)"
                          : "radial-gradient(circle, rgba(20,110,150,0.18), transparent 65%)",
                    }}
                  />
                  <div className="absolute inset-0 [background:linear-gradient(180deg,rgba(255,255,255,0.06),transparent_40%,rgba(0,0,0,0.2))]" />
                </div>

                <div className="relative flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <div className="text-[11px] tracking-[0.22em] uppercase text-white/45">
                        Deck
                      </div>
                      <div className="h-1 w-1 rounded-full bg-white/20" />
                      <div className="text-[11px] text-white/45">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                    </div>

                    <div className="mt-2 text-[18px] font-semibold leading-tight text-[#F3E8D3]">
                      {c.label}
                    </div>
                    <div className="mt-1 text-[13px] leading-relaxed text-white/60">
                      {c.sub}
                    </div>
                  </div>

                  {/* arrow button */}
                  <div className="relative grid h-12 w-12 flex-shrink-0 place-items-center rounded-2xl border border-white/14 bg-black/25 text-lg text-white/85 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.04)]">
                    <span className="transition-transform duration-200 group-hover:translate-x-[1px]">
                      →
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </section>


        
      </div>

      {/* pinned bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className="rounded-3xl border border-white/12 bg-black/75 p-3 shadow-[0_30px_120px_rgba(0,0,0,0.75)] backdrop-blur-2xl">
            <div className="grid grid-cols-2 gap-2">
              <Link href="/" className="block">
                <button className="w-full rounded-2xl border border-white/16 bg-white/[0.04] px-4 py-4 text-[15px] font-semibold text-white/85 active:translate-y-[1px]">
                  Home
                </button>
              </Link>

              <Link href="/end" className="block">
                <button className="w-full rounded-2xl bg-[#F3E8D3] px-4 py-4 text-[15px] font-semibold text-black active:translate-y-[1px]">
                  End Game
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
