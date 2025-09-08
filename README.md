## Home Calendar Kiosk (monorepo)

Google Calendar–powered display app for a wall or desk touchscreen (Raspberry Pi friendly). Provides Month, Week, and Day agenda views with a kiosk-oriented UI.

Key references:
- Architecture, implementation status & roadmap: `ARCHITECTURE.md`
- App usage & deeper details: `home-calendar-kiosk/README.md`

### Structure
- `home-calendar-kiosk/packages/client` – React + Vite SPA (Month / Week / Day, theme toggle, navigation).
- `home-calendar-kiosk/packages/server` – Express API: unified `/api/calendar/events` endpoint, caching, mock mode.
- `home-calendar-kiosk/shared` – Shared TypeScript types & utilities.
- `home-calendar-kiosk/scripts` – Raspberry Pi setup & kiosk systemd unit.
- `run-local.sh` – One-step local dev (installs deps, sets ports, runs server+client).

### Current Capabilities
- Single calendar event retrieval (Google or mock mode).
- In-memory TTL cache on server to reduce Google API calls.
- Mock mode (`MOCK_MODE=true`) for instant local development without credentials.
- Month / Week (Monday start) / Day views with click-to-day navigation.
- Footer navigation + view switcher + light/dark theme toggle.
- Responsive large-display layout & basic touch targeting.

### Quick Start (Local Dev)
```bash
./run-local.sh   # from repo root; launches server (port auto-bumped if busy) & client
```
Then open the printed client URL (default http://localhost:3000). Use mock mode first:
```bash
export MOCK_MODE=true   # or add to server .env
```

### Environment Essentials
Create `home-calendar-kiosk/packages/server/.env` with (for real Google data):
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...   # one-time obtained manually (guided script TBD)
CALENDAR_ID=primary        # or explicit calendar ID
```
For quick testing skip those and set only `MOCK_MODE=true`.

### Roadmap Highlights
See full roadmap in `ARCHITECTURE.md`. Near-term focus:
1. OAuth helper script (fetch & store refresh token).
2. Service worker & offline/stale cache.
3. Swipe gestures & improved day/week timeline layout.
4. Kiosk hardening (watchdog, nightly refresh).
5. Multi-calendar aggregation + color legend.

Stretch ideas: presence-aware dimming, screenshot/export mode, plugin theming.

### Contributing
Open issues / PRs welcome—especially for date math tests, gesture UX, and kiosk robustness scripts.

### License
MIT (see `LICENSE` if present or add one before distribution).

