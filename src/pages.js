// Decides which pages exist. Pure: takes content in, returns Map(path -> html).
import { posix } from 'node:path';
import { paths } from './templates/components.js';
import { layout } from './templates/layout.js';
import { homePage } from './templates/home.js';
import { calendarPage } from './templates/calendar.js';
import { libraryPage } from './templates/library.js';
import { aboutPage } from './templates/about.js';
import { categoryPage } from './templates/category.js';
import { storyPage } from './templates/story.js';

export function buildPages({ config, stories, facts, images }) {
  const routes = [
    [paths.home, homePage],
    [paths.calendar, calendarPage],
    [paths.library, libraryPage],
    [paths.about, aboutPage],
    ...config.categories.map((category) => [paths.category(category), categoryPage, category]),
    ...stories.map((story) => [paths.story(story), storyPage, story]),
  ];
  return new Map(routes.map(([path, page, subject], index) => {
    const ctx = {
      config,
      stories,
      images,
      path,
      fact: facts[index % facts.length],
      // Relative links work at any address, including username.github.io/repo/.
      link: (target) => posix.relative(posix.dirname(path), target),
    };
    return [path, String(layout(ctx, page(ctx, subject)))];
  }));
}
