import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const schedule = await getSchedule();
  return Response.json(schedule, {
    status: schedule.state === "unavailable" ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
