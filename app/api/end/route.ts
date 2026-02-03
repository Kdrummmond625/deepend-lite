// app/api/end/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ ok: false, message: "Missing body" }, { status: 400 });
  }

  // Next cookies store (for reading auth cookies if present)
  const store = await cookies();

  const res = NextResponse.json({ ok: true });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return store.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            res.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // Optional user (may be null for Lite)
  const { data: authData, error: authErr } = await supabase.auth.getUser();
  const userId = authData?.user?.id ?? null;

  // Normalize fields
  const startedAt =
    body?.sessionStartedAt ? new Date(body.sessionStartedAt).toISOString() : null;
  const endedAt =
    body?.endedAt ? new Date(body.endedAt).toISOString() : new Date().toISOString();

  const sessionId = body?.sessionId ?? null;

  const durationMs =
    Number.isFinite(body?.durationMs) ? Math.floor(Number(body.durationMs)) : null;

  const cardsSeenTotal =
    Number.isFinite(body?.cardsSeenTotal) ? Math.floor(Number(body.cardsSeenTotal)) : 0;

  const favoriteDeck = typeof body?.favoriteDeck === "string" ? body.favoriteDeck : null;
  const dynamicMode = typeof body?.dynamicMode === "string" ? body.dynamicMode : null;

  // IMPORTANT: columns here must match your table exactly
  const { error: insertErr } = await supabase.from("session_ends").insert({
    user_id: userId,              // keep nullable in DB
    session_id: sessionId,        // uuid or text depending on your schema
    started_at: startedAt,        // timestamptz nullable
    ended_at: endedAt,            // timestamptz not null
    duration_ms: durationMs,      // bigint nullable
    cards_seen_total: cardsSeenTotal, // int not null default 0
    favorite_deck: favoriteDeck,
    dynamic_mode: dynamicMode,
  });

  if (insertErr) {
    return NextResponse.json(
      {
        ok: false,
        message: "DB insert failed",
        detail: insertErr.message,
        authError: authErr?.message ?? null,
      },
      { status: 500 }
    );
  }

  return res;
}
