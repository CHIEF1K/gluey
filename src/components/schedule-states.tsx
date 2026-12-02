import type { ScheduleView } from "@/lib/sportsbite/types";
import { ClockProvider, Kickoff } from "./clock";
import { Icon } from "./icons";
import { MatchCard } from "./match-card";

export function FeedNotice({ schedule }: { schedule: ScheduleView }) {
  if (schedule.state === "fresh") return null;
  if (schedule.state === "unavailable") {
    return <p className="notice" role="status">The schedule is temporarily unavailable. Check back shortly.</p>;
  }
  return <p className="notice" role="status">Showing the last available schedule. Last checked <Kickoff timestamp={schedule.checkedAt} />.</p>;
}

export function EmptyFixtures({ title, message }: { title: string; message: string }) {
  return <div className="empty-fixtures">
    <span className="empty-icon"><Icon name="calendar" /></span>
    <div><p className="empty-title">{title}</p><p>{message}</p></div>
  </div>;
}

export function MatchGrid({ events }: { events: ScheduleView["events"] }) {
  return <ClockProvider><ul className="match-grid">{events.map((event) => <MatchCard key={event.id} event={event} />)}</ul></ClockProvider>;
}

export function ScheduleSkeleton() {
  return <div className="wrap page-space" role="status">
    <span className="sr-only">Loading fixtures</span>
    <div className="skeleton skeleton-heading" aria-hidden="true" />
    <div className="match-grid" aria-hidden="true">
      <div className="skeleton skeleton-card" /><div className="skeleton skeleton-card" /><div className="skeleton skeleton-card" />
    </div>
  </div>;
}
