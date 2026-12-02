import Link from "next/link";
import { Icon } from "@/components/icons";

export default function MatchNotFound() {
  return <div className="wrap page-space">
    <div className="page-intro">
      <span className="section-icon"><Icon name="calendar" /></span>
      <h1>Match moved or removed</h1>
      <p>Check the schedule for the latest fixture and kickoff time.</p>
    </div>
    <Link className="button" href="/schedule">Browse schedule <Icon name="arrow" width="17" height="17" /></Link>
  </div>;
}
