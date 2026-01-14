import Link from "next/link";
import Image from "next/image";

const CATEGORIES = [
  { id: "ask_assume", label: "Ask or Assume", sub: "Silence, mixed signals, and the stories we invent" },
  { id: "guard_give", label: "Guard or Give", sub: "Boundaries, access, and what you share" },
  { id: "keep_release", label: "Keep or Release", sub: "Attachments, closure, and what you’re carrying" },
  { id: "push_pull", label: "Push or Pull", sub: "Pursuit, distance, reassurance, and timing" },
  { id: "past_present", label: "Past or Present", sub: "Old patterns vs who you are now" },
  { id: "press_accept", label: "Press or Accept", sub: "Unspoken rules, fairness, and when to speak up" },
] as const;

/**
 * Colors (locked as requested)
 * bg:        #14302a
 * text:      #f3e3c3
 * border:    #d69b3b
 * accent:    #a93b29
 *
 * Styling goal: flatter, editorial UI (like reference)
 */

export default function PlayPage() {
  return (
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
{/* Grain overlay (PNG) */}
<div
  className="pointer-events-none fixed inset-0 z-0 opacity-[0.94] mix-blend-overlay"
  style={{
    backgroundImage: "url(/grain.png)",
    backgroundRepeat: "repeat",
    backgroundSize: "320px 320px", // tweak if you see tiling
  }}
/>

{/* Optional vignette for focus */}
<div className="pointer-events-none fixed inset-0 z-0 [box-shadow:inset_0_0_180px_rgba(0,0,0,0.55)]" />


      <div className="relative mx-auto w-full max-w-xl px-4 pt-6 pb-28">
        {/* TOP BAR */}
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[11px] tracking-[0.24em] uppercase text-[#f3e3c3]/70">
              
            </div>

            <h1 className="mt-6 font-serif text-[30px] leading-[1.02] tracking-[-0.02em] text-[#f3e3c3]">
              Categories
            </h1>
          </div>

          {/* logo */}
<div className="relative grid h-25 w-25 shrink-0 place-items-center overflow-hidden ">
  <Image
    src="/icon-HP-logo.png"   // <-- change to your filename
    alt="Deep End"
    width={100}
    height={100}
    className="h-full w-full object-contain p-2"
    priority
  />
</div>

        </header>

        {/* LIST (flat cards) */}
        <section className="mt-7 grid gap-3">
          {CATEGORIES.map((c, i) => (
            <Link key={c.id} href={`/play/${c.id}`} className="block">
              <div
                className="
                  group rounded-[26px]
                  border-2 border-[#856025]/45
                  bg-[#0f2722]
                  px-4 py-4
                  transition-transform duration-150
                  active:translate-y-[1px]
                "
                style={{
                  // ultra-subtle “flat” highlight without glass/blur
                  boxShadow:
                    "inset 0 1px 0 rgba(243,227,195,0.10), inset 0 -1px 0 rgba(0,0,0,0.22)",
                }}
              >
                <div className="flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    {/* tiny meta row */}
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] tracking-[0.26em] uppercase text-[#f3e3c3]/60">
                        Deck
                      </span>
                      <span className="h-1 w-1 rounded-full bg-[#d69b3b]/80" />
                      <span className="text-[10px] text-[#f3e3c3]/60">
                        {String(i + 1).padStart(2, "0")}
                      </span>

                    </div>

                    <div className="mt-2 text-[18px] font-semibold leading-tight text-[#a93b29]">
                      {c.label}
                    </div>

                    <div className="mt-1 text-[13px] leading-relaxed text-[#f3e3c3]/75">
                      {c.sub}
                    </div>
                  </div>

                  {/* flat arrow button */}
                  <div
                    className="
                      grid h-11 w-11 flex-shrink-0 place-items-center
                      rounded-2xl 
                      text-[#d69b3b]
                      transition-transform duration-150
                      group-hover:translate-x-[1px]
                    "
                    style={{
                      boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)",
                    }}
                    aria-hidden="true"
                  >
                    <span className="text-[18px] leading-none">→</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </section>

      </div>

      {/* BOTTOM BAR (flat, no blur/glow) */}
      <div className="fixed inset-x-0 bottom-0 z-50">
        <div className="mx-auto w-full max-w-xl px-4 pb-[max(14px,env(safe-area-inset-bottom))]">
            <div className="grid grid-cols-2 gap-2">
              <Link href="/" className="block">
                <button
                  className="w-full rounded-2xl border border-[#0f231f] bg-[#14302a] px-4 py-4 text-[15px] font-semibold text-[#f3e3c3] active:translate-y-[1px]"
                  style={{ boxShadow: "inset 0 1px 0 rgba(243,227,195,0.10)" }}
                  type="button"
                >
                  Home
                </button>
              </Link>

              <Link href="/end" className="block">
                <button
                  className="w-full rounded-2xl border border-[#7d2c20] bg-[#a93b29] px-4 py-4 text-[15px] font-semibold text-[#f3e3c3] active:translate-y-[1px]"
                  type="button"
                >
                  End Game
                </button>
              </Link>
            </div>
        </div>
      </div>
    </main>
  );
}
