import { constants } from "node:fs";
import { access, stat } from "node:fs/promises";
import type { Metadata } from "next";
import { Kickoff } from "@/components/clock";
import { getTvCatalog } from "@/lib/live-tv";
import { cacheDirectory, getSchedule } from "@/lib/sportsbite/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Status" };

const labels = { fresh: "Available", stale: "Showing cached data", unavailable: "Unavailable" } as const;

async function checkServerStorage() {
  try {
    const directory = await stat(cacheDirectory);
    if (!directory.isDirectory()) return false;
    await access(cacheDirectory, constants.R_OK | constants.W_OK | constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

export default async function StatusPage() {
  const [schedule, tv, storageReady] = await Promise.all([getSchedule(), getTvCatalog(), checkServerStorage()]);
  const checkedAt = Date.now();

  return <article className="wrap page-space info-page">
    <div className="page-intro">
      <h1>Service status</h1>
      <p>Checked <Kickoff timestamp={checkedAt} full /></p>
    </div>
    <dl className="status-list">
      <div>
        <dt>Gluey Sports website</dt>
        <dd className="status-tag" data-state="fresh">Responding</dd>
      </div>
      <div>
        <dt>Gluey Sports server storage</dt>
        <dd className="status-tag" data-state={storageReady ? "fresh" : "unavailable"}>
          {storageReady ? "Accessible" : "Unavailable"}
        </dd>
      </div>
      <div>
        <dt>Match schedule</dt>
        <dd className="status-tag" data-state={schedule.state}>{labels[schedule.state]}</dd>
      </div>
      <div>
        <dt>Live TV channel listings</dt>
        <dd className="status-tag" data-state={tv.state}>{labels[tv.state]}</dd>
      </div>
    </dl>
    <p className="status-note">This page checks server access to app storage and the availability of listings. Playback depends on the individual channel or match stream.</p>
  </article>;
}
