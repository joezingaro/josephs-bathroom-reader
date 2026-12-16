import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown, countWords, listImages } from '../src/markdown.js';

test('turns blank-line-separated text into paragraphs', () => {
  assert.equal(String(renderMarkdown('One\nline.\n\nTwo.')), '<p>One line.</p>\n<p>Two.</p>');
});
test('supports emphasis, bold and subheadings', () => {
  assert.equal(String(renderMarkdown('## Sub\n\n*a* and **b**')), '<h2>Sub</h2>\n<p><em>a</em> and <strong>b</strong></p>');
});
test('escapes html in the source', () => {
  assert.equal(String(renderMarkdown('<script> & co')), '<p>&lt;script&gt; &amp; co</p>');
});
test('handles Windows line endings', () => {
  assert.equal(String(renderMarkdown('One.\r\n\r\nTwo.')), '<p>One.</p>\n<p>Two.</p>');
});
test('counts words, not markup', () => {
  assert.equal(countWords('## Sub head\n\nIt *was* a dark – very dark – night.'), 9);
});
test('turns "> Title | text" into a side story', () => {
  assert.equal(String(renderMarkdown('> A *tale* | How <far>')),
    '<aside class="side"><h3>A <em>tale</em></h3><p>How &lt;far&gt;</p></aside>');
});
test('turns an image line into a credited, sized picture', () => {
  const images = { 'A stone (1).jpg': { author: 'Ann <x>', licence: 'CC BY 2.0', width: 2000, height: 1000 } };
  const out = String(renderMarkdown('![A grey stone | The *old* stone.](A stone (1).jpg)', images));
  assert.match(out, /src="https:\/\/commons\.wikimedia\.org\/wiki\/Special:FilePath\/A%20stone%20\(1\)\.jpg\?width=960"/);
  assert.match(out, /width="960" height="480" loading="lazy" alt="A grey stone"/);
  assert.match(out, /The <em>old<\/em> stone\./);
  assert.match(out, /href="https:\/\/commons\.wikimedia\.org\/wiki\/File:A%20stone%20\(1\)\.jpg">Ann &lt;x&gt;<\/a>, CC BY 2\.0/);
});
test('says how to fix a picture with no details on file', () => {
  assert.throws(() => renderMarkdown('![a | b](New.jpg)', {}), /New\.jpg.*npm run images/);
});
test('lists the pictures used, and does not count their names as words', () => {
  assert.deepEqual(listImages('One.\n\n![a | b](X.jpg)'), ['X.jpg']);
  assert.equal(countWords('One two.\n\n![alt words here | Two words.](Some file name.jpg)'), 4);
});
