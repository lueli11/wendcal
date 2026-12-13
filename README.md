# WendCal

A small calendar for one question: which weekends are we both free? Two people mark each Saturday and Sunday as free, maybe or busy, and WendCal shows where they overlap.

![Weekend feed](docs/screenshots/feed.png)

| Month view with matches | Mobile |
|---|---|
| ![Month view](docs/screenshots/kalender.png) | <img src="docs/screenshots/mobile.png" width="260" alt="Mobile view"> |

## Features

- Four states per day: free, maybe, busy, not set, each with an optional note and quick suggestion chips
- Quick actions for the whole weekend ("both days free", "busy", reset)
- Three views: weekend feed, month grid focused on Saturday and Sunday, year overview
- Two profiles side by side, with matches where both are free and a filter for them
- Share as formatted text for WhatsApp or Signal, or subscribe to an iCal feed in Apple, Google or Outlook calendar
- Dark and light mode, follows the system setting

## Stack

React 19, Vite, Tailwind CSS 4 and TypeScript in `client/`; Express and PostgreSQL in `server/`. One Docker image serves both.

## Run

```bash
docker compose up -d --build     # app and PostgreSQL, http://localhost:3060
```

Set `POSTGRES_PASSWORD` (and optionally `POSTGRES_USER`, `POSTGRES_DB`, `PORT`) in the environment before running it anywhere but your own machine.

Development without Docker, with a local PostgreSQL in `DATABASE_URL`:

```bash
npm run install:all
npm run dev:server     # API on :3001
npm run dev:client     # http://localhost:5173, proxies /api
```

## License

[MIT](LICENSE)
