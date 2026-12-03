import type { Metadata } from "next";
import Link from "next/link";
import { ZoneLabel } from "@/components/clock";
import { DateFilter } from "@/components/date-filter";
import { Icon } from "@/components/icons";
import { ScheduleRefresh } from "@/components/schedule-refresh";
import { EmptyFixtures, FeedNotice, MatchGrid } from "@/components/schedule-states";
import { byKickoff, sportLabel } from "@/lib/events";
import { filterEvents, paginate, readFilters, scheduleHref } from "@/lib/filters";
import type { Query } from "@/lib/filters";
import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Schedule",
  description: "Browse the live and upcoming sports schedule by sport, date, and fixture status.",
};

const statuses = [
  { value: "all", label: "All statuses" },
  { value: "live", label: "Live" },
  { value: "upcoming", label: "Upcoming" },
] as const;

export default async function SchedulePage({ searchParams }: { searchParams: Promise<Query> }) {
  const [query, schedule] = await Promise.all([searchParams, getSchedule()]);
  const filters = readFilters(query);
  const sports = [...new Set(schedule.events.map((event) => event.sport))].sort();
  if (filters.sport && !sports.includes(filters.sport)) sports.push(filters.sport);

  const matches = filterEvents(schedule.events, filters).sort(byKickoff);
  const { page, pages, items } = paginate(matches, filters.page);

  return <div className="wrap page-space">
    <ScheduleRefresh />
    <div className="page-intro">
      <span className="section-icon"><Icon name="calendar" /></span>
      <h1>Sports schedule</h1>
      <p>Filter live and upcoming fixtures by sport or date.</p>
    </div>
    <FeedNotice schedule={schedule} />
    {schedule.state !== "unavailable" && <>
      <div className="filters">
        <nav className="filter-row sports-row" aria-label="Filter by sport">
          {["", ...sports].map((sport) => <Link key={sport} className="filter-chip" aria-current={filters.sport === sport ? "true" : undefined}
            href={scheduleHref(filters, { sport, page: 1 })}>{sport ? sportLabel(sport) : "All sports"}</Link>)}
        </nav>
        <div className="secondary-filters">
          <nav className="filter-row" aria-label="Filter by status">
            {statuses.map(({ value, label }) => <Link key={value} className="filter-chip" aria-current={filters.status === value ? "true" : undefined}
              href={scheduleHref(filters, { status: value, page: 1 })}>{label}</Link>)}
          </nav>
          <DateFilter key={filters.date} filters={filters} />
        </div>
      </div>
      <div className="results-header">
        <h2>{matches.length} {matches.length === 1 ? "fixture" : "fixtures"}</h2>
        <div><Icon name="globe" width="15" height="15" /> Times in <ZoneLabel /></div>
      </div>
      {filters.date && <p className="filter-zone">Date filter uses {filters.zone}.</p>}
      {items.length ? <MatchGrid events={items} /> : <EmptyFixtures title="No matching fixtures" message="Try another sport, date, or status." />}
      {pages > 1 && <nav aria-label="Schedule pages" className="pagination">
        {page > 1 && <Link className="button" href={scheduleHref(filters, { page: page - 1 })}>Previous</Link>}
        <span aria-current="page">Page {page} of {pages}</span>
        {page < pages && <Link className="button" href={scheduleHref(filters, { page: page + 1 })}>Next <Icon name="chevron" width="14" height="14" /></Link>}
      </nav>}
    </>}
    <p className="schedule-source">Schedule source{" "}<a href="https://sportsbite.org/">SportsBite</a></p>
  </div>;
}
