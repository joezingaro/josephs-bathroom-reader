// Story of the day. Lists the whole schedule, newest first; the browser knows
// today's date, so public/app.js labels each day and the stylesheet hides the rest.
import { html } from '../html.js';
import { accent, paths, scheduleData, storySummary } from './components.js';

export const homePage = (ctx) => ({
  description: ctx.config.tagline,
  content: html`<h1 class="page-title">Story of the day</h1>
<ol class="daily" ${scheduleData(ctx)}>${ctx.stories.map((story, day) => html`
  <li data-day="${day}" ${accent(story.category)}>
    <p class="when" data-when>Day ${day + 1}</p>
    ${storySummary(ctx, story)}
  </li>`).reverse()}
</ol>
<p class="more"><a href="${ctx.link(paths.calendar)}">See every day so far</a></p>`,
});
