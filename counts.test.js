import test from 'node:test';
import assert from 'node:assert/strict';
import { dayOf, gain, renew, saidOn, week } from './counts.js';

const NOON = new Date(2026, 11, 11, 12);
const fresh = () => ({ phrases: [{ id: 'a', count: 0 }, { id: 'b', count: 0, daily: true, day: '2026-12-11' }] });

test('a day runs from dawn to dawn', () => {
  assert.equal(dayOf(NOON), '2026-12-11');
  assert.equal(dayOf(new Date(2026, 11, 12, 1)), '2026-12-11');
  assert.equal(dayOf(new Date(2026, 11, 12, 5)), '2026-12-12');
  assert.equal(dayOf(new Date(2027, 0, 1, 0)), '2026-12-31');
});

test('only the daily ones start over, once, when a new day begins', () => {
  const state = fresh();
  for (const phrase of state.phrases) gain(state, phrase, 7, NOON);
  assert.equal(renew(state, new Date(2026, 11, 12, 1)), false);
  assert.equal(renew(state, new Date(2026, 11, 12, 6)), true);
  assert.deepEqual(state.phrases.map((p) => p.count), [7, 0]);
  gain(state, state.phrases[1], 2, new Date(2026, 11, 12, 6));
  assert.equal(renew(state, new Date(2026, 11, 12, 23)), false);
  assert.equal(state.phrases[1].count, 2);
});

test('what was said each day is kept apart from the count', () => {
  const state = fresh();
  const [a, b] = state.phrases;
  gain(state, a, 3, new Date(2026, 11, 9, 12));
  gain(state, a, 4, NOON);
  gain(state, b, 1, NOON);
  assert.equal(a.count, 7);
  assert.equal(saidOn(state, NOON, 'a'), 4);
  assert.equal(saidOn(state, NOON), 5);
  assert.deepEqual(week(state, NOON).map(({ total }) => total), [0, 0, 0, 0, 3, 0, 5]);
  assert.equal(dayOf(week(state, new Date(2026, 11, 12, 1)).at(-1).date), '2026-12-11');
});

test('taking away stops at 0, in both', () => {
  const state = fresh();
  const [a] = state.phrases;
  gain(state, a, 1, NOON);
  gain(state, a, -1, NOON);
  gain(state, a, -1, NOON);
  assert.equal(a.count, 0);
  assert.equal(saidOn(state, NOON, 'a'), 0);
});

test('the history does not grow for ever', () => {
  const state = fresh();
  for (let i = 0; i < 500; i++) gain(state, state.phrases[0], 1, new Date(2026, 0, 1 + i, 12));
  const days = Object.keys(state.days);
  assert.equal(days.length, 400);
  assert.equal(days.sort().at(-1), dayOf(new Date(2026, 0, 500, 12)));
});
