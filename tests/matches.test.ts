import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveMatch } from "../src/lib/matches.ts";
import type { ScheduleEvent } from "../src/lib/sportsbite/types.ts";

const fixture: ScheduleEvent = {
  id: "new-kickoff-id", slug: "club-a-vs-club-b", title: "Club A vs Club B", sport: "football", tournament: null,
  starts_at: "2026-12-02T19:30:00.000Z", timestamp: 1796239800000, date: "2026-12-02", kickoff_time: "19:30:00",
  status: "upcoming", teams: null, streams: [], embed_url: null, watch_url: null,
};

test("a rescheduled fixture still resolves at the original slug", () => {
  assert.deepEqual(resolveMatch({ state: "fresh", events: [fixture], checkedAt: 0 }, "club-a-vs-club-b"), { state: "found", event: fixture });
  assert.deepEqual(resolveMatch({ state: "fresh", events: [fixture], checkedAt: 0 }, "new-kickoff-id"), { state: "missing" });
});

test("a cached miss is temporary until a fresh snapshot confirms removal", () => {
  assert.deepEqual(resolveMatch({ state: "stale", events: [], checkedAt: 0 }, "old"), { state: "unavailable" });
  assert.deepEqual(resolveMatch({ state: "fresh", events: [], checkedAt: 0 }, "old"), { state: "missing" });
});
