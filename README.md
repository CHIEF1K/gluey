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
curl -i 'http://localhost:3000/robots.txt'
curl -i -A 'Googlebot' 'http://localhost:3000/api/schedule'
```

The crawler check returns `403`, and `robots.txt` remains readable with a site-wide disallow rule. Regular browser requests receive a no-index directive. The schedule endpoint returns `200` with fresh or stale cached data, or `503` before the first successful worker cycle. An empty fresh list is valid. Use the schedule at a 360px viewport and change sport, status, date, and page. Use / or Cmd+K to open search and Escape to dismiss it. Open an upcoming match to verify the countdown. When a stream is assigned inside the player window, check server selection and fullscreen. A missing slug returns a friendly 404 with a fresh snapshot.

## Cache and deployment

Run the worker and web process on the same host with a shared persistent local volume. Set `SCHEDULE_CACHE_DIR` and `SITE_URL` in the environment or `.env.local`. A SQLite write lock prevents a second worker from polling the directory. The web process reads the atomically replaced JSON cache. A stateless filesystem or a filesystem without SQLite locking support needs a different storage and worker arrangement.

- One worker polls `GET https://sportsbite.org/api/schedule` every 60 seconds in the normal case. It uses `status=all`, requests up to 100 fixtures per page, follows `pagination.pages`, and stores each page's ETag for `If-None-Match`. A `304` reuses its cached body. Browser requests read Gluey Sports data, so opening more tabs adds no upstream schedule traffic.
- Only validated complete results replace the last good snapshot. On `429` the worker honors `Retry-After`, backs off with jitter, and can resume from the affected page. A conservative rolling request budget includes conditional calls. A `503` retries after 15 seconds. A `400` halts polling so the query can be corrected. After fixing an invalid query, stop the worker and clear or move the cached `schedule.json` to reset that persistent halt.
- Upcoming fixtures can have no player and artwork can fill in later. The player mounts only inside the 30-minute window. Gluey Sports checks only the selected public embed using a bounded, short-cached server-side HEAD request. A provider `404` or `425` has its own message. The iframe remains available when HEAD cannot determine status. The provider requires a standard iframe on an unsandboxed page and supplies its own controls, advertising, and attribution.
- Feed traffic shares the provider's per-IP limit. Keep one worker per egress IP, avoid rotating IPs and bulk-loading players, and use documented public endpoints. Quality and language come from SportsBite and can differ from playback.

Match chat runs on Gluey Sports. Guests choose a display name, and each match slug has its own room. The chat composer includes an emoji picker, and viewers can enable a chime for incoming messages. Messages refresh every few seconds, expire after 24 hours, and are stored in `chat.sqlite` in the same persistent directory. Keep that directory writable by the Next.js process. The service limits posting per guest and per room.

Viewers can report a stream issue from the match player. Reports stay on the Gluey Sports server in `stream-reports.sqlite` in the same persistent directory. Review the latest entries with `npm run stream-reports`. Repeated reports for the same match, server, and reason are grouped within a 30-second window.

Live TV is available at `/live-tv`. The server reads the public [OnDemand / DAMITV catalog](https://ondemand.st/#api) and uses its 24/7 channel entries. Each web process shares one in-memory catalog refreshed on demand at most once per minute. A conditional request sends the previous ETag, and failed refreshes keep the last good channel list and honor `Retry-After`. The browser loads the provider’s iframe only for the selected channel. Live TV needs no API key or separate worker.

The welcome banner uses Discord’s approximate member and online counts from the configured invite. The Telegram channel’s public preview supplies its subscriber count. For Telegram’s API count, optionally set the server-side `TELEGRAM_BOT_TOKEN` for a bot with access to the channel. Telegram's Bot API does not supply an online count for this banner. The server caches successful and unavailable counts for five minutes. Set `CONTACT_EMAIL` if you have a support mailbox to list alongside Discord on the Contact page.

To enable display banners before match playback, set the four `ADSTERRA_*` variables shown in `.env.example` on the web server. Use the script URL and key from each approved banner unit. Only one unit loads, based on the available player width. The Watch button is available immediately and opens the original stream player without waiting for the ad. Server changes and reloads within that match page keep the banner dismissed.

Schedule and streams are provided as-is by [SportsBite](https://sportsbite.org/).
