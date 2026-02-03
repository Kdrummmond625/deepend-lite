// src/lib/access.ts

/**
 * Access control for Deep End (Lite)
 * Single source of truth for which decks are free vs paid.
 *
 * IMPORTANT:
 * - Keep this file logic-only (no window, no localStorage).
 * - All UI + routing should reference this file.
 */

// Deck IDs must match route params exactly
export const ALL_DECKS = [
  "ask_assume",
  "guard_give",
  "keep_release",
  "push_pull",
  "past_present",
  "press_accept",
] as const;

export type DeckId = (typeof ALL_DECKS)[number];

/**
 * Free-to-play decks
 * Lock this intentionally — changing this changes the business model.
 */
export const FREE_DECKS: DeckId[] = ["ask_assume"];

/**
 * Paid-only decks (derived, not manually maintained)
 */
export const PAID_DECKS: DeckId[] = ALL_DECKS.filter(
  (d) => !FREE_DECKS.includes(d)
);

/**
 * Returns true if a deck is free
 */
export function isFreeDeck(deck: string): deck is DeckId {
  return FREE_DECKS.includes(deck as DeckId);
}

/**
 * Returns true if a deck requires payment
 */
export function requiresPaidAccess(deck: string): boolean {
  return !isFreeDeck(deck);
}

/**
 * Future-proofing:
 * Central place to check access once Stripe + Supabase entitlements exist.
 * For now: free = ask_assume only.
 */
export function canAccessDeck(
  deck: string,
  opts?: {
    hasFullAccess?: boolean;
  }
): boolean {
  if (isFreeDeck(deck)) return true;
  if (opts?.hasFullAccess) return true;
  return false;
}
