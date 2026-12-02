import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { emptyState, scheduleView } from "./cache.ts";
import type { CacheState } from "./cache.ts";

export const cacheDirectory = resolve(process.env.SCHEDULE_CACHE_DIR || ".data");
const cacheFile = resolve(cacheDirectory, "schedule.json");

export async function readCache(): Promise<CacheState> {
  try {
    return JSON.parse(await readFile(cacheFile, "utf8")) as CacheState;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return emptyState();
    throw error;
  }
}

export async function writeCache(state: CacheState): Promise<void> {
  await mkdir(cacheDirectory, { recursive: true });
  const temp = `${cacheFile}.${process.pid}.tmp`;
  await writeFile(temp, JSON.stringify(state), { mode: 0o600 });
  await rename(temp, cacheFile);
}

export async function getSchedule() {
  try {
    return scheduleView(await readCache());
  } catch (error) {
    console.error("Could not read the schedule cache", error);
    return scheduleView(emptyState());
  }
}
