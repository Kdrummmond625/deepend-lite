// app/legal/page.tsx

import Link from "next/link";

const POLICY_URLS = {
  privacy: "https://app.termly.io/policy-viewer/policy.html?policyUUID=90e4c604-f2ee-4d44-b5b3-6d1f66b86c1c",
  cookies: "https://app.termly.io/policy-viewer/policy.html?policyUUID=d2c11acf-422e-49fe-a4ed-5a90b7d37fc2",
  terms: "https://app.termly.io/policy-viewer/policy.html?policyUUID=c6fb3fc1-095a-46a7-8a59-0355d302b2bb",
  refunds: "https://app.termly.io/policy-viewer/policy.html?policyUUID=48d0cf8f-ea7d-4020-a2d7-064cf0bbf795",
  disclaimer: "https://app.termly.io/policy-viewer/policy.html?policyUUID=e1e48276-3fe3-4cc9-b432-f39aa46feb55",
  acceptableUse: "https://app.termly.io/policy-viewer/policy.html?policyUUID=abf4a21a-ba4e-40c4-a2bc-84302f5a2c9c",
};

function PolicyFrame({ src, title }: { src: string; title: string }) {
  return (
    <iframe
      title={title}
      src={src}
      style={{
        width: "100%",
        height: "900px",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 16,
        background: "transparent",
      }}
    />
  );
}

export default function LegalPage() {
  return (
    <main className="min-h-dvh bg-[#14302a] text-[#f3e3c3]">
      <div className="mx-auto w-full max-w-3xl px-4 pt-14 pb-16">
        <h1 className="font-serif text-[34px] leading-[1.05]">Legal</h1>

        <p className="mt-2 text-[14px] text-[#f3e3c3]/75">
          Jump to:{" "}
          <Link className="underline" href="#privacy">
            Privacy
          </Link>{" "}
          ·{" "}
          <Link className="underline" href="#cookies">
            Cookies
          </Link>{" "}
          ·{" "}
          <Link className="underline" href="#terms">
            Terms
          </Link>{" "}
          ·{" "}
          <Link className="underline" href="#refunds">
            Refunds
          </Link>{" "}
          ·{" "}
          <Link className="underline" href="#disclaimer">
            Disclaimer
          </Link>{" "}
          ·{" "}
          <Link className="underline" href="#acceptable-use">
            Acceptable Use
          </Link>
        </p>

        <section id="privacy" className="mt-10 scroll-mt-24">
          <h2 className="text-[18px] font-semibold">Privacy Policy</h2>
          <div className="mt-3">
            <PolicyFrame src={POLICY_URLS.privacy} title="Privacy Policy" />
          </div>
        </section>

        <section id="cookies" className="mt-12 scroll-mt-24">
          <h2 className="text-[18px] font-semibold">Cookie Policy</h2>
          <div className="mt-3">
            <PolicyFrame src={POLICY_URLS.cookies} title="Cookie Policy" />
          </div>
        </section>

        <section id="terms" className="mt-12 scroll-mt-24">
          <h2 className="text-[18px] font-semibold">Terms &amp; Conditions</h2>
          <div className="mt-3">
            <PolicyFrame src={POLICY_URLS.terms} title="Terms and Conditions" />
          </div>
        </section>

        <section id="refunds" className="mt-12 scroll-mt-24">
          <h2 className="text-[18px] font-semibold">Return / Refund Policy</h2>
          <div className="mt-3">
            <PolicyFrame src={POLICY_URLS.refunds} title="Return / Refund Policy" />
          </div>
        </section>

        <section id="disclaimer" className="mt-12 scroll-mt-24">
          <h2 className="text-[18px] font-semibold">Disclaimer</h2>
          <div className="mt-3">
            <PolicyFrame src={POLICY_URLS.disclaimer} title="Disclaimer" />
          </div>
        </section>

        <section id="acceptable-use" className="mt-12 scroll-mt-24">
          <h2 className="text-[18px] font-semibold">Acceptable Use Policy</h2>
          <div className="mt-3">
            <PolicyFrame src={POLICY_URLS.acceptableUse} title="Acceptable Use Policy" />
          </div>
        </section>
      </div>
    </main>
  );
}
