import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';
const { createBooking } = await import('../server.js');

test('generated demo booking preserves the original fields and adds a reference', () => {
  const booking = createBooking();
  assert.match(booking.id, /^BK-\\d{5}$/);
  assert.match(booking.venueName, /^Venue \\d+$/);
  assert.ok(Number.isInteger(booking.partySize));
  assert.ok(booking.partySize >= 1 && booking.partySize <= 10);
  assert.equal(typeof booking.time, 'string');
  assert.ok(!Number.isNaN(Date.parse(booking.createdAt)));
  assert.equal(booking.source, 'simulator');
  assert.equal('customerName' in booking, false);
  assert.equal('revenue' in booking, false);
});
