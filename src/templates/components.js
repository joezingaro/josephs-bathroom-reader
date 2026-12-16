// Pieces shared by more than one page.
import { html } from '../html.js';
import { articleUrl, licence } from '../wikipedia.js';

export const paths = {
  home: 'index.html',
  calendar: 'calendar.html',
  library: 'library.html',
  about: 'about.html',
  story: ({ slug }) => `stories/${slug}.html`,
  category: ({ id }) => `category/${id}.html`,
};

export const accent = (category) => html`style="--accent: ${category.colour}"`;

/** A link that marks itself when it points to the page you are on. */
export const menuLink = (ctx, path, label, attributes) =>
  html`<a href="${ctx.link(path)}"${ctx.path === path && html` aria-current="page"`} ${attributes}>${label}</a>`;

export const sourceLink = (title) => html`<a href="${articleUrl(title)}">${title}</a>`;

export const licenceLink = () => html`<a href="${licence.url}" rel="license">${licence.name}</a>`;

export const surpriseButton = () => html`<button type="button" data-surprise hidden>Surprise me</button>`;

/** Attributes the browser code uses to work out which day is today. */
export const scheduleData = ({ stories }) => html`data-start="${stories[0].date}" data-count="${stories.length}"`;

export const storyMeta = ({ slug, category, minutes }) =>
  html`<p class="meta"><span class="tag">${category.name}</span> <span>${minutes} min</span> <span data-rated="${slug}" hidden></span></p>`;

export const storySummary = (ctx, story) => html`<a href="${ctx.link(paths.story(story))}">${story.title}</a>
    <p>${story.dek}</p>
    ${storyMeta(story)}`;

export const storyList = (ctx, stories) => html`<ul class="story-list">${stories.map((story) => html`
  <li ${accent(story.category)}>
    ${storySummary(ctx, story)}
  </li>`)}
</ul>`;

export const categoryMenu = (ctx) => html`<nav class="categories" aria-label="Categories">${ctx.config.categories.map((category) => html`
  ${menuLink(ctx, paths.category(category), category.name, accent(category))}`)}
</nav>`;
