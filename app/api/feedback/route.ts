// app/api/feedback/route.ts
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

// OPTIONAL (recommended): use service role for admin reads so you don't fight RLS
const supabaseAdmin =
  process.env.SUPABASE_SERVICE_ROLE_KEY
    ? createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY)
    : supabase;

// Tunables
const MAX_PER_WINDOW = 3;
const WINDOW_MINUTES = 10;
const MIN_LEN = 3;
const MAX_LEN = 1200;

function getClientIp(req: Request) {
  const xff = req.headers.get("x-forwarded-for");
  if (!xff) return null;
  return xff.split(",")[0]?.trim() || null;
}

/** ADMIN: fetch feedback */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token") || "";

  const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "";
  if (!ADMIN_TOKEN) {
    return NextResponse.json(
      { message: "Missing ADMIN_TOKEN on server." },
      { status: 500 }
    );
  }

  if (token !== ADMIN_TOKEN) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const limit = Math.min(Number(url.searchParams.get("limit") || 100), 300);

  const { data, error } = await supabaseAdmin
    .from("feedback")
    .select("id, message, created_at, user_agent")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Admin feedback fetch error:", error);
    return NextResponse.json({ message: "Database error" }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    count: data?.length ?? 0,
    data: (data ?? []).map((r) => ({
      id: r.id,
      message: r.message,
      createdAt: r.created_at,
      userAgent: r.user_agent ?? null,
    })),
  });
}

/** PUBLIC: submit feedback */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (message.length < MIN_LEN) {
      return NextResponse.json({ message: "Write at least a couple words." }, { status: 400 });
    }
    if (message.length > MAX_LEN) {
      return NextResponse.json({ message: `Keep it under ${MAX_LEN} characters.` }, { status: 400 });
    }

    // Honeypot
    const company = typeof body?.company === "string" ? body.company.trim() : "";
    if (company) return NextResponse.json({ ok: true });

    // Session tracking (Step 21)
    const sessionId = typeof body?.sessionId === "string" ? body.sessionId.trim() : "";
    if (!sessionId) {
      return NextResponse.json({ message: "Missing session id." }, { status: 400 });
    }

    const sessionStartedAt =
      typeof body?.sessionStartedAt === "string" ? body.sessionStartedAt.trim() : null;

    const path = typeof body?.path === "string" ? body.path.trim() : null;

    // Rate limit: count recent feedback by session
    const sinceIso = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString();

    const { count, error: countErr } = await supabase
      .from("feedback")
      .select("id", { count: "exact", head: true })
      .eq("session_id", sessionId)
      .gte("created_at", sinceIso);

    if (countErr) {
      console.error("Supabase rate-limit count error:", countErr);
      return NextResponse.json({ message: "Database error" }, { status: 500 });
    }

    if ((count ?? 0) >= MAX_PER_WINDOW) {
      return NextResponse.json({ message: "Too many submissions. Try again in a bit." }, { status: 429 });
    }

    const userAgent = req.headers.get("user-agent");
    const ip = getClientIp(req);

    const { error } = await supabase.from("feedback").insert([
      {
        message,
        user_agent: userAgent,
        session_id: sessionId,
        session_started_at: sessionStartedAt || null,
        path: path || null,
        ip: ip || null, // only works if your column exists
      },
    ]);

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ message: "Database error" }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Feedback POST error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
