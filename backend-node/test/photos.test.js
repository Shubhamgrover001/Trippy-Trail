'use strict';
// Review photos: JPEG checks, metadata removal, and the review endpoint with photos.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { openDatabase } = require('../src/db');
const { createApp } = require('../src/app');
const { seed } = require('../src/seed');
const { cleanJpeg, readPhotos, LIMITS } = require('../src/photos');

/** A JPEG-shaped file: SOI, optional EXIF (with a fake GPS tag), JFIF, frame header, scan data, EOI. */
function jpeg({ width = 800, height = 600, exif = true, scanBytes = 2000 } = {}) {
  const seg = (marker, body) => { const len = Buffer.alloc(2); len.writeUInt16BE(body.length + 2); return Buffer.concat([Buffer.from([0xff, marker]), len, body]); };
  const sof = Buffer.alloc(9); sof[0] = 8; sof.writeUInt16BE(height, 1); sof.writeUInt16BE(width, 3); sof[5] = 1; sof[6] = 1; sof[7] = 0x11; sof[8] = 0;
  const scan = crypto.randomBytes(scanBytes).map((b) => (b === 0xff ? 0x00 : b));
  return Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    seg(0xe0, Buffer.from('JFIF\0\x01\x01\0\0\x01\0\x01\0\0', 'latin1')),
    exif ? seg(0xe1, Buffer.from('Exif\0\0GPSLatitude 32.2N GPSLongitude 77.1E', 'latin1')) : Buffer.alloc(0),
    seg(0xfe, Buffer.from('a comment', 'latin1')),
    seg(0xc0, sof),
    seg(0xda, Buffer.from([1, 1, 0, 0, 0x3f, 0])),
    scan,
    Buffer.from([0xff, 0xd9]),
  ]);
}

test('cleanJpeg keeps the picture and removes EXIF/GPS and comments', () => {
  const src = jpeg();
  const out = cleanJpeg(src);
  assert.equal(out.width, 800); assert.equal(out.height, 600);
  const text = out.data.toString('latin1');
  assert.ok(!text.includes('GPS') && !text.includes('Exif') && !text.includes('a comment'), 'metadata removed');
  assert.ok(text.includes('JFIF'), 'JFIF header kept');
  assert.deepEqual([...out.data.subarray(0, 2)], [0xff, 0xd8]);
  assert.deepEqual([...out.data.subarray(-2)], [0xff, 0xd9]);
  assert.ok(out.data.length < src.length);
});

test('cleanJpeg refuses things that are not usable JPEG photos', () => {
  const bad = {
    'PNG file': Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), crypto.randomBytes(1000)]),
    'too small': jpeg({ scanBytes: 10 }).subarray(0, 100),
    'too big': jpeg({ scanBytes: LIMITS.maxBytes }),
    'too many pixels': jpeg({ width: 5000, height: 3000 }),
    'cut off (no end marker)': jpeg().subarray(0, -2),
    'HTML pretending to be a photo': Buffer.concat([Buffer.from([0xff, 0xd8]), Buffer.from('<script>alert(1)</script>'.repeat(40)), Buffer.from([0xff, 0xd9])]),
  };
  for (const [why, buf] of Object.entries(bad)) assert.throws(() => cleanJpeg(buf), (e) => e.status === 400, why);
});

test('readPhotos limits count, size and format', () => {
  const b64 = jpeg().toString('base64');
  assert.equal(readPhotos(undefined).length, 0);
  assert.equal(readPhotos([b64, `data:image/jpeg;base64,${b64}`]).length, 2);
  assert.throws(() => readPhotos([b64, b64, b64, b64]), /up to 3/);
  assert.throws(() => readPhotos(['not base64!!']), (e) => e.status === 400);
  assert.throws(() => readPhotos(['A'.repeat(LIMITS.maxBytes * 2)]), /1 MB/);
  assert.throws(() => readPhotos('x'), (e) => e.status === 400);
});

// ---- the review endpoint ----------------------------------------------------
const CLIENT_ID = '123-photo.apps.googleusercontent.com';
const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: 'jwk' }), kid: 'k1', alg: 'RS256' };
const nowS = () => Math.floor(Date.now() / 1000);
function token(sub = '42') {
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const h = enc({ alg: 'RS256', kid: 'k1' });
  const p = enc({ iss: 'accounts.google.com', aud: CLIENT_ID, sub, email: `u${sub}@example.com`, email_verified: true, iat: nowS(), exp: nowS() + 600 });
  return `${h}.${p}.${crypto.sign('RSA-SHA256', Buffer.from(`${h}.${p}`), privateKey).toString('base64url')}`;
}

let db, srv, base, dir;
const big = { max: 1000, windowMs: 1000 };
before(async () => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-photos-'));
  db = openDatabase(':memory:'); seed(db);
  const app = createApp(db, {
    sessionSecret: 'p'.repeat(48), production: false,
    limits: { login: big, write: big, read: big, pay: big, holdsPerPhone: 1000 },
    google: { clientId: CLIENT_ID, fetchKeys: async () => [jwk] },
    reviewPhotoDir: dir,
  });
  srv = await new Promise((r) => { const s = app.listen(0, () => r(s)); }); base = `http://127.0.0.1:${srv.address().port}`;
});
after(() => { srv.close(); fs.rmSync(dir, { recursive: true, force: true }); });
const post = async (body) => { const r = await fetch(base + '/api/reviews', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }); return { s: r.status, j: await r.json().catch(() => ({})) }; };
const review = (extra = {}) => ({ tripId: 'shangarh', name: 'Asha', rating: 5, title: 'Lovely trip', body: 'Great views and kind hosts all along.', googleCredential: token(), ...extra });

test('config tells the site the photo limits', async () => {
  const j = await (await fetch(base + '/api/reviews/config')).json();
  assert.deepEqual(j.photos, { enabled: true, max: 3, maxBytes: LIMITS.maxBytes, maxEdge: 1280 });
});

test('photos are saved cleaned, hidden until approval, then public', async () => {
  const sent = await post(review({ photos: [jpeg().toString('base64'), jpeg({ exif: false }).toString('base64')] }));
  assert.equal(sent.s, 201); assert.equal(sent.j.photos, 2);
  const files = fs.readdirSync(dir);
  assert.equal(files.length, 2);
  for (const f of files) {
    assert.match(f, /^[a-f0-9]{32}\.jpg$/);
    assert.ok(!fs.readFileSync(path.join(dir, f)).toString('latin1').includes('GPS'), 'no location saved');
  }
  const url = `/api/reviews/photos/${files[0]}`;
  assert.equal((await fetch(base + url)).status, 404, 'not public before approval');

  db.prepare("UPDATE reviews SET status = 'approved'").run();
  const list = (await (await fetch(base + '/api/reviews')).json()).reviews;
  assert.equal(list[0].photos.length, 2);
  const res = await fetch(base + list[0].photos[0]);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('content-type'), 'image/jpeg');
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(res.headers.get('content-security-policy'), /default-src 'none'/);
});

test('bad photo requests are refused and nothing is saved', async () => {
  const before = fs.readdirSync(dir).length;
  const b64 = jpeg().toString('base64');
  assert.equal((await post(review({ googleCredential: token('7'), photos: [b64, b64, b64, b64] }))).s, 400, 'four photos');
  assert.equal((await post(review({ googleCredential: token('8'), photos: [Buffer.from('<svg onload=alert(1)>').toString('base64')] }))).s, 400, 'not a JPEG');
  assert.equal((await post(review({ googleCredential: undefined, photos: [b64] }))).s, 400, 'no Google sign-in');
  assert.equal(fs.readdirSync(dir).length, before);
  for (const name of ['..%2F..%2Fetc%2Fpasswd', 'x.jpg', `${'a'.repeat(32)}.png`]) {
    assert.equal((await fetch(`${base}/api/reviews/photos/${name}`)).status, 404, name);
  }
});

test('the photo folder must not be inside the public website folder', () => {
  const site = fs.mkdtempSync(path.join(os.tmpdir(), 'tt-site-'));
  assert.throws(() => createApp(openDatabase(':memory:'), {
    sessionSecret: 'q'.repeat(48), siteDir: site, reviewPhotoDir: path.join(site, 'uploads'),
    google: { clientId: CLIENT_ID, fetchKeys: async () => [jwk] },
  }), /outside SITE_DIR/);
  fs.rmSync(site, { recursive: true, force: true });
});
