"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/icons";

export function FixtureRail({ id, title, children, actions }: {
  id: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ previous: false, next: false });
  const trackId = `${id}-fixtures`;

  useEffect(() => {
    const list = track.current;
    if (!list) return;

    function update() {
      if (!list) return;
      const previous = list.scrollLeft > 2;
      const next = list.scrollLeft + list.clientWidth < list.scrollWidth - 2;
      setEdges((current) => current.previous === previous && current.next === next ? current : { previous, next });
    }

    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [children]);

  function move(direction: number) {
    const list = track.current;
    if (!list) return;
    const cardWidth = list.firstElementChild?.getBoundingClientRect().width ?? list.clientWidth;
    const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0;
    const step = cardWidth + gap;
    const count = Math.max(1, Math.floor(list.clientWidth / step));
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollBy({ left: direction * count * step, behavior: reducedMotion ? "instant" : "smooth" });
  }

  return <section id={id} className="home-section" aria-labelledby={`${id}-title`}>
    <div className="home-section-header">
      <h2 id={`${id}-title`}>{title}</h2>
      <div className="home-section-actions">
        {actions}
        <div className="home-rail-controls" hidden={!edges.previous && !edges.next}>
          <button type="button" aria-controls={trackId} aria-label={`Previous ${title} fixtures`}
            disabled={!edges.previous} onClick={() => move(-1)}>
            <Icon className="home-rail-back" name="chevron" width="18" height="18" />
          </button>
          <button type="button" aria-controls={trackId} aria-label={`Next ${title} fixtures`}
            disabled={!edges.next} onClick={() => move(1)}>
            <Icon name="chevron" width="18" height="18" />
          </button>
        </div>
      </div>
    </div>
    <ul className="home-event-row" id={trackId} ref={track}>
      {children}
    </ul>
  </section>;
}
