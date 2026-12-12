import test from 'node:test';
import assert from 'node:assert/strict';
import { DAWN, IQBAL, MAFATIH, MONTH_GOALS, USUAL_SHIFT, hijri, hijriText, suggestionsFor } from './suggestions.js';
import { Tally, letters } from './matcher.js';

// 10 December 2026, a Thursday, is 1 Rajab 1448 as calculated and the last of Jumada
// al-Akhira by the usual shift, which makes 1 Rajab a Friday.
const THU_10_DEC = new Date(2026, 11, 10, 12);
const year = Array.from({ length: 354 }, (_, i) => new Date(2026, 11, 10 + i, 12));
const on = (month, day) => year.find((date) => hijri(date, 0).month === month && hijri(date, 0).day === day);
const at = (date, hour) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour);
const groups = (date, kind, shift = 0) => suggestionsFor(date, shift).groups.filter((g) => g.kind === kind);
const titles = (date, kind, shift) => groups(date, kind, shift).map((g) => g.title.en).join();
const passages = year.flatMap((date) => suggestionsFor(date, 0).groups.flatMap((g) => g.passages));

test('the Hijri date, and moving it', () => {
  assert.deepEqual(hijri(THU_10_DEC, 0), { day: 1, month: 7, year: 1448 });
  assert.equal(hijri(THU_10_DEC, 1).day, 2);
  assert.equal(hijri(THU_10_DEC, USUAL_SHIFT).month, 6);
  assert.deepEqual(hijriText(hijri(new Date(2026, 11, 11), USUAL_SHIFT)), { ar: '١ رجب ١٤٤٨', en: '1 Rajab 1448' });
});

test('every group says why it is there in both languages, the most particular first', () => {
  const order = ['date', 'weekday', 'month', 'general'];
  for (const date of year) {
    const { title, groups: all } = suggestionsFor(date, USUAL_SHIFT);
    for (const words of [title, ...all.flatMap((g) => [g.title, g.reason])]) {
      assert.match(words.ar, /^[^a-z]+$/i);
      assert.match(words.en, /^[^؀-ۿ]+$/);
    }
    const kinds = all.map((g) => order.indexOf(g.kind));
    assert.deepEqual(kinds, [...kinds].sort());
    assert.ok(kinds.includes(3));
  }
});

test('a month group appears only in its month, a weekday one only on its day', () => {
  for (const date of year) {
    assert.equal(groups(date, 'month').length, [7, 8, 9].includes(hijri(date, 0).month) ? 1 : 0);
    const expected = { 4: 'Tonight: the night before Friday,Thursday dhikr', 5: 'Friday dhikr' }[date.getDay()] ?? '';
    assert.equal(titles(date, 'weekday'), expected);
  }
});

test('nights show on the evening before, days on the day', () => {
  assert.match(titles(on(8, 14), 'date'), /night of 15 Sha‘ban/);
  assert.match(titles(on(9, 18), 'date'), /night of 19 Ramadan/);
  assert.equal(titles(on(9, 25), 'date'), '');
  // Ramadan has 29 days this year.
  assert.match(titles(on(9, 28), 'date'), /last night of Ramadan/);
  assert.equal(titles(on(9, 29), 'date'), '');
  assert.match(titles(on(12, 8), 'date'), /night of 9 Dhu al-Hijja \(Arafah\)/);
  assert.match(titles(on(12, 9), 'date'), /Today: 9 Dhu al-Hijja \(Arafah\)/);
  assert.match(titles(on(1, 10), 'date'), /Today: 10 Muharram/);
  const tenDays = year.filter((date) => titles(date, 'date').includes('first ten days of Dhu al-Hijja'));
  assert.deepEqual(tenDays.map((date) => hijri(date, 0).day), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('after midnight it is still the same night, until dawn', () => {
  const midShaban = on(8, 15);
  assert.match(titles(at(midShaban, 1), 'date'), /night of 15 Sha‘ban/);
  assert.doesNotMatch(titles(at(midShaban, DAWN), 'date'), /night of 15 Sha‘ban/);
  const friday = new Date(2026, 11, 11, 2);
  assert.match(titles(friday, 'weekday'), /night before Friday/);
  assert.doesNotMatch(titles(at(friday, DAWN), 'weekday'), /night before Friday/);
  assert.doesNotMatch(titles(new Date(2026, 11, 12, 2), 'weekday'), /Friday/); // Saturday
});

test('Fridays in Rajab are each Friday of it', () => {
  const found = year.filter((date) => titles(date, 'date').includes('Fridays in Rajab'));
  for (const date of found) assert.deepEqual([date.getDay(), hijri(date, 0).month], [5, 7]);
  assert.ok(found.length >= 4);
});

test('every dhikr has its passage and one of the two books, Iqbal only on its own date', () => {
  for (const { source, quote, when, say } of passages) {
    assert.ok([MAFATIH, IQBAL].includes(source));
    assert.match(quote.ar, /^[^a-z]{20,}$/i);
    assert.match(quote.en, /^[^\u0600-\u06ff]{20,}$/);
    assert.ok(when.ar && when.en && say.length);
    for (const { text, goal, note } of say) {
      assert.ok(letters(text));
      assert.ok(goal === null || goal > 0);
      assert.ok(!note || (note.ar && note.en));
    }
  }
  const fromIqbal = year.filter((date) => suggestionsFor(date, 0).groups.some((g) => g.passages.some((p) => p.source === IQBAL)));
  assert.deepEqual(fromIqbal.map((date) => hijri(date, 0)), [{ day: 9, month: 12, year: 1448 }]);
});

test('every passage says who it is narrated from, or whose words it is, and where it was taken from', () => {
  const named = (list) => list.every(({ ar, en }) => /^[^a-z]+$/i.test(ar) && /^[^؀-ۿ]+$/.test(en));
  for (const { told, quote } of new Set(passages)) {
    assert.ok(['hadith', 'words', 'deed'].includes(told.kind));
    assert.ok(named(told.by) && (told.from === null || named([told.from])));
    if (told.kind === 'words') assert.equal(told.by.length, 1);
    if (told.kind === 'deed') assert.equal(told.by.length, 0);
    // Whoever the passage itself names is among the narrators given.
    for (const name of ['الصادق', 'الباقر', 'أمير المؤمنين']) {
      if (quote.ar.includes(name)) assert.ok(told.by.some(({ ar }) => ar.includes(name)), quote.ar);
    }
  }
});

test('nothing that belongs to a prayer', () => {
  const prayer = /ركع|سجد|صلاة (الليل|الصبح|الظهر|العصر|المغرب|العشاء|الفجر|الجمعة)|(بعد|عقيب|دبر) (كل )?(ال)?(صلاة|فريضة|فرض)/;
  for (const { quote, when } of passages) {
    assert.doesNotMatch(quote.ar, prayer);
    assert.doesNotMatch(when.ar, prayer);
  }
});

test('only what is said over a whole month has a goal for the month', () => {
  for (const { when, per } of passages) assert.equal(per, when.en.startsWith('In all, over the month') ? 'month' : 'day');
  assert.ok(MONTH_GOALS.includes('لَا إِلَهَ إِلَّا اللَّهُ'), 'a thousand times in Rajab');
  assert.ok(!MONTH_GOALS.includes('اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ'), 'a hundred each day of Ramadan');
});

test('every day of the year, each dhikr is told from the others', () => {
  const seen = new Set();
  for (const date of year) {
    const texts = [...new Set(suggestionsFor(date, USUAL_SHIFT).groups.flatMap((g) => g.passages.flatMap((p) => p.say.map((s) => s.text))))];
    if (seen.has(texts.join())) continue;
    seen.add(texts.join());
    const list = texts.map((text) => ({ id: text, text }));
    for (const text of texts) assert.deepEqual(new Tally(list).commit(`${text} ${text}`).added, { [text]: 2 }, text);
  }
});
