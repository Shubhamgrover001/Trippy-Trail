'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');
const { seed } = require('../src/seed');
const { hashPassword } = require('../src/auth');

let server, base;

const login = (email, password, ip) => fetch(base + '/api/admin/login', {
  method: 'POST',
  headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
  body: JSON.stringify({ email, password }),
});

before(async () => {
  const db = openDatabase(':memory:');
  seed(db);
  db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run('owner@example.com', hashPassword('correct horse battery'));
  // trustProxy on + a high IP limit: each request below claims a different IP, so only the per-account lockout can stop them.
  const app = createApp(db, {
    sessionSecret: 'y'.repeat(48), production: false, trustProxy: true,
    limits: { login: { max: 1000, windowMs: 60000 }, lockout: { max: 3, windowMs: 60000 } },
  });
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server.close(); });

test('failed logins lock the account even when every attempt uses a new IP', async () => {
  for (let i = 1; i <= 3; i++) assert.equal((await login('owner@example.com', 'wrong', `203.0.113.${i}`)).status, 401);
  const locked = await login('owner@example.com', 'correct horse battery', '203.0.113.99');
  assert.equal(locked.status, 429, 'correct password is refused while the account is locked');
  assert.ok(Number(locked.headers.get('retry-after')) > 0);
});

test('unknown emails lock the same way, so a lockout does not reveal which emails exist', async () => {
  for (let i = 1; i <= 3; i++) assert.equal((await login('nobody@example.com', 'x', `198.51.100.${i}`)).status, 401);
  assert.equal((await login('nobody@example.com', 'x', '198.51.100.50')).status, 429);
});

test('a successful login clears earlier failures', async () => {
  const db = openDatabase(':memory:');
  seed(db);
  db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run('a@example.com', hashPassword('correct horse battery'));
  const app = createApp(db, { sessionSecret: 'z'.repeat(48), production: false, limits: { login: { max: 1000, windowMs: 60000 }, lockout: { max: 3, windowMs: 60000 } } });
  const s = await new Promise((resolve) => { const x = app.listen(0, () => resolve(x)); });
  const url = `http://127.0.0.1:${s.address().port}/api/admin/login`;
  const post = (password) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: 'a@example.com', password }) });
  try {
    assert.equal((await post('wrong')).status, 401);
    assert.equal((await post('wrong')).status, 401);
    assert.equal((await post('correct horse battery')).status, 200);
    assert.equal((await post('wrong')).status, 401);
    assert.equal((await post('wrong')).status, 401);
    assert.equal((await post('correct horse battery')).status, 200, 'count restarted after the success');
  } finally { s.close(); }
});
