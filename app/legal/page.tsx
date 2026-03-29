import Link from "next/link";

const POLICY_URLS = {
  privacy:       "https://app.termly.io/policy-viewer/policy.html?policyUUID=90e4c604-f2ee-4d44-b5b3-6d1f66b86c1c",
  cookies:       "https://app.termly.io/policy-viewer/policy.html?policyUUID=d2c11acf-422e-49fe-a4ed-5a90b7d37fc2",
  terms:         "https://app.termly.io/policy-viewer/policy.html?policyUUID=c6fb3fc1-095a-46a7-8a59-0355d302b2bb",
  refunds:       "https://app.termly.io/policy-viewer/policy.html?policyUUID=48d0cf8f-ea7d-4020-a2d7-064cf0bbf795",
  disclaimer:    "https://app.termly.io/policy-viewer/policy.html?policyUUID=e1e48276-3fe3-4cc9-b432-f39aa46feb55",
  acceptableUse: "https://app.termly.io/policy-viewer/policy.html?policyUUID=abf4a21a-ba4e-40c4-a2bc-84302f5a2c9c",
};

function PolicyFrame({ src, title }: { src: string; title: string }) {
  return (
    <iframe
      title={title}
      src={src}
      style={{ width: "100%", height: "900px", border: "1.5px solid rgba(26,18,0,0.08)", borderRadius: 16, background: "transparent" }}
    />
  );
}

export default function LegalPage() {
  return (
    <main className="min-h-dvh" style={{ background: "var(--warm-white)" }}>
      <div className="mx-auto w-full max-w-3xl px-6 pt-12 pb-16">
        <Link href="/">
          <button type="button" className="rounded-full px-4 py-2 border mb-8 cursor-pointer text-[10px] font-bold tracking-[0.15em] uppercase" style={{ fontFamily: "'DM Mono', monospace", borderColor: "rgba(26,18,0,0.12)", color: "var(--mist)", background: "transparent" }}>
            ← Home
          </button>
        </Link>

        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "48px", letterSpacing: "0.02em", lineHeight: "0.9", color: "var(--ink)", marginBottom: "12px" }}>Legal</h1>

        <p className="mb-10 text-[13px] font-semibold" style={{ fontFamily: "'Barlow Condensed', sans-serif", color: "var(--mist)" }}>
          Jump to:{" "}
          {[
            { href: "#privacy", label: "Privacy" },
            { href: "#cookies", label: "Cookies" },
            { href: "#terms", label: "Terms" },
            { href: "#refunds", label: "Refunds" },
            { href: "#disclaimer", label: "Disclaimer" },
            { href: "#acceptable-use", label: "Acceptable Use" },
          ].map(({ href, label }, i) => (
            <span key={href}>
              {i > 0 && <span style={{ color: "rgba(26,18,0,0.2)", margin: "0 6px" }}>·</span>}
              <Link href={href} className="underline underline-offset-2" style={{ color: "var(--orange)" }}>{label}</Link>
            </span>
          ))}
        </p>

        {[
          { id: "privacy",       title: "Privacy Policy",       src: POLICY_URLS.privacy       },
          { id: "cookies",       title: "Cookie Policy",        src: POLICY_URLS.cookies       },
          { id: "terms",         title: "Terms & Conditions",   src: POLICY_URLS.terms         },
          { id: "refunds",       title: "Return / Refund Policy", src: POLICY_URLS.refunds     },
          { id: "disclaimer",    title: "Disclaimer",           src: POLICY_URLS.disclaimer    },
          { id: "acceptable-use", title: "Acceptable Use Policy", src: POLICY_URLS.acceptableUse },
        ].map(({ id, title, src }) => (
          <section key={id} id={id} className="mt-10 scroll-mt-24">
            <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: "24px", letterSpacing: "0.03em", color: "var(--ink)", marginBottom: "10px" }}>{title}</h2>
            <PolicyFrame src={src} title={title} />
          </section>
        ))}
      </div>
    </main>
  );
}
