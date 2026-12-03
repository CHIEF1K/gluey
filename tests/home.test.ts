import { test } from "node:test";
import assert from "node:assert/strict";
import { groupBySport } from "../src/lib/home-fixtures.ts";

test("a crowded football schedule leaves room for each other sport", () => {
  const football = Array.from({ length: 12 }, (_, timestamp) => ({ sport: "football", timestamp }));
  const fixtures = [
    { sport: "hockey", timestamp: 81 },
    { sport: "basketball", timestamp: 52 },
    ...football.reverse(),
    { sport: "basketball", timestamp: 41 },
  ];
  const groups = groupBySport(fixtures);
  assert.deepEqual(groups.map(({ sport }) => sport), ["football", "basketball", "hockey"]);
  assert.deepEqual(groups[1].events.map(({ timestamp }) => timestamp), [41, 52]);
  assert.equal(groups[0].events.length, 12);
  assert.equal(fixtures[0].sport, "hockey");
});
