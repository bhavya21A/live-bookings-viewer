import { useEffect, useMemo, useState } from 'react';


const createPreviewBookings = () => Array.from({ length: 14 }, (_, index) => {
  const createdAt = new Date(Date.now() - index * 11 * 60 * 1000).toISOString();
  return {
    id: `BK-${String(10482 - index).padStart(5, '0')}`,
    venueName: [ 'The Olive Room', 'Northstar Kitchen', 'Juniper House', 'Copper & Thyme', 'The Glasshouse' ][index % 5],
    partySize: [2, 4, 3, 6, 2, 5, 1][index % 7],
    createdAt,
    time: new Date(createdAt).toLocaleTimeString(),
    source: 'preview'
  };
});

const createPreviewActivity = (items) => items.slice(0, 8).map((booking) => ({
  id: `ACT-${booking.id}`,
  type: 'booking.created',
  message: 'New preview booking received',
  bookingId: booking.id,
  venueName: booking.venueName,
  createdAt: booking.createdAt
}));

const navItems = [
  { id: 'overview', label: 'Overview', icon: '◫' },
  { id: 'bookings', label: 'Bookings', icon: '▤' },
  { id: 'analytics', label: 'Analytics', icon: '▥' },
  { id: 'activity', label: 'Activity', icon: '◷' }
];

const formatTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
};

function Icon({ children }) {
  return <span className="icon" aria-hidden="true">{children}</span>;
}

function StatCard({ label, value, note, icon, accent }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className={`stat-icon ${accent}`}><Icon>{icon}</Icon></span>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </article>
  );
}

function ActivityRow({ item }) {
  return (
    <div className="activity-row">
      <span className="activity-dot" />
      <div className="activity-copy">
        <strong>{item.message || 'Booking event'}</strong>
        <span>{item.bookingId} · {item.venueName}</span>
      </div>
      <time>{formatTime(item.createdAt)}</time>
    </div>
  );
}

function BookingTable({ bookings, onSelect, compact = false }) {
  if (!bookings.length) {
    return <div className="empty-state"><span>▤</span><strong>No bookings yet</strong><p>New simulated bookings will appear here automatically.</p></div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Booking reference</th><th>Venue</th><th>Party size</th><th>Received</th><th>Source</th></tr></thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id} onClick={() => onSelect(booking)} tabIndex="0" onKeyDown={(event) => event.key === 'Enter' && onSelect(booking)}>
              <td><span className="booking-ref">{booking.id}</span></td>
              <td><strong>{booking.venueName}</strong></td>
              <td>{booking.partySize} guests</td>
              <td>{formatTime(booking.createdAt || booking.time)}</td>
              <td><span className="source-pill"><i /> Demo</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      {compact && <p className="table-footnote">Showing the latest {bookings.length} bookings</p>}
    </div>
  );
}

function TrendChart({ bookings }) {
  const bars = useMemo(() => {
    const now = new Date();
    const hours = Array.from({ length: 8 }, (_, index) => {
      const hour = new Date(now);
      hour.setHours(now.getHours() - (7 - index), 0, 0, 0);
      return { hour, count: 0 };
    });
    bookings.forEach((booking) => {
      const date = new Date(booking.createdAt);
      if (Number.isNaN(date.getTime())) return;
      const slot = hours.find((item) => item.hour.getHours() === date.getHours() && item.hour.toDateString() === date.toDateString());
      if (slot) slot.count += 1;
    });
    return hours;
  }, [bookings]);

  const max = Math.max(3, ...bars.map((item) => item.count));
  return (
    <div className="chart-area">
      <div className="chart-y-labels"><span>{max}</span><span>{Math.ceil(max / 2)}</span><span>0</span></div>
      <div className="chart-bars">
        {bars.map((item, index) => (
          <div className="chart-column" key={item.hour.toISOString()}>
            <div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(item.count ? 8 : 2, (item.count / max) * 100)}%` }} title={`${item.count} bookings`} /></div>
            <span>{index === 7 ? 'Now' : item.hour.toLocaleTimeString([], { hour: 'numeric' })}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState('overview');
  const [bookings, setBookings] = useState(() => createPreviewBookings());
  const [activity, setActivity] = useState(() => createPreviewActivity(createPreviewBookings()));
  const [connected] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('booking-theme') || 'light');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [selected, setSelected] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const pageSize = 8;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('booking-theme', theme);
  }, [theme]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      const createdAt = new Date().toISOString();
      const sequence = Date.now().toString().slice(-5);
      const booking = {
        id: `BK-${sequence}`,
        venueName: `Venue ${Math.floor(Math.random() * 10) + 1}`,
        partySize: Math.floor(Math.random() * 8) + 1,
        createdAt,
        time: new Date(createdAt).toLocaleTimeString(),
        source: 'preview'
      };
      const event = {
        id: `ACT-${booking.id}`,
        type: 'booking.created',
        message: 'New preview booking received',
        bookingId: booking.id,
        venueName: booking.venueName,
        createdAt
      };
      setBookings((current) => [booking, ...current].slice(0, 100));
      setActivity((current) => [event, ...current].slice(0, 100));
    }, 8000);
    return () => window.clearInterval(interval);
  }, []);

  const filteredBookings = useMemo(() => {
    const term = search.trim().toLowerCase();
    const result = bookings.filter((booking) =>
      !term || [booking.id, booking.venueName, booking.partySize].some((value) => String(value).toLowerCase().includes(term))
    );
    return result.sort((a, b) => sort === 'oldest'
      ? new Date(a.createdAt) - new Date(b.createdAt)
      : new Date(b.createdAt) - new Date(a.createdAt));
  }, [bookings, search, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / pageSize));
  const visibleBookings = filteredBookings.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);
  const todayCount = bookings.filter((booking) => booking.createdAt && new Date(booking.createdAt).toDateString() === new Date().toDateString()).length;
  const guestCount = bookings.reduce((sum, booking) => sum + (Number(booking.partySize) || 0), 0);

  const goTo = (nextPage) => { setPage(nextPage); setPageNumber(1); setSearch(''); };
  const title = navItems.find((item) => item.id === page)?.label || 'Overview';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); goTo('overview'); }}>
          <span className="brand-mark">b.</span><span>bookwise<small>OPERATIONS</small></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button key={item.id} className={page === item.id ? 'nav-item active' : 'nav-item'} onClick={() => goTo(item.id)}>
              <Icon>{item.icon}</Icon>{item.label}
              {item.id === 'activity' && activity.length > 0 && <span className="nav-count">{activity.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="demo-card"><span className="demo-pulse" /><div><strong>Demo environment</strong><small>Browser-based preview simulation</small></div></div>
          <div className="profile"><div className="avatar">B</div><div><strong>Workspace</strong><small>Cloudflare preview</small></div><span className="profile-more">···</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{title}</strong></div>
          <div className="top-actions">
            <div className={connected ? 'connection online' : 'connection offline'}><span />{connected ? 'Live connection' : 'Preview mode'}</div>
            <button className="theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-label="Toggle color theme">{theme === 'light' ? '☾' : '☀'}</button>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div><div className="eyebrow">BOOKING OPERATIONS</div><h1>{page === 'overview' ? 'Good to see you.' : title}</h1><p>{page === 'overview' ? 'Here’s what’s happening with your bookings.' : page === 'bookings' ? 'Browse and inspect incoming booking activity.' : page === 'analytics' ? 'A closer look at booking volume and guest activity.' : 'A live timeline of events from your booking stream.'}</p></div>
            <div className="heading-meta"><span className="live-indicator" /> Interactive preview data</div>
          </div>

          {page === 'overview' && <>
            <section className="stats-grid">
              <StatCard label="Total bookings" value={bookings.length} note="All received bookings" icon="▤" accent="blue" />
              <StatCard label="Today's bookings" value={todayCount} note="Received since midnight" icon="◷" accent="violet" />
              <StatCard label="Guests represented" value={guestCount} note="Combined party sizes" icon="♙" accent="amber" />
              <StatCard label="Live events" value={activity.length} note="Events in this session" icon="↗" accent="green" />
            </section>
            <section className="content-grid">
              <article className="panel trend-panel">
                <div className="panel-heading"><div><h2>Booking activity</h2><p>Hourly activity · recent 8 hours</p></div><span className="panel-tag">LIVE</span></div>
                {bookings.length ? <TrendChart bookings={bookings} /> : <div className="chart-empty">Your activity chart will populate as bookings arrive.</div>}
              </article>
              <article className="panel activity-panel">
                <div className="panel-heading"><div><h2>Recent activity</h2><p>Latest events from the stream</p></div><button className="text-button" onClick={() => goTo('activity')}>View all ↗</button></div>
                {activity.length ? activity.slice(0, 5).map((item) => <ActivityRow item={item} key={item.id} />) : <div className="small-empty">Waiting for the first booking event…</div>}
              </article>
            </section>
            <section className="panel bookings-panel">
              <div className="panel-heading"><div><h2>Latest bookings</h2><p>Most recently received bookings</p></div><button className="text-button" onClick={() => goTo('bookings')}>View bookings ↗</button></div>
              <BookingTable bookings={bookings.slice(0, 5)} onSelect={setSelected} compact />
            </section>
          </>}

          {page === 'bookings' && <section className="panel full-panel">
            <div className="panel-heading"><div><h2>All bookings <span className="muted-count">{filteredBookings.length}</span></h2><p>Search and inspect the simulated booking stream</p></div></div>
            <div className="table-toolbar"><label className="search-box"><Icon>⌕</Icon><input value={search} onChange={(event) => { setSearch(event.target.value); setPageNumber(1); }} placeholder="Search venue or booking reference…" /></label><select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort bookings"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
            <BookingTable bookings={visibleBookings} onSelect={setSelected} />
            <div className="pagination"><span>{filteredBookings.length ? `Showing ${(pageNumber - 1) * pageSize + 1}–${Math.min(pageNumber * pageSize, filteredBookings.length)} of ${filteredBookings.length}` : 'No results'}</span><div><button disabled={pageNumber === 1} onClick={() => setPageNumber((n) => n - 1)}>Previous</button><span>{pageNumber} / {totalPages}</span><button disabled={pageNumber >= totalPages} onClick={() => setPageNumber((n) => n + 1)}>Next</button></div></div>
          </section>}

          {page === 'analytics' && <><section className="stats-grid"><StatCard label="Total bookings" value={bookings.length} note="All received bookings" icon="▤" accent="blue" /><StatCard label="Today's bookings" value={todayCount} note="Received since midnight" icon="◷" accent="violet" /><StatCard label="Guests represented" value={guestCount} note="Combined party sizes" icon="♙" accent="amber" /><StatCard label="Average party size" value={bookings.length ? (guestCount / bookings.length).toFixed(1) : '—'} note="Guests per booking" icon="∑" accent="green" /></section><article className="panel trend-panel analytics-chart"><div className="panel-heading"><div><h2>Booking activity</h2><p>Hourly activity · recent 8 hours</p></div></div>{bookings.length ? <TrendChart bookings={bookings} /> : <div className="chart-empty">No booking data available yet. Activity will appear here as simulated bookings arrive.</div>}</article><p className="data-note">Analytics are calculated from the available demo fields. Revenue and booking-status breakdowns are intentionally omitted because the source data does not contain prices or statuses.</p></>}

          {page === 'activity' && <section className="panel full-panel"><div className="panel-heading"><div><h2>Activity timeline</h2><p>Events emitted by the live booking server</p></div><span className="panel-tag">{activity.length} EVENTS</span></div>{activity.length ? <div className="activity-list">{activity.map((item) => <ActivityRow item={item} key={item.id} />)}</div> : <div className="empty-state"><span>◷</span><strong>No activity yet</strong><p>New booking events will appear here in real time.</p></div>}</section>}

          <footer className="footer"><span>BOOKWISE <b>·</b> LIVE BOOKINGS VIEWER</span><span>Demo environment · Data resets when the server restarts</span></footer>
        </div>
      </main>

      {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title" onClick={(event) => event.stopPropagation()}><div className="modal-head"><div><span className="eyebrow">BOOKING DETAILS</span><h2 id="detail-title">{selected.id}</h2></div><button className="close-button" onClick={() => setSelected(null)} aria-label="Close details">×</button></div><div className="detail-grid"><div><span>Venue</span><strong>{selected.venueName}</strong></div><div><span>Party size</span><strong>{selected.partySize} guests</strong></div><div><span>Received at</span><strong>{formatTime(selected.createdAt || selected.time)}</strong></div><div><span>Data source</span><strong>Demo simulator</strong></div></div><p className="modal-note">This project currently generates sample booking events. Customer contact details, payment information and booking status are not part of the source data.</p></section></div>}
    </div>
  );
}