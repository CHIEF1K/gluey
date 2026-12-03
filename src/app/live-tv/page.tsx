import type { Metadata } from "next";
import Link from "next/link";
import { Artwork } from "@/components/artwork";
import { Icon } from "@/components/icons";
import { EmptyFixtures } from "@/components/schedule-states";
import { getTvCatalog } from "@/lib/live-tv";
import { TvPlayer } from "./tv-player";
import "./live-tv.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Live TV",
  description: "Browse 24/7 channels and watch live TV on Gluey Sports.",
};

export default async function LiveTvPage({ searchParams }: { searchParams: Promise<{ channel?: string | string[] }> }) {
  const [{ channel }, catalog] = await Promise.all([searchParams, getTvCatalog()]);
  const selected = typeof channel === "string" ? catalog.channels.find((item) => item.id === channel) : undefined;

  return <div className="wrap page-space tv-page">
    <div className="page-intro">
      <span className="section-icon"><Icon name="tv" /></span>
      <h1>Live TV</h1>
      <p>Choose a 24/7 channel to start watching.</p>
    </div>

    {catalog.state === "unavailable" ? (
      <EmptyFixtures title="Live TV is temporarily unavailable" message="Check back shortly for the channel list." />
    ) : <>
      {catalog.state === "stale" && <p className="notice" role="status">Showing the last available channel list. Some channels may have changed.</p>}
      {channel && !selected && <p className="notice" role="status">That channel is unavailable. Choose a channel from the list.</p>}

      {selected && <TvPlayer key={selected.id} channel={selected} />}
      {catalog.channels.length ? <section aria-labelledby="tv-channels-title">
        <div className="results-header">
          <h2 id="tv-channels-title">Channels</h2>
          <div>{catalog.channels.length} available</div>
        </div>
        <ul className="tv-channel-grid">
          {catalog.channels.map((item) => <li key={item.id}>
            <Link className="tv-channel" href={`/live-tv?channel=${encodeURIComponent(item.id)}#tv-player`}
              aria-current={item.id === selected?.id ? "true" : undefined} prefetch={false}>
              <Artwork name={item.name} url={item.poster} size={78} />
              <span className="tv-channel-name">
                <strong>{item.name}</strong>
                {item.category && <small>{item.category}</small>}
              </span>
              <span className="tv-channel-play"><Icon name="play" width="17" height="17" /></span>
            </Link>
          </li>)}
        </ul>
      </section> : <EmptyFixtures title="No channels listed" message="Channels will appear when OnDemand updates its feed." />}
    </>}

  </div>;
}
