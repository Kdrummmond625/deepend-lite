// src/lib/session.ts
const SESSION_KEY = "deependLite.sessionId";
const STARTED_KEY = "deependLite.sessionStartedAt";

/**
 * Creates a stable session id for this device/play session.
 * Guarantees the id is a UUID (required because your DB function uses uuid).
 */
export function getOrCreateSession() {
  // Server-safe: return null (do not use this id server-side)
  if (typeof window === "undefined") {
    return { sessionId: null as string | null, startedAt: null as string | null };
  }

  let sessionId = localStorage.getItem(SESSION_KEY);
  let startedAt = localStorage.getItem(STARTED_KEY);

  // Ensure we always store a UUID string
  if (!sessionId || !isUuid(sessionId)) {
    sessionId = safeUuid();
    localStorage.setItem(SESSION_KEY, sessionId);
  }

  if (!startedAt) {
    startedAt = new Date().toISOString();
    localStorage.setItem(STARTED_KEY, startedAt);
  }

  return { sessionId, startedAt };
}

function safeUuid(): string {
  // Use the real global crypto
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  const bytes = new Uint8Array(16);
  globalThis.crypto?.getRandomValues(bytes);

  // If getRandomValues isn't available for any reason, fill with Math.random
  if (!bytes.some((b) => b !== 0)) {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(
    16,
    20
  )}-${hex.slice(20)}`;
}



function isUuid(value: string): boolean {
  // Accept v1–v5 UUID formats
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value
  );
}

const RUN_STARTED_KEY = "deependLite.runStartedAt";
const CARDS_SEEN_KEY = "deependLite.cardsSeen";

export function startRun() {
  if (typeof window === "undefined") return;
  localStorage.setItem(RUN_STARTED_KEY, String(Date.now()));
  localStorage.setItem(CARDS_SEEN_KEY, "0");
}

export function getRunStats() {
  if (typeof window === "undefined") {
    return { runStartedAt: null as number | null, cardsSeen: 0 };
  }
  const runStartedAtRaw = localStorage.getItem(RUN_STARTED_KEY);
  const cardsSeenRaw = localStorage.getItem(CARDS_SEEN_KEY);

  const runStartedAt = runStartedAtRaw ? Number(runStartedAtRaw) : null;
  const cardsSeen = cardsSeenRaw ? Number(cardsSeenRaw) : 0;

  return {
    runStartedAt: Number.isFinite(runStartedAt as number) ? runStartedAt : null,
    cardsSeen: Number.isFinite(cardsSeen) ? cardsSeen : 0,
  };
}

export function incrementCardsSeen() {
  if (typeof window === "undefined") return;
  const current = Number(localStorage.getItem(CARDS_SEEN_KEY) || "0");
  localStorage.setItem(CARDS_SEEN_KEY, String((Number.isFinite(current) ? current : 0) + 1));
}

export function clearRunStats() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(RUN_STARTED_KEY);
  localStorage.removeItem(CARDS_SEEN_KEY);
}
