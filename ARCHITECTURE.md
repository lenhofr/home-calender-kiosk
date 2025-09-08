## Home Calendar Kiosk — Architecture

This document describes how the app is put together, how it talks to Google Calendar, how we make it touchscreen-friendly, and how to run it as a kiosk on a Raspberry Pi. It also tracks current implementation status and forward-looking work.

### Goals
- Show monthly, weekly, and daily views from a (currently single) Google Calendar.
- Run unattended on a wall/desk display (kiosk) with touch interactions.
- Be resilient to network blips and respectful of Google API quotas.
- Keep local setup trivial (single startup script + mock mode) to encourage iteration.

### Current Implementation Status (snapshot)
Done:
- Monorepo structure (client, server, shared, scripts).
- Unified `GET /api/calendar/events` endpoint with in-memory TTL cache.
- Mock mode event generator (no Google credentials needed for local dev).
- React client (Month / Week / Day) with click-to-day navigation and footer navigation.
- View switcher + light/dark theme toggle (preference persisted).
- Week view event filtering & Monday-aligned week grid.
- Date navigation (previous/next, today) via shared hook logic.
- Raspberry Pi helper scripts scaffold (`setup-pi.sh`, `kiosk.service`).
- Port bumping & combined startup script (`run-local.sh`).

In Progress / Partial:
- OAuth bootstrap (manual refresh token acquisition still manual; need a guided script).
- Touch gestures (swipe) not yet implemented—currently tap + buttons only.
- Offline/prefetch cache logic stubbed in hook conceptually; service worker not yet implemented.
- Robust error UI (basic loading + silent failure fallback only).

Not Yet Implemented:
- Multi-calendar aggregation.
- Event overlapping layout (vertical / timeline stacking in day & week views).
- Service worker with stale-while-revalidate JSON caching.
- Device authorization flow alternative to manual refresh token.
- Systemd watchdog and crash relaunch script.
- Automated tests (unit for date utilities, integration for API normalization).
- Metrics/health endpoints.
- Token encryption at rest / rotation utilities.
- Gesture + accessibility refinements (ARIA roles, keyboard shortcuts, focus order).

## System overview

- Client (packages/client)
	- React + Vite single-page app (PWA-capable) optimized for large displays.
	- Views: Month, Week, Day; navigation by touch (swipe/tap) and by time shortcuts.
	- Fetches normalized events from our server; no secrets in the browser.
	- Optional offline cache of the last successful fetch for resilience.

- Server (packages/server)
	- Node.js + Express REST API.
	- Handles OAuth2 to Google, token refresh, and calls the Google Calendar API.
	- Provides a narrow surface area: fetch events for a date range and calendar ID(s).
	- Adds caching, normalization, and rate limiting.

- Shared (shared)
	- Types and small utilities used by both client and server to keep event shapes consistent.

- Scripts (scripts)
	- Raspberry Pi setup scripts (install Chromium, configure Openbox/Xorg) and a systemd unit for kiosk mode.

### Visual Diagram

```mermaid
flowchart LR
	subgraph Touchscreen / Pi
		A[Client SPA\nReact/Vite] -- GET /api/calendar/events?start&end --> B[Server API\nExpress]
		A <-- JSON Event[] (normalized) --> B
	end

	subgraph Server
		B --> C[In-Memory Cache\nTTL / key by range]
		B -->|Miss / Stale| D[Google Calendar Service]
		B -->|Mock Mode| E[Mock Event Generator]
		D -->|fetch events| G[(Google Calendar API)]
		D --> F[OAuth2 Token Refresh]
		F --> G
	end

	A <-- Shared Types --> B
	B <-- Shared Types --> D

	subgraph Shared
		S[Type Definitions\nDate Utils]
	end
	S -.-> A
	S -.-> B
	S -.-> D

	subgraph Ops / Kiosk
		K[systemd Service\nChromium Kiosk]
	end
	K --> A
```

Legend:
- Mock mode bypasses Google entirely (deterministic generated events).
- Cache reduces Google quota usage; refresh token flow handled server-side.
- Shared types ensure consistent event shape across layers.

## Data flow

1) Client requests events for a time window (start, end) and desired granularity (day/week/month).
2) Server validates inputs, computes the minimal Google query ranges, and looks up cache.
3) If cache miss/stale, server queries Google Calendar API with an OAuth2 access token (refresh as needed).
4) Server normalizes results into shared types and returns JSON to the client.
5) Client renders and prefetches the adjacent window(s) for snappy navigation.

Key considerations:
- Time zones: always compute ranges using the display time zone; include tz in requests.
- Recurring events and all-day events: normalize to display spans; respect Daylight Saving transitions.
- Rate limits: use TTL cache (e.g., 30–120s) and ETag/If-None-Match when possible.

## Google Calendar integration

Scopes: read-only only: `https://www.googleapis.com/auth/calendar.readonly`.

Auth approaches (choose one):
- Installed app OAuth (recommended for personal calendars)
	- Run a one-time OAuth flow on a trusted machine, store the resulting refresh token on the server.
	- On the Pi, copy the token JSON and environment secrets; the server will refresh tokens automatically.

- Device Authorization flow
	- For keyboard-less kiosks, use the device flow to authorize the app by visiting a URL on another device.
	- Note: verify current Google support/eligibility for your project type.

- Service Account (only with Workspace domain-wide delegation)
	- Not suitable for a personal Gmail calendar unless delegated by an admin.

Token storage: keep refresh/access tokens on the server’s filesystem or a small secret store; never expose to the client. Use minimal scopes, and encrypt at rest when practical.

## Server API contract (proposed)

Endpoint: `GET /api/calendar/events`

Query params:
- `start`: ISO datetime (inclusive)
- `end`: ISO datetime (exclusive)
- `calendarId`: string or comma-separated list (primary, email, or calendar ID)
- `tz`: IANA time zone (e.g., America/Los_Angeles)

Response: `Event[]` using shapes from `shared/types/calendar.ts` (id, title, start, end, allDay, location, attendees, recurring metadata, etc.).

Notes:
- The client can map Month/Week/Day views to specific start/end windows. Having a single range-based endpoint keeps the server simple and cacheable.

Caching:
- In-memory LRU per `calendarId + start/end/tz` with short TTL (e.g., 60s) to avoid hammering Google.
- Optional persistent cache for offline operation on the kiosk.

Rate limiting:
- Apply IP-level and route-level throttling to shield the Google API and avoid accidental loops.

## Client architecture

- React components for Month/Week/Day, sharing a common event grid/timeline.
- Hook `useCalendar` orchestrates fetching, prefetching, and local cache hydration.
- Global styles target large tap areas (min 44×44 dp), high-contrast, and low-glare themes.
- PWA: service worker caches static assets and the last JSON payload for offline fallback.

Touch/gesture UX:
- Swipe left/right to move forward/back (day/week/month). Vertical scroll within day.
- Tap on a day cell to open Day view; tap header to jump to Today/This Week.
- Long-press to reveal details; large, touch-friendly buttons for quick navigation.
- Use passive event listeners and avoid 300ms delays; disable text selection on UI elements.

## Raspberry Pi kiosk

Hardware: Raspberry Pi 4 (2–4GB), microSD, and a 1080p/4K display with a USB touch overlay (Pi OS supports many HID touch panels out of the box).

Runtime options:
- Serve client locally (Vite preview or a static server like `serve`) and run Chromium in kiosk mode.
- Or host the server elsewhere and point the Pi’s Chromium to the deployed client URL.

Kiosk setup outline (also see `scripts/setup-pi.sh`):
1) Install Raspberry Pi OS (Lite or Full). Update packages.
2) Install Xorg, Openbox, and Chromium.
3) Autostart Openbox and launch Chromium with flags: `--kiosk --incognito --noerrdialogs --disable-translate --simulate-outdated-no-au='Tue, 31 Dec 2099 23:59:59 GMT'`.
4) Disable screen blanking and power management (console and X11).
5) Create a systemd unit to start the kiosk at boot (see `scripts/kiosk.service`).

Touch configuration:
- Most USB touchscreens work as generic HID. For rotated screens, set `DISPLAY` rotation and use `xinput` to map touch matrix.
- Calibrate if needed with `xinput_calibrator` and persist settings.

Resilience tips:
- Use a watchdog loop to relaunch Chromium if it crashes.
- Schedule a nightly reboot or app refresh.
- Keep time in sync (enable `systemd-timesyncd`).

## Environment variables

See `.env.example` for commonly used settings:
- Google API credentials and redirect URI (used by the server).
- `KIOSK_MODE`, `SCREEN_WIDTH`, `SCREEN_HEIGHT`, `REFRESH_INTERVAL` for client behavior.

Additions you may consider:
- `SERVER_PORT` (default 5000), `CLIENT_PORT` (default 3000)
- `CALENDAR_IDS` (comma-separated list) if you want a fixed set of calendars server-side.

## Edge cases and quality gates

Edge cases:
- All-day vs timed events; multi-day events spanning midnight.
- Recurrence/exception instances; cancelled instances.
- DST transitions; time zone differences between calendar and viewer.
- Large calendars (pagination) and quota errors (backoff + friendly UI).

Quality gates:
- Type-check: shared types used end-to-end.
- Lint and basic unit tests for date math utilities.
- Small smoke test against a test calendar to verify auth, fetch, and normalization.

## Roadmap (incremental build-out)

Phase 1 (Foundations) — COMPLETE / PARTIAL
1. Unified events endpoint + in-memory cache (done).
2. Month/Week/Day views consuming endpoint (done) & basic navigation (done).
3. Mock mode for offline/local iteration (done).

Phase 2 (Reliability & Auth) — NEXT
4. OAuth helper script to fetch & persist refresh token (guided CLI) + docs.
5. Optional device flow fallback (evaluate feasibility for personal account).
6. Health & metrics endpoints (`/healthz`, `/metrics` minimal counters: cache hits/misses, Google quota responses).

Phase 3 (UX & Offline)
7. Service worker: static precache + stale-while-revalidate for last event payload.
8. Local IndexedDB/LRU cache for last N day/week/month windows.
9. Swipe gestures (left/right) for period navigation; inertial scroll improvements.
10. High-density day & week timeline layout with overlapping event collision handling.

Phase 4 (Kiosk Hardening)
11. systemd watchdog + auto relaunch script for Chromium.
12. Nightly soft refresh & optional auto dark-mode based on sunset/sunrise.
13. Screen rotation & touch calibration persistence utilities.

Phase 5 (Security & Multi-Calendar)
14. Multi-calendar aggregation with color tagging + legend.
15. Token encryption at rest (simple AES key in env) & rotation script.
16. Rate limit + exponential backoff with user-friendly UI messages.

Phase 6 (Quality & Extensibility)
17. Unit tests (date math, normalization) + integration test hitting Google sandbox.
18. Storybook (or lightweight component catalog) for rapid kiosk UI iteration.
19. Config abstraction (single `config.ts` bridging env + defaults for client/server build-time injection).
20. Export/screenshot mode (headless capture of Day/Week/Month) for debug.

Stretch Ideas
- Presence/occupancy-aware dimming (motion sensor or schedule).
- ICS export proxy for curated combined feed.
- Admin mini-UI (lock behind simple PIN) to adjust refresh interval, theme, rotation.
- Holiday/theme plug-in system with calendar-based overrides.

Legend: (done) delivered, (next) upcoming work, others planned / stretch.

This roadmap is intentionally modular—each phase can ship independently to keep the kiosk functional while layering enhancements.

