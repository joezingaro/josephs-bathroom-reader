// Puts the buzzer game on the page. Each clue has one bar, which is the buzzer,
// the countdown and then the answer, so the card barely changes size.
import { createBuzzer } from './buzzer.js';
import { createSetting } from './store.js';

const seconds = (ms) => `${(ms / 1000).toFixed(3)} seconds`;

function barText({ phase, count, early }) {
  if (early) return 'Too soon!';
  return { ready: 'Tap the buzzer', count, wait: 'Wait for the lights', live: 'Buzz!' }[phase];
}

function resultText({ phase, ms }, best) {
  if (phase === 'late') return 'Time’s up!';
  const record = best.get();
  if (record !== null && ms >= record) return `${seconds(ms)}. Your best: ${seconds(record)}`;
  best.set(ms);
  return `${seconds(ms)}. ${record === null ? 'That’s the time to beat' : 'A new best!'}`;
}

function setUpClue(clue, best) {
  const bar = clue.querySelector('[data-buzzer]');
  const answer = clue.querySelector('[data-answer]');
  let phase = 'ready';
  let gameOn = true;

  function reveal(result) {
    answer.querySelector('[data-result]').textContent = result;
    bar.hidden = true;
    answer.hidden = false;
  }
  function show(state) {
    phase = state.phase;
    clue.dataset.phase = phase;
    if (phase === 'done' || phase === 'late') reveal(resultText(state, best));
    else bar.textContent = gameOn ? barText(state) : 'Buzz in your response';
  }
  const buzzer = createBuzzer({ now: () => performance.now(), schedule: setTimeout.bind(window), onChange: show });

  // Start on a full tap, so scrolling past does not set it off. After that,
  // react the instant the finger or key goes down.
  bar.addEventListener('click', () => {
    if (phase !== 'ready') return;
    if (gameOn) buzzer.press();
    else reveal('');
  });
  bar.addEventListener('pointerdown', () => { if (phase !== 'ready') buzzer.press(); });
  bar.addEventListener('keydown', (event) => {
    if (phase === 'ready' || event.repeat || ![' ', 'Enter'].includes(event.key)) return;
    event.preventDefault();
    buzzer.press();
  });

  clue.querySelector('details').hidden = true;
  bar.hidden = false;

  return (on) => {
    gameOn = on;
    clue.dataset.game = on ? 'on' : 'off';
    if (phase === 'ready') show({ phase });
  };
}

export function setUpQuiz(storage, root = document) {
  const enabled = createSetting(storage, 'buzzer', false);
  const best = createSetting(storage, 'best-buzz', null);
  const clues = [...root.querySelectorAll('.clue')].map((clue) => setUpClue(clue, best));
  const switches = [...root.querySelectorAll('[data-buzzer-switch]')];

  function apply(on) {
    for (const setGame of clues) setGame(on);
    for (const label of switches) {
      label.hidden = false;
      label.querySelector('input').checked = on;
    }
  }
  for (const label of switches) {
    label.querySelector('input').addEventListener('change', ({ target }) => {
      enabled.set(target.checked);
      apply(target.checked);
    });
  }
  apply(enabled.get());
}
