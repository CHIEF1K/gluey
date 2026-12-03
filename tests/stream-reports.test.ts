import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseSync } from "node:sqlite";
import { parseStreamReport } from "../src/lib/report-reasons.ts";
import { createStreamReportStore } from "../src/lib/stream-report-store.ts";

test("only recognized report reasons and bounded server identifiers are accepted", () => {
  assert.deepEqual(parseStreamReport({ reason: "buffering", server: "server-2" }), { reason: "buffering", server: "server-2" });
  assert.deepEqual(parseStreamReport({ reason: "no-sound", server: "" }), { reason: "no-sound", server: "" });
  assert.equal(parseStreamReport({ reason: "anything", server: "" }), null);
  assert.equal(parseStreamReport({ reason: "no-sound", server: "a".repeat(257) }), null);
});

test("stream reports keep the match, server, and reason and coalesce rapid repeats", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const store = createStreamReportStore(db);
    const report = { eventId: "match-1", slug: "cup-final", serverId: "server-2", serverName: "Server 2", reason: "buffering" } as const;
    store.save(report, 50_000);
    store.save(report, 51_000);
    store.save(report, 80_000);
    store.save({ ...report, serverId: "", serverName: "Automatic", reason: "no-sound" }, 90_000);

    const [automatic, selected] = store.list();
    assert.equal(automatic.count, 1);
    assert.equal(automatic.reason, "no-sound");
    assert.deepEqual(selected, { ...report, count: 2, lastReportedAt: 80_000 });
  } finally {
    db.close();
  }
});
