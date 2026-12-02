import { checkPlayer } from "@/lib/player-status";
import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, schedule] = await Promise.all([params, getSchedule()]);
  const event = schedule.events.find((item) => item.slug === slug);
  const server = new URL(request.url).searchParams.get("server") ?? "";
  const status = event ? await checkPlayer(event, server, Date.now()) : schedule.state === "fresh" ? "removed" : "unknown";
  return Response.json({ status }, {
    status: status === "removed" ? 404 : status === "early" ? 425 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
