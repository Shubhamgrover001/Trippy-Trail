'use strict';
// Review photos. Only JPEG is accepted (the website turns every photo into a JPEG before sending it).
// Each photo is checked byte by byte: it must be a well-formed JPEG within the size and pixel limits.
// Metadata segments (EXIF with GPS location, XMP, comments and the rest of APP1–APP15) are removed
// before the file is saved, so a photo never keeps where or when it was taken.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const LIMITS = Object.freeze({
  maxPhotos: 3,
  maxBytes: 1024 * 1024, // 1 MB per photo, after the website has shrunk it
  minBytes: 512,
  maxEdge: 2000, // longest side in pixels (the website sends at most 1280)
});
const FILE_NAME = /^[a-f0-9]{32}\.jpg$/;

const refused = (message) => Object.assign(new Error(message), { status: 400 });

/** Parse a JPEG, check it, and return a copy without metadata. Throws a 400 error if it isn't a usable photo. */
function cleanJpeg(buf) {
  const bad = () => refused('One of the photos could not be used. Please choose a different JPG, PNG or WebP photo.');
  if (buf.length < LIMITS.minBytes) throw bad();
  if (buf.length > LIMITS.maxBytes) throw refused('Each photo must be 1 MB or smaller.');
  if (buf[0] !== 0xff || buf[1] !== 0xd8) throw bad();
  if (buf[buf.length - 2] !== 0xff || buf[buf.length - 1] !== 0xd9) throw bad();

  const keep = [buf.subarray(0, 2)];
  let i = 2;
  let size = null;
  while (i < buf.length) {
    if (buf[i] !== 0xff) throw bad();
    while (buf[i] === 0xff && i < buf.length) i += 1; // fill bytes
    const marker = buf[i];
    const start = i - 1;
    i += 1;
    if (marker === undefined) throw bad();
    if (marker === 0xd8 || marker === 0xd9) throw bad(); // a second start, or an end before any image data
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) { keep.push(buf.subarray(start, i)); continue; }
    if (i + 2 > buf.length) throw bad();
    const len = buf.readUInt16BE(i);
    if (len < 2 || i + len > buf.length) throw bad();
    const end = i + len;
    // Frame header (SOF0–SOF15 except DHT/JPG/DAC): read the picture size.
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      if (len < 7) throw bad();
      size = { height: buf.readUInt16BE(i + 3), width: buf.readUInt16BE(i + 5) };
    }
    if (marker === 0xda) { // start of scan: the rest is image data, copied as it is
      if (!size) throw bad();
      keep.push(buf.subarray(start));
      break;
    }
    const metadata = (marker >= 0xe1 && marker <= 0xef) || marker === 0xfe; // APP1–APP15, COM
    if (!metadata) keep.push(buf.subarray(start, end));
    i = end;
  }
  if (!size || size.width < 1 || size.height < 1) throw bad();
  if (size.width > LIMITS.maxEdge || size.height > LIMITS.maxEdge) throw refused(`Photos can be at most ${LIMITS.maxEdge} pixels on the longest side.`);
  return { data: Buffer.concat(keep), width: size.width, height: size.height };
}

/** Turn the request's "photos" field (base64 JPEG strings) into cleaned buffers. Empty or missing → []. */
function readPhotos(field) {
  if (field === undefined || field === null) return [];
  if (!Array.isArray(field)) throw refused('Photos were not sent in the expected format.');
  if (field.length > LIMITS.maxPhotos) throw refused(`A review can have up to ${LIMITS.maxPhotos} photos.`);
  return field.map((item) => {
    if (typeof item !== 'string') throw refused('Photos were not sent in the expected format.');
    const b64 = item.replace(/^data:image\/jpeg;base64,/, '');
    // 4 base64 characters carry 3 bytes: stop oversized strings before decoding them.
    if (b64.length > Math.ceil(LIMITS.maxBytes / 3) * 4 + 4) throw refused('Each photo must be 1 MB or smaller.');
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(b64)) throw refused('Photos were not sent in the expected format.');
    return cleanJpeg(Buffer.from(b64, 'base64'));
  });
}

/** Photo files on disk, under one folder. Names are random; nothing from the request reaches a path. */
function createPhotoStore(dir) {
  const enabled = !!dir;
  if (enabled) fs.mkdirSync(dir, { recursive: true });
  const full = (name) => {
    if (!FILE_NAME.test(name)) throw refused('Not a photo.');
    return path.join(dir, name);
  };
  return {
    enabled,
    /** Write each photo under a new random name; returns the names. Removes what it wrote if one fails. */
    save(photos) {
      const names = [];
      try {
        for (const p of photos) {
          const name = `${crypto.randomBytes(16).toString('hex')}.jpg`;
          fs.writeFileSync(full(name), p.data, { flag: 'wx' });
          names.push(name);
        }
      } catch (e) { this.remove(names); throw e; }
      return names;
    },
    remove(names) {
      for (const n of names) { try { fs.unlinkSync(full(n)); } catch { /* already gone */ } }
    },
    path: full,
    isName: (name) => typeof name === 'string' && FILE_NAME.test(name),
  };
}

module.exports = { LIMITS, cleanJpeg, readPhotos, createPhotoStore };
