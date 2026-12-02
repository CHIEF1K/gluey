import { test } from "node:test";
import assert from "node:assert/strict";
import { playerState, playerUrl } from "../src/lib/player.ts";
import type { ScheduleEvent } from "../src/lib/sportsbite/types.ts";

const kickoff = Date.parse("2026-12-02T19:30:00.000Z");
const first = "https://sportsbite.org/embed/first";
const second = "https://sportsbite.org/embed/second";
const fixture = {
  timestamp: kickoff, embed_url: first,
  streams: [{ id: "2", name: "Server 2", embed_url: second }],
} satisfies Pick<ScheduleEvent, "timestamp" | "embed_url" | "streams">;

test("player unlocks exactly thirty minutes before kickoff", () => {
  assert.equal(playerState(fixture, kickoff - 1_800_001, ""), "early");
  assert.equal(playerState(fixture, kickoff - 1_800_000, ""), "ready");
});

test("missing streams remain unavailable and removed assignments revert to the default", () => {
  assert.equal(playerState({ ...fixture, embed_url: null }, kickoff, ""), "unassigned");
  assert.equal(playerUrl(fixture, "2"), second);
  assert.equal(playerUrl(fixture, "old"), first);
});

test("checks only the selected in-window provider embed and surfaces 404 and 425", async () => {
  const { checkPlayer, createPlayerLimits } = await import("../src/lib/player-status.ts");
  const hits: string[] = [];
  const limits = createPlayerLimits();
  const fetcher: typeof fetch = async (input, options) => {
    assert.equal(options?.method, "HEAD");
    hits.push(String(input));
    return new Response(null, { status: String(input) === second ? 404 : 425 });
  };
  assert.equal(await checkPlayer(fixture, "2", kickoff - 1_800_001, limits, fetcher), "early");
  assert.equal(await checkPlayer(fixture, "2", kickoff, limits, fetcher), "removed");
  assert.equal(await checkPlayer(fixture, "2", kickoff, limits, fetcher), "removed");
  assert.equal(await checkPlayer(fixture, "", kickoff, limits, fetcher), "early");
  assert.equal(await checkPlayer({ ...fixture, embed_url: "https://example.org/player" }, "", kickoff, limits, fetcher), "unknown");
  assert.deepEqual(hits, [second, first]);
});
