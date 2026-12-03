"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import type { TvChannel } from "@/lib/live-tv";

export function TvPlayer({ channel }: { channel: TvChannel }) {
  const [reload, setReload] = useState(0);

  return <section className="tv-player" id="tv-player" aria-labelledby="tv-player-title">
    <div className="tv-player-header">
      <h2 id="tv-player-title"><Icon name="tv" />{channel.name}</h2>
      <div className="tv-player-actions">
        <button type="button" className="button" onClick={() => setReload((count) => count + 1)}>
          <Icon name="reload" width="16" height="16" /> Reload player
        </button>
        <Link href="/live-tv#tv-channels-title" prefetch={false} className="icon-button" aria-label="Close player" title="Close player">
          <Icon name="close" />
        </Link>
      </div>
    </div>
    <iframe key={`${channel.embedUrl}:${reload}`}
      title={`${channel.name} live TV player`}
      src={channel.embedUrl}
      loading="lazy"
      allow="autoplay; fullscreen; picture-in-picture"
      allowFullScreen
    />
    <p className="tv-player-help">If the channel doesn’t start, reload the player or choose another channel.</p>
  </section>;
}
