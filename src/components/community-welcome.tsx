"use client";

import { useEffect, useRef, useState } from "react";
import { communityLinks } from "@/lib/community";
import type { CommunityCounts } from "@/lib/community-counts";
import { Icon } from "./icons";

const SEEN_KEY = "gluey-community-welcome-seen";
const SHOW_DELAY_MS = 1100;
let shownInPage = false;

function hasSeenWelcome() {
  if (shownInPage) return true;
  try { return localStorage.getItem(SEEN_KEY) === "1"; } catch { return false; }
}

export function CommunityWelcome() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [counts, setCounts] = useState<CommunityCounts | null>(null);

  useEffect(() => {
    if (hasSeenWelcome()) return;
    let timer: number | undefined;
    const controller = new AbortController();

    function show() {
      const element = dialog.current;
      if (!element || hasSeenWelcome() || document.visibilityState === "hidden") return;
      if (document.querySelector("dialog[open]")) {
        timer = window.setTimeout(show, SHOW_DELAY_MS);
        return;
      }
      element.showModal();
      shownInPage = true;
      try { localStorage.setItem(SEEN_KEY, "1"); } catch {}
      fetch("/api/community", { signal: controller.signal })
        .then((response) => response.ok ? response.json() as Promise<CommunityCounts> : null)
        .then((result) => { if (!controller.signal.aborted) setCounts(result); })
        .catch(() => {});
    }

    function queue() {
      window.clearTimeout(timer);
      if (document.visibilityState === "visible" && !hasSeenWelcome()) {
        timer = window.setTimeout(show, SHOW_DELAY_MS);
      }
    }

    queue();
    document.addEventListener("visibilitychange", queue);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", queue);
    };
  }, []);

  return <dialog ref={dialog} className="community-welcome" aria-labelledby="community-welcome-title"
    aria-describedby="community-welcome-description" onClick={(event) => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    }}>
    <div className="community-welcome-content">
      <div className="community-welcome-header">
        <img src="/icon.svg" width="42" height="42" alt="" />
        <button type="button" className="icon-button" aria-label="Close community welcome" onClick={() => dialog.current?.close()}>
          <Icon name="close" width="19" height="19" />
        </button>
      </div>
      <h2 id="community-welcome-title">Join the Gluey Sports community</h2>
      <p id="community-welcome-description">Get stream alerts, join match chats, and find backup links for matches.</p>
      <div className="community-welcome-links">
        {communityLinks.map(({ label, brand, href }) => {
          const members = counts?.discord?.members;
          const online = counts?.discord?.online;
          const subscribers = counts?.telegram?.subscribers;
          const stats = brand === "discord" ? [
            members == null ? "" : `~${members.toLocaleString()} ${members === 1 ? "member" : "members"}`,
            online == null ? "" : `~${online.toLocaleString()} online`,
          ].filter(Boolean).join(" · ") : subscribers == null ? ""
            : `${subscribers.toLocaleString()} ${subscribers === 1 ? "subscriber" : "subscribers"}`;
          return <a key={brand} href={href}
            target="_blank" rel="noopener noreferrer" onClick={() => dialog.current?.close()}>
            <img className={`community-logo community-logo-${brand}`} src={`/community/${brand}.svg`}
              width="30" height="30" alt="" />
            <span className="community-welcome-label">
              <span>Join {label}</span>
              {stats && <small>{stats}</small>}
            </span>
            <Icon name="diagonal" width="16" height="16" />
          </a>;
        })}
      </div>
      <button type="button" className="community-welcome-dismiss" onClick={() => dialog.current?.close()}>Not now</button>
    </div>
  </dialog>;
}
