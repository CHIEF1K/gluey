import type { ScheduleEvent } from "./sportsbite/types.ts";

export function sportLabel(sport: string) {
  return sport.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

export function matchHref(slug: string) {
  return `/match/${encodeURIComponent(slug)}`;
}

export function lineup(event: ScheduleEvent) {
  return [event.teams?.home, event.teams?.away] as const;
}

export function byKickoff(a: ScheduleEvent, b: ScheduleEvent) {
  return a.timestamp - b.timestamp;
}
