// The small slice of Markdown stories need. Blocks are separated by blank lines:
//   ## Subhead      > Title | A side story.      ![alt text | Caption.](Commons file.jpg)
// Anything else is a paragraph. *em* and **strong** work inside text.
import { html, raw } from './html.js';
import { imagePage, imageUrl, IMAGE_WIDTH } from './commons.js';

const PATTERNS = [
  ['heading', /^## (?<text>.+)$/s],
  ['side', /^> (?<title>.+?) \| (?<text>.+)$/s],
  ['image', /^!\[(?<alt>.+?) \| (?<text>.+)\]\((?<file>.+)\)$/s],
  ['paragraph', /^(?<text>.+)$/s],
];

function parseBlock(source) {
  for (const [type, pattern] of PATTERNS) {
    const match = source.match(pattern);
    if (match) return { type, ...match.groups };
  }
}

export const parseBlocks = (source) =>
  source.replaceAll('\r\n', '\n').split(/\n{2,}/).map((block) => block.trim()).filter(Boolean).map(parseBlock);

function inline(text) {
  return raw(String(html`${text.replaceAll('\n', ' ')}`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>'));
}

const RENDER = {
  heading: ({ text }) => html`<h2>${inline(text)}</h2>`,
  paragraph: ({ text }) => html`<p>${inline(text)}</p>`,
  side: ({ title, text }) => html`<aside class="side"><h3>${inline(title)}</h3><p>${inline(text)}</p></aside>`,
  image({ alt, text, file }, images) {
    const details = images[file];
    if (!details) throw new Error(`No credit on file for the picture "${file}". Fix with: npm run images`);
    const height = Math.round((IMAGE_WIDTH * details.height) / details.width);
    return html`<figure><img src="${imageUrl(file)}" width="${IMAGE_WIDTH}" height="${height}" loading="lazy" alt="${alt}"><figcaption>${inline(text)} <small>Picture: <a href="${imagePage(file)}">${details.author}</a>, ${details.licence}</small></figcaption></figure>`;
  },
};

export const renderMarkdown = (source, images = {}) =>
  raw(parseBlocks(source).map((block) => RENDER[block.type](block, images)).join('\n'));

export const listImages = (source) => parseBlocks(source).filter(({ type }) => type === 'image').map(({ file }) => file);

const wordsIn = (text = '') => text.split(/\s+/).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;

export const countWords = (source) =>
  parseBlocks(source).reduce((total, { title, text }) => total + wordsIn(title) + wordsIn(text), 0);
