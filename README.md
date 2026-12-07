# Live Bookings Viewer

A real-time booking operations dashboard built with React, Vite, Node.js, Express and Socket.IO.

> **Demo mode:** The current backend generates simulated venue bookings every five seconds. It does not connect to a real reservation provider or store customer/payment information. Data is held in memory and resets when the server restarts.

## Features

- React dashboard with Overview, Bookings, Analytics and Activity views
- Live booking events over Socket.IO, including an initial snapshot for newly connected clients
- Connection and reconnection feedback
- Search, newest/oldest sorting, pagination and booking detail inspection
- Booking activity chart derived from received demo events
- Light and dark themes
- Responsive layout
- Express health, bookings and activity endpoints

## Requirements

- Node.js 18 or newer
- npm

## Install

```bash
git clone https://github.com/bhavya21A/live-bookings-viewer.git
cd live-bookings-viewer
npm install
```

## Local development

Open two terminals in the project directory.

Terminal 1 — backend:

```bash
npm run dev:server
```

Terminal 2 — React/Vite frontend:

```bash
npm run dev:client
```

Open http://localhost:5173. Vite proxies API and Socket.IO traffic to the Express server on port 3000.

## Cloudflare Pages preview

The React dashboard can be previewed on Cloudflare Pages without running the Node.js server. In this deployment mode, the browser uses clearly labelled sample data and adds a new preview booking every eight seconds. This is a frontend demonstration only; it is not connected to a real reservation provider or a persistent backend.

In Cloudflare:

1. Open **Workers & Pages** and choose **Create application → Pages → Connect to Git**.
2. Select this repository: `bhavya21A/live-bookings-viewer`.
3. Select branch `upgrade/dashboard-foundation` for the preview deployment.
4. Set the build command to `npm run build`.
5. Set the build output directory to `dist`.
6. Save and deploy.

The Pages deployment is a visual/interaction preview. The existing Express + Socket.IO server is still intended for Node.js hosting. A Cloudflare-native real-time backend would need a separate Worker implementation (and durable state for reliable multi-client sessions).

## Production build

```bash
npm run build
npm start
```

The Express server serves the generated `dist` directory when it exists. Set `PORT` to change the server port.

## API

- `GET /api/health` — server health and demo mode
- `GET /api/bookings` — current booking snapshot
- `GET /api/activity` — recent activity events

## Socket.IO events

Server to client:

- `bookings:snapshot` — current bookings on connection
- `activity:snapshot` — current activity on connection
- `new-booking` — legacy event retained for compatibility
- `booking:new` — namespaced booking event
- `activity:new` — newly recorded activity
- `connection:ready` — connection acknowledgement

## Configuration

- `PORT` — HTTP port (default: 3000)
- `BOOKING_INTERVAL_MS` — simulator interval in milliseconds (default: 5000)

## Data limitations

The original project only contained venue name, party size and a display time. The dashboard adds a generated booking reference and ISO timestamp for tracking demo events. It intentionally does not invent customer contact details, booking statuses, cancellation data or revenue. A database and real provider integration would be required for production booking operations.

## License

ISC
