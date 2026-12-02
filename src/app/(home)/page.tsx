import Link from "next/link";
import { ZoneLabel } from "@/components/clock";
import { Icon } from "@/components/icons";
import { ScheduleRefresh } from "@/components/schedule-refresh";
import { EmptyFixtures, FeedNotice, MatchGrid } from "@/components/schedule-states";
import { byKickoff } from "@/lib/events";
import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const schedule = await getSchedule();
  const live = schedule.events.filter((event) => event.status === "live").sort(byKickoff);
  const upcoming = schedule.events.filter((event) => event.status === "upcoming").sort(byKickoff);

  return <div className="wrap page-space home-page">
    <ScheduleRefresh />
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-art" aria-hidden="true"><div className="field"><div className="field-center" /><div className="field-box left-box" /><div className="field-box right-box" /></div><div className="field-signal"><Icon name="signal" width="44" height="44" /></div></div>
      <div className="hero-copy">
        <p className="eyebrow"><Icon name="signal" width="17" height="17" /> LIVE SPORTS SCHEDULE</p>
        <h1 id="home-title">Find your next <span>match.</span></h1>
        <p>See what’s live, find upcoming fixtures, and watch when a stream is ready.</p>
        <div className="hero-actions">
          <Link className="button hero-button" href="/schedule"><Icon name="calendar" width="17" height="17" /> Browse schedule <Icon name="arrow" width="17" height="17" /></Link>
          <a className="button hero-secondary" href={schedule.state === "unavailable" ? "/schedule?status=live" : "#live-now"}><Icon name="play" width="16" height="16" /> Live now</a>
        </div>
      </div>
    </section>
    <div className="home-time"><Icon name="globe" width="15" height="15" /> Times shown in <ZoneLabel /></div>
    <FeedNotice schedule={schedule} />
    {schedule.state !== "unavailable" && <>
      <section className="fixture-section" id="live-now" aria-labelledby="live-title">
        <div className="section-heading">
          <h2 id="live-title"><span className="section-icon live-icon"><Icon name="signal" /></span>Live now</h2>
          <Link className="subtle-link" href="/schedule?status=live">Live schedule <Icon name="chevron" width="16" height="16" /></Link>
        </div>
        {live.length ? <MatchGrid events={live.slice(0, 9)} /> : <EmptyFixtures title="No live matches right now" message="Check the upcoming fixtures for the next kickoff." />}
      </section>
      <section className="fixture-section" aria-labelledby="upcoming-title">
        <div className="section-heading">
          <h2 id="upcoming-title"><span className="section-icon"><Icon name="calendar" /></span>Upcoming</h2>
          <Link className="subtle-link" href="/schedule?status=upcoming">View all <Icon name="chevron" width="16" height="16" /></Link>
        </div>
        {upcoming.length ? <MatchGrid events={upcoming.slice(0, 9)} /> : <EmptyFixtures title="No upcoming matches" message="New fixtures will appear when the feed updates." />}
      </section>
    </>}
  </div>;
}
