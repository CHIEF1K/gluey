export const reportReasons = {
  "wont-load": "Stream won’t load",
  buffering: "Buffering or freezing",
  "no-sound": "No sound",
  "wrong-match": "Wrong match",
} as const;

export type ReportReason = keyof typeof reportReasons;

export function parseStreamReport(value: unknown): { reason: ReportReason; server: string } | null {
  if (typeof value !== "object" || value === null || !("reason" in value) || !("server" in value)) return null;
  if (typeof value.reason !== "string" || !Object.hasOwn(reportReasons, value.reason)
    || typeof value.server !== "string" || value.server.length > 256) return null;
  return { reason: value.reason as ReportReason, server: value.server };
}
