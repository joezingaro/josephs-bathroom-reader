// The rules of the buzzer game, with no screen or real clock involved.
// press() starts the countdown, then buzzes in. As on the show, buzzing before
// the lights come on locks you out for a moment.
export const COUNT_MS = 700;
export const WAIT_MS = { min: 400, max: 1800 };
export const LOCKOUT_MS = 250;
export const TIME_LIMIT_MS = 5000;

export function createBuzzer({ now, schedule, onChange, random = Math.random }) {
  let state = { phase: 'ready' };
  let liveAt = 0;
  let lockedUntil = 0;

  const change = (next) => { state = next; onChange(state); };

  function count(from) {
    if (from === 0) {
      change({ phase: 'wait' });
      schedule(goLive, WAIT_MS.min + random() * (WAIT_MS.max - WAIT_MS.min));
    } else {
      change({ phase: 'count', count: from });
      schedule(() => count(from - 1), COUNT_MS);
    }
  }

  function goLive() {
    liveAt = now();
    change({ phase: 'live' });
    schedule(() => { if (state.phase === 'live') change({ phase: 'late' }); }, TIME_LIMIT_MS);
  }

  return {
    press() {
      if (state.phase === 'ready') count(3);
      else if (now() < lockedUntil) return;
      else if (state.phase === 'live') change({ phase: 'done', ms: Math.round(now() - liveAt) });
      else if (state.phase === 'count' || state.phase === 'wait') {
        lockedUntil = now() + LOCKOUT_MS;
        change({ ...state, early: true });
      }
    },
  };
}
