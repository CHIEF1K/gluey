import type { ScheduleEvent } from "./sportsbite/types.ts";

export const PLAYER_WINDOW_MS = 30 * 60 * 1000;

export type PlayerFixture = Pick<ScheduleEvent, "timestamp" | "embed_url" | "streams">;

export function playerUrl(event: PlayerFixture, server: string) {
  return event.streams.find((stream) => stream.id === server)?.embed_url ?? event.embed_url;
}

export function playerState(event: PlayerFixture, now: number | null, server: string) {
  if (now === null) return "loading";
  if (event.timestamp - now > PLAYER_WINDOW_MS) return "early";
  return playerUrl(event, server) ? "ready" : "unassigned";
}
