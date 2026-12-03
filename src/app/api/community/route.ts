import { getCommunityCounts } from "@/lib/community-counts";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await getCommunityCounts(), { headers: { "Cache-Control": "private, max-age=60" } });
}
