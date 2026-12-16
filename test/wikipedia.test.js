import { test } from 'node:test';
import assert from 'node:assert/strict';
import { articleUrl, fetchArticle } from '../src/wikipedia.js';

test('builds article links from titles', () => {
  assert.equal(articleUrl('Halifax Explosion'), 'https://en.wikipedia.org/wiki/Halifax_Explosion');
  assert.equal(articleUrl('Who? & Why'), 'https://en.wikipedia.org/wiki/Who%3F_%26_Why');
});
const reply = (page, ok = true) => async () => ({ ok, status: ok ? 200 : 500, json: async () => ({ query: { pages: [page] } }) });
test('returns the resolved title and plain text', async () => {
  assert.deepEqual(await fetchArticle('radium', reply({ title: 'Radium', extract: 'Ra.' })), { title: 'Radium', text: 'Ra.' });
});
test('reports a missing article and a failed request', async () => {
  await assert.rejects(fetchArticle('Nope', reply({ title: 'Nope', missing: true })), /No Wikipedia article.*Nope/);
  await assert.rejects(fetchArticle('X', reply({}, false)), /500/);
});
