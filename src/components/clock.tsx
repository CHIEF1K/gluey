"use client";

import { createContext, useContext, useEffect, useState } from "react";

const Clock = createContext<number | null>(null);

export function ClockProvider({ children }: { children: React.ReactNode }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    let timer: number | undefined;
    const update = () => setNow(Date.now());
    function syncVisibility() {
      window.clearInterval(timer);
      if (document.visibilityState === "visible") {
        update();
        timer = window.setInterval(update, 1000);
      }
    }
    syncVisibility();
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);
  return <Clock.Provider value={now}>{children}</Clock.Provider>;
}

export function useClock() {
  return useContext(Clock);
}

const formatters = new Map<string, Intl.DateTimeFormat>();

function kickoffFormatter(local: boolean, full: boolean) {
  const key = `${local}:${full}`;
  const existing = formatters.get(key);
  if (existing) return existing;

  const formatter = new Intl.DateTimeFormat(local ? undefined : "en", {
    weekday: "short", day: "numeric", month: "short", year: full ? "numeric" : undefined,
    hour: "numeric", minute: "2-digit", timeZoneName: "short",
    timeZone: local ? undefined : "UTC",
  });
  formatters.set(key, formatter);
  return formatter;
}

export function Kickoff({ timestamp, full = false }: { timestamp: number; full?: boolean }) {
  const [local, setLocal] = useState(false);
  useEffect(() => setLocal(true), []);
  const formatter = kickoffFormatter(local, full);
  return <time dateTime={new Date(timestamp).toISOString()}>{formatter.format(timestamp)}</time>;
}

export function ZoneLabel() {
  const [zone, setZone] = useState("UTC");
  useEffect(() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);
  return <>{zone}</>;
}

export function countdown(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds % 86400 / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  if (days) return `${days}d ${hours}h`;
  if (hours) return `${hours}h ${minutes}m`;
  if (minutes) return `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
  return `${seconds}s`;
}

export function StartsIn({ timestamp }: { timestamp: number }) {
  const now = useClock();
  if (now === null) return null;
  return <span className="countdown">{timestamp > now ? `In ${countdown(timestamp - now)}` : "Kickoff due"}</span>;
}
