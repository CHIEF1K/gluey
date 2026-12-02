import type { NamedEntity, ScheduleEvent, ScheduleResponse, ScheduleStream } from "./types.ts";

export const PAGE_SIZE = 100;
export const MAX_PAGE = 10_000;
const ENDPOINT = "https://sportsbite.org/api/schedule";

export type FeedFailure = "bad-query" | "rate-limited" | "unavailable" | "invalid-response" | "network";
export type Fetcher = typeof fetch;

export class FeedError extends Error {
  constructor(publicCode: FeedFailure, retryAt?: number) {
    super(publicCode);
    this.code = publicCode;
    this.retryAt = retryAt;
  }

  readonly code: FeedFailure;
  readonly retryAt?: number;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function httpsUrl(value: unknown): value is string {
  if (!text(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

function entity(value: unknown): value is NamedEntity | null {
  return value === null || (record(value) && typeof value.name === "string" && (value.logo === null || httpsUrl(value.logo)));
}

function stream(value: unknown): value is ScheduleStream {
  return record(value) && text(value.id) && text(value.name) && httpsUrl(value.embed_url)
    && (value.quality == null || typeof value.quality === "string")
    && (value.language == null || typeof value.language === "string");
}

function event(value: unknown): value is ScheduleEvent {
  return record(value) && text(value.id) && text(value.slug) && text(value.title) && text(value.sport)
    && entity(value.tournament) && (value.teams === null
      || (record(value.teams) && entity(value.teams.home) && entity(value.teams.away)))
    && text(value.starts_at) && typeof value.timestamp === "number" && Number.isFinite(value.timestamp)
    && Date.parse(value.starts_at) === value.timestamp && text(value.date) && text(value.kickoff_time)
    && (value.status === "upcoming" || value.status === "live")
    && (value.embed_url === null || httpsUrl(value.embed_url))
    && Array.isArray(value.streams) && value.streams.every(stream)
    && (value.watch_url === null || httpsUrl(value.watch_url));
}

function count(value: unknown, max = Number.MAX_SAFE_INTEGER): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= max;
}

function isPage(value: unknown, page: number): value is ScheduleResponse {
  if (!record(value) || value.version !== "1" || value.timezone !== "UTC" || !record(value.pagination)) return false;
  const p = value.pagination;
  return p.page === page && p.limit === PAGE_SIZE && count(p.total) && count(p.pages, MAX_PAGE)
    && Array.isArray(value.events) && value.events.length <= PAGE_SIZE && value.events.every(event);
}

export function retryDeadline(value: string | null, now: number): number | undefined {
  if (value === null) return undefined;
  if (/^\d+$/.test(value)) {
    const seconds = Number(value);
    return Number.isSafeInteger(seconds * 1000 + now) ? now + seconds * 1000 : undefined;
  }
  const date = Date.parse(value);
  return Number.isFinite(date) ? Math.max(now, date) : undefined;
}

export interface CachedPage {
  etag: string | null;
  body: ScheduleResponse;
}

export async function fetchSchedulePage(
  page: number, previous: CachedPage | undefined, fetcher: Fetcher, now: () => number,
): Promise<{ page: CachedPage; limitedUntil?: number }> {
  const url = new URL(ENDPOINT);
  url.search = new URLSearchParams({ status: "all", page: String(page), limit: String(PAGE_SIZE) }).toString();
  const headers = new Headers({ Accept: "application/json" });
  if (previous?.etag) headers.set("If-None-Match", previous.etag);

  let response: Response;
  try {
    response = await fetcher(url, { headers, signal: AbortSignal.timeout(10_000), redirect: "error" });
  } catch {
    throw new FeedError("network");
  }

  const etag = response.headers.get("ETag");
  const resetAt = retryDeadline(response.headers.get("RateLimit-Reset"), now());
  const limitedUntil = response.headers.get("RateLimit-Remaining") === "0" ? resetAt ?? now() + 60_000 : undefined;
  if (response.status === 304 && previous) {
    return { page: { body: previous.body, etag: etag ?? previous.etag }, limitedUntil };
  }
  if (response.status === 400) throw new FeedError("bad-query");
  if (response.status === 429) {
    throw new FeedError("rate-limited", retryDeadline(response.headers.get("Retry-After"), now()) ?? resetAt);
  }
  if (response.status === 503) throw new FeedError("unavailable");
  if (response.status !== 200) throw new FeedError("invalid-response");

  const body: unknown = await response.json().catch(() => null);
  if (!isPage(body, page)) throw new FeedError("invalid-response");
  return { page: { etag, body }, limitedUntil };
}
