import { playerState, playerUrl } from "./player.ts";
import type { PlayerFixture } from "./player.ts";
import { retryDeadline } from "./sportsbite/client.ts";

export type PlayerCheck = "ready" | "removed" | "early" | "unassigned" | "unknown";

export function createPlayerLimits() {
  return { requests: [] as number[], pauseUntil: 0,
    cached: new Map<string, { expiresAt: number; result: Promise<PlayerCheck> }>() };
}

export const playerLimits = createPlayerLimits();

export async function checkPlayer(
  event: PlayerFixture, server: string, now: number, limits = playerLimits, fetcher = fetch,
): Promise<PlayerCheck> {
  const state = playerState(event, now, server);
  if (state === "early" || state === "unassigned") return state;
  const value = playerUrl(event, server);
  if (!value) return "unassigned";
  const url = new URL(value);
  if (url.origin !== "https://embed.sportsbite.org" && url.origin !== "https://sportsbite.org") return "unknown";

  for (const [key, entry] of limits.cached) {
    if (entry.expiresAt <= now) limits.cached.delete(key);
  }
  const cached = limits.cached.get(value);
  if (cached) return cached.result;
  limits.requests = limits.requests.filter((time) => time > now - 60_000);
  if (limits.pauseUntil > now || limits.requests.length >= 4) return "unknown";
  limits.requests.push(now);

  async function request(): Promise<PlayerCheck> {
    try {
      const response = await fetcher(url, { method: "HEAD", redirect: "error", signal: AbortSignal.timeout(2500) });
      if (response.status === 429) limits.pauseUntil = retryDeadline(response.headers.get("Retry-After"), now) ?? now + 60_000;
      if (response.status === 404) return "removed";
      if (response.status === 425) return "early";
      return response.ok ? "ready" : "unknown";
    } catch {
      return "unknown";
    }
  }

  const result = request();
  limits.cached.set(value, { expiresAt: now + 15_000, result });
  return result;
}
