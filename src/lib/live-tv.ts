import { retryDeadline } from "./sportsbite/client.ts";

const endpoint = "https://ondemand.st/papi/api/streams";
const interval = 60_000;
const providerHosts = new Set(["ondemand.st", "ondemand.to", "damitv.st"]);

export interface TvChannel {
  id: string;
  name: string;
  category: string | null;
  poster: string | null;
  embedUrl: string;
}

interface TvCatalog {
  state: "fresh" | "stale" | "unavailable";
  channels: TvChannel[];
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function providerUrl(value: unknown): URL | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && !url.username && !url.password && providerHosts.has(url.hostname) ? url : null;
  } catch {
    return null;
  }
}

export function parseTvChannels(payload: unknown): TvChannel[] {
  if (!record(payload) || payload.success !== true || !Array.isArray(payload.streams)) {
    throw new Error("Invalid OnDemand catalog");
  }

  const channels = new Map<string, TvChannel>();
  for (const group of payload.streams) {
    if (!record(group) || !Array.isArray(group.streams)) throw new Error("Invalid OnDemand stream group");

    for (const entry of group.streams) {
      if (!record(entry) || entry.always_live !== 1 || typeof entry.id !== "string" || !entry.id
        || typeof entry.name !== "string" || !entry.name.trim() || channels.has(entry.id)) continue;

      const embed = providerUrl(entry.embed);
      if (!embed || (embed.pathname !== "/embed/" && embed.pathname !== "/embed") || embed.searchParams.get("id") !== entry.id) continue;

      channels.set(entry.id, {
        id: entry.id,
        name: entry.name.trim(),
        category: typeof entry.league === "string" ? entry.league.trim() || null : null,
        poster: providerUrl(entry.poster)?.href ?? null,
        embedUrl: embed.href,
      });
    }
  }
  return [...channels.values()];
}

export function createTvCatalog({
  fetcher = fetch,
  now = Date.now,
}: { fetcher?: typeof fetch; now?: () => number } = {}) {
  let result: TvCatalog = { state: "unavailable", channels: [] };
  let etag: string | null = null;
  let refreshAt = -Infinity;
  let request: Promise<TvCatalog> | undefined;

  async function refresh(): Promise<TvCatalog> {
    try {
      const response = await fetcher(endpoint, {
        headers: etag ? { "If-None-Match": etag } : undefined,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(8_000),
      });

      if (response.status === 304 && result.state !== "unavailable") {
        result = { ...result, state: "fresh" };
        etag = response.headers.get("ETag") ?? etag;
      } else if (response.ok) {
        result = { state: "fresh", channels: parseTvChannels(await response.json()) };
        etag = response.headers.get("ETag");
      } else {
        refreshAt = Math.max(now() + interval, retryDeadline(response.headers.get("Retry-After"), now()) ?? 0);
        throw new Error(`OnDemand returned HTTP ${response.status}`);
      }
    } catch {
      if (result.state !== "unavailable") result = { ...result, state: "stale" };
    } finally {
      refreshAt = Math.max(refreshAt, now() + interval);
    }
    return result;
  }

  return function getTvCatalog() {
    if (request) return request;
    if (now() < refreshAt) return Promise.resolve(result);
    request = refresh().finally(() => { request = undefined; });
    return request;
  };
}

export const getTvCatalog = createTvCatalog();
