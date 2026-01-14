import Link from "next/link";
 import logo from "public/hompageLogo.png"

export default function Home() {
  return (
    <main className="min-h-dvh text-[rgba(245,237,217,0.92)]">
      {/* BACKDROP — match Play */}
      <div className="fixed inset-0 bg-[#070A0F]">
        <div className="absolute inset-0 [background:radial-gradient(900px_600px_at_50%_-10%,rgba(255,255,255,0.08),transparent_60%)]" />
        <div className="absolute -top-40 left-1/2 h-[560px] w-[560px] -translate-x-1/2 rounded-full blur-3xl [background:radial-gradient(circle,rgba(190,34,34,0.18),transparent_62%)]" />
        <div className="absolute bottom-[-320px] left-[15%] h-[860px] w-[860px] rounded-full blur-3xl [background:radial-gradient(circle,rgba(20,110,150,0.12),transparent_66%)]" />
        <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="absolute inset-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.92)]" />
      </div>

      <div className="relative mx-auto w-full max-w-xl px-4 pt-4 pb-32">
        {/* HUD */}
        <header className="flex items-center justify-between">
          <div>
            <div className="text-[11px] tracking-[0.24em] uppercase text-white/45">
              Deep End (Lite)
            </div>
            <div className="mt-1 text-[12px] text-white/55">
              Session: <span className="text-white/70">Ready</span>
            </div>
          </div>
        </header>

        {/* Title (short, not poetic) */}
        <div className="mt-14">
          <h1 className="font-serif text-[44px] leading-[0.95] tracking-[-0.02em] text-[#F3E8D3]">
            Deep End
          </h1>
         <h6 className="mt-7 font-serif text-[44px] leading-[0.92] tracking-[-0.02em]">
          What happens
          <br />
          when?
        </h6>

        <div className="mt-5 space-y-2 text-[15px] leading-relaxed text-[rgba(245,237,217,0.78)]">
          <p>Things get layered.</p>
          <p>Patterns get louder.</p>
          <p>Comfort hides intent.</p>
          <p>&amp; truth becomes subjective.</p>
        </div>

        <h1 className="mt-8 font-serif text-[38px] leading-[0.92] tracking-[-0.02em]">
          Find out...
          <br />
          Press play
        </h1>
      </div>
        </div>

      {/* Sticky bottom CTAs — still here, but now it’s “game controls” */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          <div className="rounded-[26px] border border-white/12 bg-black/70 p-3 shadow-[0_30px_130px_rgba(0,0,0,0.78)] backdrop-blur-2xl">
            <div className="grid gap-2">
              <Link href="/play" className="block">
                <button
                  type="button"
                  className="w-full rounded-2xl bg-[#F3E8D3] px-5 py-4 text-base font-extrabold text-black active:translate-y-px"
                >
                  Play
                </button>
              </Link>

              <Link href="/end" className="block">
                <button
                  type="button"
                  className="w-full rounded-2xl border border-white/12 bg-white/[0.04] px-5 py-4 text-[15px] font-semibold text-white/80 active:translate-y-[1px]"
                >
                  Updates
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
