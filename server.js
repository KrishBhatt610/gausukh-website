/**
 * Gau Sukh Backend Server
 * Pure Node.js — zero dependencies required
 * Run: node server.js
 * Admin panel: http://localhost:3000/admin
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DONORS_FILE = path.join(DATA_DIR, 'donors.json');
const REGISTRATIONS_FILE = path.join(DATA_DIR, 'registrations.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

// ── Ensure data directory and files exist ──────────────────────────────────
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(PUBLIC_DIR)) fs.mkdirSync(PUBLIC_DIR, { recursive: true });
if (!fs.existsSync(DONORS_FILE)) fs.writeFileSync(DONORS_FILE, JSON.stringify([], null, 2));
if (!fs.existsSync(REGISTRATIONS_FILE)) fs.writeFileSync(REGISTRATIONS_FILE, JSON.stringify([], null, 2));

// ── Helpers ────────────────────────────────────────────────────────────────
function readJSON(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch { return []; }
}

function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try { resolve(JSON.parse(body)); }
      catch { resolve({}); }
    });
    req.on('error', reject);
  });
}

function send(res, status, data, contentType = 'application/json') {
  const body = contentType === 'application/json' ? JSON.stringify(data) : data;
  res.writeHead(status, {
    'Content-Type': contentType,
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

// ── Admin HTML ─────────────────────────────────────────────────────────────
function adminPage(donors, registrations) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Gau Sukh — Admin Panel</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: 'Segoe UI', sans-serif; background:#f5f0e8; color:#2c2218; }
  header { background:#e07b2a; color:#fff; padding:18px 32px; display:flex; align-items:center; gap:14px; }
  header h1 { font-size:22px; }
  header span { font-size:13px; opacity:0.85; }
  .container { max-width:1100px; margin:0 auto; padding:32px 20px; }
  .stats { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:16px; margin-bottom:36px; }
  .stat-card { background:#fff; border-radius:12px; padding:20px; text-align:center; border:2px solid rgba(224,123,42,0.2); }
  .stat-card .num { font-size:36px; font-weight:700; color:#e07b2a; }
  .stat-card .label { font-size:13px; color:#6b4c2a; margin-top:4px; }
  h2 { font-size:18px; color:#2c2218; margin-bottom:16px; padding-bottom:8px; border-bottom:2px solid #e07b2a; }
  .section { background:#fff; border-radius:14px; padding:24px; margin-bottom:32px; box-shadow:0 2px 12px rgba(44,34,24,0.06); }
  table { width:100%; border-collapse:collapse; font-size:14px; }
  th { background:#e07b2a; color:#fff; padding:10px 14px; text-align:left; font-weight:600; }
  td { padding:10px 14px; border-bottom:1px solid rgba(224,123,42,0.12); }
  tr:hover td { background:#fff8f0; }
  .badge-donor { background:#eaf3de; color:#27500a; padding:3px 10px; border-radius:12px; font-size:12px; font-weight:600; }
  .badge-shala { background:#fef3e2; color:#ba7517; padding:3px 10px; border-radius:12px; font-size:12px; font-weight:600; }
  .empty { text-align:center; color:#aaa; padding:32px; font-style:italic; }
  .export-btn { float:right; background:#3b6d11; color:#fff; border:none; padding:8px 18px; border-radius:6px; cursor:pointer; font-size:13px; font-weight:600; }
  .export-btn:hover { background:#27500a; }
  .refresh { color:#e07b2a; font-size:13px; cursor:pointer; text-decoration:underline; }
  @media(max-width:600px){ th,td { padding:8px; font-size:12px; } .container { padding:16px; } }
</style>
</head>
<body>
<header>
  <div>
    <h1>🌿 Gau Sukh — Admin Panel</h1>
    <span>Donor & Gau Shala Registration Management</span>
  </div>
</header>
<div class="container">

  <div class="stats">
    <div class="stat-card">
      <div class="num">${donors.length}</div>
      <div class="label">Total Donors</div>
    </div>
    <div class="stat-card">
      <div class="num">₹${donors.reduce((s,d)=>s+parseInt(d.amount||0),0).toLocaleString('en-IN')}</div>
      <div class="label">Total Donations</div>
    </div>
    <div class="stat-card">
      <div class="num">${registrations.length}</div>
      <div class="label">Gau Shala Applications</div>
    </div>
    <div class="stat-card">
      <div class="num">${donors.length > 0 ? donors[donors.length-1].date || '—' : '—'}</div>
      <div class="label">Last Donation</div>
    </div>
  </div>

  <!-- DONORS -->
  <div class="section">
    <h2>💛 Donor Records
      <button class="export-btn" onclick="exportCSV('donors')">⬇ Export CSV</button>
    </h2>
    ${donors.length === 0 ? '<div class="empty">No donors yet. They will appear here after payment confirmation.</div>' : `
    <div style="overflow-x:auto">
    <table id="donors-table">
      <thead><tr>
        <th>#</th><th>Name</th><th>Phone</th><th>Email</th><th>Amount</th><th>Date</th>
      </tr></thead>
      <tbody>
        ${donors.map((d,i) => `<tr>
          <td>${i+1}</td>
          <td><strong>${d.name||'—'}</strong></td>
          <td>${d.phone||'—'}</td>
          <td>${d.email||'—'}</td>
          <td><span class="badge-donor">₹${parseInt(d.amount||0).toLocaleString('en-IN')}</span></td>
          <td>${d.date||'—'}</td>
        </tr>`).join('')}
      </tbody>
    </table>
    </div>`}
  </div>

  <!-- REGISTRATIONS -->
  <div class="section">
    <h2>🐄 Gau Shala Registration Applications
      <button class="export-btn" onclick="exportCSV('registrations')">⬇ Export CSV</button>
    </h2>
    ${registrations.length === 0 ? '<div class="empty">No Gau Shala applications yet.</div>' : `
    <div style="overflow-x:auto">
    <table id="registrations-table">
      <thead><tr>
        <th>#</th><th>Gau Shala</th><th>Location</th><th>Contact</th><th>Phone</th><th>Cows</th><th>Date</th>
      </tr></thead>
      <tbody>
        ${registrations.map((r,i) => `<tr>
          <td>${i+1}</td>
          <td><strong>${r.shalaName||'—'}</strong></td>
          <td>${r.location||'—'}</td>
          <td>${r.contact||'—'}</td>
          <td>${r.phone||'—'}</td>
          <td><span class="badge-shala">${r.cows||'—'}</span></td>
          <td>${r.date||'—'}</td>
        </tr>`).join('')}
      </tbody>
    </table>
    </div>`}
  </div>

  <p style="text-align:center; font-size:12px; color:#aaa; margin-top:8px;">
    <a class="refresh" onclick="location.reload()">↻ Refresh data</a> &nbsp;|&nbsp;
    Data stored in: <code>data/donors.json</code> &amp; <code>data/registrations.json</code>
  </p>
</div>

<script>
function exportCSV(type) {
  fetch('/api/' + type)
    .then(r => r.json())
    .then(data => {
      if (!data.length) { alert('No data to export.'); return; }
      const keys = Object.keys(data[0]);
      const csv = [keys.join(','), ...data.map(row => keys.map(k => '"' + (row[k]||'') + '"').join(','))].join('\\n');
      const a = document.createElement('a');
      a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
      a.download = 'gausukh_' + type + '_' + new Date().toISOString().slice(0,10) + '.csv';
      a.click();
    });
}
</script>
</body>
</html>`;
}

// ── Server ─────────────────────────────────────────────────────────────────
const server = http.createServer(async (req, res) => {
  const parsed = url.parse(req.url, true);
  const pathname = parsed.pathname;
  const method = req.method;

  // CORS preflight
  if (method === 'OPTIONS') { send(res, 204, ''); return; }

  // ── API: Save donor ──
  if (pathname === '/api/donors' && method === 'POST') {
    const body = await parseBody(req);
    if (!body.name) { send(res, 400, { error: 'Name required' }); return; }
    const donors = readJSON(DONORS_FILE);
    const record = {
      id: Date.now(),
      name: body.name,
      phone: body.phone || '',
      email: body.email || '',
      amount: body.amount || 6000,
      date: body.date || new Date().toLocaleDateString('en-IN'),
      createdAt: new Date().toISOString()
    };
    donors.push(record);
    writeJSON(DONORS_FILE, donors);
    console.log(`✅ New donor saved: ${record.name} — ₹${record.amount}`);
    send(res, 200, { success: true, record });
    return;
  }

  // ── API: Get donors ──
  if (pathname === '/api/donors' && method === 'GET') {
    send(res, 200, readJSON(DONORS_FILE));
    return;
  }

  // ── API: Save Gau Shala registration ──
  if (pathname === '/api/registrations' && method === 'POST') {
    const body = await parseBody(req);
    if (!body.shalaName) { send(res, 400, { error: 'Gau Shala name required' }); return; }
    const registrations = readJSON(REGISTRATIONS_FILE);
    const record = {
      id: Date.now(),
      shalaName: body.shalaName,
      location: body.location || '',
      contact: body.contact || '',
      phone: body.phone || '',
      cows: body.cows || '',
      date: body.date || new Date().toLocaleDateString('en-IN'),
      createdAt: new Date().toISOString()
    };
    registrations.push(record);
    writeJSON(REGISTRATIONS_FILE, registrations);
    console.log(`✅ New Gau Shala registration: ${record.shalaName}`);
    send(res, 200, { success: true, record });
    return;
  }

  // ── API: Get registrations ──
  if (pathname === '/api/registrations' && method === 'GET') {
    send(res, 200, readJSON(REGISTRATIONS_FILE));
    return;
  }

  // ── Admin panel ──
  if (pathname === '/admin' || pathname === '/admin/') {
    const donors = readJSON(DONORS_FILE);
    const registrations = readJSON(REGISTRATIONS_FILE);
    send(res, 200, adminPage(donors, registrations), 'text/html');
    return;
  }

  // ── Serve main website (index.html) ──
  if (pathname === '/' || pathname === '/index.html') {
    const indexPath = path.join(PUBLIC_DIR, 'index.html');
    if (fs.existsSync(indexPath)) {
      const content = fs.readFileSync(indexPath, 'utf8');
      send(res, 200, content, 'text/html');
    } else {
      send(res, 200, '<h2 style="font-family:sans-serif;padding:40px">Place your gausukh.html as <code>public/index.html</code></h2>', 'text/html');
    }
    return;
  }

  // ── 404 ──
  send(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log('');
  console.log('🌿 ====================================');
  console.log('   Gau Sukh Backend Server Running');
  console.log('🌿 ====================================');
  console.log(`   Website:  http://localhost:${PORT}`);
  console.log(`   Admin:    http://localhost:${PORT}/admin`);
  console.log(`   API:      http://localhost:${PORT}/api/donors`);
  console.log('🌿 ====================================');
  console.log('');
});
