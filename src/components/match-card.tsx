import Link from "next/link";
import { lineup, matchHref, sportLabel } from "@/lib/events";
import type { ScheduleEvent } from "@/lib/sportsbite/types";
import { Artwork } from "./artwork";
import { Kickoff, StartsIn } from "./clock";
import { Icon } from "./icons";

export function LiveBadge() {
  return <span className="live-badge"><span aria-hidden="true" />LIVE</span>;
}

export function MatchCard({ event }: { event: ScheduleEvent }) {
  const teams = lineup(event);
  const showTeams = teams[0] || teams[1];
  return <li>
    <Link className="match-card" href={matchHref(event.slug)} aria-label={`${event.title}, ${event.status}`}>
      <div className="match-meta">
        <span className="tournament"><Artwork name={event.tournament?.name || event.sport} url={event.tournament?.logo} size={23} />
          <span className="truncate">{event.tournament?.name || sportLabel(event.sport)}</span>
        </span>
        {event.status === "live" ? <LiveBadge /> : <span className="sport-label">{sportLabel(event.sport)}</span>}
      </div>
      <div className="lineup">
        {showTeams ? teams.map((team, index) => {
          const name = team?.name ?? "TBD";
          return <div className="team" key={index}><Artwork name={name} url={team?.logo} /> <span>{name}</span></div>;
        }) : <div className="team">{event.title}</div>}
      </div>
      <div className="match-bottom">
        <span className="kickoff"><Icon name="clock" width="15" height="15" /><Kickoff timestamp={event.timestamp} /></span>
        {event.status === "live" ? <Icon name="arrow" width="18" height="18" /> : <StartsIn timestamp={event.timestamp} />}
      </div>
    </Link>
  </li>;
}
