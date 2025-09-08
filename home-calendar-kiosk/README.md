# Home Calendar Kiosk

This project is a home virtual calendar application designed to run on a screen in your office. It integrates with Google Calendar to display monthly, weekly, and daily agendas, similar to commercial solutions like Skylight.

## Current Status (Snapshot)
Implemented:
- Unified events endpoint (server) + in-memory TTL cache.
- Mock mode (no Google credentials required) with generated sample events.
- Month / Week (Monday start) / Day views; click a day in Month or Week to jump to Day.
- Footer navigation + view switcher + light/dark theme toggle (persisted).
- Port bumping & one-command local startup script (`../run-local.sh`).

In Progress / Upcoming (see `../ARCHITECTURE.md` for full roadmap):
- OAuth helper script for obtaining/storing refresh token.
- Swipe gesture navigation & improved day/week timeline layout.
- Service worker + offline stale cache.
- Kiosk hardening (watchdog, nightly refresh), multi-calendar support.

Stretch Ideas:
- Presence-based dimming, screenshot/export mode, plugin theming.

## Project Structure

The project is organized into several packages:

- **packages/client**: This is the front-end application built with React. It handles the user interface and interactions.
- **packages/server**: This is the back-end application built with Node.js and Express. It manages API requests and interacts with the Google Calendar API.
- **shared**: This directory contains shared types and utility functions used by both the client and server.
- **scripts**: This directory contains scripts for setting up and running the application on a Raspberry Pi.
- **.env.example**: An example of environment variables needed for the application.
- **README.md**: Documentation for the project.

## Features

- View monthly, weekly, and daily agendas from Google Calendar.
- Touchscreen support for easy navigation and interaction.
- Responsive design suitable for various screen sizes.
- Single shared calendar: set `CALENDAR_ID` (e.g., `primary` or specific Calendar ID).
- Mock mode for fast local iteration (no Google credentials required).
- Light/Dark theme toggle (button top-right, preference persisted in `localStorage`).

## Getting Started

### Prerequisites

- Node.js and npm installed on your machine.
- A Raspberry Pi (optional, for kiosk mode).
- A Google Cloud project with OAuth credentials and a refresh token for read-only Calendar access.

### Installation / Quick Start

From repo root (one step, auto installs & runs both apps):
```bash
./run-local.sh
```

Or manual (if you prefer):
```bash
cd packages/server && npm install
cd ../client && npm install
```

### Environment Variables
Copy `.env.example` (server) to `.env` and fill values if using real Google data:
```
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
GOOGLE_REFRESH_TOKEN=...
CALENDAR_ID=primary
```
For mock mode only set:
```
MOCK_MODE=true
```

#### Mock mode (no Google auth required)
- For quick local testing, set `MOCK_MODE=true` in `packages/server/.env`. The server will return generated sample events for any requested date range.
- Start both server and client as usual and browse to `/month`, `/week`, `/day`.

### Running (Manual Method)
Server:
```bash
cd packages/server
npm run start
```
Client:
```bash
cd packages/client
npm run dev
```

### Troubleshooting

- If you encounter TypeScript/module resolution errors:
   - Remove `node_modules` in repo root, `packages/client`, and `packages/server`, then reinstall and rerun.
   - Ensure you’re on a recent Node LTS (>=18) for best compatibility with ts-node-dev and TypeScript.

### Kiosk Mode (Raspberry Pi)

To set up the application to run in kiosk mode on a Raspberry Pi:

1. Run the setup script:
   ```
   cd scripts
   ./setup-pi.sh
   ```

2. Start the kiosk service:
   ```
   sudo systemctl start kiosk.service
   ```

Notes on auth: This app uses server-side OAuth with a stored refresh token (read-only scope). No Google secrets are exposed in the browser.

### Theming

The UI supports a simple light/dark theme toggle (top-right floating button). The chosen theme is saved in `localStorage` under `calendar-theme`. Remove that key or click the toggle to switch.

Previously experimented month-based seasonal themes were removed for simplicity. If you want seasonal or holiday theming again, you can reintroduce a `useMonthTheme` hook and set CSS variables before rendering.

## Touchscreen Support

The application is designed to be touchscreen-friendly, allowing users to navigate through the calendar views with simple taps.

## Contributing
Contributions welcome—focus areas: date/time utilities tests, gesture interactions, kiosk resilience scripts, service worker caching.

## Roadmap
See the full phased roadmap in `../ARCHITECTURE.md` (Phases 2–6 + stretch). This README only lists a high-level snapshot.

## License

This project is licensed under the MIT License. See the LICENSE file for details.