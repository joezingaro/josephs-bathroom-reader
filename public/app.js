// What needs to happen in the browser: today's date, ratings and surprises.
// Without JavaScript, every story is still listed and readable.
import { addDays, dayNumber, daysAgo, formatDate, localDate, stateFor } from './days.js';
import { pickOther } from './pick.js';
import { setUpQuiz } from './quiz.js';
import { createStore } from './store.js';

const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const lang = document.documentElement.lang;

// Surprise buttons
const stories = JSON.parse(document.body.dataset.stories).map((path) => new URL(path, location.href).href);
const here = location.origin + location.pathname;
for (const button of all('[data-surprise]')) {
  button.hidden = !pickOther(stories, here);
  button.addEventListener('click', () => location.assign(pickOther(stories, here)));
}

// Story of the day: label each scheduled item; the stylesheet decides what shows.
for (const schedule of all('[data-start]')) {
  const date = localDate();
  const today = dayNumber(schedule.dataset.start, date);
  for (const item of all('[data-day]', schedule)) {
    const ago = daysAgo(Number(item.dataset.day), today, Number(schedule.dataset.count));
    item.dataset.state = stateFor(ago);
    if (ago === null) {
      item.removeAttribute('href');
      continue;
    }
    const label = item.querySelector('[data-when]');
    if (label) {
      item.style.order = ago;
      label.textContent = formatDate(addDays(date, -ago), { weekday: 'long', month: 'long', day: 'numeric' }, lang);
    }
  }
  for (const month of all('[data-month]', schedule)) {
    month.hidden = !month.querySelector('[data-day]:not([data-state="future"])');
  }
  schedule.dataset.ready = '';
}

// Looked up on each use, because a browser that blocks storage throws here.
const storage = {
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => localStorage.setItem(key, value),
};

setUpQuiz(storage);

// Ratings
const store = createStore(storage);
for (const form of all('[data-rate]')) {
  const slug = form.dataset.rate;
  for (const input of all('input', form)) {
    input.checked = Number(input.value) === store.rating(slug);
    input.addEventListener('change', () => store.rate(slug, Number(input.value)));
  }
  form.hidden = false;
}
for (const badge of all('[data-rated]')) {
  const rating = store.rating(badge.dataset.rated);
  badge.hidden = !rating;
  badge.textContent = `You gave it ${rating}/3`;
}
