import test from 'node:test';
import assert from 'node:assert/strict';
import { dayOf, gain, monthOf, renew, saidInMonth, saidOn, setMonth, week } from './counts.js';

const NOON = new Date(2026, 11, 11, 12);
const fresh = () => ({ phrases: [{ id: 'a', count: 0, day: '2026-12-11' }, { id: 'b', count: 0, day: '2026-12-11' }] });

test('a day runs from dawn to dawn', () => {
  assert.equal(dayOf(NOON), '2026-12-11');
  assert.equal(dayOf(new Date(2026, 11, 12, 1)), '2026-12-11');
  assert.equal(dayOf(new Date(2026, 11, 12, 5, 59)), '2026-12-11');
  assert.equal(dayOf(new Date(2026, 11, 12, 6)), '2026-12-12');
  assert.equal(dayOf(new Date(2027, 0, 1, 0)), '2026-12-31');
});

test('every count starts over, once, when a new day begins at 6 in the morning', () => {
  const state = fresh();
  for (const phrase of state.phrases) gain(state, phrase, 7, NOON);
  assert.equal(renew(state, new Date(2026, 11, 12, 1)), false); // still the night of the 11th
  assert.deepEqual(state.phrases.map((p) => p.count), [7, 7]);
  assert.equal(renew(state, new Date(2026, 11, 12, 6)), true);
  assert.deepEqual(state.phrases.map((p) => p.count), [0, 0]);
  gain(state, state.phrases[1], 2, new Date(2026, 11, 12, 6));
  assert.equal(renew(state, new Date(2026, 11, 12, 23)), false);
  assert.equal(state.phrases[1].count, 2);
  assert.equal(saidOn(state, NOON, 'a'), 7, 'the day before is still known');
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
  assert.deepEqual(week(state, NOON, 'b').map(({ total }) => total), [0, 0, 0, 0, 0, 0, 1]);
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

test('what was said in the Hijri month, by the date people go by', () => {
  const state = fresh();
  const [a, b] = state.phrases;
  gain(state, a, 5, new Date(2026, 11, 10, 12)); // 29 Jumada II with the usual day back, 1 Rajab by the calculation
  gain(state, a, 3, NOON); // 1 Rajab
  gain(state, a, 4, new Date(2026, 11, 12, 12));
  gain(state, b, 9, new Date(2026, 11, 12, 12));
  const later = new Date(2026, 11, 12, 20);
  assert.deepEqual(monthOf(later, -1), { year: 1448, month: 7 });
  assert.equal(saidInMonth(state, later, -1, 'a'), 7);
  assert.equal(saidInMonth(state, later, 0, 'a'), 12);
  assert.equal(saidInMonth(state, later, -1, 'b'), 9);
  assert.equal(saidInMonth(state, NOON, -1, 'a'), 3, 'not the days after');
  assert.equal(saidInMonth(state, new Date(2026, 11, 10, 12), -1, 'a'), 5, 'the month before has its own');
  assert.equal(saidInMonth(state, new Date(2027, 0, 20, 12), -1, 'a'), 0, 'a new month starts from nothing');
});

test("the month's count can be set by hand, and what is said after still adds to it", () => {
  const state = fresh();
  const [a, b] = state.phrases;
  const later = new Date(2026, 11, 12, 20);
  gain(state, a, 3, NOON); // 1 Rajab
  gain(state, a, 4, new Date(2026, 11, 12, 12));
  gain(state, b, 9, new Date(2026, 11, 12, 12));

  setMonth(state, later, -1, 'a', 100); // counted somewhere else
  assert.equal(saidInMonth(state, later, -1, 'a'), 100);
  assert.equal(saidInMonth(state, later, -1, 'b'), 9, 'the others are as they were');
  assert.equal(saidOn(state, later, 'a'), 4, 'the days keep what was said on them');
  gain(state, a, 2, later);
  assert.equal(saidInMonth(state, later, -1, 'a'), 102);

  setMonth(state, later, -1, 'a', 0); // started again
  assert.equal(saidInMonth(state, later, -1, 'a'), 0);
  gain(state, a, 1, later);
  assert.equal(saidInMonth(state, later, -1, 'a'), 1);
  gain(state, a, -1, later);
  gain(state, a, -5, later);
  assert.equal(saidInMonth(state, later, -1, 'a'), 0, 'never under 0');

  setMonth(state, later, -1, 'b', 9);
  assert.deepEqual(state.monthFix['1448-7'].b, undefined, 'no change is kept when there is none');
  assert.equal(saidInMonth(state, new Date(2027, 0, 20, 12), -1, 'a'), 0, 'the next month starts from nothing');
  setMonth(state, new Date(2027, 0, 20, 12), -1, 'a', 5);
  assert.deepEqual(Object.keys(state.monthFix), ['1448-8'], 'only the latest month keeps its change');
});
