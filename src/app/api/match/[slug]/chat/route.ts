import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { readJsonPost } from "@/lib/read-json-post";
import { getChatStore } from "@/lib/chat-store";
import { parseChatPost } from "@/lib/match-chat";
import { resolveMatch } from "@/lib/matches";
import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Props = { params: Promise<{ slug: string }> };
const GUEST_COOKIE = "gluey_chat_guest";
const VALID_GUEST = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const CHAT_BODY_BYTES = 2048;

function reply(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

async function resolveRoom(params: Props["params"]) {
  const [{ slug }, schedule] = await Promise.all([params, getSchedule()]);
  return resolveMatch(schedule, slug);
}

function roomError(state: "missing" | "unavailable") {
  return state === "missing"
    ? reply({ error: "This match chat has closed." }, 404)
    : reply({ error: "Match chat is temporarily unavailable." }, 503);
}

function readGuest(request: NextRequest) {
  const guest = request.cookies.get(GUEST_COOKIE)?.value;
  return guest && VALID_GUEST.test(guest) ? guest : null;
}

export async function GET(request: NextRequest, { params }: Props) {
  const match = await resolveRoom(params);
  if (match.state !== "found") return roomError(match.state);

  try {
    const existingGuest = readGuest(request);
    const guest = existingGuest ?? randomUUID();
    const response = reply({ messages: getChatStore().list(match.event.slug, Date.now(), guest) });
    if (!existingGuest) {
      response.cookies.set(GUEST_COOKIE, guest, {
        path: "/api/match", httpOnly: true, sameSite: "lax",
        secure: request.nextUrl.protocol === "https:", maxAge: 24 * 60 * 60,
      });
    }
    return response;
  } catch (error) {
    console.error("Unable to load match chat", error);
    return roomError("unavailable");
  }
}

export async function POST(request: NextRequest, { params }: Props) {
  const guest = readGuest(request);
  if (!guest) return reply({ error: "Chat is connecting. Try again in a moment." }, 409);
  const post = parseChatPost(await readJsonPost(request, CHAT_BODY_BYTES));
  if (!post) return reply({ error: "Enter a guest name and a message up to 280 characters." }, 400);
  const match = await resolveRoom(params);
  if (match.state !== "found") return roomError(match.state);

  try {
    const message = getChatStore().send(match.event.slug, guest, post, Date.now());
    return message ? reply({ message }, 201) : reply({ error: "Chat is busy. Wait a few seconds and try again." }, 429);
  } catch (error) {
    console.error("Unable to send chat message", error);
    return roomError("unavailable");
  }
}
