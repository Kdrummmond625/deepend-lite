export const CATEGORIES = [
    "ask_assume",
    "guard_give",
    "keep_release",
    "push_pull",
    "past_present",
    "press_accept"
] as const;

export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
    ask_assume: "Ask or Assume",
    guard_give: "Guard or Give",
    keep_release: "Keep or Release",
    push_pull: "Push or Pull",
    past_present: "Past or Present",
    press_accept: "Press or Accept",
};

export type Card = {
    id: string;
    category: Category;
    text: string;
};

export type FeedbackPayload = {
  message: string;
  category?: Category;
  cardId?: string;
};

// Optional helper: runtime safety when reading query params
export function isCategory(value: string | null): value is Category {
  return !!value && (CATEGORIES as readonly string[]).includes(value);
}