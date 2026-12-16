import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPages } from '../src/pages.js';
import { scheduleStories } from '../src/schedule.js';
import { parseStory } from '../src/story.js';
import { config, facts, rawStory } from './fixtures.js';

const parsed = [
  parseStory('alpha', rawStory({ title: 'Alpha <1>' }), config),
  parseStory('beta', rawStory({ title: 'Beta', category: 'art' }, '> Big | box\n\n' + 'word '.repeat(50)), config),
  parseStory('gamma', rawStory({ title: 'Gamma' }), config),
];
const site = (stories) => buildPages({
  config, facts, stories: scheduleStories(stories, { start: '2026-12-31', order: stories.map(({ slug }) => slug) }),
});
const pages = site(parsed);
const page = (path) => pages.get(path) ?? assert.fail(`no page at ${path}`);

test('makes the main pages, and one page per story and category', () => {
  assert.deepEqual([...pages.keys()].sort(), [
    'about.html', 'calendar.html', 'category/art.html', 'category/science.html', 'index.html', 'library.html',
    'stories/alpha.html', 'stories/beta.html', 'stories/gamma.html',
  ]);
});
test('every internal link and asset resolves, from any folder', () => {
  const known = new Set([...pages.keys(), 'style.css', 'app.js', 'theme.js']);
  for (const [path, content] of pages) {
    const links = [...content.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]).filter((l) => !/^(https?:|#|data:)/.test(l));
    assert.ok(links.length > 0);
    for (const link of links) {
      assert.ok(!link.startsWith('/'), `${path}: ${link} would break under a GitHub Pages project address`);
      const target = new URL(link, `http://x/${path}`).pathname.slice(1);
      assert.ok(known.has(target), `${path} links to missing ${link}`);
    }
  }
});
test('every page shares the frame: language, title, menu, theme switch and a labelled fact', () => {
  for (const [path, content] of pages) {
    assert.match(content, /^<!doctype html>\n<html lang="en-CA">/, path);
    assert.match(content, /<title>[^<]*Test Site<\/title>/, path);
    for (const name of ['Today', 'Calendar', 'Library']) assert.match(content, new RegExp(`<nav[\\s\\S]*>${name}</a>[\\s\\S]*</nav>`), path);
    assert.match(content, /data-theme-switch/, path);
    assert.match(content, /Random fact/, path);
    assert.ok(facts.some(({ text }) => content.includes(text)), `${path} has no fact`);
  }
});
test('the menu marks the page you are on', () => {
  assert.match(page('calendar.html'), /href="calendar\.html" aria-current="page"/);
});
test('home lists every story with its place in the schedule, newest first', () => {
  const home = page('index.html');
  assert.match(home, /data-start="2026-12-31"/);
  assert.match(home, /data-count="3"/);
  assert.deepEqual([...home.matchAll(/data-day="(\d+)"/g)].map((m) => m[1]), ['2', '1', '0']);
});
test('calendar has a grid per month, newest first, with dates lined up under weekdays', () => {
  const calendar = page('calendar.html');
  assert.ok(calendar.indexOf('January 2027') < calendar.indexOf('December 2026'));
  assert.match(calendar, /data-day="0"[^>]*>\s*<time datetime="2026-12-31">31<\/time>/);
  // 1 January 2027 is a Friday: the sixth column of a week starting on Sunday.
  assert.match(calendar, /January 2027[\s\S]*?--first: 6/);
});
test('library groups stories by length and skips empty lengths', () => {
  const library = page('library.html');
  assert.ok(library.indexOf('>Short<') < library.indexOf('Alpha &lt;1&gt;'));
  assert.ok(library.indexOf('Alpha &lt;1&gt;') < library.indexOf('>Long<'));
  assert.ok(!site(parsed.slice(0, 1)).get('library.html').includes('>Long<'));
});
test('library and category pages link to every category', () => {
  for (const path of ['library.html', 'category/art.html']) {
    for (const { id } of config.categories) assert.ok(page(path).includes(`${id}.html`), path);
  }
});
test('category pages list only their own stories', () => {
  assert.ok(page('category/science.html').includes('Alpha'));
  assert.ok(!page('category/science.html').includes('Beta'));
});
test('an empty category still gets a page that says so', () => {
  assert.match(site(parsed.slice(0, 1)).get('category/art.html'), /No stories here yet/);
});
test('story pages carry the body, the clue, and credited sources with a licence', () => {
  const content = page('stories/alpha.html');
  assert.ok(content.includes('<em>small</em>'));
  assert.ok(content.includes('class="side"'));
  assert.ok(content.includes('This is a clue'));
  assert.match(content, /<details[\s\S]*What is a test\?/);
  assert.ok(content.includes('https://en.wikipedia.org/wiki/Marie_Curie'));
  assert.ok(content.includes('https://creativecommons.org/licenses/by-sa/4.0/'));
});
test('story pages offer ratings of 1, 2 and 3, and a second surprise button', () => {
  const content = page('stories/alpha.html');
  assert.match(content, /data-rate="alpha"/);
  assert.deepEqual([...content.matchAll(/type="radio"[^>]*value="(\d)"/g)].map((m) => m[1]), ['1', '2', '3']);
  assert.equal(content.match(/data-surprise/g).length, 2);
});
test('next stays in the category, looping, and leaves it only when it is the only story', () => {
  assert.match(page('stories/alpha.html'), /rel="next" href="gamma\.html"/);
  assert.match(page('stories/gamma.html'), /rel="next" href="alpha\.html"/);
  assert.match(page('stories/beta.html'), /rel="next" href="gamma\.html"/);
});
test('story pages show every clue under its own category', () => {
  const two = parseStory('two', rawStory({ 'clue category 2': 'Second topic', 'clue 2': 'Second clue', 'response 2': 'What is two?' }), config);
  const content = site([two]).get('stories/two.html');
  assert.ok(content.includes('This is a clue') && content.includes('Second clue'));
  assert.match(content, /Testing[\s\S]*This is a clue[\s\S]*Second topic[\s\S]*Second clue/);
  assert.equal(content.match(/<details/g).length, 2);
});
test('a clue placed partway shows there, and the rest come at the end', () => {
  const body = '> Big | box\n\nFirst half.\n\n[clue]\n\nSecond half.';
  const two = parseStory('two', rawStory({ 'clue category 2': 'Second topic', 'clue 2': 'Second clue', 'response 2': 'What is two?' }, body), config);
  const content = site([two]).get('stories/two.html');
  assert.match(content, /First half[\s\S]*This is a clue[\s\S]*Second half[\s\S]*Second clue/);
  assert.equal(content.match(/class="clue"/g).length, 2);
  assert.ok(!content.includes('[clue]'));
});
test('each clue has one bar for the buzzer and the answer, hidden until JavaScript runs', () => {
  const content = page('stories/alpha.html');
  assert.match(content, /<button[^>]*data-buzzer hidden>/);
  assert.match(content, /data-answer hidden>[\s\S]*What is a test\?/);
  assert.match(content, /data-buzzer-switch hidden/);
});
test('the fact box comes after the last clue and before the rating, and only when there are facts', () => {
  const withFacts = parseStory('two', rawStory({ 'fact 1': '1917 | The year' }), config);
  assert.match(site([withFacts]).get('stories/two.html'), /This is a clue[\s\S]*Fact box[\s\S]*1917[\s\S]*The year[\s\S]*How was it/);
  assert.ok(!page('stories/alpha.html').includes('Fact box'));
});
