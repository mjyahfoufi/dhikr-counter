import test from 'node:test';
import assert from 'node:assert/strict';
import { USUAL_SHIFT, hijri, suggestionsFor } from './suggestions.js';
import { Tally } from './matcher.js';

// 10 December 2026, a Thursday, is 1 Rajab 1448 as calculated and the last of Jumada
// al-Akhira by the usual shift, which makes 1 Rajab a Friday.
const THU_10_DEC = new Date(2026, 11, 10);
const year = Array.from({ length: 345 }, (_, i) => new Date(2026, 11, 10 + i, 12));
const on = (month, day) => year.find((date) => hijri(date, 0).month === month && hijri(date, 0).day === day);
const groups = (date, kind, shift = 0) => suggestionsFor(date, shift).groups.filter((g) => g.kind === kind);
const titles = (date, kind, shift) => groups(date, kind, shift).map((g) => g.title).join();

test('the Hijri date, and moving it', () => {
  assert.deepEqual(hijri(THU_10_DEC, 0), { day: 1, month: 7, year: 1448, monthName: 'Rajab' });
  assert.equal(hijri(THU_10_DEC, 1).day, 2);
  assert.equal(hijri(THU_10_DEC, USUAL_SHIFT).monthName, 'Jumada al-Akhira');
  assert.equal(hijri(new Date(2026, 11, 11), USUAL_SHIFT).day, 1);
});

test('each weekday has its own dhikr', () => {
  const first = (day) => groups(new Date(2026, 11, day), 'weekday')[0].items[0].text;
  assert.equal(first(12), 'يا رب العالمين');
  assert.equal(first(13), 'يا ذا الجلال والإكرام');
  assert.match(first(11), /^اللهم صل على محمد/);
});

test('every group says why it is there, the most particular first', () => {
  const order = ['date', 'month', 'weekday', 'general'];
  for (const date of year) {
    const all = suggestionsFor(date, USUAL_SHIFT).groups;
    for (const { title, reason } of all) assert.ok(title && reason);
    const kinds = all.map((g) => order.indexOf(g.kind));
    assert.deepEqual(kinds, [...kinds].sort());
    assert.ok(kinds.includes(2) && kinds.includes(3));
  }
});

test('a month group appears only in its month', () => {
  for (const date of year) {
    const { month } = hijri(date, 0);
    assert.equal(groups(date, 'month').length, [6, 7, 8, 9].includes(month) ? 1 : 0);
  }
});

test('nights show on the evening before, days on the day', () => {
  assert.match(titles(THU_10_DEC, 'date', USUAL_SHIFT), /night of 1 Rajab/);
  assert.match(titles(on(7, 14), 'date'), /15 Rajab/);
  assert.match(titles(on(7, 27), 'date'), /27 Rajab/);
  assert.match(titles(on(8, 14), 'date'), /15 Sha‘ban/);
  for (const night of [19, 21, 23]) assert.match(titles(on(9, night - 1), 'date'), new RegExp(`${night} Ramadan`));
  assert.equal(titles(on(9, 25), 'date'), '');
  // Ramadan has 29 days this year.
  assert.match(titles(on(9, 28), 'date'), /last night of Ramadan/);
  assert.match(titles(on(9, 29), 'date'), /the night of Eid/);
  assert.match(titles(on(12, 8), 'date'), /night of 9 Dhu al-Hijja \(Arafah\)/);
  assert.match(titles(on(12, 9), 'date'), /Today, 9 Dhu al-Hijja \(Arafah\)/);
  const tenDays = year.filter((date) => titles(date, 'date').includes('first ten days of Dhu al-Hijja'));
  assert.deepEqual(tenDays.map((date) => hijri(date, 0).day), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('Ragha’ib: one Thursday, or two with a word on why when Rajab begins on a Friday', () => {
  const nights = (shift) => year
    .flatMap((date) => groups(date, 'date', shift).filter((g) => g.title.includes('Ragha’ib')).map((g) => [date.getDate(), g.reason]));
  assert.deepEqual(nights(0).map(([day]) => day), [10]); // 1 Rajab is a Thursday
  assert.deepEqual(nights(-2).map(([day]) => day), [17]); // a Saturday
  const friday = nights(USUAL_SHIFT);
  assert.deepEqual(friday.map(([day]) => day), [10, 17]);
  for (const [, reason] of friday) assert.match(reason, /scholars differ/);
});

test('a deed is credited to one book, and to Iqbal only on its own dates', () => {
  const iqbal = new Set();
  for (const date of year) {
    for (const { kind, title, items } of suggestionsFor(date, 0).groups) {
      const credited = items.map((item) => `${item.text}|${item.when}`);
      assert.equal(new Set(credited).size, credited.length, title);
      if (items.some((item) => item.source.startsWith('Iqbal'))) {
        assert.equal(kind, 'date');
        iqbal.add(title);
      }
    }
  }
  assert.deepEqual([...iqbal].sort(), [
    'Today, 9 Dhu al-Hijja (Arafah)',
    'Tonight, the night of 10 Muharram',
    'Tonight, the night of 17 Sha‘ban',
    'Tonight, the night of 22 Rajab',
    'Tonight, the night of 27 Rajab',
    'Tonight, the night of 28 Rajab',
    'Tonight, the night of 29 Rajab',
    'Tonight, the night of 30 Sha‘ban',
    'Tonight, the night of 5 Sha‘ban',
  ]);
});

test('Fridays in Rajab are each Friday of it', () => {
  const found = year.filter((date) => titles(date, 'date').includes('Fridays in Rajab'));
  for (const date of found) assert.deepEqual([date.getDay(), hijri(date, 0).month], [5, 7]);
  assert.ok(found.length >= 4);
});

test('every day of the year: a source for each, and each is told from the others', () => {
  for (const date of year) {
    const items = suggestionsFor(date, USUAL_SHIFT).groups.flatMap((g) => g.items);
    for (const item of items) assert.ok(item.source && item.goal > 0);
    const texts = [...new Set(items.map((item) => item.text))];
    const list = texts.map((text) => ({ id: text, text }));
    for (const text of texts) {
      assert.deepEqual(new Tally(list).commit(`${text} ${text}`).added, { [text]: 2 }, text);
    }
  }
});
