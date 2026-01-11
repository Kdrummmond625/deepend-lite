export type CategoryId =
  | "ask_or_assume"
  | "guard_or_give"
  | "keep_or_release"
  | "push_or_pull"
  | "past_or_present"
  | "press_or_accept";

export type Card = {
  id: string;
  category: CategoryId;
  prompt: string;
};

export const CATEGORY_LABEL: Record<CategoryId, string> = {
  ask_or_assume: "Ask or Assume",
  guard_or_give: "Guard or Give",
  keep_or_release: "Keep or Release",
  push_or_pull: "Push or Pull",
  past_or_present: "Past or Present",
  press_or_accept: "Press or Accept",
};

// Placeholder prompts (swap later with your real cards)
export const CARDS: Card[] = [
  { id: "ask_001", category: "ask_or_assume", prompt: "Ask a question you’ve been avoiding." },
  { id: "ask_002", category: "ask_or_assume", prompt: "What assumption do you make about people too fast?" },

  { id: "guard_001", category: "guard_or_give", prompt: "What do you protect, even when it costs you?" },
  { id: "guard_002", category: "guard_or_give", prompt: "What do you give too easily?" },

  { id: "keep_001", category: "keep_or_release", prompt: "What are you holding onto that’s expired?" },
  { id: "keep_002", category: "keep_or_release", prompt: "What’s one thing you should keep protecting?" },

  { id: "push_001", category: "push_or_pull", prompt: "When do you push people away without meaning to?" },
  { id: "push_002", category: "push_or_pull", prompt: "What makes you pull people closer?" },

  { id: "past_001", category: "past_or_present", prompt: "What past version of you still runs the show?" },
  { id: "past_002", category: "past_or_present", prompt: "What’s real right now that you keep ignoring?" },

  { id: "press_001", category: "press_or_accept", prompt: "What do you keep pressing when you should accept?" },
  { id: "press_002", category: "press_or_accept", prompt: "What would acceptance look like today?" },
];

export function getCardsByCategory(category: CategoryId) {
  return CARDS.filter((c) => c.category === category);
}
