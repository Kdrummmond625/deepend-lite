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

export async function GET(req: Request) {
  const url = new URL(req.url);
  const raw = url.searchParams.get("category") ?? "";

  if (!raw || !isCategoryId(raw)) {
    return NextResponse.json({ message: "Invalid category." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("random_card", {
    cat: raw,
  });

  if (error) {
    console.error("random_card RPC error:", error);
    return NextResponse.json({ message: "Database error" }, { status: 500 });
  }

  const card = Array.isArray(data) ? data[0] : data;
  if (!card) {
    return NextResponse.json({ message: "No cards found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, card });
}
