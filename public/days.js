// Calendar-day arithmetic, shared by the build and the browser.
// Dates are 'YYYY-MM-DD' strings, so time zones and clock changes cannot shift them.
const DAY = 24 * 60 * 60 * 1000;
const RECENT_DAYS = 6;

const toUTC = (date) => Date.parse(`${date}T00:00:00Z`);

export const addDays = (date, days) => new Date(toUTC(date) + days * DAY).toISOString().slice(0, 10);

export const dayNumber = (start, date) => Math.round((toUTC(date) - toUTC(start)) / DAY);

export const formatDate = (date, options, lang) =>
  new Intl.DateTimeFormat(lang, { ...options, timeZone: 'UTC' }).format(toUTC(date));

/** Today's date where the reader is. */
export function localDate(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Days since story `index` last had its day, or null if it has not had one yet. */
export function daysAgo(index, today, count) {
  const day = Math.max(0, today);
  if (index > day) return null;
  return (day - index) % count;
}

export function stateFor(ago) {
  if (ago === null) return 'future';
  if (ago === 0) return 'today';
  return ago <= RECENT_DAYS ? 'recent' : 'past';
}
