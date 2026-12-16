import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSetting, createStore } from '../public/store.js';

const fakeStorage = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)) };
};
test('remembers a rating per story', () => {
  const store = createStore(fakeStorage());
  store.rate('emu-war', 3);
  assert.equal(store.rating('emu-war'), 3);
  assert.equal(store.rating('insulin'), undefined);
});
test('only accepts 1, 2 or 3', () => {
  const store = createStore(fakeStorage());
  for (const bad of [0, 4, 'x']) assert.throws(() => store.rate('a', bad));
});
test('survives blocked or damaged storage', () => {
  const blocked = createStore({ getItem() { throw new Error(); }, setItem() { throw new Error(); } });
  blocked.rate('a', 1);
  assert.equal(blocked.rating('a'), undefined);
  assert.equal(createStore({ getItem: () => '{oops' }).rating('a'), undefined);
});
test('a setting remembers its value, and falls back when there is none', () => {
  const storage = fakeStorage();
  const setting = createSetting(storage, 'buzzer', true);
  assert.equal(setting.get(), true);
  setting.set(false);
  assert.equal(createSetting(storage, 'buzzer', true).get(), false);
});
