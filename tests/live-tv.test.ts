import assert from "node:assert/strict";
import test from "node:test";
import { createTvCatalog, parseTvChannels } from "../src/lib/live-tv.ts";

const channel = {
  id: "247-test",
  name: "Example Sports",
  always_live: 1,
  league: "Ice Hockey",
  poster: null,
  embed: "https://ondemand.st/embed/?id=247-test",
};
const catalog = { success: true, streams: [{ streams: [channel] }] };

test("the TV catalog includes only 24/7 entries with valid provider players", () => {
  assert.deepEqual(parseTvChannels({ success: true, streams: [{ streams: [
    channel,
    channel,
    { ...channel, id: "fixture", always_live: 0 },
    { ...channel, id: "foreign", embed: "https://ondemand.st.example/embed/?id=foreign" },
    { ...channel, id: "invalid", embed: null },
  ] }] }), [{
    id: channel.id,
    name: channel.name,
    category: channel.league,
    poster: null,
    embedUrl: channel.embed,
  }]);
  assert.throws(() => parseTvChannels({ success: false, streams: [] }));
});

test("TV requests share a cached response and revalidate using the original ETag", async () => {
  let now = 0;
  const headers: (string | null)[] = [];
  const getTv = createTvCatalog({
    now: () => now,
    fetcher: async (_url, init) => {
      headers.push(new Headers(init?.headers).get("If-None-Match"));
      return headers.length === 1
        ? Response.json(catalog, { headers: { ETag: '"example"' } })
        : new Response(null, { status: 304 });
    },
  });

  const [first, second] = await Promise.all([getTv(), getTv()]);
  assert.equal(first.state, "fresh");
  assert.deepEqual(second.channels, first.channels);
  assert.deepEqual(headers, [null]);
  now = 60_000;
  assert.deepEqual(await getTv(), first);
  assert.deepEqual(headers, [null, '"example"']);
});

test("a TV feed outage retains the last good data and honors Retry-After", async () => {
  let now = 0;
  let calls = 0;
  const getTv = createTvCatalog({
    now: () => now,
    fetcher: async () => ++calls === 1
      ? Response.json(catalog)
      : new Response(null, { status: 429, headers: { "Retry-After": "120" } }),
  });

  const first = await getTv();
  now = 60_000;
  assert.deepEqual(await getTv(), { state: "stale", channels: first.channels });
  now = 120_000;
  assert.equal((await getTv()).state, "stale");
  assert.equal(calls, 2);
});
