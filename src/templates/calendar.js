import { formatDate } from '../../public/days.js';
import { html } from '../html.js';
import { accent, paths, scheduleData } from './components.js';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const column = (date) => new Date(`${date}T00:00:00Z`).getUTCDay() + 1;

const monthGrid = (ctx, days) => html`<section class="month" data-month>
  <h2>${formatDate(days[0].story.date, { month: 'long', year: 'numeric' }, ctx.config.lang)}</h2>
  <div class="grid" style="--first: ${column(days[0].story.date)}">
    ${WEEKDAYS.map((name) => html`<span class="weekday" aria-hidden="true">${name}</span>`)}${days.map(({ story, day }) => html`
    <a href="${ctx.link(paths.story(story))}" data-day="${day}" ${accent(story.category)}>
      <time datetime="${story.date}">${Number(story.date.slice(8))}</time> <span>${story.title}</span>
    </a>`)}
  </div>
</section>`;

export const calendarPage = (ctx) => {
  const months = Map.groupBy(ctx.stories.map((story, day) => ({ story, day })), ({ story }) => story.date.slice(0, 7));
  return {
    title: 'Calendar',
    description: `Every story of the day from ${ctx.config.title}`,
    content: html`<h1 class="page-title">Calendar</h1>
<p>A story a day. Tap a day to read it.</p>
<div class="calendar" ${scheduleData(ctx)}>
${[...months.values()].reverse().map((days) => monthGrid(ctx, days))}
</div>`,
  };
};
