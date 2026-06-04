/* ============================================================
   State
   ============================================================ */
var _token = localStorage.getItem('jwt');
var _email = localStorage.getItem('email');
var _creds  = [];
var _eps    = [];
var _headerCount = 0;

/* ============================================================
   HTTP helpers
   ============================================================ */
async function req(method, path, body) {
  var opts = { method: method, headers: { 'Content-Type': 'application/json' } };
  if (_token) opts.headers['Authorization'] = 'Bearer ' + _token;
  if (body != null) opts.body = JSON.stringify(body);
  try {
    var r = await fetch(path, opts);
    if (r.status === 401 && path !== '/auth/login' && path !== '/auth/register') {
      logout(); return null;
    }
    return r;
  } catch (e) {
    toast('Network error: ' + e.message, 'error');
    return null;
  }
}

/* ============================================================
   Auth
   ============================================================ */
async function doLogin(email, password) {
  var r = await req('POST', '/auth/login', { email: email, password: password });
  if (!r) return false;
  if (r.ok) {
    var d = await r.json();
    _token = d.access_token; _email = email;
    localStorage.setItem('jwt', _token);
    localStorage.setItem('email', _email);
    return true;
  }
  var d = await r.json();
  toast(d.detail || 'Invalid email or password', 'error');
  return false;
}

async function doRegister(email, password) {
  var r = await req('POST', '/auth/register', { email: email, password: password });
  if (!r) return false;
  if (r.ok) {
    var d = await r.json();
    _token = d.access_token; _email = email;
    localStorage.setItem('jwt', _token);
    localStorage.setItem('email', _email);
    return true;
  }
  var d = await r.json();
  toast(d.detail || 'Registration failed', 'error');
  return false;
}

function logout() {
  _token = null; _email = null; _creds = []; _eps = [];
  localStorage.removeItem('jwt'); localStorage.removeItem('email');
  navigate('login');
}

/* ============================================================
   Data fetching
   ============================================================ */
async function fetchCreds() {
  var r = await req('GET', '/credentials');
  if (r && r.ok) _creds = await r.json();
  return _creds;
}

async function fetchEps() {
  var r = await req('GET', '/endpoints');
  if (r && r.ok) _eps = await r.json();
  return _eps;
}

/* ============================================================
   Icons (SVG strings, 20x20 viewBox)
   ============================================================ */
function iconOverview() {
  return '<svg viewBox="0 0 20 20" fill="currentColor" class="nav-icon"><rect x="2" y="2" width="7" height="7" rx="1.5"/><rect x="11" y="2" width="7" height="7" rx="1.5"/><rect x="2" y="11" width="7" height="7" rx="1.5"/><rect x="11" y="11" width="7" height="7" rx="1.5"/></svg>';
}
function iconDocs() {
  return '<svg viewBox="0 0 20 20" fill="currentColor" class="nav-icon"><path d="M4 3a1 1 0 011-1h5.586a1 1 0 01.707.293l4.414 4.414A1 1 0 0116 7.414V17a1 1 0 01-1 1H5a1 1 0 01-1-1V3zm2 1v12h8V8h-3a1 1 0 01-1-1V4H6zm5 0v2h2l-2-2z"/></svg>';
}
function iconPlayground() {
  return '<svg viewBox="0 0 20 20" fill="currentColor" class="nav-icon"><path d="M3 4.5A1.5 1.5 0 014.5 3h11A1.5 1.5 0 0117 4.5v11a1.5 1.5 0 01-1.5 1.5h-11A1.5 1.5 0 013 15.5V4.5zm2.22 3.72a.75.75 0 000 1.06l2 2-2 2a.75.75 0 001.06 1.06l2.5-2.5a.75.75 0 000-1.06l-2.5-2.5a.75.75 0 00-1.06-.06zm5.03 5.03a.75.75 0 000-1.5h-2a.75.75 0 000 1.5h2z"/></svg>';
}
function iconCredentials() {
  return '<svg viewBox="0 0 20 20" fill="currentColor" class="nav-icon"><path fill-rule="evenodd" d="M8 7a5 5 0 113.61 4.804L11 13H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707L8.196 8.61A5.002 5.002 0 018 7zm5-3a1 1 0 100 2 1 1 0 000-2z" clip-rule="evenodd"/></svg>';
}
function iconSandbox() {
  return '<svg viewBox="0 0 20 20" fill="currentColor" class="nav-icon"><path fill-rule="evenodd" d="M7 2a1 1 0 000 2h1v6.586l-2.707 2.707A1 1 0 005 14v1a1 1 0 001 1h8a1 1 0 001-1v-1a1 1 0 00-.293-.707L12 10.586V4h1a1 1 0 100-2H7zm2 2h2v5a1 1 0 00.293.707L13 11.586V14H7v-2.414l1.707-1.707A1 1 0 009 9V4z" clip-rule="evenodd"/></svg>';
}
function iconOnboarding() {
  return '<svg viewBox="0 0 20 20" fill="currentColor" class="nav-icon"><path d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z"/></svg>';
}
function iconSupport() {
  return '<svg viewBox="0 0 20 20" fill="currentColor" class="nav-icon"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd"/></svg>';
}
function iconLogo() {
  return '<svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" rx="8" fill="#3416F5"/><path d="M8 12l5 4-5 4M15 20h9" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

/* ============================================================
   Router
   ============================================================ */
var ROUTES = {
  login:       pageLogin,
  overview:    pageOverview,
  playground:  pagePlayground,
  credentials: pageCredentials,
  sandbox:     pageSandbox,
  docs:        pageDocs,
  onboarding:  pageOnboarding,
  support:     pageSupport
};

async function navigate(page) {
  if (!ROUTES[page]) page = _token ? 'overview' : 'login';
  if (!_token && page !== 'login') { navigate('login'); return; }
  if (_token  && page === 'login') { navigate('overview'); return; }

  var authEl  = document.getElementById('auth-screen');
  var shellEl = document.getElementById('app-shell');

  if (page === 'login') {
    authEl.classList.remove('hidden');
    shellEl.classList.add('hidden');
    await pageLogin(document.getElementById('auth-content'));
  } else {
    authEl.classList.add('hidden');
    shellEl.classList.remove('hidden');
    updateNav(page);
    updateSidebarUser();
    var main = document.getElementById('main-content');
    main.innerHTML = '<div class="page-loading">Loading...</div>';
    await ROUTES[page](main);
  }

  history.replaceState(null, '', '#' + page);
}

function updateNav(activePage) {
  var items = [
    { id: 'overview',    label: 'Overview',       icon: iconOverview() },
    { id: 'docs',        label: 'Documentation',  icon: iconDocs() },
    { id: 'playground',  label: 'API Playground', icon: iconPlayground(), badge: 'Beta' },
    { id: 'credentials', label: 'Credentials',    icon: iconCredentials() },
    { id: 'sandbox',     label: 'Sandbox',         icon: iconSandbox() },
    { id: 'onboarding',  label: 'Onboarding',      icon: iconOnboarding() },
    { id: 'support',     label: 'Support',         icon: iconSupport() }
  ];
  var navEl = document.getElementById('sidebar-nav');
  navEl.innerHTML = items.map(function(n) {
    return '<a href="#' + n.id + '" class="nav-item' + (n.id === activePage ? ' nav-item--active' : '') + '">' +
      n.icon +
      '<span class="nav-label">' + n.label + '</span>' +
      (n.badge ? '<span class="nav-badge">' + n.badge + '</span>' : '') +
      '</a>';
  }).join('');
}

function updateSidebarUser() {
  var avatarEl = document.getElementById('user-avatar');
  var emailEl  = document.getElementById('user-email');
  if (avatarEl && _email) avatarEl.textContent = _email[0].toUpperCase();
  if (emailEl  && _email) emailEl.textContent = _email;
}

/* ============================================================
   Utility helpers
   ============================================================ */
function esc(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

function greeting() {
  var h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function emailName(email) {
  if (!email) return 'there';
  var name = email.split('@')[0].replace(/[._-]/g, ' ');
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function topScope(creds) {
  if (!creds.length) return 'none';
  if (creds.some(function(c) { return c.scope === 'admin'; })) return 'admin';
  if (creds.some(function(c) { return c.scope === 'read_write'; })) return 'read_write';
  return 'read_only';
}

function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

function scopeBadge(scope) {
  var map = {
    admin:      { color: '#7C3AED', bg: '#EDE9FE' },
    read_write: { color: '#D97706', bg: '#FEF3C7' },
    read_only:  { color: '#3416F5', bg: '#EEF2FF' },
    none:       { color: '#6B7280', bg: '#F3F4F6' }
  };
  var s = map[scope] || map.none;
  return '<span class="badge" style="color:' + s.color + ';background:' + s.bg + '">' + esc(scope) + '</span>';
}

function methodBadge(m) {
  var map = {
    GET:    { color: '#059669', bg: '#D1FAE5' },
    POST:   { color: '#2563EB', bg: '#DBEAFE' },
    PUT:    { color: '#D97706', bg: '#FEF3C7' },
    PATCH:  { color: '#7C3AED', bg: '#EDE9FE' },
    DELETE: { color: '#DC2626', bg: '#FEE2E2' }
  };
  var key = (m || '').toUpperCase();
  var s = map[key] || { color: '#6B7280', bg: '#F3F4F6' };
  return '<span class="badge" style="color:' + s.color + ';background:' + s.bg + '">' + esc(m) + '</span>';
}

function statusBadge(code) {
  var color = '#DC2626', bg = '#FEE2E2';
  if (code >= 200 && code < 300) { color = '#059669'; bg = '#D1FAE5'; }
  else if (code >= 300 && code < 400) { color = '#2563EB'; bg = '#DBEAFE'; }
  else if (code >= 400 && code < 500) { color = '#D97706'; bg = '#FEF3C7'; }
  return '<span class="badge" style="color:' + color + ';background:' + bg + ';font-size:.9rem;padding:.25rem .7rem">' + code + '</span>';
}

function toast(msg, type) {
  var container = document.getElementById('toast-container');
  var el = document.createElement('div');
  el.className = 'toast toast--' + (type || 'info');
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(function() { el.classList.add('toast--show'); }, 10);
  setTimeout(function() {
    el.classList.remove('toast--show');
    setTimeout(function() { el.remove(); }, 300);
  }, 3500);
}

function showModal(title, bodyHTML, onSubmit) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHTML;
  document.getElementById('modal-overlay').classList.remove('hidden');
  if (onSubmit) {
    var form = document.querySelector('#modal-body form');
    if (form) form.onsubmit = async function(e) { e.preventDefault(); await onSubmit(); };
  }
}

function closeModal() {
  document.getElementById('modal-overlay').classList.add('hidden');
}

function handleOverlayClick(e) {
  if (e.target === document.getElementById('modal-overlay')) closeModal();
}

/* ============================================================
   Header row helpers (shared by playground + endpoint forms)
   ============================================================ */
function addHeaderRow(containerId, key, val) {
  _headerCount++;
  var id = _headerCount;
  var el = document.createElement('div');
  el.className = 'header-row';
  el.id = 'hrow-' + id;
  el.innerHTML =
    '<input type="text" class="input" placeholder="Name" value="' + esc(key || '') + '" data-hkey>' +
    '<input type="text" class="input" placeholder="Value" value="' + esc(val || '') + '" data-hval>' +
    '<button type="button" class="btn btn--ghost btn--sm" onclick="removeHeaderRow(' + id + ')">&#215;</button>';
  document.getElementById(containerId).appendChild(el);
}

function removeHeaderRow(id) {
  var el = document.getElementById('hrow-' + id);
  if (el) el.remove();
}

function getHeadersFrom(containerId) {
  var rows = document.querySelectorAll('#' + containerId + ' .header-row');
  var headers = {};
  rows.forEach(function(row) {
    var k = row.querySelector('[data-hkey]').value.trim();
    var v = row.querySelector('[data-hval]').value.trim();
    if (k) headers[k] = v;
  });
  return headers;
}

/* ============================================================
   Response renderer (shared)
   ============================================================ */
function renderResponse(data, containerId) {
  var el = document.getElementById(containerId);
  if (!el) return;

  var bodyStr = data.body || '';
  var prettyBody = bodyStr;
  try { prettyBody = JSON.stringify(JSON.parse(bodyStr), null, 2); } catch (_) {}

  var headerLines = Object.entries(data.headers || {}).map(function(e) {
    return '<div><span style="color:#7C3AED">' + esc(e[0]) + '</span>: ' + esc(e[1]) + '</div>';
  }).join('');

  el.innerHTML =
    '<div class="response-meta">' +
      statusBadge(data.status_code) +
      '<span class="elapsed">' + (data.elapsed_ms ? data.elapsed_ms.toFixed(0) + ' ms' : '') + '</span>' +
    '</div>' +
    (headerLines ? '<details><summary class="response-headers-toggle">Response headers</summary><div class="response-headers-list">' + headerLines + '</div></details>' : '') +
    '<div class="response-body-label">Body</div>' +
    '<pre class="response-body-pre">' + esc(prettyBody) + '</pre>';
}

/* ============================================================
   Page: Login / Register
   ============================================================ */
function pageLogin(el) {
  el.innerHTML =
    '<div class="auth-container">' +
      '<div class="auth-logo">' + iconLogo() + '<h1>API Playground</h1><p>Manage credentials and fire live API requests</p></div>' +
      '<div class="auth-card">' +
        '<div class="auth-tabs">' +
          '<button class="tab-btn tab-btn--active" id="tab-signin" onclick="authTab(\'signin\')">Sign In</button>' +
          '<button class="tab-btn" id="tab-register" onclick="authTab(\'register\')">Create Account</button>' +
        '</div>' +
        '<form id="signin-form" class="auth-form" onsubmit="handleSignIn(event)">' +
          '<div class="form-group"><label>Email</label><input type="email" id="si-email" class="input" placeholder="you@example.com" required autocomplete="email"></div>' +
          '<div class="form-group"><label>Password</label><input type="password" id="si-pass" class="input" placeholder="••••••••" required autocomplete="current-password"></div>' +
          '<button type="submit" class="btn btn--primary btn--full">Sign In</button>' +
        '</form>' +
        '<form id="reg-form" class="auth-form hidden" onsubmit="handleRegister(event)">' +
          '<div class="form-group"><label>Email</label><input type="email" id="r-email" class="input" placeholder="you@example.com" required autocomplete="email"></div>' +
          '<div class="form-group"><label>Password</label><input type="password" id="r-pass" class="input" placeholder="Min 8 characters" required minlength="8" autocomplete="new-password"></div>' +
          '<div class="form-group"><label>Confirm Password</label><input type="password" id="r-confirm" class="input" placeholder="Repeat password" required autocomplete="new-password"></div>' +
          '<button type="submit" class="btn btn--primary btn--full">Create Account</button>' +
        '</form>' +
      '</div>' +
    '</div>';
}

function authTab(tab) {
  document.getElementById('signin-form').classList.toggle('hidden', tab !== 'signin');
  document.getElementById('reg-form').classList.toggle('hidden', tab !== 'register');
  document.getElementById('tab-signin').classList.toggle('tab-btn--active', tab === 'signin');
  document.getElementById('tab-register').classList.toggle('tab-btn--active', tab === 'register');
}

async function handleSignIn(e) {
  e.preventDefault();
  if (await doLogin(document.getElementById('si-email').value, document.getElementById('si-pass').value)) {
    navigate('overview');
  }
}

async function handleRegister(e) {
  e.preventDefault();
  var pass = document.getElementById('r-pass').value;
  var conf = document.getElementById('r-confirm').value;
  if (pass !== conf) { toast('Passwords do not match', 'error'); return; }
  if (await doRegister(document.getElementById('r-email').value, pass)) navigate('overview');
}

/* ============================================================
   Page: Overview
   ============================================================ */
async function pageOverview(el) {
  await Promise.all([fetchCreds(), fetchEps()]);
  var hasKey = _creds.length > 0;
  var scope  = topScope(_creds);

  var sectionCards = [
    { icon: iconPlayground(), title: 'API Playground', badge: 'Beta', desc: 'Build and fire live API requests using your stored credentials.', page: 'playground' },
    { icon: iconDocs(),        title: 'Documentation',  badge: '',     desc: 'Browse full API references, endpoint guides, and integration examples.', page: 'docs' },
    { icon: iconCredentials(), title: 'Credentials',    badge: '',     desc: 'Generate and manage your API credentials at different access scopes.', page: 'credentials' },
    { icon: iconSandbox(),     title: 'Sandbox',         badge: '',     desc: 'Define predefined endpoints and fire them with no manual setup.', page: 'sandbox' },
    { icon: iconOnboarding(),  title: 'Onboarding',      badge: '',     desc: 'Step-by-step guide to get your first API integration running.', page: 'onboarding' },
    { icon: iconSupport(),     title: 'Support',         badge: '',     desc: 'Browse FAQs, open the API reference, and get in touch.', page: 'support' }
  ].map(function(s) {
    return '<a href="#' + s.page + '" class="section-card">' +
      '<div class="section-card-top">' +
        '<span class="section-icon">' + s.icon + '</span>' +
        '<span class="section-title">' + esc(s.title) + '</span>' +
        (s.badge ? '<span class="nav-badge" style="background:rgba(52,22,245,.08);color:#3416F5">' + s.badge + '</span>' : '') +
      '</div>' +
      '<div class="section-desc">' + esc(s.desc) + '</div>' +
      '<span class="section-link">Open <svg viewBox="0 0 16 16" fill="currentColor" width="12" height="12"><path d="M6.22 3.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 010-1.06z"/></svg></span>' +
    '</a>';
  }).join('');

  el.innerHTML =
    '<div class="overview-greeting">' +
      '<div class="overview-eyebrow">' + greeting() + '</div>' +
      '<div class="overview-name">' + esc(emailName(_email)) + '</div>' +
    '</div>' +
    '<div class="overview-hero">' +
      '<div class="tags">' +
        '<span class="tag">PORTAL USER</span>' +
        (hasKey
          ? '<span class="tag tag--green"><span class="dot dot--green"></span>Key configured</span>'
          : '<span class="tag tag--yellow"><span class="dot dot--yellow"></span>No key yet</span>') +
      '</div>' +
      '<a href="#playground" class="btn btn--primary" style="flex-shrink:0">Open Playground &rsaquo;</a>' +
    '</div>' +
    '<div class="stat-cards">' +
      statCard('Credentials', String(_creds.length), 'Manage &rsaquo;', 'green') +
      statCard('Endpoints', String(_eps.length), 'Sandbox &rsaquo;', 'green') +
      statCard('Scope', scope === 'none' ? 'None' : scope, 'Access level', scope === 'none' ? 'gray' : 'green') +
      statCard('API', 'Active', 'REST v1', 'green') +
    '</div>' +
    '<div class="sections-label">Portal Sections</div>' +
    '<div class="section-grid">' + sectionCards + '</div>';
}

function statCard(label, value, sub, dotColor) {
  return '<div class="stat-card">' +
    '<div class="stat-label">' + label + '</div>' +
    '<div class="stat-value"><span class="dot dot--' + dotColor + '"></span>' + esc(value) + '</div>' +
    '<div class="stat-sub">' + sub + '</div>' +
  '</div>';
}

/* ============================================================
   Page: Credentials
   ============================================================ */
async function pageCredentials(el) {
  await fetchCreds();

  var cards = _creds.length === 0
    ? '<div class="empty-state">' +
        '<svg viewBox="0 0 20 20" fill="currentColor" width="40" height="40" style="color:#D1D5DB"><path fill-rule="evenodd" d="M8 7a5 5 0 113.61 4.804L11 13H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707L8.196 8.61A5.002 5.002 0 018 7zm5-3a1 1 0 100 2 1 1 0 000-2z" clip-rule="evenodd"/></svg>' +
        '<p>No credentials yet. Add your first one to get started.</p>' +
      '</div>'
    : _creds.map(function(c) {
        return '<div class="cred-card">' +
          '<div class="cred-card-top">' +
            '<div class="cred-name">' + esc(c.name) + '</div>' +
            scopeBadge(c.scope) +
          '</div>' +
          (c.base_url ? '<div class="cred-meta">' + esc(c.base_url) + '</div>' : '') +
          '<div class="cred-meta">Created ' + fmtDate(c.created_at) + '</div>' +
          '<div class="cred-actions">' +
            '<button class="btn btn--ghost btn--sm" onclick="openEditCred(' + c.id + ')">Edit</button>' +
            '<button class="btn btn--danger btn--sm" onclick="deleteCred(' + c.id + ', \'' + esc(c.name) + '\')">Delete</button>' +
          '</div>' +
        '</div>';
      }).join('');

  el.innerHTML =
    '<div class="page-header">' +
      '<div class="page-header-row">' +
        '<div><div class="page-eyebrow">Manage</div><h1 class="page-heading">Credentials</h1></div>' +
        '<button class="btn btn--primary" onclick="openCreateCred()">+ Add Credential</button>' +
      '</div>' +
    '</div>' +
    '<div class="page-content"><div class="cred-grid">' + cards + '</div></div>';
}

function credForm(c) {
  var isEdit = !!c;
  c = c || {};
  return '<form id="cred-form">' +
    '<div class="form-group"><label>Name</label><input type="text" id="cf-name" class="input" placeholder="e.g. Stripe API" required value="' + esc(c.name) + '"></div>' +
    '<div class="form-group"><label>API Key</label><input type="text" id="cf-key" class="input" placeholder="Your API key" ' + (isEdit ? '' : 'required') + ' value=""></div>' +
    (isEdit ? '<div style="font-size:.78rem;color:var(--muted);margin-top:-.75rem;margin-bottom:.875rem">Leave API Key blank to keep existing value.</div>' : '') +
    '<div class="form-group"><label>API Secret <span class="optional">(optional)</span></label><input type="password" id="cf-secret" class="input" placeholder="Your API secret"></div>' +
    '<div class="form-group"><label>Base URL <span class="optional">(optional)</span></label><input type="url" id="cf-url" class="input" placeholder="https://api.example.com" value="' + esc(c.base_url || '') + '"></div>' +
    '<div class="form-group"><label>Scope</label>' +
      '<select id="cf-scope" class="input">' +
        '<option value="read_only"'  + (c.scope === 'read_only'  ? ' selected' : '') + '>Read Only — GET requests only</option>' +
        '<option value="read_write"' + (c.scope === 'read_write' ? ' selected' : '') + '>Read / Write — GET, POST, PUT, PATCH</option>' +
        '<option value="admin"'      + (c.scope === 'admin'      ? ' selected' : '') + '>Admin — all HTTP methods</option>' +
      '</select>' +
    '</div>' +
    '<div class="form-actions">' +
      '<button type="button" class="btn btn--ghost" onclick="closeModal()">Cancel</button>' +
      '<button type="submit" class="btn btn--primary">' + (isEdit ? 'Save Changes' : 'Create Credential') + '</button>' +
    '</div>' +
  '</form>';
}

function openCreateCred() {
  showModal('New Credential', credForm(null), async function() {
    var body = {
      name: document.getElementById('cf-name').value,
      api_key: document.getElementById('cf-key').value,
      api_secret: document.getElementById('cf-secret').value || null,
      base_url: document.getElementById('cf-url').value || null,
      scope: document.getElementById('cf-scope').value
    };
    var r = await req('POST', '/credentials', body);
    if (r && r.ok) {
      toast('Credential created', 'success'); closeModal();
      await pageCredentials(document.getElementById('main-content'));
    } else if (r) {
      var d = await r.json(); toast(d.detail || 'Error creating credential', 'error');
    }
  });
}

function openEditCred(id) {
  var c = _creds.find(function(x) { return x.id === id; });
  if (!c) return;
  showModal('Edit Credential', credForm(c), async function() {
    var body = {};
    var name = document.getElementById('cf-name').value;
    var key  = document.getElementById('cf-key').value;
    var secret = document.getElementById('cf-secret').value;
    var url  = document.getElementById('cf-url').value;
    if (name)   body.name = name;
    if (key)    body.api_key = key;
    if (secret) body.api_secret = secret;
    body.base_url = url || null;
    body.scope = document.getElementById('cf-scope').value;
    var r = await req('PATCH', '/credentials/' + id, body);
    if (r && r.ok) {
      toast('Credential updated', 'success'); closeModal();
      await pageCredentials(document.getElementById('main-content'));
    } else if (r) {
      var d = await r.json(); toast(d.detail || 'Error updating credential', 'error');
    }
  });
}

async function deleteCred(id, name) {
  if (!confirm('Delete credential "' + name + '"? This cannot be undone.')) return;
  var r = await req('DELETE', '/credentials/' + id);
  if (r && r.status === 204) {
    toast('Credential deleted', 'success');
    await pageCredentials(document.getElementById('main-content'));
  } else if (r) {
    var d = await r.json(); toast(d.detail || 'Error deleting credential', 'error');
  }
}

/* ============================================================
   Page: Sandbox (predefined endpoints)
   ============================================================ */
async function pageSandbox(el) {
  await Promise.all([fetchCreds(), fetchEps()]);

  var credMap = {};
  _creds.forEach(function(c) { credMap[c.id] = c.name; });

  var rows = _eps.length === 0
    ? '<div class="empty-state"><p>No predefined endpoints. Add one to get started.</p></div>'
    : _eps.map(function(ep) {
        return '<div class="ep-row" id="ep-row-' + ep.id + '">' +
          methodBadge(ep.method) +
          '<div class="ep-info">' +
            '<div class="ep-name">' + esc(ep.name) + '</div>' +
            '<div class="ep-path">' + esc(ep.path) + '</div>' +
            '<div class="ep-cred-name">Credential: ' + esc(credMap[ep.credential_id] || '#' + ep.credential_id) + '</div>' +
          '</div>' +
          '<div class="ep-actions">' +
            '<button class="btn btn--primary btn--sm" onclick="runPredefined(' + ep.id + ')">Run</button>' +
            '<button class="btn btn--ghost btn--sm" onclick="openEditEp(' + ep.id + ')">Edit</button>' +
            '<button class="btn btn--danger btn--sm" onclick="deleteEp(' + ep.id + ', \'' + esc(ep.name) + '\')">Delete</button>' +
          '</div>' +
          '<div id="ep-res-' + ep.id + '" style="display:none;width:100%"></div>' +
        '</div>';
      }).join('');

  el.innerHTML =
    '<div class="page-header">' +
      '<div class="page-header-row">' +
        '<div><div class="page-eyebrow">Test environment</div><h1 class="page-heading">Sandbox</h1></div>' +
        '<button class="btn btn--primary" onclick="openCreateEp()">+ Add Endpoint</button>' +
      '</div>' +
    '</div>' +
    '<div class="page-content"><div class="ep-list">' + rows + '</div></div>';
}

async function runPredefined(id) {
  var resEl = document.getElementById('ep-res-' + id);
  if (!resEl) return;
  resEl.style.display = 'block';
  resEl.innerHTML = '<div class="ep-response" style="color:var(--muted)">Running...</div>';
  var r = await req('POST', '/playground/predefined/' + id);
  if (r && r.ok) {
    var data = await r.json();
    resEl.innerHTML = '<div class="ep-response" id="ep-res-inner-' + id + '"></div>';
    renderResponse(data, 'ep-res-inner-' + id);
  } else if (r) {
    var d = await r.json();
    resEl.innerHTML = '<div class="ep-response" style="color:#DC2626">' + esc(d.detail || 'Error') + '</div>';
  }
}

function epForm(ep) {
  var isEdit = !!ep;
  ep = ep || {};
  var credOpts = _creds.map(function(c) {
    return '<option value="' + c.id + '"' + (ep.credential_id === c.id ? ' selected' : '') + '>' + esc(c.name) + '</option>';
  }).join('');
  if (!credOpts) credOpts = '<option value="">No credentials — add one first</option>';

  var methodOpts = ['GET','POST','PUT','PATCH','DELETE'].map(function(m) {
    return '<option value="' + m + '"' + (ep.method === m ? ' selected' : '') + '>' + m + '</option>';
  }).join('');

  var bodyStr = ep.default_body ? JSON.stringify(ep.default_body, null, 2) : '';

  return '<form id="ep-form">' +
    '<div class="form-group"><label>Credential</label><select id="epf-cred" class="input" required>' + credOpts + '</select></div>' +
    '<div class="form-group"><label>Name</label><input type="text" id="epf-name" class="input" placeholder="e.g. List Users" required value="' + esc(ep.name || '') + '"></div>' +
    '<div class="form-group"><label>Method</label><select id="epf-method" class="input" required>' + methodOpts + '</select></div>' +
    '<div class="form-group"><label>Path</label><input type="text" id="epf-path" class="input" placeholder="/v1/users" required value="' + esc(ep.path || '') + '"></div>' +
    '<div class="form-group"><label>Default Headers <span class="optional">(optional)</span></label><div id="epf-headers"></div><button type="button" class="btn btn--ghost btn--sm" style="margin-top:.3rem" onclick="addHeaderRow(\'epf-headers\')">+ Add Header</button></div>' +
    '<div class="form-group"><label>Default Body <span class="optional">(optional, JSON)</span></label><textarea id="epf-body" class="input" rows="3" placeholder=\'{"key": "value"}\'>' + esc(bodyStr) + '</textarea></div>' +
    '<div class="form-actions"><button type="button" class="btn btn--ghost" onclick="closeModal()">Cancel</button><button type="submit" class="btn btn--primary">' + (isEdit ? 'Save Changes' : 'Create Endpoint') + '</button></div>' +
  '</form>';
}

function _populateEpHeaders(existing) {
  if (!existing) return;
  Object.entries(existing).forEach(function(e) {
    addHeaderRow('epf-headers', e[0], e[1]);
  });
}

function openCreateEp() {
  showModal('New Endpoint', epForm(null), async function() {
    var bodyStr = document.getElementById('epf-body').value.trim();
    var bodyVal = null;
    if (bodyStr) { try { bodyVal = JSON.parse(bodyStr); } catch(_) { toast('Body must be valid JSON', 'error'); return; } }
    var body = {
      credential_id: parseInt(document.getElementById('epf-cred').value),
      name: document.getElementById('epf-name').value,
      method: document.getElementById('epf-method').value,
      path: document.getElementById('epf-path').value,
      default_headers: getHeadersFrom('epf-headers'),
      default_body: bodyVal
    };
    var r = await req('POST', '/endpoints', body);
    if (r && r.ok) {
      toast('Endpoint created', 'success'); closeModal();
      await pageSandbox(document.getElementById('main-content'));
    } else if (r) {
      var d = await r.json(); toast(d.detail || 'Error', 'error');
    }
  });
  setTimeout(function() { _populateEpHeaders({}); }, 0);
}

function openEditEp(id) {
  var ep = _eps.find(function(x) { return x.id === id; });
  if (!ep) return;
  showModal('Edit Endpoint', epForm(ep), async function() {
    var bodyStr = document.getElementById('epf-body').value.trim();
    var bodyVal = null;
    if (bodyStr) { try { bodyVal = JSON.parse(bodyStr); } catch(_) { toast('Body must be valid JSON', 'error'); return; } }
    var body = {
      credential_id: parseInt(document.getElementById('epf-cred').value),
      name: document.getElementById('epf-name').value,
      method: document.getElementById('epf-method').value,
      path: document.getElementById('epf-path').value,
      default_headers: getHeadersFrom('epf-headers'),
      default_body: bodyVal
    };
    var r = await req('PUT', '/endpoints/' + id, body);
    if (r && r.ok) {
      toast('Endpoint updated', 'success'); closeModal();
      await pageSandbox(document.getElementById('main-content'));
    } else if (r) {
      var d = await r.json(); toast(d.detail || 'Error', 'error');
    }
  });
  setTimeout(function() { _populateEpHeaders(ep.default_headers); }, 0);
}

async function deleteEp(id, name) {
  if (!confirm('Delete endpoint "' + name + '"?')) return;
  var r = await req('DELETE', '/endpoints/' + id);
  if (r && r.status === 204) {
    toast('Endpoint deleted', 'success');
    await pageSandbox(document.getElementById('main-content'));
  }
}

/* ============================================================
   Page: Playground
   ============================================================ */
var _pgTab = 'freeform';

async function pagePlayground(el) {
  await Promise.all([fetchCreds(), fetchEps()]);

  el.innerHTML =
    '<div class="page-header">' +
      '<div class="page-eyebrow">Interactive</div>' +
      '<h1 class="page-heading">API Playground</h1>' +
    '</div>' +
    '<div class="playground-tabs">' +
      '<button class="pg-tab' + (_pgTab === 'freeform' ? ' pg-tab--active' : '') + '" onclick="pgSwitch(\'freeform\')">Free-form</button>' +
      '<button class="pg-tab' + (_pgTab === 'predefined' ? ' pg-tab--active' : '') + '" onclick="pgSwitch(\'predefined\')">Predefined</button>' +
    '</div>' +
    '<div id="pg-content"></div>';

  renderPgTab(document.getElementById('pg-content'));
}

function pgSwitch(tab) {
  _pgTab = tab;
  document.querySelectorAll('.pg-tab').forEach(function(t) { t.classList.remove('pg-tab--active'); });
  event.target.classList.add('pg-tab--active');
  renderPgTab(document.getElementById('pg-content'));
}

function renderPgTab(el) {
  if (_pgTab === 'freeform') {
    renderFreeform(el);
  } else {
    renderPredefined(el);
  }
}

function renderFreeform(el) {
  var credOpts = _creds.map(function(c) {
    return '<option value="' + c.id + '">' + esc(c.name) + ' (' + c.scope + ')</option>';
  }).join('');
  if (!credOpts) credOpts = '<option value="">No credentials yet</option>';

  _headerCount = 0;

  el.innerHTML =
    '<div class="playground-layout">' +
      '<div class="pg-panel">' +
        '<h3>Request</h3>' +
        '<div class="form-group"><label>Credential</label><select id="pg-cred" class="input">' + credOpts + '</select></div>' +
        '<div class="method-url-row">' +
          '<select id="pg-method" class="input" onchange="pgMethodChange()">' +
            '<option>GET</option><option>POST</option><option>PUT</option><option>PATCH</option><option>DELETE</option>' +
          '</select>' +
          '<input type="url" id="pg-url" class="input" placeholder="https://api.example.com/path" required>' +
        '</div>' +
        '<div class="form-group"><label>Headers</label><div id="pg-headers"></div><button type="button" class="btn btn--ghost btn--sm" style="margin-top:.3rem" onclick="addHeaderRow(\'pg-headers\')">+ Add Header</button></div>' +
        '<div class="form-group" id="pg-body-group"><label>Body <span class="optional">(JSON)</span></label><textarea id="pg-body" class="input" rows="6" placeholder=\'{"key": "value"}\'></textarea></div>' +
        '<button class="btn btn--primary" onclick="runFreeform()" style="width:100%;margin-top:.5rem">Run Request</button>' +
      '</div>' +
      '<div class="pg-panel">' +
        '<h3>Response</h3>' +
        '<div id="pg-response" class="response-empty">Run a request to see the response here.</div>' +
      '</div>' +
    '</div>';

  pgMethodChange();
}

function pgMethodChange() {
  var method = document.getElementById('pg-method');
  var bodyGroup = document.getElementById('pg-body-group');
  if (method && bodyGroup) {
    bodyGroup.style.display = method.value === 'GET' ? 'none' : '';
  }
}

async function runFreeform() {
  var credId = parseInt(document.getElementById('pg-cred').value);
  var method = document.getElementById('pg-method').value;
  var url    = document.getElementById('pg-url').value.trim();
  var bodyStr = document.getElementById('pg-body') ? document.getElementById('pg-body').value.trim() : '';

  if (!url) { toast('Enter a URL', 'error'); return; }

  var bodyVal = null;
  if (bodyStr) {
    try { bodyVal = JSON.parse(bodyStr); }
    catch(_) { toast('Body must be valid JSON', 'error'); return; }
  }

  document.getElementById('pg-response').innerHTML = '<div style="color:var(--muted);text-align:center;padding:2rem">Sending request...</div>';

  var payload = {
    credential_id: credId,
    method: method,
    url: url,
    headers: getHeadersFrom('pg-headers'),
    body: bodyVal
  };

  var r = await req('POST', '/playground/run', payload);
  if (r && r.ok) {
    var data = await r.json();
    document.getElementById('pg-response').innerHTML = '';
    document.getElementById('pg-response').removeAttribute('class');
    renderResponse(data, 'pg-response');
  } else if (r) {
    var d = await r.json();
    document.getElementById('pg-response').innerHTML = '<div style="color:#DC2626;padding:1rem">' + esc(d.detail || 'Error running request') + '</div>';
  }
}

function renderPredefined(el) {
  if (_eps.length === 0) {
    el.innerHTML = '<div class="empty-state" style="padding:3rem"><p>No predefined endpoints. <a href="#sandbox">Go to Sandbox</a> to add some.</p></div>';
    return;
  }

  var credMap = {};
  _creds.forEach(function(c) { credMap[c.id] = c.name; });

  var items = _eps.map(function(ep) {
    return '<div class="predefined-item">' +
      methodBadge(ep.method) +
      '<div class="predefined-info">' +
        '<div class="predefined-name">' + esc(ep.name) + '</div>' +
        '<div class="predefined-path">' + esc(ep.path) + ' &mdash; ' + esc(credMap[ep.credential_id] || '') + '</div>' +
      '</div>' +
      '<button class="btn btn--primary btn--sm" onclick="runPgPredefined(' + ep.id + ')">Run</button>' +
    '</div>';
  }).join('');

  el.innerHTML =
    '<div class="playground-layout">' +
      '<div class="pg-panel">' +
        '<h3>Predefined Endpoints</h3>' +
        '<div class="predefined-list">' + items + '</div>' +
      '</div>' +
      '<div class="pg-panel">' +
        '<h3>Response</h3>' +
        '<div id="pg-pred-response" class="response-empty">Select an endpoint and click Run.</div>' +
      '</div>' +
    '</div>';
}

async function runPgPredefined(id) {
  var resEl = document.getElementById('pg-pred-response');
  if (!resEl) return;
  resEl.className = '';
  resEl.innerHTML = '<div style="color:var(--muted);text-align:center;padding:2rem">Sending request...</div>';
  var r = await req('POST', '/playground/predefined/' + id);
  if (r && r.ok) {
    var data = await r.json();
    resEl.innerHTML = '';
    renderResponse(data, 'pg-pred-response');
  } else if (r) {
    var d = await r.json();
    resEl.innerHTML = '<div style="color:#DC2626;padding:1rem">' + esc(d.detail || 'Error') + '</div>';
  }
}

/* ============================================================
   Page: Documentation
   ============================================================ */
function pageDocs(el) {
  el.innerHTML =
    '<div class="page-header">' +
      '<div class="page-header-row">' +
        '<div><div class="page-eyebrow">Reference</div><h1 class="page-heading">Documentation</h1></div>' +
        '<a href="/docs" target="_blank" class="btn btn--ghost">Open Swagger UI &rsaquo;</a>' +
      '</div>' +
    '</div>' +
    '<div class="docs-content">' +

      '<div class="docs-section">' +
        '<h2>Authentication</h2>' +
        '<p>All API endpoints (except <code>/auth/register</code> and <code>/auth/login</code>) require a Bearer token in the <code>Authorization</code> header. Obtain a token by registering or logging in.</p>' +
        '<div class="code-block">curl -X POST http://localhost:8000/auth/login \\\n  -H "Content-Type: application/json" \\\n  -d \'{"email":"you@example.com","password":"yourpassword"}\'</div>' +
        '<p>Use the returned <code>access_token</code> as: <code>Authorization: Bearer &lt;token&gt;</code></p>' +
      '</div>' +

      '<div class="docs-section">' +
        '<h2>Credential Scopes</h2>' +
        '<p>Each credential has a scope that controls which HTTP methods the playground permits when using it. This prevents accidental destructive calls.</p>' +
        '<table class="docs-table">' +
          '<thead><tr><th>Scope</th><th>Permitted Methods</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>' + scopeBadge('read_only') + '</td><td>GET</td></tr>' +
            '<tr><td>' + scopeBadge('read_write') + '</td><td>GET, POST, PUT, PATCH</td></tr>' +
            '<tr><td>' + scopeBadge('admin') + '</td><td>GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS</td></tr>' +
          '</tbody>' +
        '</table>' +
      '</div>' +

      '<div class="docs-section">' +
        '<h2>API Reference</h2>' +
        '<table class="docs-table">' +
          '<thead><tr><th>Method</th><th>Path</th><th>Auth</th><th>Description</th></tr></thead>' +
          '<tbody>' +
            '<tr><td>' + methodBadge('POST') + '</td><td><code>/auth/register</code></td><td>No</td><td>Create account, returns JWT</td></tr>' +
            '<tr><td>' + methodBadge('POST') + '</td><td><code>/auth/login</code></td><td>No</td><td>Login, returns JWT</td></tr>' +
            '<tr><td>' + methodBadge('GET') + '</td><td><code>/credentials</code></td><td>Yes</td><td>List your credentials</td></tr>' +
            '<tr><td>' + methodBadge('POST') + '</td><td><code>/credentials</code></td><td>Yes</td><td>Create a credential</td></tr>' +
            '<tr><td>' + methodBadge('PATCH') + '</td><td><code>/credentials/{id}</code></td><td>Yes</td><td>Partial update</td></tr>' +
            '<tr><td>' + methodBadge('DELETE') + '</td><td><code>/credentials/{id}</code></td><td>Yes</td><td>Delete a credential</td></tr>' +
            '<tr><td>' + methodBadge('GET') + '</td><td><code>/endpoints</code></td><td>Yes</td><td>List predefined endpoints</td></tr>' +
            '<tr><td>' + methodBadge('POST') + '</td><td><code>/endpoints</code></td><td>Yes</td><td>Create an endpoint</td></tr>' +
            '<tr><td>' + methodBadge('PUT') + '</td><td><code>/endpoints/{id}</code></td><td>Yes</td><td>Update an endpoint</td></tr>' +
            '<tr><td>' + methodBadge('DELETE') + '</td><td><code>/endpoints/{id}</code></td><td>Yes</td><td>Delete an endpoint</td></tr>' +
            '<tr><td>' + methodBadge('POST') + '</td><td><code>/playground/run</code></td><td>Yes</td><td>Free-form request</td></tr>' +
            '<tr><td>' + methodBadge('POST') + '</td><td><code>/playground/predefined/{id}</code></td><td>Yes</td><td>Run predefined endpoint</td></tr>' +
          '</tbody>' +
        '</table>' +
      '</div>' +

      '<div class="docs-section">' +
        '<h2>Example: Run a free-form request</h2>' +
        '<div class="code-block">curl -X POST http://localhost:8000/playground/run \\\n  -H "Authorization: Bearer &lt;token&gt;" \\\n  -H "Content-Type: application/json" \\\n  -d \'{\n    "credential_id": 1,\n    "method": "GET",\n    "url": "https://jsonplaceholder.typicode.com/posts/1",\n    "headers": {},\n    "body": null\n  }\'</div>' +
      '</div>' +

    '</div>';
  return Promise.resolve();
}

/* ============================================================
   Page: Onboarding
   ============================================================ */
function pageOnboarding(el) {
  var steps = [
    { num: '1', title: 'Create your account', desc: 'Register with an email and password. You\'ll receive a JWT token automatically on sign-up.', page: 'login' },
    { num: '2', title: 'Add your first credential', desc: 'Go to Credentials and add an API key with a name, optional base URL, and an access scope.', page: 'credentials' },
    { num: '3', title: 'Define predefined endpoints', desc: 'In Sandbox, save endpoints with method, path, and default headers so you can fire them with one click.', page: 'sandbox' },
    { num: '4', title: 'Fire your first request', desc: 'Open the Playground, pick a credential, enter a URL, and hit Run. See the live response in-browser.', page: 'playground' }
  ];

  var stepsHTML = steps.map(function(s) {
    return '<a href="#' + s.page + '" class="step-card">' +
      '<div class="step-num">' + s.num + '</div>' +
      '<div class="step-body"><h3>' + esc(s.title) + '</h3><p>' + esc(s.desc) + '</p></div>' +
      '<svg viewBox="0 0 16 16" fill="currentColor" width="16" height="16" style="color:var(--muted);flex-shrink:0;align-self:center"><path d="M6.22 3.22a.75.75 0 011.06 0l4.25 4.25a.75.75 0 010 1.06l-4.25 4.25a.75.75 0 01-1.06-1.06L9.94 8 6.22 4.28a.75.75 0 010-1.06z"/></svg>' +
    '</a>';
  }).join('');

  el.innerHTML =
    '<div class="page-header">' +
      '<div class="page-eyebrow">Getting started</div>' +
      '<h1 class="page-heading">Onboarding</h1>' +
      '<p class="page-sub">Follow these steps to get your first API integration running.</p>' +
    '</div>' +
    '<div class="onboarding-content"><div class="step-list">' + stepsHTML + '</div></div>';
  return Promise.resolve();
}

/* ============================================================
   Page: Support
   ============================================================ */
function pageSupport(el) {
  var faqs = [
    { q: 'What is a credential scope?', a: 'A scope controls which HTTP methods are allowed when using that credential in the Playground. "read_only" permits only GET; "read_write" adds POST, PUT, and PATCH; "admin" unlocks all methods including DELETE.' },
    { q: 'Why is my request returning 403?', a: 'The credential you selected has a scope that does not permit the HTTP method you tried. Upgrade the credential scope (edit it in Credentials) or use a different credential with a higher scope.' },
    { q: 'How do I pass my API key in requests?', a: 'Add it as a custom header in the Playground — for example "Authorization: Bearer sk_live_..." or "X-Api-Key: yourkey". Predefined endpoints support default headers where you can pre-configure this.' },
    { q: 'What happens to my API key when I store it?', a: 'Your API key is stored in the local SQLite database. The key is associated with your account and is never exposed in list responses — only the credential name, scope, and base URL are shown.' },
    { q: 'How do I test against an external API?', a: 'Create a credential with the base URL of the external API and set the appropriate scope. Then either use the free-form Playground (enter the full URL) or create predefined endpoints in Sandbox for one-click firing.' }
  ];

  var faqHTML = faqs.map(function(f, i) {
    return '<div class="faq-item" id="faq-' + i + '">' +
      '<button class="faq-question" onclick="toggleFaq(' + i + ')">' +
        esc(f.q) +
        '<svg class="faq-chevron" viewBox="0 0 20 20" fill="currentColor" width="16" height="16"><path fill-rule="evenodd" d="M5.22 8.22a.75.75 0 011.06 0L10 11.94l3.72-3.72a.75.75 0 111.06 1.06l-4.25 4.25a.75.75 0 01-1.06 0L5.22 9.28a.75.75 0 010-1.06z" clip-rule="evenodd"/></svg>' +
      '</button>' +
      '<div class="faq-answer">' + esc(f.a) + '</div>' +
    '</div>';
  }).join('');

  el.innerHTML =
    '<div class="page-header">' +
      '<div class="page-eyebrow">Help</div>' +
      '<h1 class="page-heading">Support</h1>' +
    '</div>' +
    '<div class="support-content">' +
      '<div class="docs-section"><h2>Frequently Asked Questions</h2></div>' +
      '<div class="faq-list">' + faqHTML + '</div>' +
      '<div class="support-cards">' +
        '<div class="support-card">' +
          '<h3>API Reference</h3>' +
          '<p>Full interactive documentation for every endpoint, including request/response schemas.</p>' +
          '<a href="/docs" target="_blank" class="btn btn--ghost btn--sm">Open Swagger UI &rsaquo;</a>' +
        '</div>' +
        '<div class="support-card">' +
          '<h3>Playground</h3>' +
          '<p>Build and fire live API requests directly in your browser using your stored credentials.</p>' +
          '<a href="#playground" class="btn btn--ghost btn--sm">Open Playground &rsaquo;</a>' +
        '</div>' +
      '</div>' +
    '</div>';
  return Promise.resolve();
}

function toggleFaq(i) {
  var item = document.getElementById('faq-' + i);
  if (item) item.classList.toggle('open');
}

/* ============================================================
   Init
   ============================================================ */
window.addEventListener('hashchange', function() {
  navigate(location.hash.slice(1));
});

window.addEventListener('load', function() {
  var page = location.hash.slice(1) || (_token ? 'overview' : 'login');
  navigate(page);
});

/* Expose functions that are called from inline onclick handlers */
window.logout          = logout;
window.closeModal      = closeModal;
window.handleOverlayClick = handleOverlayClick;
window.authTab         = authTab;
window.handleSignIn    = handleSignIn;
window.handleRegister  = handleRegister;
window.openCreateCred  = openCreateCred;
window.openEditCred    = openEditCred;
window.deleteCred      = deleteCred;
window.openCreateEp    = openCreateEp;
window.openEditEp      = openEditEp;
window.deleteEp        = deleteEp;
window.runPredefined   = runPredefined;
window.runFreeform     = runFreeform;
window.runPgPredefined = runPgPredefined;
window.pgSwitch        = pgSwitch;
window.pgMethodChange  = pgMethodChange;
window.addHeaderRow    = addHeaderRow;
window.removeHeaderRow = removeHeaderRow;
window.toggleFaq       = toggleFaq;
