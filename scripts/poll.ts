import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { setTimeout as delay } from "node:timers/promises";
import { POLL_MS, refreshSchedule } from "../src/lib/sportsbite/cache.ts";
import { cacheDirectory, readCache, writeCache } from "../src/lib/sportsbite/store.ts";

const controller = new AbortController();
for (const signal of ["SIGINT", "SIGTERM"] as const) process.once(signal, () => controller.abort());

await mkdir(cacheDirectory, { recursive: true });
const lock = new DatabaseSync(join(cacheDirectory, "worker-lock.sqlite"));
try {
  try {
    lock.exec("BEGIN IMMEDIATE");
  } catch (error) {
    throw new Error("Could not acquire the schedule worker lock. Use one worker per cache directory.", { cause: error });
  }
  const once = process.argv.includes("--once");
  console.log(`Schedule worker using ${cacheDirectory}`);
  while (!controller.signal.aborted) {
    const previous = await readCache();
    const next = await refreshSchedule(previous, { checkpoint: writeCache });
    if (next !== previous) {
      await writeCache(next);
      if (next.failure) console.warn(`Schedule refresh: ${next.failure}`);
      else console.log(`Schedule refreshed: ${next.snapshot?.events.length ?? 0} fixtures`);
    }
    if (once || next.nextAt === null) {
      if (next.failure) process.exitCode = 1;
      break;
    }
    await delay(Math.min(Math.max(1, next.nextAt - Date.now()), POLL_MS), undefined, { signal: controller.signal });
  }
} catch (error) {
  if (!controller.signal.aborted) throw error;
} finally {
  lock.close();
}
