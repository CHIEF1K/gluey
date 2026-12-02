import type { ScheduleEvent } from "./sportsbite/types.ts";

export function sportLabel(sport: string) {
  return sport.split("-").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
}

export function matchHref(slug: string) {
  return `/match/${encodeURIComponent(slug)}`;
}

export function lineup(event: ScheduleEvent) {
  const home = event.teams?.home;
  const away = event.teams?.away;
  return [home?.name.trim() ? home : null, away?.name.trim() ? away : null] as const;
}

export function byKickoff(a: ScheduleEvent, b: ScheduleEvent) {
  return a.timestamp - b.timestamp;
}
