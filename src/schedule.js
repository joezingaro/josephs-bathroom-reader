// Story of the day: which story belongs to which date.
import { addDays } from '../public/days.js';

/** Stories in daily order, each with its date. */
export function scheduleStories(stories, { start, order }) {
  const bySlug = new Map(stories.map((story) => [story.slug, story]));
  const repeated = order.find((slug, i) => order.indexOf(slug) !== i);
  if (repeated) throw new Error(`content/schedule.json lists "${repeated}" twice`);
  const unknown = order.find((slug) => !bySlug.has(slug));
  if (unknown) throw new Error(`content/schedule.json lists "${unknown}", which is not a story`);
  const missing = stories.filter(({ slug }) => !order.includes(slug)).map(({ slug }) => slug);
  if (missing.length) throw new Error(`Not scheduled yet: ${missing.join(', ')}. Fix with: npm run schedule`);
  return order.map((slug, day) => ({ ...bySlug.get(slug), date: addDays(start, day) }));
}

/** Adds unscheduled stories to the end, varying the category from day to day. */
export function extendOrder(order, stories) {
  const result = [...order];
  let last = stories.find(({ slug }) => slug === order.at(-1))?.category;
  const waiting = Map.groupBy(stories.filter(({ slug }) => !order.includes(slug)), ({ category }) => category);
  while (waiting.size) {
    const choices = [...waiting].sort(([, a], [, b]) => b.length - a.length);
    const [category, queue] = choices.find(([name]) => name !== last) ?? choices[0];
    result.push(queue.shift().slug);
    if (!queue.length) waiting.delete(category);
    last = category;
  }
  return result;
}
