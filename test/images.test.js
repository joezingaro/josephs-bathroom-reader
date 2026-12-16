import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchImageDetails } from '../src/commons.js';

const reply = (pages, calls = []) => async (url) => {
  calls.push(new URL(url).searchParams.get('titles').split('|'));
  return { ok: true, status: 200, json: async () => ({ query: { pages } }) };
};
const info = (file, licence, artist = '<a href="x">Ann</a> &amp; Bob') => ({
  title: `File:${file}`,
  imageinfo: [{ width: 800, height: 600, extmetadata: { LicenseShortName: { value: licence }, Artist: { value: artist } } }],
});
test('reads author, licence and size, as plain text', async () => {
  const { details } = await fetchImageDetails(['X.jpg'], reply([info('X.jpg', 'CC BY-SA 4.0')]));
  assert.deepEqual(details, { 'X.jpg': { author: 'Ann & Bob', licence: 'CC BY-SA 4.0', width: 800, height: 600 } });
});
test('tidies unknown authors', async () => {
  const { details } = await fetchImageDetails(['X.jpg'], reply([info('X.jpg', 'Public domain', 'Unknown authorUnknown author')]));
  assert.equal(details['X.jpg'].author, 'Unknown author');
});
test('reports pictures that are missing or not free to reuse, and keeps the rest', async () => {
  const pages = [info('A.jpg', 'CC0'), info('B.jpg', 'Fair use'), { title: 'File:C.jpg', missing: true }];
  const { details, problems } = await fetchImageDetails(['A.jpg', 'B.jpg', 'C.jpg'], reply(pages));
  assert.deepEqual(Object.keys(details), ['A.jpg']);
  assert.match(problems[0], /B\.jpg.*Fair use/);
  assert.match(problems[1], /C\.jpg/);
});
test('asks for 50 at a time', async () => {
  const calls = [];
  await fetchImageDetails(Array.from({ length: 120 }, (_, i) => `${i}.jpg`), reply([], calls));
  assert.deepEqual(calls.map((c) => c.length), [50, 50, 20]);
});
test('replaces a credit that is really a paragraph of small print', async () => {
  const { details } = await fetchImageDetails(['X.jpg'], reply([info('X.jpg', 'Public domain', 'Please contact the library. '.repeat(9))]));
  assert.equal(details['X.jpg'].author, 'see credit on Commons');
});
