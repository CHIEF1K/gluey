import type { ScheduleEvent } from "./sportsbite/types.ts";

export type SearchFixture = Pick<ScheduleEvent, "title" | "slug" | "sport" | "status" | "timestamp"> & {
  tournament: string | null;
  home: string | null;
  away: string | null;
};

export function searchIndex(events: ScheduleEvent[]): SearchFixture[] {
  return [...events].sort((a, b) => a.timestamp - b.timestamp).map((event) => ({
    title: event.title, slug: event.slug, sport: event.sport, timestamp: event.timestamp,
    status: event.status, tournament: event.tournament?.name ?? null,
    home: event.teams?.home?.name ?? null, away: event.teams?.away?.name ?? null,
  }));
}

function normalize(value: string) {
  return value.normalize("NFKD").replace(/\p{Mark}/gu, "").toLowerCase();
}

export function searchFixtures(events: SearchFixture[], query: string) {
  const terms = normalize(query).trim().split(/\s+/u).filter(Boolean);
  if (!terms.length) return [];
  return events.filter((event) => {
    const haystack = normalize([event.title, event.tournament, event.home, event.away].join(" "));
    return terms.every((term) => haystack.includes(term));
  });
}
