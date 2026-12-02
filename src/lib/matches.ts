import type { ScheduleEvent, ScheduleView } from "./sportsbite/types.ts";

export type MatchResolution =
  | { state: "found"; event: ScheduleEvent }
  | { state: "missing" | "unavailable" };

export function resolveMatch(schedule: ScheduleView, slug: string): MatchResolution {
  const fixtures = schedule.events.filter((event) => event.slug === slug);
  const live = fixtures.filter((event) => event.status === "live").sort((a, b) => b.timestamp - a.timestamp)[0];
  const event = live ?? fixtures.sort((a, b) => a.timestamp - b.timestamp)[0];
  if (event) return { state: "found", event };
  return { state: schedule.state === "fresh" ? "missing" : "unavailable" };
}
