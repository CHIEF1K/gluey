import { test } from "node:test";
import assert from "node:assert/strict";
import { readFilters, eventLocalDate, paginate } from "../src/lib/filters.ts";

test("calendar days follow the chosen zone on either side of UTC midnight", () => {
  const kickoff = Date.parse("2026-03-08T04:30:00Z");
  assert.equal(eventLocalDate(kickoff, "America/New_York"), "2026-03-07");
  assert.equal(eventLocalDate(kickoff, "Africa/Johannesburg"), "2026-03-08");
});

test("invalid zones, dates, and repeated query values use safe defaults", () => {
  assert.deepEqual(readFilters({ date: "2026-02-29", zone: "invalid", page: ["2", "3"], status: "finished" }), {
    date: "", zone: "UTC", page: 1, sport: "", status: "all",
  });
});

test("pagination clamps to the final page when the feed shrinks", () => {
  assert.deepEqual(paginate(Array.from({ length: 14 }, (_, i) => i), 10), { page: 2, pages: 2, items: [12, 13] });
});
