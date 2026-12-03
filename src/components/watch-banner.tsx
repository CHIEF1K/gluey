"use client";

import { useEffect, useRef, useState } from "react";
import { bannerDocument, selectBanner, type BannerUnit, type PlayerBanners } from "@/lib/player-banner";
import { Icon } from "./icons";

export function WatchBanner({ banners, onWatch }: { banners: PlayerBanners; onWatch: () => void }) {
  const slot = useRef<HTMLDivElement>(null);
  const [unit, setUnit] = useState<BannerUnit | null>(null);
  const { mobile, desktop } = banners;

  useEffect(() => {
    const element = slot.current;
    if (!element) return;

    function measure(width: number) {
      setUnit(selectBanner({ mobile, desktop }, width));
    }

    measure(element.clientWidth);
    const observer = new ResizeObserver(([entry]) => measure(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [mobile, desktop]);

  return <div className="watch-banner">
    <button type="button" className="button watch-banner-button" onClick={onWatch}>
      <Icon name="play" width="18" height="18" />
      <span>{unit && unit.width === desktop?.width ? "Close ad and watch" : "Watch stream"}</span>
    </button>
    <div ref={slot} className="watch-banner-slot">
      {unit && <div className="watch-banner-ad">
        <span>Advertisement</span>
        <iframe key={unit.scriptUrl}
          title="Advertisement"
          width={unit.width}
          height={unit.height}
          srcDoc={bannerDocument(unit)}
          sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
          loading="lazy"
        />
      </div>}
    </div>
  </div>;
}
