import test from 'node:test';
import assert from 'node:assert/strict';
import { hijri, suggestionsFor } from './suggestions.js';
import { Tally } from './matcher.js';

const DAY = 24 * 60 * 60 * 1000;
const year = Array.from({ length: 360 }, (_, i) => new Date(new Date(2026, 11, 10, 12).getTime() + i * DAY));
const group = (date, name) => suggestionsFor(date).groups.find((g) => g.name === name)?.items ?? [];

test('the Hijri date, and moving it', () => {
  const date = new Date(2026, 11, 10);
  assert.deepEqual(hijri(date), { day: 1, month: 7, year: 1448 });
  assert.equal(hijri(date, 1).day, 2);
  assert.equal(hijri(date, -1).month, 6);
});

test('each weekday has its own dhikr', () => {
  assert.equal(group(new Date(2026, 11, 12), 'Saturday')[0].text, 'يا رب العالمين');
  assert.equal(group(new Date(2026, 11, 13), 'Sunday')[0].text, 'يا ذا الجلال والإكرام');
  assert.match(group(new Date(2026, 11, 11), 'Friday')[0].text, /^اللهم صل على محمد/);
});

test('the dated ones appear only on their days', () => {
  const shown = (month) => year.filter((d) => hijri(d).month === month && group(d, { 9: 'Ramadan', 12: 'Dhu al-Hijja' }[month]).length)
    .map((d) => hijri(d).day);
  assert.deepEqual(shown(9), [18, 20, 22]);
  assert.deepEqual(shown(12), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('every day of the year: a source for each, and each is told from the others', () => {
  for (const date of year) {
    const items = suggestionsFor(date).groups.flatMap((g) => g.items);
    assert.ok(items.length);
    const texts = [...new Set(items.map((item) => item.text))];
    for (const item of items) assert.ok(item.source && item.goal > 0);
    const list = texts.map((text) => ({ id: text, text }));
    for (const text of texts) {
      assert.deepEqual(new Tally(list).commit(`${text} ${text}`).added, { [text]: 2 });
    }
  }
});
