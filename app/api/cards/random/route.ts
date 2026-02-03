import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { CATEGORY_LABEL, type CategoryId } from "@/lib/cards";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

function isCategoryId(value: string): value is CategoryId {
  return value in CATEGORY_LABEL;
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const raw = url.searchParams.get("category") ?? "";
  const session_id = url.searchParams.get("session_id") ?? "";

  if (!raw || !isCategoryId(raw)) {
    return NextResponse.json({ message: "Invalid category." }, { status: 400 });
  }

  if (!session_id || !isUuid(session_id)) {
    return NextResponse.json({ message: "Missing/invalid session_id." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("draw_card", {
    p_cat: raw,
    p_session_id: session_id,
  });

  if (error) {
    console.error("[draw_card] error", { raw, session_id, error });
    return NextResponse.json(
      { message: "Database error", detail: error.message },
      { status: 500 }
    );
  }

  const card = Array.isArray(data) ? data[0] : data;

  // ✅ IMPORTANT: no card returned
  if (!card) {
    console.error("[draw_card] returned no card", { raw, session_id, data });
    return NextResponse.json(
      { message: `No card returned for category=${raw}` },
      { status: 404 }
    );
  }

  // normalize field name if your RPC returns card_category
  if (card?.card_category && !card.category) {
    card.category = card.card_category;
    delete card.card_category;
  }

  return NextResponse.json({ ok: true, card }, { status: 200 });
}
