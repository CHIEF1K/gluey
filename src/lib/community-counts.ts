import { communityLinks } from "./community.ts";

export interface DiscordCounts {
  members: number | null;
  online: number | null;
}

export interface CommunityCounts {
  discord: DiscordCounts | null;
  telegram: { subscribers: number } | null;
}

const refreshMs = 5 * 60_000;
const inviteCode = new URL(communityLinks[0].href).pathname.slice(1);
const telegramUsername = new URL(communityLinks[1].href).pathname.slice(1);

function count(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;
}

export function discordCounts(value: unknown): DiscordCounts | null {
  if (!value || typeof value !== "object") return null;
  const invite = value as Record<string, unknown>;
  const members = count(invite.approximate_member_count);
  const online = count(invite.approximate_presence_count);
  return members !== null || online !== null ? { members, online } : null;
}

export function publicTelegramCount(html: string): number | null {
  const extra = html.match(/<div\b[^>]*\bclass=["']tgme_page_extra["'][^>]*>([^<]*)<\/div>/i)?.[1];
  const number = extra?.replace(/&nbsp;|&#160;|&#8239;/gi, " ").trim()
    .match(/^([0-9][0-9,\s]*)\s+subscribers?$/i)?.[1];
  return number ? count(Number(number.replace(/[,\s]/g, ""))) : null;
}

async function discordMembers() {
  const response = await fetch(`https://discord.com/api/v10/invites/${encodeURIComponent(inviteCode)}?with_counts=true`, {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(4000),
  });
  return response.ok ? discordCounts(await response.json()) : null;
}

async function telegramSubscribers() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  if (token && /^\d+:[\w-]+$/.test(token)) {
    const query = new URLSearchParams({ chat_id: `@${telegramUsername}` });
    try {
      const response = await fetch(`https://api.telegram.org/bot${token}/getChatMemberCount?${query}`, {
        cache: "no-store", redirect: "error", signal: AbortSignal.timeout(4000),
      });
      if (response.ok) {
        const data = await response.json() as { ok?: boolean; result?: unknown };
        const total = data.ok === true ? count(data.result) : null;
        if (total !== null) return total;
      }
    } catch {
      // The channel preview also exposes its public count.
    }
  }

  const response = await fetch(communityLinks[1].href, {
    cache: "no-store", redirect: "error", signal: AbortSignal.timeout(4000),
    headers: { "Accept-Language": "en" },
  });
  return response.ok ? publicTelegramCount(await response.text()) : null;
}

let nextRefresh = 0;
let pending: Promise<CommunityCounts> | undefined;
let current: CommunityCounts = { discord: null, telegram: null };

export function getCommunityCounts() {
  if (pending) return pending;
  if (Date.now() < nextRefresh) return Promise.resolve(current);

  pending = Promise.all([
    discordMembers().catch(() => null),
    telegramSubscribers().catch(() => null),
  ]).then(([discord, subscribers]) => {
    current = { discord, telegram: subscribers === null ? null : { subscribers } };
    nextRefresh = Date.now() + refreshMs;
    return current;
  }).finally(() => { pending = undefined; });

  return pending;
}
