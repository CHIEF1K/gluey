import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Artwork } from "@/components/artwork";
import { ClockProvider, Kickoff } from "@/components/clock";
import { Icon } from "@/components/icons";
import { LiveBadge } from "@/components/match-card";
import { MatchChat } from "@/components/match-chat";
import { MatchPlayer } from "@/components/match-player";
import { ScheduleRefresh } from "@/components/schedule-refresh";
import { FeedNotice } from "@/components/schedule-states";
import { lineup, matchHref, sportLabel } from "@/lib/events";
import { resolveMatch } from "@/lib/matches";
import { readBannerUnit } from "@/lib/player-banner";
import { getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };
const loadSchedule = cache(getSchedule);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug }, schedule] = await Promise.all([params, loadSchedule()]);
  const match = resolveMatch(schedule, slug);
  if (match.state !== "found") return { title: "Match unavailable", robots: { index: false } };
  const { event } = match;
  const title = event.title;
  const description = `${event.tournament?.name || sportLabel(event.sport)} fixture. See kickoff time and watch when a stream is assigned.`;
  const path = matchHref(event.slug);
  const artwork = event.tournament?.logo ?? event.teams?.home?.logo ?? event.teams?.away?.logo;
  return {
    title, description, alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "Gluey Sports", type: "website", ...(artwork ? { images: [artwork] } : {}) },
  };
}

export default async function MatchPage({ params }: Props) {
  const [{ slug }, schedule] = await Promise.all([params, loadSchedule()]);
  const match = resolveMatch(schedule, slug);
  if (match.state === "missing") notFound();
  const event = match.state === "found" ? match.event : null;
  const banners = {
    mobile: readBannerUnit(process.env.ADSTERRA_MOBILE_SCRIPT_URL, process.env.ADSTERRA_MOBILE_KEY, 320, 50),
    desktop: readBannerUnit(process.env.ADSTERRA_DESKTOP_SCRIPT_URL, process.env.ADSTERRA_DESKTOP_KEY, 728, 90),
  };

  return <div className="wrap page-space match-page">
    <ScheduleRefresh />
    <Link href="/schedule" className="subtle-link back-link"><Icon name="arrow" width="16" height="16" /> Sports schedule</Link>
    <FeedNotice schedule={schedule} />
    {event ? <>
      <div className="page-intro match-intro">
        <div className="match-context">
          <span className="tournament"><Artwork name={event.tournament?.name || event.sport} url={event.tournament?.logo} size={24} />
            {event.tournament?.name || sportLabel(event.sport)}</span>
          {event.status === "live" ? <LiveBadge /> : <span className="sport-label">UPCOMING</span>}
        </div>
        <h1>{event.title}</h1>
        <p className="kickoff"><Icon name="clock" width="16" height="16" /><Kickoff timestamp={event.timestamp} full /></p>
      </div>
      <div className="match-detail-grid">
        <ClockProvider><MatchPlayer key={event.slug} event={event} banners={banners} /></ClockProvider>
        <MatchChat key={event.slug} slug={event.slug} />
      </div>
      <aside className="match-details" aria-labelledby="details-title">
        <h2 id="details-title">Match details</h2>
        {lineup(event).map((team) => team && <div key={team === event.teams?.home ? "home" : "away"} className="team">
          <Artwork name={team.name} url={team.logo} size={36} /> {team.name}
        </div>)}
        <dl>
          <div><dt>Sport</dt><dd>{sportLabel(event.sport)}</dd></div>
          <div><dt>Competition</dt><dd>{event.tournament?.name || "Unavailable"}</dd></div>
          <div><dt>Kickoff</dt><dd><Kickoff timestamp={event.timestamp} full /></dd></div>
        </dl>
      </aside>
    </> : <div className="page-intro"><h1>Match temporarily unavailable</h1><p>We’ll check for the match again when the schedule refreshes.</p></div>}
  </div>;
}
