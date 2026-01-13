// src/lib/session.ts
const SESSION_KEY = "deependLite.sessionId";
const STARTED_KEY = "deependLite.sessionStartedAt";

/**
 * Creates a stable session id for this device/play session.
 * You can decide later when to rotate it (per day, per "Start", etc.).
 */
export function getOrCreateSession() {
  if (typeof window === "undefined") {
    return { sessionId: "server", startedAt: null as string | null };
  }

  let sessionId = localStorage.getItem(SESSION_KEY);
  let startedAt = localStorage.getItem(STARTED_KEY);

  if (!sessionId) {
    sessionId =
      (globalThis.crypto && "randomUUID" in globalThis.crypto
        ? globalThis.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

    localStorage.setItem(SESSION_KEY, sessionId);
  }

  if (!startedAt) {
    startedAt = new Date().toISOString();
    localStorage.setItem(STARTED_KEY, startedAt);
  }

  return { sessionId, startedAt };
}

/** Optional: call this when you want a “fresh run” session. */
export function resetSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(STARTED_KEY);
}
