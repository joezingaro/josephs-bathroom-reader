import { test } from 'node:test';
import assert from 'node:assert/strict';
import { html } from '../src/html.js';

test('escapes interpolated text', () => {
  assert.equal(String(html`<p>${'<b> & "q"'}</p>`), '<p>&lt;b&gt; &amp; &quot;q&quot;</p>');
});
test('does not escape nested html twice', () => {
  assert.equal(String(html`<p>${html`<b>${'&'}</b>`}</p>`), '<p><b>&amp;</b></p>');
});
test('joins arrays and drops null, undefined and false', () => {
  assert.equal(String(html`${[html`<i>a</i>`, 'b']}${null}${undefined}${false}${0}`), '<i>a</i>b0');
});
