# Gluey Sports

A Next.js App Router site for live and upcoming fixtures, local kickoff times, search, and SportsBite embeds. The UI uses TypeScript, Tailwind CSS, and original Gluey Sports branding.

## Run locally

Use Node.js 22.18 or later and npm. No SportsBite account or API key is needed.

```sh
npm ci
cp .env.example .env.local
npm run worker
```

In a second terminal, from the same project directory:

```sh
npm run dev
```

Open [Gluey Sports on localhost](http://localhost:3000). The worker fetches on startup. `npm run worker -- --once` performs at most one due cycle and respects the persisted cooldown. For production, use `npm run build` followed by `npm start`, with the worker supervised as a separate long-running process.

## Verify

```sh
npm test
npm run typecheck
npm run build
curl -i 'http://localhost:3000/api/schedule'
curl -i 'http://localhost:3000/sitemap.xml'
```

The schedule endpoint returns `200` with fresh or stale cached data, or `503` before the first successful worker cycle. An empty fresh list is valid. Use the schedule at a 360px viewport and change sport, status, date, and page. Use / or Cmd+K to open search and Escape to dismiss it. Open an upcoming match to verify the countdown. When a stream is assigned inside the player window, check server selection and fullscreen. A missing slug returns a friendly 404 with a fresh snapshot.

## Cache and deployment

Run the worker and web process on the same host with a shared persistent local volume. Set `SCHEDULE_CACHE_DIR` and `SITE_URL` in the environment or `.env.local`. A SQLite write lock prevents a second worker from polling the directory. The web process reads the atomically replaced JSON cache. A stateless filesystem or a filesystem without SQLite locking support needs a different storage and worker arrangement.

- One worker polls `GET https://sportsbite.org/api/schedule` every 60 seconds in the normal case. It uses `status=all`, requests up to 100 fixtures per page, follows `pagination.pages`, and stores each page's ETag for `If-None-Match`. A `304` reuses its cached body. Browser requests read Gluey Sports data, so opening more tabs adds no upstream schedule traffic.
- Only validated complete results replace the last good snapshot. On `429` the worker honors `Retry-After`, backs off with jitter, and can resume from the affected page. A conservative rolling request budget includes conditional calls. A `503` retries after 15 seconds. A `400` halts polling so the query can be corrected. After fixing an invalid query, stop the worker and clear or move the cached `schedule.json` to reset that persistent halt.
- Upcoming fixtures can have no player and artwork can fill in later. The player mounts only inside the 30-minute window. Gluey Sports checks only the selected public embed using a bounded, short-cached server-side HEAD request. A provider `404` or `425` has its own message. The iframe remains available when HEAD cannot determine status. The original player controls, ads, and attribution remain visible.
- Feed traffic shares the provider's per-IP limit. Keep one worker per egress IP, avoid rotating IPs and bulk-loading players, and use documented public endpoints. Quality and language come from SportsBite and can differ from playback.

Schedule and streams are provided as-is by [SportsBite](https://sportsbite.org/).
