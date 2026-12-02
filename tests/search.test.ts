import { test } from "node:test";
import assert from "node:assert/strict";
import { searchFixtures } from "../src/lib/search.ts";

test("search matches title, tournament, and either team regardless of accents or case", () => {
  const event = { title: "Matchday 12", slug: "matchday", sport: "football", tournament: "Liga MX",
    home: "Pumas", away: "León", status: "upcoming" as const, timestamp: 0 };
  for (const query of ["LIGA leon", "pumas", "Matchday"]) assert.deepEqual(searchFixtures([event], query), [event]);
  assert.deepEqual(searchFixtures([event], "basketball"), []);
  assert.deepEqual(searchFixtures([event], "  "), []);
});
