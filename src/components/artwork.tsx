"use client";

import { useState } from "react";

export function Artwork({ name, url, size = 32 }: { name: string; url?: string | null; size?: number }) {
  const [loaded, setLoaded] = useState<string | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const hasImage = Boolean(url && loaded === url && failed !== url);
  const initials = name.trim().split(/\s+/u).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
  return <span aria-hidden="true" className="artwork" data-loaded={hasImage || undefined} style={{ width: size, height: size }}>
    {!hasImage && <span>{initials || "?"}</span>}
    {url && failed !== url && <img src={url} width={size} height={size} loading="lazy" decoding="async" alt=""
      ref={(image) => {
        if (image?.complete && image.naturalWidth > 0) setLoaded(url);
      }}
      onLoad={() => setLoaded(url)}
      onError={() => setFailed(url)} />}
  </span>;
}
