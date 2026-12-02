import type { MetadataRoute } from "next";
import { matchHref } from "@/lib/events";
import { siteUrl } from "@/lib/site";
import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const schedule = await getSchedule();
  const slugs = new Set(schedule.events.map((event) => event.slug));
  return ["/", "/schedule", ...Array.from(slugs, matchHref)].map((path) => ({ url: new URL(path, siteUrl).href }));
}
