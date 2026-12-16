import { html } from '../html.js';
import { categoryMenu, storyList } from './components.js';

export const libraryPage = (ctx) => ({
  title: 'Library',
  description: `All ${ctx.stories.length} stories from ${ctx.config.title}, by length`,
  content: html`<h1 class="page-title">Library</h1>
<p>${ctx.stories.length} stories, sorted by how long you have.</p>
${categoryMenu(ctx)}
${ctx.config.lengths.map((length) => {
    const stories = ctx.stories.filter((story) => story.length === length);
    return stories.length > 0 && html`<section class="shelf" aria-labelledby="${length.id}">
  <header><h2 id="${length.id}">${length.name}</h2><p>${length.blurb}</p></header>
  ${storyList(ctx, stories)}
</section>`;
  })}`,
});
