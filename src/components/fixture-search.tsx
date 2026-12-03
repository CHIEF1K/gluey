"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { matchHref, sportLabel } from "@/lib/events";
import { searchFixtures } from "@/lib/search";
import type { SearchFixture } from "@/lib/search";
import { Kickoff } from "./clock";
import { Icon } from "./icons";
import { LiveBadge } from "./match-card";

export function FixtureSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const lastLoaded = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState<SearchFixture[] | null>(null);
  const [status, setStatus] = useState<"idle" | "fresh" | "stale" | "error">("idle");
  const results = index ? searchFixtures(index, query) : [];

  function showSearch() {
    if (!dialog.current || dialog.current.open) return;
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.current.showModal();
    setOpen(true);
    input.current?.focus();
  }

  useEffect(() => {
    function keydown(event: KeyboardEvent) {
      const target = event.target instanceof HTMLElement ? event.target : null;
      const editable = target?.isContentEditable || target?.matches("input, textarea, select");
      const command = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const slash = event.key === "/" && !editable && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (event.isComposing || (!command && !slash) || document.querySelector("dialog[open]")) return;
      event.preventDefault();
      showSearch();
    }
    document.addEventListener("keydown", keydown);
    return () => document.removeEventListener("keydown", keydown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    let requesting = false;
    async function loadIndex() {
      if (requesting || document.visibilityState !== "visible" || Date.now() - lastLoaded.current < 60_000) return;
      requesting = true;
      try {
        const response = await fetch("/api/search", { signal: controller.signal });
        if (!response.ok) throw new Error("Search unavailable");
        const data: { events: SearchFixture[]; state: "fresh" | "stale" } = await response.json();
        if (controller.signal.aborted) return;
        lastLoaded.current = Date.now();
        setIndex(data.events);
        setStatus(data.state);
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      } finally {
        requesting = false;
      }
    }

    void loadIndex();
    const timer = window.setInterval(loadIndex, 60_000);
    document.addEventListener("visibilitychange", loadIndex);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", loadIndex);
    };
  }, [open, retry]);

  return <>
    <button type="button" className="search-trigger" onClick={showSearch} aria-haspopup="dialog"
      aria-keyshortcuts="/ Meta+K Control+K" aria-label="Search fixtures">
      <Icon name="search" width="18" height="18" /> <span>Search fixtures</span><kbd aria-hidden="true">/</kbd>
    </button>
    <dialog ref={dialog} className="search-dialog" aria-labelledby="search-title" onKeyDown={(event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.currentTarget.close();
      }
    }} onClose={() => {
      setOpen(false);
      setQuery("");
      opener.current?.focus();
    }}>
      <div className="search-dialog-header">
        <h2 id="search-title">Search fixtures</h2>
        <button type="button" className="icon-button" aria-label="Close search" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
      </div>
      <label className="search-input"><Icon name="search" width="19" height="19" />
        <span className="sr-only">Team, tournament, or match name</span>
        <input ref={input} placeholder="Team, tournament, or match…" type="search" value={query} maxLength={160}
          autoComplete="off" onChange={(event) => setQuery(event.target.value)} />
      </label>
      {status === "error" && <div className="search-message" role="status">
        {index ? "Showing the last available search results." : "Search is temporarily unavailable."}
        <button type="button" className="subtle-link" onClick={() => {
          lastLoaded.current = 0;
          setStatus(index ? "stale" : "idle");
          setRetry((value) => value + 1);
        }}>Retry</button>
      </div>}
      {status === "stale" && <p className="search-message" role="status">Showing the last available schedule.</p>}
      {query.trim() && <>
        <p className="search-message" role="status">{index
          ? results.length ? `${results.length} ${results.length === 1 ? "result" : "results"}` : "No fixtures found."
          : status === "idle" ? "Loading fixtures…" : null}</p>
        <ul className="search-results">
          {results.slice(0, 20).map((event) => <li key={`${event.slug}-${event.timestamp}`}>
            <Link href={matchHref(event.slug)} prefetch={false} onClick={() => dialog.current?.close()}>
              <span><strong>{event.title}</strong><small>{event.tournament || sportLabel(event.sport)} · <Kickoff timestamp={event.timestamp} /></small></span>
              {event.status === "live" ? <LiveBadge /> : <Icon name="chevron" width="16" height="16" />}
            </Link>
          </li>)}
        </ul>
        {results.length > 20 && <p className="search-message">Showing the first 20 results. Add more terms to narrow your search.</p>}
      </>}
    </dialog>
  </>;
}
