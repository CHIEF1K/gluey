import Link from "next/link";
import type { ComponentProps } from "react";
import { CommunityWelcome } from "@/components/community-welcome";
import { Artwork } from "@/components/artwork";
import { ClockProvider, Kickoff, StartsIn, ZoneLabel } from "@/components/clock";
import { Icon } from "@/components/icons";
import { LiveBadge } from "@/components/match-card";
import { ScheduleRefresh } from "@/components/schedule-refresh";
import { FeedNotice } from "@/components/schedule-states";
import { byKickoff, lineup, matchHref, sportLabel } from "@/lib/events";
import { groupBySport } from "@/lib/home-fixtures";
import { getSchedule } from "@/lib/sportsbite/store";
import type { ScheduleEvent } from "@/lib/sportsbite/types";
import { FixtureRail } from "./fixture-rail";
import "./home.css";

export const dynamic = "force-dynamic";

const sportIcons = new Map<string, ComponentProps<typeof Icon>["name"]>([
  ["football", "football"],
  ["american-football", "gridiron"],
  ["basketball", "basketball"],
  ["hockey", "hockey"],
  ["fighting", "fighting"],
  ["tennis", "racket"],
  ["motorsports", "racing"],
  ["baseball", "baseball"],
]);

function HomeHero({ liveCount, hasUpcoming }: { liveCount: number; hasUpcoming: boolean }) {
  return <section className="home-hero" aria-labelledby="home-title">
    <picture className="home-hero-image">
      <source media="(max-width: 700px)" srcSet="/home/arena-mobile.webp" width="960" height="557" />
      <img src="/home/arena.webp" alt="" width="1900" height="634" fetchPriority="high" />
    </picture>
    <div className="home-hero-copy">
      <p className="home-hero-kicker"><Icon name="signal" width="18" height="18" /> Live &amp; upcoming sports</p>
      <h1 id="home-title">Every sport.<br /><span>One game plan.</span></h1>
      <p className="home-hero-description">Find what’s live, see what’s coming up, and tune in when a stream is ready.</p>
      <div className="home-hero-actions">
        {liveCount > 0
          ? <a className="button home-hero-primary" href="#live-now"><Icon name="play" width="17" height="17" /> Browse live matches</a>
          : hasUpcoming && <a className="button home-hero-primary" href="#upcoming"><Icon name="clock" width="17" height="17" /> See what’s next</a>}
        <Link className={`button ${liveCount || hasUpcoming ? "home-hero-secondary" : "home-hero-primary"}`} href="/schedule" prefetch={false}>
          <Icon name="calendar" width="17" height="17" /> Full schedule
        </Link>
      </div>
    </div>
  </section>;
}

function HomeFixture({ event }: { event: ScheduleEvent }) {
  const [home, away] = lineup(event);
  const competition = event.tournament?.name || sportLabel(event.sport);

  return <li>
    <Link className="home-event" href={matchHref(event.slug)} prefetch={false} data-sport={event.sport}>
      <div className="home-event-visual">
        <div className="home-event-meta">
          {event.status === "live" ? <LiveBadge /> : <StartsIn timestamp={event.timestamp} />}
          <span className="home-card-sport" aria-label={sportLabel(event.sport)}>
            <Icon name={sportIcons.get(event.sport) ?? "layers"} width="17" height="17" />
          </span>
        </div>
        <div className="home-event-art" aria-hidden="true">
          {home && away ? <>
            <Artwork name={home.name} url={home.logo} size={57} />
            <span className="home-versus">VS</span>
            <Artwork name={away.name} url={away.logo} size={57} />
          </> : (home || away || event.tournament?.logo) ? (
            <Artwork name={home?.name || away?.name || competition}
              url={home?.logo || away?.logo || event.tournament?.logo} size={62} />
          ) : <Icon name={sportIcons.get(event.sport) ?? "layers"} width="43" height="43" />}
        </div>
        <span className="home-event-play" aria-hidden="true">
          <Icon name="play" width="25" height="25" />
        </span>
      </div>
      <div className="home-event-details">
        <span className="home-competition">
          {event.tournament?.logo && <Artwork name={competition} url={event.tournament.logo} size={16} />}
          <span>{competition}</span>
        </span>
        <h3>{event.title}</h3>
        <span className="home-event-time"><Kickoff timestamp={event.timestamp} /></span>
      </div>
    </Link>
  </li>;
}

export default async function HomePage() {
  const schedule = await getSchedule();
  const live = schedule.events.filter((event) => event.status === "live").sort(byKickoff);
  const upcoming = schedule.events.filter((event) => event.status === "upcoming").sort(byKickoff);
  const groups = groupBySport(schedule.events);

  return <div className="home-page">
    <ScheduleRefresh />
    <CommunityWelcome />
    <HomeHero liveCount={live.length} hasUpcoming={upcoming.length > 0} />

    <div className="wrap home-board">
      {groups.length > 0 && <nav aria-label="Browse by sport" className="home-sport-nav">
        <Link className="home-sport-link home-all-sports" href="/schedule" prefetch={false}><Icon name="layers" width="17" height="17" /> All sports</Link>
        {groups.map(({ sport }) => <a className="home-sport-link" key={sport} href={`#sport-${encodeURIComponent(sport)}`}>
          <Icon name={sportIcons.get(sport) ?? "layers"} width="17" height="17" /> {sportLabel(sport)}
        </a>)}
      </nav>}

      <ClockProvider>
        <FeedNotice schedule={schedule} />
        {schedule.state !== "unavailable" && <>
          <div className="home-fixtures-meta">
            {!live.length && groups.length > 0 && <span>No live fixtures right now</span>}
            {groups.length > 0 && <span className="home-time"><Icon name="globe" width="15" height="15" /> Times in <ZoneLabel /></span>}
          </div>
          {live.length > 0 && <FixtureRail id="live-now" title="Live now" actions={
            <Link className="subtle-link" href="/schedule?status=live" prefetch={false}>View all <Icon name="arrow" width="16" height="16" /></Link>
          }>
            {live.slice(0, 12).map((event) => <HomeFixture key={event.id} event={event} />)}
          </FixtureRail>}
          {upcoming.length > 0 && <FixtureRail id="upcoming" title="Coming up" actions={
            <Link className="subtle-link" href="/schedule?status=upcoming" prefetch={false}>View all <Icon name="arrow" width="16" height="16" /></Link>
          }>
            {upcoming.slice(0, 12).map((event) => <HomeFixture key={event.id} event={event} />)}
          </FixtureRail>}
          {groups.map(({ sport, events }) => <FixtureRail key={sport} id={`sport-${sport}`} title={sportLabel(sport)} actions={
            <Link className="subtle-link" href={`/schedule?sport=${encodeURIComponent(sport)}`} prefetch={false}>View schedule <Icon name="arrow" width="16" height="16" /></Link>
          }>
            {events.slice(0, 6).map((event) => <HomeFixture key={event.id} event={event} />)}
          </FixtureRail>)}
          {!groups.length && <p className="home-empty">New fixtures will appear when the schedule updates.</p>}
        </>}
      </ClockProvider>
    </div>
  </div>;
}
