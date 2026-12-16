'use strict';
// Launch hardening: bot checks, seat-hold caps, price-on-request privacy, contact validation, cookie parsing, pagination.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');
const { seed } = require('../src/seed');
const { hashPassword, parseCookies } = require('../src/auth');

const SECRET = 'h'.repeat(48);
const big = { max: 10000, windowMs: 1000 };
let db, server, base, botServer, botBase;

async function call(url, { method = 'GET', body, cookie, csrf } = {}) {
  const headers = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (cookie) headers.cookie = cookie;
  if (csrf) headers['x-csrf-token'] = csrf;
  const res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  let json = null;
  try { json = await res.json(); } catch { /* none */ }
  return { status: res.status, json, headers: res.headers };
}
const dep = (trip) => db.prepare('SELECT * FROM departures WHERE trip_id = ? ORDER BY start_date LIMIT 1').get(trip);
const booking = (d, extra = {}) => ({ departureId: d.id, package: 'standard', travellers: 1, name: 'Test Traveller', phone: '+91 90000 00001', ...extra });

before(async () => {
  db = openDatabase(':memory:');
  seed(db);
  db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run('owner@example.com', hashPassword('correct horse battery'));
  const app = createApp(db, { sessionSecret: SECRET, production: false, limits: { login: big, write: big, read: big, pay: big, holdsPerPhone: 2 } });
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;

  // Same data, Turnstile switched on with a fake verifier: only the token "good" passes.
  const botApp = createApp(db, { sessionSecret: SECRET, production: false, limits: { write: big, read: big },
    botCheck: { turnstileSecret: 'test-secret', verify: async (token) => token === 'good' } });
  await new Promise((r) => { botServer = botApp.listen(0, r); });
  botBase = `http://127.0.0.1:${botServer.address().port}`;
});
after(() => { server.close(); botServer.close(); });

test('honeypot: a filled "company" field is answered as success but nothing is stored', async () => {
  const before = db.prepare('SELECT COUNT(*) n FROM enquiries').get().n;
  const r = await call(base + '/api/enquiries', { method: 'POST', body: { name: 'Bot', contact: 'bot@example.com', message: 'Buy now buy now', company: 'Spam Inc' } });
  assert.equal(r.status, 201);
  assert.equal(db.prepare('SELECT COUNT(*) n FROM enquiries').get().n, before);
  const b = await call(base + '/api/bookings', { method: 'POST', body: { ...booking(dep('shangarh')), company: 'x' } });
  assert.equal(b.status, 201);
  assert.equal(b.json.reference, undefined);
});

test('turnstile: public writes need a verified token when the secret is set', async () => {
  const body = { name: 'Asha', contact: 'asha@example.com', message: 'Dates for March please' };
  assert.equal((await call(botBase + '/api/enquiries', { method: 'POST', body })).status, 400);
  assert.equal((await call(botBase + '/api/enquiries', { method: 'POST', body: { ...body, turnstileToken: 'bad' } })).status, 400);
  assert.equal((await call(botBase + '/api/enquiries', { method: 'POST', body: { ...body, turnstileToken: 'good' } })).status, 201);
});

test('enquiry contact must be a phone number or an email address', async () => {
  const bad = await call(base + '/api/enquiries', { method: 'POST', body: { name: 'Asha', contact: '<script>x</script>', message: 'Hello there' } });
  assert.equal(bad.status, 400);
  assert.equal((await call(base + '/api/enquiries', { method: 'POST', body: { name: 'Asha', contact: '+91 98765 43210', message: 'Hello there' } })).status, 201);
});

test('one phone number cannot hold unlimited seats', async () => {
  const d = dep('kashmir');
  const phone = '+91 91111 22222';
  assert.equal((await call(base + '/api/bookings', { method: 'POST', body: booking(d, { phone }) })).status, 201);
  assert.equal((await call(base + '/api/bookings', { method: 'POST', body: booking(d, { phone: '91111 22222' }) })).status, 201);
  const third = await call(base + '/api/bookings', { method: 'POST', body: booking(d, { phone }) });
  assert.equal(third.status, 429);
});

test('price-on-request trips hide prices and refuse online bookings', async () => {
  db.prepare("UPDATE trips SET price_on_request = 1 WHERE id = 'jibhi'").run();
  try {
    const trips = (await call(base + '/api/trips')).json.trips;
    const jibhi = trips.find((t) => t.id === 'jibhi');
    assert.equal(jibhi.priceOnRequest, true);
    assert.equal(jibhi.standardPaise, null);
    assert.equal(jibhi.comfortPaise, null);
    const r = await call(base + '/api/bookings', { method: 'POST', body: booking(dep('jibhi'), { phone: '+91 93333 44444' }) });
    assert.equal(r.status, 409);
  } finally {
    db.prepare("UPDATE trips SET price_on_request = 0 WHERE id = 'jibhi'").run();
  }
});

test('public users cannot read enquiries, bookings or admin prices', async () => {
  for (const p of ['/api/admin/enquiries', '/api/admin/bookings', '/api/admin/trips', '/api/admin/reviews']) {
    assert.equal((await call(base + p)).status, 401, p);
  }
});

test('a malformed cookie does not crash the request', async () => {
  assert.doesNotThrow(() => parseCookies('a=%E0%A4%A; tt_admin=%zz'));
  assert.equal((await call(base + '/api/admin/me', { cookie: 'tt_admin=%E0%A4%A' })).status, 401);
});

test('admin lists page with ?before=<id>', async () => {
  const login = await call(base + '/api/admin/login', { method: 'POST', body: { email: 'owner@example.com', password: 'correct horse battery' } });
  const cookie = login.headers.get('set-cookie').split(';')[0];
  const all = (await call(base + '/api/admin/enquiries', { cookie })).json.enquiries;
  assert.ok(all.length >= 1);
  const older = (await call(base + `/api/admin/enquiries?before=${all[0].id}`, { cookie })).json.enquiries;
  assert.ok(older.every((e) => e.id < all[0].id));
  assert.equal((await call(base + '/api/admin/enquiries?before=abc', { cookie })).status, 400);
});
