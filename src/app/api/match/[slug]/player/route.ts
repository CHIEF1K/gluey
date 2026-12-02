import { checkPlayer } from "@/lib/player-status";
import { resolveMatch } from "@/lib/matches";
import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, schedule] = await Promise.all([params, getSchedule()]);
  const match = resolveMatch(schedule, slug);
  const server = new URL(request.url).searchParams.get("server") ?? "";
  const status = match.state === "found" ? await checkPlayer(match.event, server, Date.now())
    : match.state === "missing" ? "removed" : "unknown";
  return Response.json({ status }, {
    status: status === "removed" ? 404 : status === "early" ? 425 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
