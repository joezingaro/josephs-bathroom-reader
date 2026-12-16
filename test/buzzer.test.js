import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createBuzzer, COUNT_MS, LOCKOUT_MS, TIME_LIMIT_MS, WAIT_MS } from '../public/buzzer.js';

// A pretend clock, so the tests do not wait for real time.
function setup(random = 0) {
  let time = 0;
  let timers = [];
  const states = [];
  const buzzer = createBuzzer({
    now: () => time,
    random: () => random,
    schedule: (run, ms) => timers.push({ run, at: time + ms }),
    onChange: (state) => states.push(state),
  });
  const pass = (ms) => {
    const end = time + ms;
    for (;;) {
      const next = timers.filter(({ at }) => at <= end).sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      timers = timers.filter((t) => t !== next);
      time = next.at;
      next.run();
    }
    time = end;
  };
  return { buzzer, pass, states, last: () => states.at(-1) };
}
const countdown = 3 * COUNT_MS;

test('counts 3, 2, 1, then makes you wait for the lights', () => {
  const { buzzer, pass, states } = setup();
  buzzer.press();
  pass(countdown + WAIT_MS.min);
  assert.deepEqual(states.map(({ phase, count }) => count ?? phase), [3, 2, 1, 'wait', 'live']);
});
test('the wait varies, so you cannot learn the rhythm', () => {
  const { buzzer, pass, last } = setup(1);
  buzzer.press();
  pass(countdown + WAIT_MS.max - 1);
  assert.equal(last().phase, 'wait');
  pass(1);
  assert.equal(last().phase, 'live');
});
test('reports the reaction time', () => {
  const { buzzer, pass, last } = setup();
  buzzer.press();
  pass(countdown + WAIT_MS.min + 234);
  buzzer.press();
  assert.deepEqual(last(), { phase: 'done', ms: 234 });
});
test('buzzing early locks you out briefly, even once the lights are on', () => {
  const { buzzer, pass, last } = setup();
  buzzer.press();
  pass(countdown + WAIT_MS.min - 50);
  buzzer.press();
  assert.deepEqual(last(), { phase: 'wait', early: true });
  pass(100);
  buzzer.press();
  assert.equal(last().phase, 'live');
  pass(LOCKOUT_MS);
  buzzer.press();
  assert.deepEqual(last(), { phase: 'done', ms: 50 + LOCKOUT_MS });
});
test('time runs out if nobody buzzes', () => {
  const { buzzer, pass, last } = setup();
  buzzer.press();
  pass(countdown + WAIT_MS.min + TIME_LIMIT_MS);
  assert.equal(last().phase, 'late');
});
test('nothing more happens after the end', () => {
  const { buzzer, pass, states } = setup();
  buzzer.press();
  pass(countdown + WAIT_MS.min + 100);
  buzzer.press();
  const total = states.length;
  buzzer.press();
  pass(TIME_LIMIT_MS * 2);
  assert.equal(states.length, total);
});
