import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { ReportReason } from "./report-reasons.ts";
import { cacheDirectory } from "./sportsbite/store.ts";

interface StreamReport {
  eventId: string;
  slug: string;
  serverId: string;
  serverName: string;
  reason: ReportReason;
}

interface SavedStreamReport extends StreamReport {
  count: number;
  lastReportedAt: number;
}

export function createStreamReportStore(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stream_reports (
      event_id TEXT NOT NULL,
      slug TEXT NOT NULL,
      server_id TEXT NOT NULL,
      server_name TEXT NOT NULL,
      reason TEXT NOT NULL,
      count INTEGER NOT NULL,
      last_reported_at INTEGER NOT NULL,
      PRIMARY KEY (event_id, server_id, reason)
    );
    CREATE INDEX IF NOT EXISTS stream_reports_recent ON stream_reports(last_reported_at DESC);
  `);
  const save = db.prepare(`
    INSERT INTO stream_reports (event_id, slug, server_id, server_name, reason, count, last_reported_at)
    VALUES (?, ?, ?, ?, ?, 1, ?)
    ON CONFLICT (event_id, server_id, reason) DO UPDATE SET
      slug = excluded.slug,
      server_name = excluded.server_name,
      count = stream_reports.count + 1,
      last_reported_at = excluded.last_reported_at
    WHERE excluded.last_reported_at - stream_reports.last_reported_at >= 30000
  `);
  const latest = db.prepare(`
    SELECT event_id AS eventId, slug, server_id AS serverId, server_name AS serverName,
      reason, count, last_reported_at AS lastReportedAt
    FROM stream_reports ORDER BY last_reported_at DESC LIMIT 100
  `);

  return {
    save(report: StreamReport, now: number) {
      save.run(report.eventId, report.slug, report.serverId, report.serverName, report.reason, now);
    },
    list(): SavedStreamReport[] {
      return (latest.all() as unknown as SavedStreamReport[]).map((row) => ({ ...row }));
    },
  };
}

let store: ReturnType<typeof createStreamReportStore> | undefined;

export function getStreamReportStore() {
  if (store) return store;
  mkdirSync(cacheDirectory, { recursive: true });
  const db = new DatabaseSync(join(cacheDirectory, "stream-reports.sqlite"));
  try {
    db.exec("PRAGMA busy_timeout = 2500; PRAGMA journal_mode = WAL;");
    store = createStreamReportStore(db);
    return store;
  } catch (error) {
    db.close();
    throw error;
  }
}
