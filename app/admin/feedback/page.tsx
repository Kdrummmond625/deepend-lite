// app/admin/feedback/page.tsx
import Link from "next/link";
import LogoutButton from "./LogoutButton";

type FeedbackRecord = {
  id: string;
  message: string;
  createdAt: string;
  userAgent?: string | null;
};

type ApiResponse =
  | { ok: true; count: number; data: FeedbackRecord[] }
  | { message: string };

function formatDate(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleString();
}

export default async function AdminFeedbackPage() {
  const token = process.env.ADMIN_TOKEN;

  if (!token) {
    return (
      <main style={{ padding: 24, maxWidth: 900, margin: "0 auto", fontFamily: "system-ui" }}>
        <h1>Admin · Feedback</h1>
        <p style={{ marginTop: 10 }}>
          Missing <code>ADMIN_TOKEN</code>. Add it to <code>.env.local</code> (and Vercel env vars),
          then restart.
        </p>
        <Link href="/end">
          <button style={{ marginTop: 12, padding: "10px 14px", cursor: "pointer" }}>Back</button>
        </Link>
      </main>
    );
  }

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  const res = await fetch(`${baseUrl}/api/feedback?token=${encodeURIComponent(token)}&limit=200`, {
    cache: "no-store",
  });

  const json = (await res.json()) as ApiResponse;

  if (!("ok" in json) || json.ok !== true) {
    return (
      <main style={{ padding: 24, maxWidth: 900, margin: "0 auto", fontFamily: "system-ui" }}>
        <h1>Admin · Feedback</h1>
        <p style={{ marginTop: 10 }}>
          Couldn’t load feedback. {"message" in json ? json.message : `HTTP ${res.status}`}
        </p>
        <p style={{ marginTop: 10, opacity: 0.8 }}>
          If this keeps happening, it’s usually one of:
          <br />• missing GET handler in <code>/api/feedback</code>
          <br />• proxy/middleware redirect blocking <code>/admin</code>
          <br />• RLS blocking reads (use <code>SUPABASE_SERVICE_ROLE_KEY</code> for admin GET)
        </p>
        <div style={{ marginTop: 14, display: "flex", gap: 10 }}>
          <Link href="/"><button style={{ padding: "10px 14px", cursor: "pointer" }}>Home</button></Link>
          <Link href="/end"><button style={{ padding: "10px 14px", cursor: "pointer" }}>End</button></Link>
          <LogoutButton />
        </div>
      </main>
    );
  }

  return (
    <main style={{ padding: 24, maxWidth: 900, margin: "0 auto", fontFamily: "system-ui" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 }}>
        <div>
          <h1 style={{ margin: 0 }}>Admin · Feedback</h1>
          <p style={{ marginTop: 8, opacity: 0.8 }}>
            Total: <strong>{json.count}</strong>
          </p>
        </div>

        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/"><button style={{ padding: "10px 14px", cursor: "pointer" }}>Home</button></Link>
          <Link href="/end"><button style={{ padding: "10px 14px", cursor: "pointer" }}>End Page</button></Link>
          <LogoutButton />
        </div>
      </div>

      <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
        {json.data.length === 0 ? (
          <p>No feedback yet.</p>
        ) : (
          json.data.map((r) => (
            <div
              key={r.id}
              style={{
                padding: 14,
                border: "1px solid rgba(0,0,0,0.15)",
                borderRadius: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div style={{ fontSize: 12, opacity: 0.75 }}>
                  <strong>{formatDate(r.createdAt)}</strong>
                </div>
                <div style={{ fontSize: 12, opacity: 0.6 }}>
                  id: {r.id.slice(0, 8)}
                </div>
              </div>

              <p style={{ marginTop: 10, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>
                {r.message}
              </p>

              {r.userAgent ? (
                <div style={{ marginTop: 10, fontSize: 12, opacity: 0.6 }}>
                  UA: {r.userAgent}
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>
    </main>
  );
}
