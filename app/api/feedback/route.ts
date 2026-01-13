import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);

    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message) {
      return NextResponse.json(
        { message: "Feedback message is required." },
        { status: 400 }
      );
    }

    // Step 21: session tracking (optional fields, safe if missing)
    const sessionId =
      typeof body?.sessionId === "string" ? body.sessionId.trim() : null;

    const sessionStartedAt =
      typeof body?.sessionStartedAt === "string"
        ? body.sessionStartedAt.trim()
        : null;

    const path = typeof body?.path === "string" ? body.path.trim() : null;

    const { error } = await supabase.from("feedback").insert([
      {
        message,
        user_agent: req.headers.get("user-agent"),
        session_id: sessionId || null,
        session_started_at: sessionStartedAt || null, // requires timestamptz column
        path: path || null,
      },
    ]);

    if (error) {
      console.error("Supabase insert error:", error);

      // Friendly hint if columns aren't added yet
      const msg =
        (error as any)?.message?.includes("session_id") ||
        (error as any)?.message?.includes("session_started_at") ||
        (error as any)?.message?.includes("path")
          ? "Database schema missing session columns (session_id/session_started_at/path)."
          : "Database error";

      return NextResponse.json({ message: msg }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Feedback POST error:", err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
