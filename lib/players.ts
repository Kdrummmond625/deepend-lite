/**
 * lib/players.ts
 * Player state — stored in localStorage, persists across deck switches.
 * Cleared when the user hits "End Game".
 */

const PLAYERS_KEY = "deependLite.players";
const ACTIVE_KEY  = "deependLite.activePlayer";

export type Player = { id: string; name: string };

function safe(): boolean {
  return typeof window !== "undefined";
}

// ── Read ──────────────────────────────────────────────────────────────────────

export function getPlayers(): Player[] {
  if (!safe()) return [];
  try {
    const raw = localStorage.getItem(PLAYERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is Player =>
        p && typeof p.id === "string" && typeof p.name === "string" && p.name.trim().length > 0
    );
  } catch {
    return [];
  }
}

export function getActiveIndex(): number {
  if (!safe()) return 0;
  const raw = localStorage.getItem(ACTIVE_KEY);
  const n = parseInt(raw ?? "0", 10);
  return isNaN(n) ? 0 : n;
}

export function getActivePlayer(): Player | null {
  const players = getPlayers();
  if (players.length === 0) return null;
  const idx = getActiveIndex() % players.length;
  return players[idx] ?? null;
}

// ── Write ─────────────────────────────────────────────────────────────────────

export function setPlayers(players: Player[]): void {
  if (!safe()) return;
  localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
  localStorage.setItem(ACTIVE_KEY, "0");
}

export function advancePlayer(): void {
  if (!safe()) return;
  const players = getPlayers();
  if (players.length === 0) return;
  const next = (getActiveIndex() + 1) % players.length;
  localStorage.setItem(ACTIVE_KEY, String(next));
}

export function clearPlayers(): void {
  if (!safe()) return;
  localStorage.removeItem(PLAYERS_KEY);
  localStorage.removeItem(ACTIVE_KEY);
}

// ── Helpers ───────────────────────────────────────────────────────────────────

export function makePlayer(name: string): Player {
  return {
    id: crypto.randomUUID?.() ?? Math.random().toString(36).slice(2),
    name: name.trim(),
  };
}
