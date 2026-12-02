import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyState, refreshSchedule } from "../src/lib/sportsbite/cache.ts";

function page(page = 1, pages = 1) {
  return { version: "1", timezone: "UTC", events: [], pagination: { page, limit: 100, total: 0, pages } };
}

test("revalidates each page with its own ETag and accepts 304", async () => {
  const initial = await refreshSchedule(emptyState(), {
    now: () => 0,
    fetcher: async (input) => {
      const number = Number(new URL(String(input)).searchParams.get("page"));
      return Response.json(page(number, 2), { headers: { ETag: `"${number}"` } });
    },
  });
  const etags: (string | null)[] = [];
  const next = await refreshSchedule(initial, {
    now: () => 60_000,
    fetcher: async (_, options) => {
      etags.push(new Headers(options?.headers).get("If-None-Match"));
      return new Response(null, { status: 304 });
    },
  });
  assert.deepEqual(etags, ['"1"', '"2"']);
  assert.equal(next.snapshot?.checkedAt, 60_000);
  assert.deepEqual(next.snapshot?.events, []);
});

test("keeps last good snapshot on 429 and waits for Retry-After plus jitter", async () => {
  const initial = await refreshSchedule(emptyState(), { now: () => 0, fetcher: async () => Response.json(page()) });
  const next = await refreshSchedule(initial, {
    now: () => 60_000,
    random: () => 0.5,
    fetcher: async () => new Response(null, { status: 429, headers: { "Retry-After": "90" } }),
  });
  assert.equal(next.failure, "rate-limited");
  assert.equal(next.nextAt, 150_500);
  assert.equal(next.snapshot, initial.snapshot);
  const waiting = await refreshSchedule(next, { now: () => 150_000, fetcher: async () => assert.fail("premature retry") });
  assert.equal(waiting, next);
});

test("a 503 retries in fifteen seconds and a 400 disables retries", async () => {
  const unavailable = await refreshSchedule(emptyState(), {
    now: () => 100,
    fetcher: async () => new Response(null, { status: 503 }),
  });
  assert.equal(unavailable.nextAt, 15_100);
  assert.equal(unavailable.failure, "unavailable");
  const invalid = await refreshSchedule(unavailable, {
    now: () => 15_100,
    fetcher: async () => new Response(null, { status: 400 }),
  });
  assert.equal(invalid.nextAt, null);
  assert.equal(invalid.failure, "bad-query");
});

test("an incomplete refresh preserves the old snapshot", async () => {
  const initial = await refreshSchedule(emptyState(), { now: () => 0, fetcher: async () => Response.json(page()) });
  const next = await refreshSchedule(initial, {
    now: () => 60_000,
    fetcher: async (input) => new URL(String(input)).searchParams.get("page") === "1"
      ? Response.json(page(1, 2))
      : Response.json({ version: "1" }),
  });
  assert.equal(next.snapshot, initial.snapshot);
  assert.equal(next.failure, "invalid-response");
});

test("fixtures with empty team names keep the listing available", async () => {
  const startsAt = "2026-12-02T19:30:00.000Z";
  const fixture = {
    id: "fixture", slug: "event", title: "Event", sport: "fighting", tournament: null,
    starts_at: startsAt, timestamp: Date.parse(startsAt), date: "2026-12-02", kickoff_time: "19:30:00",
    status: "upcoming", teams: { home: { name: "", logo: null }, away: { name: "", logo: null } },
    embed_url: null, streams: [], watch_url: null,
  };
  const cache = await refreshSchedule(emptyState(), {
    fetcher: async () => Response.json({ ...page(), events: [fixture], pagination: { ...page().pagination, total: 1 } }),
  });
  assert.equal(cache.snapshot?.events[0]?.title, "Event");
});
