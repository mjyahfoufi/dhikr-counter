import test from 'node:test';
import assert from 'node:assert/strict';
import { Tally, findMatches, letters, toTarget, toWords } from './matcher.js';

const SALAWAT = 'اللهم صل على محمد وآل محمد';
const TAHLIL = 'لا إله إلا الله';
const count = (phrase, heard) => findMatches(toWords(heard), [toTarget(phrase)]).length;

test('tashkeel, hamza and punctuation make no difference', () => {
  assert.equal(letters('اللَّهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ وَآلِ مُحَمَّدٍ'), letters(SALAWAT));
  assert.equal(letters('لَا إِلٰهَ إِلَّا ٱللَّهُ،'), letters(TAHLIL));
});

test('one salawat is one, though it says Mohammad twice', () => {
  assert.equal(count(SALAWAT, SALAWAT), 1);
});

test('back to back repetitions are each counted', () => {
  for (const phrase of [SALAWAT, TAHLIL, 'سبحان الله', 'الحمد لله', 'الله أكبر', 'أستغفر الله']) {
    for (const n of [1, 2, 7, 33]) {
      assert.equal(count(phrase, Array(n).fill(phrase).join(' ')), n, `${phrase} x${n}`);
    }
  }
});

test('the ways an engine writes the same salawat all count', () => {
  for (const heard of [
    'اللهم صلي على محمد وال محمد',
    'اللهم صل على محمد و آل محمد',
    'اللهم صلى على محمد وعلى آل محمد',
    'اللهم صل علي محمد وآل محمد.',
  ]) assert.equal(count(SALAWAT, heard), 1, heard);
});

test('an incomplete or different phrase does not count', () => {
  for (const heard of ['اللهم صل على محمد', 'محمد وآل محمد', 'اللهم اغفر لي', 'على محمد وآل محمد', '']) {
    assert.equal(count(SALAWAT, heard), 0, heard);
  }
  for (const heard of ['لا إله', 'إلا الله', 'الله', 'الحمد لله', 'إن شاء الله']) {
    assert.equal(count(TAHLIL, heard), 0, heard);
  }
});

test('a neighbouring dhikr is not taken for this one', () => {
  const heard = 'سبحان الله والحمد لله ولا إله إلا الله والله أكبر';
  for (const phrase of ['سبحان الله', 'الحمد لله', TAHLIL, 'الله أكبر']) {
    assert.equal(count(phrase, heard), 1, phrase);
  }
});

test('a short phrase must be the exact word', () => {
  assert.equal(count('الله', 'الله الله الله'), 3);
  assert.equal(count('الله', 'اللهم لا إله'), 0);
});

test('right after other talk, the engine may drop the first word', () => {
  // Both lines are what Chrome really wrote for talk followed by one salawat.
  assert.equal(count(SALAWAT, 'والله ما بعرف شو بدا يقلك اللهم صل على محمد وال محمد'), 1);
  assert.equal(count(SALAWAT, 'صلي على محمد وال محمد'), 1);
  assert.equal(count(SALAWAT, 'صلي على محمد وال محمد اللهم صل على محمد وال محمد'), 2);
});

test('asking others to say it is not saying it', () => {
  assert.equal(count(SALAWAT, 'صلوا على محمد وآل محمد'), 0);
  assert.equal(count(SALAWAT, 'صلوا على محمد وآل محمد اللهم صل على محمد وآل محمد'), 1);
});

test('other talk around it is ignored', () => {
  assert.equal(count(TAHLIL, 'قال لي كيف حالك لا إله إلا الله ثم ذهب إلى البيت لا إله إلا الله'), 2);
});

test('other languages work too', () => {
  assert.equal(count('thank you', 'Thank you so much, thank you!'), 2);
});

test('several phrases are counted at once, each on its own', () => {
  const tally = new Tally([
    { id: 'subhan', text: 'سبحان الله' },
    { id: 'hamd', text: 'الحمد لله' },
    { id: 'tahlil', text: TAHLIL },
    { id: 'takbir', text: 'الله أكبر' },
    { id: 'salawat', text: SALAWAT },
  ]);
  const heard = `سبحان الله سبحان الله الحمد لله ${SALAWAT} الله أكبر الله أكبر الله أكبر ${TAHLIL}`;
  const { added, last } = tally.commit(heard);
  assert.deepEqual(added, { subhan: 2, hamd: 1, salawat: 1, takbir: 3, tahlil: 1 });
  assert.equal(last, 'tahlil');
});

test('when one phrase contains another, only the one that was said counts', () => {
  const short = { id: 'short', text: SALAWAT };
  const long = { id: 'long', text: `${SALAWAT} وعجل فرجهم` };
  for (const phrases of [[short, long], [long, short]]) {
    assert.deepEqual(new Tally(phrases).commit(short.text).added, { short: 1 });
    assert.deepEqual(new Tally(phrases).commit(long.text).added, { long: 1 });
    assert.deepEqual(new Tally(phrases).commit(`${long.text} ${short.text} ${long.text}`).added, { long: 2, short: 1 });
  }
});

test('a phrase cut by a pause counts once, when it is finished', () => {
  const tally = new Tally([{ id: 'a', text: SALAWAT }]);
  assert.equal(tally.commit('اللهم صل على').count, 0);
  assert.equal(tally.commit('محمد وآل محمد').count, 1);
  assert.equal(tally.commit('وآل محمد').count, 0);
});

test('a preview changes nothing', () => {
  const tally = new Tally([{ id: 'a', text: TAHLIL }]);
  assert.equal(tally.preview(`${TAHLIL} ${TAHLIL}`).count, 2);
  assert.equal(tally.preview(TAHLIL).count, 1);
  assert.equal(tally.commit(TAHLIL).count, 1);
  assert.equal(tally.words.length, 4);
});

test('a phrase added later does not count what was said before', () => {
  const tally = new Tally([{ id: 'a', text: TAHLIL }]);
  tally.commit('سبحان الله');
  tally.setPhrases([{ id: 'a', text: TAHLIL }, { id: 'b', text: 'سبحان الله' }]);
  assert.deepEqual(tally.commit('سبحان الله').added, { b: 1 });
});

test('forgetting the words starts a clean page and counts nothing twice', () => {
  const tally = new Tally([{ id: 'a', text: TAHLIL }]);
  assert.equal(tally.commit(TAHLIL).count, 1);
  tally.forget();
  assert.deepEqual(tally.preview(''), { words: [], added: {}, count: 0, last: undefined, end: 0 });
  assert.equal(tally.commit(TAHLIL).count, 1);
});

test('a long session stays exact and does not grow', () => {
  const tally = new Tally([{ id: 'a', text: TAHLIL }, { id: 'b', text: SALAWAT }]);
  const total = { a: 0, b: 0 };
  for (let i = 0; i < 1000; i++) {
    const { added } = tally.commit(i % 3 ? TAHLIL : `كلام آخر ${SALAWAT}`);
    for (const id in added) total[id] += added[id];
  }
  assert.deepEqual(total, { a: 666, b: 334 });
  assert.ok(tally.words.length <= 60);
});

test('a lower guess of the engine counts only when the first one has no phrase', () => {
  const salawat = { id: 's', text: 'اللهم صل على محمد وآل محمد' };
  const said = 'اللهم صل على محمد وآل محمد';
  assert.equal(new Tally([salawat]).commit(['اللهم سلم على محمد يا محمد', said]).count, 1);
  assert.equal(new Tally([salawat]).commit([said, `${said} ${said}`]).count, 1);
  assert.equal(new Tally([salawat]).commit(['كيف حالك', 'كيف الحال']).count, 0);
});
