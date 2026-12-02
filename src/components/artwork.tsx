"use client";

import { useState } from "react";

export function Artwork({ name, url, size = 32 }: { name: string; url?: string | null; size?: number }) {
  const [failed, setFailed] = useState<string | null>(null);
  const initials = name.trim().split(/\s+/u).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
  return <span aria-hidden="true" className="artwork" style={{ width: size, height: size }}>
    {url && failed !== url
      ? <img src={url} width={size} height={size} loading="lazy" decoding="async" alt="" onError={() => setFailed(url)} />
      : <span>{initials || "?"}</span>}
  </span>;
}
