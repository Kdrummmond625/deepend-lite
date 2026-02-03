// src/lib/telemetry.ts

const SESSION_KEY = "deependLite.sessionId";
const STARTED_KEY = "deependLite.sessionStartedAt";

// total cards seen across all decks
const CARDS_TOTAL_KEY = "deependLite.cardsSeenTotal";

// per-deck cards seen map (json)
const CARDS_BY_DECK_KEY = "deependLite.cardsSeenByDeck";

function safeParseJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Ensures session_id + started_at exist (uses your existing keys).
 * Returns nulls if called server-side.
 */
export function getSessionMeta() {
  if (typeof window === "undefined") {
    return { sessionId: null as string | null, startedAt: null as string | null };
  }
  const sessionId = localStorage.getItem(SESSION_KEY);
  const startedAt = localStorage.getItem(STARTED_KEY);
  return { sessionId, startedAt };
}

/**
 * Increment counts when a card is shown to the user.
 * Call this ONLY after a card fetch succeeds.
 */
export function recordCardSeen(category: string) {
  if (typeof window === "undefined") return;

  // total
  const totalRaw = localStorage.getItem(CARDS_TOTAL_KEY);
  const total = Number(totalRaw ?? "0");
  localStorage.setItem(CARDS_TOTAL_KEY, String(Number.isFinite(total) ? total + 1 : 1));

  // by deck
  const byDeck = safeParseJSON<Record<string, number>>(
    localStorage.getItem(CARDS_BY_DECK_KEY),
    {}
  );
  byDeck[category] = (byDeck[category] ?? 0) + 1;
  localStorage.setItem(CARDS_BY_DECK_KEY, JSON.stringify(byDeck));
}

/**
 * Read current counters (for end page UI).
 */
export function readTelemetry() {
  if (typeof window === "undefined") {
    return { cardsSeenTotal: 0, cardsSeenByDeck: {} as Record<string, number> };
  }

  const total = Number(localStorage.getItem(CARDS_TOTAL_KEY) ?? "0");
  const byDeck = safeParseJSON<Record<string, number>>(
    localStorage.getItem(CARDS_BY_DECK_KEY),
    {}
  );

  return {
    cardsSeenTotal: Number.isFinite(total) ? total : 0,
    cardsSeenByDeck: byDeck,
  };
}
