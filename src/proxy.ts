import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isCrawler } from "@/lib/crawlers";

export function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/robots.txt" || !isCrawler(request.headers.get("user-agent"))) {
    return NextResponse.next();
  }

  return new NextResponse("Access denied", {
    status: 403,
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
