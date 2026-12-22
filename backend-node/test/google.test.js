'use strict';
// Google sign-in for reviews. A test key pair stands in for Google's keys, so nothing goes to the internet.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');
const { seed } = require('../src/seed');
const { createGoogleCheck } = require('../src/google');

const CLIENT_ID = '123-test.apps.googleusercontent.com';
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const other = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'test-key', alg: 'RS256', use: 'sig' };
const fetchKeys = async () => [jwk];
const nowS = () => Math.floor(Date.now() / 1000);

function token(claims = {}, { key = privateKey, kid = 'test-key', alg = 'RS256' } = {}) {
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const head = enc({ alg, kid, typ: 'JWT' });
  const body = enc({
    iss: 'https://accounts.google.com', aud: CLIENT_ID, sub: '1234567890', email: 'Asha@Example.com',
    email_verified: true, name: 'Asha K', iat: nowS(), exp: nowS() + 3600, ...claims,
  });
  const sig = crypto.sign('RSA-SHA256', Buffer.from(`${head}.${body}`), key).toString('base64url');
  return `${head}.${body}.${sig}`;
}

test('a valid Google token is accepted and gives the account', async () => {
  const g = createGoogleCheck({ clientId: CLIENT_ID, fetchKeys });
  const who = await g.verify(token());
  assert.deepEqual(who, { sub: '1234567890', email: 'asha@example.com', name: 'Asha K' });
});

test('bad tokens are refused', async () => {
  const g = createGoogleCheck({ clientId: CLIENT_ID, fetchKeys });
  const bad = {
    'signed with another key': token({}, { key: other.privateKey }),
    'unknown key id': token({}, { kid: 'nope' }),
    'wrong audience': token({ aud: 'someone-else.apps.googleusercontent.com' }),
    'wrong issuer': token({ iss: 'https://evil.example' }),
    'expired': token({ exp: nowS() - 3600, iat: nowS() - 7200 }),
    'issued in the future': token({ iat: nowS() + 3600 }),
    'email not verified': token({ email_verified: false }),
    'no subject': token({ sub: '' }),
    'not a token': 'abc',
    'empty': '',
  };
  for (const [why, t] of Object.entries(bad)) {
    await assert.rejects(g.verify(t), (e) => e.status === 400, why);
  }
  // A token with its payload changed after signing no longer matches the signature.
  const [h, , s] = token().split('.');
  const forged = Buffer.from(JSON.stringify({ iss: 'accounts.google.com', aud: CLIENT_ID, sub: '999', email: 'x@y.z', email_verified: true, exp: nowS() + 3600 })).toString('base64url');
  await assert.rejects(g.verify(`${h}.${forged}.${s}`), (e) => e.status === 400, 'changed payload');
});

test('when Google keys cannot be fetched, the review is refused (fail closed)', async () => {
  const g = createGoogleCheck({ clientId: CLIENT_ID, fetchKeys: async () => { throw new Error('offline'); } });
  await assert.rejects(g.verify(token()), (e) => e.status === 400 && /try again/i.test(e.message));
});

test('off when no client id is set', async () => {
  const g = createGoogleCheck({});
  assert.equal(g.enabled, false);
  assert.equal(await g.require({}), null);
});

// ---- the review endpoint ---------------------------------------------------
let db, srv, base;
const big = { max: 1000, windowMs: 1000 };
before(async () => {
  db = openDatabase(':memory:'); seed(db);
  const app = createApp(db, {
    sessionSecret: 'g'.repeat(48), production: false,
    limits: { login: big, write: big, read: big, pay: big, holdsPerPhone: 1000 },
    google: { clientId: CLIENT_ID, fetchKeys },
  });
  srv = await new Promise((r) => { const s = app.listen(0, () => r(s)); }); base = `http://127.0.0.1:${srv.address().port}`;
});
after(() => srv.close());
const post = async (p, body) => { const r = await fetch(base + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const review = (extra = {}) => ({ tripId: 'shangarh', name: 'Asha', rating: 5, title: 'Lovely trip', body: 'Great views and kind hosts all along.', ...extra });

test('the site can ask whether Google sign-in is needed', async () => {
  const j = await (await fetch(base + '/api/reviews/config')).json();
  assert.deepEqual(j, { googleSignIn: true, googleClientId: CLIENT_ID });
});

test('reviews need a Google sign-in, once per account per trip, and the account stays private', async () => {
  assert.equal((await post('/api/reviews', review())).s, 400, 'no sign-in refused');
  assert.equal((await post('/api/reviews', review({ googleCredential: token({ aud: 'x.apps.googleusercontent.com' }) }))).s, 400, 'token for another site refused');
  const ok = await post('/api/reviews', review({ googleCredential: token() }));
  assert.equal(ok.s, 201); assert.equal(ok.j.googleSignedIn, true);
  const again = await post('/api/reviews', review({ googleCredential: token(), title: 'Second go' }));
  assert.equal(again.s, 400); assert.match(again.j.error, /already reviewed/i);
  assert.equal((await post('/api/reviews', review({ googleCredential: token(), tripId: 'jibhi' }))).s, 201, 'same account, other trip is fine');
  assert.equal((await post('/api/reviews', review({ googleCredential: token({ sub: '555', email: 'b@example.com' }) }))).s, 201, 'other account, same trip is fine');

  const row = db.prepare("SELECT google_sub, google_email FROM reviews WHERE title = 'Lovely trip' AND trip_id = 'shangarh' ORDER BY id LIMIT 1").get();
  assert.equal(row.google_sub, '1234567890'); assert.equal(row.google_email, 'asha@example.com');

  db.prepare("UPDATE reviews SET status = 'approved'").run();
  const list = (await (await fetch(base + '/api/reviews')).json()).reviews;
  assert.ok(list.length >= 3);
  assert.ok(list.every((r) => r.googleSignedIn === true));
  assert.ok(!JSON.stringify(list).match(/example\.com|1234567890|555/), 'no Google email or id in the public list');
});
