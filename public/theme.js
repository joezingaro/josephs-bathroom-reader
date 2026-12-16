// Loaded before the page paints, so a saved light or dark choice never flashes.
(() => {
  const KEY = 'bathroom-reader:theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  let saved;
  try { saved = localStorage.getItem(KEY); } catch { /* storage blocked */ }
  if (saved) root.dataset.theme = saved;

  const current = () => root.dataset.theme ?? (system.matches ? 'dark' : 'light');
  const other = () => (current() === 'dark' ? 'light' : 'dark');

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('[data-theme-switch]');
    const label = () => { button.textContent = other() === 'dark' ? 'Dark mode' : 'Light mode'; };
    label();
    button.hidden = false;
    system.addEventListener('change', label);
    button.addEventListener('click', () => {
      root.dataset.theme = other();
      try { localStorage.setItem(KEY, root.dataset.theme); } catch { /* storage blocked */ }
      label();
    });
  });
})();
