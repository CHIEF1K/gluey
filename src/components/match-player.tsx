"use client";

import { useEffect, useState } from "react";
import type { ScheduleEvent } from "@/lib/sportsbite/types";
import { PLAYER_WINDOW_MS, playerState, playerUrl } from "@/lib/player";
import type { PlayerCheck } from "@/lib/player-status";
import type { PlayerBanners } from "@/lib/player-banner";
import { countdown, useClock } from "./clock";
import { Icon } from "./icons";
import { ReportStream } from "./report-stream";
import { WatchBanner } from "./watch-banner";

export function MatchPlayer({ event, banners }: { event: ScheduleEvent; banners: PlayerBanners }) {
  const now = useClock();
  const [server, setServer] = useState("");
  const [reload, setReload] = useState(0);
  const [watchStarted, setWatchStarted] = useState(false);
  const selected = event.streams.find((item) => item.id === server);
  const current = selected ?? event.streams[0];
  const state = playerState(event, now, server);
  const url = playerUrl(event, server);
  const [check, setCheck] = useState<{ key: string; status: PlayerCheck } | null>(null);
  const playerKey = `${event.id}:${current?.id}:${url}:${reload}`;
  const status = check?.key === playerKey ? check.status : null;
  const showWatchBanner = !watchStarted && Boolean(banners.mobile || banners.desktop);
  const slug = event.slug;
  const selectedId = selected?.id ?? "";

  useEffect(() => {
    if (state !== "ready" || !url) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ server: selectedId });
    const endpoint = `/api/match/${encodeURIComponent(slug)}/player?${query}`;
    const setStatus = (status: PlayerCheck) => {
      if (!controller.signal.aborted) setCheck({ key: playerKey, status });
    };
    fetch(endpoint, { signal: controller.signal })
      .then((response) => response.json() as Promise<{ status: PlayerCheck }>)
      .then((result) => setStatus(result.status))
      .catch(() => setStatus("unknown"));
    return () => controller.abort();
  }, [playerKey, selectedId, slug, state, url]);

  const until = now === null ? 0 : event.timestamp - PLAYER_WINDOW_MS - now;

  return <section className="player-shell" aria-labelledby="watch-title">
    <div className="player-header">
      <h2 id="watch-title"><Icon name="play" /> Match player</h2>
      {(state === "ready" || event.status === "live") && <div className="player-actions">
        {state === "ready" && !showWatchBanner && <button type="button" className="button" onClick={() => setReload((value) => value + 1)}>
          <Icon name="reload" width="16" height="16" /> Reload player
        </button>}
        <ReportStream slug={slug} server={current} />
      </div>}
    </div>
    {state === "ready" && url && (status === "ready" || status === "unknown")
      ? showWatchBanner ? <WatchBanner banners={banners} onWatch={() => setWatchStarted(true)} /> : <iframe
          key={playerKey}
          src={url} title={`Live player for ${event.title}`} loading="lazy"
          style={{ width: "100%", aspectRatio: "16 / 9", border: 0, display: "block" }}
          allow="autoplay; fullscreen; picture-in-picture" allowFullScreen
        />
      : <div className="player-placeholder">
          <span className="player-symbol"><Icon name={state === "early" ? "clock" : "play"} width="27" height="27" /></span>
          {state === "early" ? <div>
            <p className="player-title">Player opens 30 minutes before kickoff</p>
            <p className="player-countdown">Opens in {countdown(until)}</p>
          </div> : <div role="status">
            <p className="player-title">{status === "removed" ? "The selected player is unavailable" :
              status === "early" ? "The player hasn’t opened yet" :
              state === "unassigned" || status === "unassigned" ? "Stream not yet available" : "Checking player availability"}</p>
            {status === "removed" && <p>Try another server if available, or check the schedule for changes.</p>}
            {status === "early" && <p>Check the listed kickoff time and try reloading in a moment.</p>}
            {(state === "unassigned" || status === "unassigned") && <p>Check back closer to kickoff. The player appears when a server is assigned.</p>}
          </div>}
        </div>}
    <div className="player-controls">
      {event.streams.length > 0 && <div className="server-row">
        <label htmlFor="stream-server"><Icon name="layers" width="16" height="16" /> Server</label>
        <select id="stream-server" value={selected?.id ?? ""} onChange={(change) => setServer(change.target.value)}>
          <option value="" disabled={!event.embed_url}>Automatic</option>
          {event.streams.map((stream) => <option key={stream.id} value={stream.id}>{stream.name}</option>)}
        </select>
        {current && (current.quality || current.language) && <span>
          {[current.quality, current.language].filter(Boolean).join(" · ")} (source metadata)
        </span>}
      </div>}
    </div>
  </section>;
}
