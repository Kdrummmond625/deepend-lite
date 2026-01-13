export type CategoryId =
  | "ask_assume"
  | "guard_give"
  | "keep_release"
  | "push_pull"
  | "past_present"
  | "press_accept";

// these are the exact strings currently in your Supabase `cards.category`
export type DbCategory =
  | "ask_assume"
  | "guard_give"
  | "keep_release"
  | "push_pull"
  | "past_present"
  | "press_accept";

export const CATEGORY_TO_DB: Record<CategoryId, DbCategory> = {
  ask_assume: "ask_assume",
  guard_give: "guard_give",
  keep_release: "keep_release",
  push_pull: "push_pull",
  past_present: "past_present",
  press_accept: "press_accept",
};

export const CATEGORY_LABEL: Record<CategoryId, string> = {
  ask_assume: "Ask or Assume",
  guard_give: "Guard or Give",
  keep_release: "Keep or Release",
  push_pull: "Push or Pull",
  past_present: "Past or Present",
  press_accept: "Press or Accept",
};

export type Card = {
  // uuid row id in Supabase
  id: string;
  // your original numeric card id (102, 103...)
  sourceId: number | null;
  category: CategoryId;
  prompt: string;
};

// client-safe helper (calls your server API)
export async function fetchRandomCard(category: CategoryId): Promise<Card> {
  const res = await fetch(`/api/cards/random?category=${encodeURIComponent(category)}`, {
    method: "GET",
    cache: "no-store",
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.message ?? "Failed to fetch card");
  }

  return json.card as Card;
}
