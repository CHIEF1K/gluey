import { resolveMatch } from "@/lib/matches";
import { playerState } from "@/lib/player";
import { readJsonPost } from "@/lib/read-json-post";
import { parseStreamReport } from "@/lib/report-reasons";
import { getSchedule } from "@/lib/sportsbite/store";
import { getStreamReportStore } from "@/lib/stream-report-store";

export const runtime = "nodejs";

function reply(data: unknown, status: number) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const report = parseStreamReport(await readJsonPost(request, 2048));
  if (!report) return reply({ error: "Select a reason for the report." }, 400);

  const [{ slug }, schedule] = await Promise.all([params, getSchedule()]);
  const match = resolveMatch(schedule, slug);
  if (match.state === "missing") return reply({ error: "This match is no longer listed." }, 404);
  if (match.state !== "found") return reply({ error: "Reporting is temporarily unavailable." }, 503);

  const stream = match.event.streams.find((item) => item.id === report.server);
  if (report.server && !stream) return reply({ error: "The stream server has changed. Reopen the report and try again." }, 409);
  const now = Date.now();
  if (match.event.status !== "live" && playerState(match.event, now, report.server) !== "ready") {
    return reply({ error: "Stream reporting opens when the player becomes available." }, 409);
  }

  try {
    getStreamReportStore().save({
      eventId: match.event.id, slug: match.event.slug,
      serverId: stream?.id ?? "", serverName: stream?.name ?? "Automatic", reason: report.reason,
    }, now);
    return reply({ accepted: true }, 201);
  } catch (error) {
    console.error("Could not save stream report", error);
    return reply({ error: "Could not save the report. Please try again." }, 503);
  }
}
