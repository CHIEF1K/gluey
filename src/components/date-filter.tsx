"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { scheduleHref } from "@/lib/filters";
import type { Filters } from "@/lib/filters";

export function DateFilter({ filters }: { filters: Filters }) {
  const [zone, setZone] = useState(filters.zone);
  useEffect(() => setZone(Intl.DateTimeFormat().resolvedOptions().timeZone), []);

  return <form action="/schedule" className="date-filter">
    {filters.sport && <input type="hidden" name="sport" value={filters.sport} />}
    {filters.status !== "all" && <input type="hidden" name="status" value={filters.status} />}
    <input type="hidden" name="zone" value={zone} />
    <label htmlFor="schedule-date">Date <span className="sr-only">in {zone}</span></label>
    <input id="schedule-date" type="date" name="date" defaultValue={filters.date} />
    <button className="button" type="submit">Apply</button>
    {filters.date && <Link href={scheduleHref(filters, { date: "", page: 1 })} className="subtle-link">Clear date</Link>}
  </form>;
}
