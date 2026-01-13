import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // IMPORTANT: server-only
);

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token") ?? "";

    if (!ADMIN_TOKEN || token !== ADMIN_TOKEN) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const limitRaw = url.searchParams.get("limit") ?? "200";
    const limit = Math.min(Math.max(parseInt(limitRaw, 10) || 200, 1), 500);

    const { data, error } = await supabaseAdmin
      .from("feedback")
      .select("id, message, created_at, user_agent, session_id, session_started_at, path, ip")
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
        userAgent: r.user_agent,
        sessionId: r.session_id,
        path: r.path,
        ip: r.ip,
      })),
    });
  } catch (err) {
    console.error("Admin feedback GET error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
