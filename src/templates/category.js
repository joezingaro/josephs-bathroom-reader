import { html } from '../html.js';
import { accent, categoryMenu, storyList } from './components.js';

export const categoryPage = (ctx, category) => {
  const stories = ctx.stories.filter((story) => story.category === category);
  return {
    title: category.name,
    description: `${category.name} stories from ${ctx.config.title}`,
    content: html`<h1 class="page-title tinted" ${accent(category)}>${category.name}</h1>
${categoryMenu(ctx)}
${stories.length > 0 ? storyList(ctx, stories) : html`<p>No stories here yet.</p>`}`,
  };
};
