import { FeedError, fetchSchedulePage } from "./client.ts";
import type { CachedPage, FeedFailure, Fetcher } from "./client.ts";
import type { ScheduleEvent, ScheduleView } from "./types.ts";

export const POLL_MS = 60_000;
const STALE_MS = POLL_MS + 15_000;

export interface Snapshot {
  checkedAt: number;
  events: ScheduleEvent[];
}

export interface CacheState {
  snapshot: Snapshot | null;
  pages: CachedPage[];
  staged: CachedPage[];
  requests: number[];
  failures: number;
  failure: FeedFailure | null;
  nextAt: number | null;
}

export function emptyState(): CacheState {
  return { snapshot: null, pages: [], staged: [], requests: [], failures: 0, failure: null, nextAt: 0 };
}

interface RefreshOptions {
  fetcher?: Fetcher;
  now?: () => number;
  random?: () => number;
  checkpoint?: (state: CacheState) => Promise<void>;
}

export async function refreshSchedule(state: CacheState, {
  fetcher = fetch, now = Date.now, random = Math.random, checkpoint,
}: RefreshOptions = {}): Promise<CacheState> {
  if (state.nextAt === null || now() < state.nextAt) return state;

  const staged = [...state.staged];
  let requests = [...state.requests];
  let nextAt = now() + POLL_MS;
  let limitedUntil = 0;
  let pageCount = staged[0]?.body.pagination.pages ?? 1;

  try {
    for (let number = staged.length + 1; number <= pageCount; number += 1) {
      const requestedAt = now();
      requests = requests.filter((time) => time > requestedAt - POLL_MS);
      // Leave headroom on the observed shared 60-request window.
      if (requests.length >= 55) throw new FeedError("rate-limited", requests[0] + POLL_MS);
      requests.push(requestedAt);
      await checkpoint?.({ ...state, requests, staged: [...staged] });
      const result = await fetchSchedulePage(number, state.pages[number - 1], fetcher, now);
      staged.push(result.page);
      if (number === 1) pageCount = result.page.body.pagination.pages;
      else if (result.page.body.pagination.pages !== pageCount) throw new FeedError("invalid-response");
      limitedUntil = result.limitedUntil ?? 0;
      if (limitedUntil && number < pageCount) throw new FeedError("rate-limited", limitedUntil);
    }

    const events = new Map<string, ScheduleEvent>();
    for (const page of staged) {
      for (const item of page.body.events) events.set(item.id, item);
    }
    nextAt = Math.max(nextAt, limitedUntil);
    return { snapshot: { events: [...events.values()], checkedAt: now() }, pages: staged, staged: [], requests, failures: 0, failure: null, nextAt };
  } catch (error) {
    if (!(error instanceof FeedError)) throw error;
    const failedAt = now();
    const failures = error.code === state.failure ? state.failures + 1 : 1;
    const backoff = Math.min(15_000 * 2 ** (failures - 1), 300_000);
    const retryAt = error.code === "rate-limited"
      ? Math.max(error.retryAt ?? failedAt + POLL_MS, failedAt + backoff) + Math.floor(random() * 1000)
      : failedAt + (error.code === "unavailable" ? 15_000 : POLL_MS);
    return {
      ...state, requests, failures, failure: error.code,
      staged: error.code === "rate-limited" ? staged : [],
      nextAt: error.code === "bad-query" ? null : retryAt,
    };
  }
}

export function scheduleView(cache: CacheState, now = Date.now()): ScheduleView {
  if (!cache.snapshot) return { state: "unavailable", events: [], checkedAt: null };
  return {
    state: cache.failure || now - cache.snapshot.checkedAt > STALE_MS ? "stale" : "fresh",
    ...cache.snapshot,
  };
}
