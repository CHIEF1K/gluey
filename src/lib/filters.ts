import type { ScheduleEvent, ScheduleStatus } from "./sportsbite/types.ts";

export type Query = Record<string, string | string[] | undefined>;

export interface Filters {
  date: string;
  zone: string;
  page: number;
  sport: string;
  status: ScheduleStatus | "all";
}

function single(value: Query[string]) {
  return typeof value === "string" ? value : "";
}

function validZone(zone: string) {
  try {
    return new Intl.DateTimeFormat("en", { timeZone: zone || "UTC" }).resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

export function readFilters(query: Query): Filters {
  const date = single(query.date);
  const status = single(query.status);
  const page = Number(single(query.page));
  const sport = single(query.sport);
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(date) : NaN;
  return {
    date: Number.isFinite(parsed) && new Date(parsed).toISOString().slice(0, 10) === date ? date : "",
    zone: validZone(single(query.zone)),
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    sport: /^[a-z0-9-]{1,80}$/.test(sport) ? sport : "",
    status: status === "live" || status === "upcoming" ? status : "all",
  };
}

function localDateFormatter(zone: string) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
}

export function eventLocalDate(timestamp: number, zone: string, formatter = localDateFormatter(zone)) {
  const parts = formatter.formatToParts(timestamp);
  return ["year", "month", "day"].map((key) => parts.find((part) => part.type === key)?.value).join("-");
}

export function filterEvents(events: ScheduleEvent[], filters: Filters) {
  const formatter = localDateFormatter(filters.zone);
  return events.filter((event) =>
    (!filters.sport || event.sport === filters.sport)
    && (filters.status === "all" || event.status === filters.status)
    && (!filters.date || eventLocalDate(event.timestamp, filters.zone, formatter) === filters.date));
}

export function paginate<T>(items: T[], requested: number) {
  const size = 12;
  const pages = Math.max(1, Math.ceil(items.length / size));
  const page = Math.max(1, Math.min(pages, requested));
  return { page, pages, items: items.slice((page - 1) * size, page * size) };
}

export function scheduleHref(filters: Filters, change: Partial<Filters> = {}) {
  const next = { ...filters, ...change };
  const query = new URLSearchParams();
  if (next.sport) query.set("sport", next.sport);
  if (next.status !== "all") query.set("status", next.status);
  if (next.date) {
    query.set("date", next.date);
    query.set("zone", next.zone);
  }
  if (next.page > 1) query.set("page", String(next.page));
  return query.size ? `/schedule?${query}` : "/schedule";
}
