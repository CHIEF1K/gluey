import { searchIndex } from "@/lib/search";
import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const schedule = await getSchedule();
  return Response.json({ events: searchIndex(schedule.events), state: schedule.state }, {
    status: schedule.state === "unavailable" ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
