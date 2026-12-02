export type ScheduleStatus = "upcoming" | "live";

export interface NamedEntity {
  name: string;
  logo: string | null;
}

export interface ScheduleStream {
  id: string;
  name: string;
  embed_url: string;
  quality?: string | null;
  language?: string | null;
}

export interface ScheduleEvent {
  id: string;
  slug: string;
  title: string;
  sport: string;
  tournament: NamedEntity | null;
  starts_at: string;
  timestamp: number;
  date: string;
  kickoff_time: string;
  status: ScheduleStatus;
  teams: { home: NamedEntity | null; away: NamedEntity | null } | null;
  embed_url: string | null;
  streams: ScheduleStream[];
  watch_url: string | null;
}

export interface ScheduleResponse {
  version: "1";
  timezone: "UTC";
  pagination: { page: number; limit: number; total: number; pages: number };
  events: ScheduleEvent[];
}

export type ScheduleView =
  | { state: "fresh" | "stale"; events: ScheduleEvent[]; checkedAt: number }
  | { state: "unavailable"; events: []; checkedAt: null };
