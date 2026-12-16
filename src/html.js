// Safe HTML templating: html`...` escapes every value except other html`...`.
class Html {
  constructor(value) { this.value = value; }
  toString() { return this.value; }
}

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (text) => text.replace(/[&<>"']/g, (char) => ENTITIES[char]);

function render(value) {
  if (value === null || value === undefined || value === false) return '';
  if (Array.isArray(value)) return value.map(render).join('');
  return value instanceof Html ? value.value : escape(String(value));
}

/** Mark a string as already-safe HTML. */
export const raw = (value) => new Html(value);

export const html = (strings, ...values) => raw(String.raw({ raw: strings }, ...values.map(render)));
