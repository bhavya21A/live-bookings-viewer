import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { Server } from 'socket.io';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = Number(process.env.PORT) || 3000;
const bookings = [];
const activity = [];
let bookingSequence = 1;

app.use(express.json());

function createBooking() {
  const createdAt = new Date();
  const booking = {
    id: `BK-${String(bookingSequence++).padStart(5, '0')}`,
    venueName: `Venue ${Math.floor(Math.random() * 10) + 1}`,
    partySize: Math.floor(Math.random() * 10) + 1,
    time: createdAt.toLocaleTimeString(),
    createdAt: createdAt.toISOString(),
    source: 'simulator'
  };
  return booking;
}

function recordActivity(booking) {
  const event = {
    id: `ACT-${booking.id}`,
    type: 'booking.created',
    message: 'New booking received',
    bookingId: booking.id,
    venueName: booking.venueName,
    createdAt: booking.createdAt
  };
  activity.unshift(event);
  if (activity.length > 100) activity.length = 100;
  return event;
}

function publishBooking() {
  const booking = createBooking();
  bookings.unshift(booking);
  if (bookings.length > 500) bookings.length = 500;
  const event = recordActivity(booking);

  // Keep the original event name so existing Socket.IO clients remain compatible.
  io.emit('new-booking', booking);
  io.emit('booking:new', booking);
  io.emit('activity:new', event);
  return booking;
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', realtime: 'socket.io', mode: 'simulated' });
});

app.get('/api/bookings', (_req, res) => {
  res.json({ bookings, total: bookings.length });
});

app.get('/api/activity', (_req, res) => {
  res.json({ activity });
});

io.on('connection', (socket) => {
  socket.emit('bookings:snapshot', bookings);
  socket.emit('activity:snapshot', activity);
  socket.emit('connection:ready', { connectedAt: new Date().toISOString() });
  console.log(`Client connected: ${socket.id}`);
});

if (existsSync(path.join(__dirname, 'dist'))) {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));
}

if (process.env.NODE_ENV !== 'test') {
  const intervalMs = Number(process.env.BOOKING_INTERVAL_MS) || 5000;
  setInterval(publishBooking, intervalMs);
  server.listen(PORT, () => {
    console.log(`Booking dashboard server listening on http://localhost:${PORT}`);
  });
}

export { app, server, io, bookings, activity, createBooking, publishBooking };