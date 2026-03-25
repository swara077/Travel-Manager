/* ============================================================
   BusRoute Reservation System — app.js
   ============================================================ */

// ─── CONSTANTS ────────────────────────────────────────────────
const ROUTES = [
  "Chennai to Bangalore",
  "Chennai to Hyderabad",
  "Chennai to Coimbatore"
];
const FARES     = [500, 700, 400];
const MAX_SEATS = 40;

// ─── LOCAL STORAGE HELPERS ────────────────────────────────────
function loadTickets() {
  try {
    return JSON.parse(localStorage.getItem('bus_tickets') || '[]');
  } catch {
    return [];
  }
}

function saveTickets(tickets) {
  localStorage.setItem('bus_tickets', JSON.stringify(tickets));
}

function generateID() {
  const tickets = loadTickets();
  return tickets.length === 0
    ? 1001
    : Math.max(...tickets.map(t => t.ticketID)) + 1;
}

function isSeatBooked(route, seat) {
  return loadTickets().some(t => t.route === route && t.seat === seat);
}

// ─── TAB SWITCH ───────────────────────────────────────────────
function switchTab(tab) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + tab).classList.add('active');
  event.currentTarget.classList.add('active');
  if (tab === 'report') generateReport();
  if (tab === 'routes') renderRoutes();
  updateStats();
}

// ─── STATS BAR ────────────────────────────────────────────────
function updateStats() {
  const tickets = loadTickets();
  const revenue = tickets.reduce((s, t) => s + t.fare, 0);
  document.getElementById('statTotal').textContent   = tickets.length;
  document.getElementById('statRevenue').textContent = '₹' + revenue.toLocaleString('en-IN');
  document.getElementById('statSeats').textContent   = tickets.length + ' / 120';
}

// ─── RENDER ROUTES ────────────────────────────────────────────
function renderRoutes() {
  const grid = document.getElementById('routesGrid');
  grid.innerHTML = ROUTES.map((r, i) => {
    const parts = r.split(' to ');
    return `
      <div class="route-card">
        <div class="route-number">ROUTE ${i + 1}</div>
        <div class="route-name">
          <span>${parts[0]}</span>
          <span class="route-arrow">→</span>
          <span>${parts[1]}</span>
        </div>
        <div class="route-fare">₹ ${FARES[i].toFixed(2)}</div>
      </div>`;
  }).join('');
}

// ─── FARE PREVIEW ─────────────────────────────────────────────
function updateFarePreview() {
  const r  = parseInt(document.getElementById('bookRoute').value);
  const el = document.getElementById('farePreview');
  el.value = (r >= 1 && r <= 3) ? '₹ ' + FARES[r - 1].toFixed(2) : '';
}

// ─── BOOK TICKET ──────────────────────────────────────────────
function bookTicket() {
  const name  = document.getElementById('bookName').value.trim();
  const route = parseInt(document.getElementById('bookRoute').value);
  const seat  = parseInt(document.getElementById('bookSeat').value);
  const msg   = document.getElementById('bookMsg');

  if (!name)
    return showMsg(msg, 'danger', '⚠️ Please enter passenger name.');
  if (!route || route < 1 || route > 3)
    return showMsg(msg, 'danger', '⚠️ Please select a valid route.');
  if (!seat || seat < 1 || seat > MAX_SEATS)
    return showMsg(msg, 'danger', `⚠️ Seat must be between 1 and ${MAX_SEATS}.`);
  if (isSeatBooked(route, seat))
    return showMsg(msg, 'danger', `❌ Seat ${seat} is already booked on this route.`);

  const ticket = {
    ticketID:  generateID(),
    passenger: name,
    route,
    seat,
    fare: FARES[route - 1]
  };

  const tickets = loadTickets();
  tickets.push(ticket);
  saveTickets(tickets);
  updateStats();

  showMsg(msg, 'success',
    `✅ Ticket booked! ID: <strong>${ticket.ticketID}</strong> | Seat: ${seat} | Route: ${ROUTES[route - 1]} | Fare: ₹${ticket.fare}`
  );

  // Reset form
  document.getElementById('bookName').value  = '';
  document.getElementById('bookRoute').value = '';
  document.getElementById('bookSeat').value  = '';
  document.getElementById('farePreview').value = '';
}

// ─── SEARCH TICKET ────────────────────────────────────────────
function searchTicket() {
  const id  = parseInt(document.getElementById('searchID').value);
  const div = document.getElementById('searchResult');

  if (!id) return showMsg(div, 'danger', '⚠️ Please enter a Ticket ID.');

  const t = loadTickets().find(t => t.ticketID === id);
  if (!t) return showMsg(div, 'danger', '❌ No ticket found with that ID.');

  div.innerHTML = `
    <div class="ticket-result">
      <div class="ticket-row">
        <span class="ticket-label">Ticket ID</span>
        <span class="ticket-id-badge">#${t.ticketID}</span>
      </div>
      <div class="ticket-row">
        <span class="ticket-label">Passenger</span>
        <span class="ticket-value">${t.passenger}</span>
      </div>
      <div class="ticket-row">
        <span class="ticket-label">Route</span>
        <span class="ticket-value">${ROUTES[t.route - 1]}</span>
      </div>
      <div class="ticket-row">
        <span class="ticket-label">Seat No.</span>
        <span class="ticket-value">${t.seat}</span>
      </div>
      <div class="ticket-row">
        <span class="ticket-label">Fare Paid</span>
        <span class="ticket-value">₹ ${t.fare.toFixed(2)}</span>
      </div>
    </div>`;
}

// ─── CANCEL TICKET ────────────────────────────────────────────
function cancelTicket() {
  const id  = parseInt(document.getElementById('cancelID').value);
  const msg = document.getElementById('cancelMsg');

  if (!id) return showMsg(msg, 'danger', '⚠️ Please enter a Ticket ID.');

  let tickets = loadTickets();
  const idx   = tickets.findIndex(t => t.ticketID === id);

  if (idx === -1) return showMsg(msg, 'danger', '❌ No ticket found with that ID.');

  const cancelled = tickets[idx];
  tickets.splice(idx, 1);
  saveTickets(tickets);
  updateStats();

  showMsg(msg, 'success',
    `✅ Ticket #${cancelled.ticketID} for <strong>${cancelled.passenger}</strong> has been cancelled.`
  );
  document.getElementById('cancelID').value = '';
}

// ─── SHOW SEATS ───────────────────────────────────────────────
function showSeats() {
  const route = parseInt(document.getElementById('seatsRoute').value);
  const div   = document.getElementById('seatsDisplay');

  if (!route || route < 1 || route > 3) {
    div.innerHTML = `<div class="alert alert-info">⚠️ Please select a route first.</div>`;
    return;
  }

  const booked = loadTickets()
    .filter(t => t.route === route)
    .map(t => t.seat);
  const avail = MAX_SEATS - booked.length;

  let html = `
    <div class="seat-legend">
      <div class="legend-item">
        <div class="legend-box available"></div>Available (${avail})
      </div>
      <div class="legend-item">
        <div class="legend-box booked"></div>Booked (${booked.length})
      </div>
    </div>
    <div class="seats-grid">`;

  for (let i = 1; i <= MAX_SEATS; i++) {
    const cls = booked.includes(i) ? 'booked' : 'available';
    html += `<div class="seat ${cls}" title="Seat ${i} — ${cls}">${i}</div>`;
  }

  html += `</div>`;
  div.innerHTML = html;
}

// ─── DAILY REPORT ─────────────────────────────────────────────
function generateReport() {
  const tickets = loadTickets();
  const div     = document.getElementById('reportContent');

  if (tickets.length === 0) {
    div.innerHTML = `<div class="alert alert-info">ℹ️ No tickets booked yet.</div>`;
    return;
  }

  const data = ROUTES.map((r, i) => {
    const rt = tickets.filter(t => t.route === i + 1);
    return {
      route:   r,
      count:   rt.length,
      revenue: rt.reduce((s, t) => s + t.fare, 0)
    };
  });

  const totalCount   = data.reduce((s, d) => s + d.count,   0);
  const totalRevenue = data.reduce((s, d) => s + d.revenue, 0);

  div.innerHTML = `
    <table class="report-table">
      <thead>
        <tr>
          <th>Route</th>
          <th>Tickets Sold</th>
          <th>Revenue</th>
        </tr>
      </thead>
      <tbody>
        ${data.map(d => `
          <tr>
            <td>${d.route}</td>
            <td>${d.count}</td>
            <td><span class="revenue-badge">₹ ${d.revenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></td>
          </tr>`).join('')}
        <tr style="background:var(--sky-50);">
          <td class="report-total">TOTAL</td>
          <td class="report-total">${totalCount}</td>
          <td class="report-total">
            <span class="revenue-badge">₹ ${totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </td>
        </tr>
      </tbody>
    </table>`;
}

// ─── UTILITY: SHOW MESSAGE ────────────────────────────────────
function showMsg(el, type, html) {
  el.innerHTML = `<div class="alert alert-${type}">${html}</div>`;
  setTimeout(() => { if (el) el.innerHTML = ''; }, 5000);
}

// ─── INIT ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderRoutes();
  updateStats();
});
