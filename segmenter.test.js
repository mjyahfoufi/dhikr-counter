import test from 'node:test';
import assert from 'node:assert/strict';
import { Segmenter } from './segmenter.js';

const RATE = 16000;
/** Sound for [seconds, loudness] parts: something like a voice, four syllables a second. */
function sound(...parts) {
  const all = [];
  let seed = 1;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  for (const [seconds, loudness] of parts) {
    for (let i = 0; i < seconds * RATE; i++) {
      const t = i / RATE;
      all.push(loudness * Math.sin(2 * Math.PI * 180 * t) * Math.abs(Math.sin(Math.PI * 4 * t)) + 0.001 * noise());
    }
  }
  return Float32Array.from(all);
}
function cut(samples, step = 128) {
  const segmenter = new Segmenter(RATE);
  const events = [];
  for (let i = 0; i < samples.length; i += step) {
    for (const event of segmenter.push(samples.subarray(i, i + step))) events.push({ ...event, now: i + step });
  }
  for (const event of segmenter.finish()) events.push({ ...event, now: samples.length });
  return events;
}
const closed = (events) => events.filter((e) => e.closed).map((e) => [e.closed.from / RATE, e.closed.to / RATE]);

test('silence and a click are not sentences', () => {
  assert.deepEqual(cut(sound([5, 0])), []);
  const click = sound([2, 0], [0.005, 0.5], [2, 0]);
  assert.deepEqual(cut(click), []);
});

test('each sentence between pauses comes whole, with a little around it', () => {
  const found = closed(cut(sound([1, 0], [2, 0.2], [1, 0], [3, 0.05], [1, 0])));
  assert.equal(found.length, 2);
  for (const [i, [from, to]] of [[1, 3], [4, 7]].entries()) {
    assert.ok(found[i][0] > from - 0.6 && found[i][0] < from, `starts ${found[i][0]}`);
    assert.ok(found[i][1] > to && found[i][1] < to + 0.6, `ends ${found[i][1]}`);
  }
});

test('a short pause inside a sentence does not cut it', () => {
  assert.equal(closed(cut(sound([1, 0], [1, 0.2], [0.35, 0], [1, 0.2], [1, 0]))).length, 1);
});

test('speech without a pause is cut, and no moment is in two sentences or in none', () => {
  const found = closed(cut(sound([1, 0], [60, 0.2], [1, 0])));
  assert.ok(found.length >= 4);
  for (const [i, [from, to]] of found.entries()) {
    assert.ok(to - from <= 14.5);
    if (i) assert.equal(from, found[i - 1][1]);
  }
});

test('a sentence never ends before what was already played of it', () => {
  // It is played as it is said, from its start, which is this far behind.
  for (const { closed: sentence, opened, now } of cut(sound([1, 0], [60, 0.2], [0.1, 0], [8, 0.2], [0.7, 0], [2, 0.1], [1, 0]))) {
    if (sentence) assert.ok(now - sentence.to <= 0.42 * RATE, `${(now - sentence.to) / RATE}`);
    if (opened) assert.ok(now - opened.from <= 0.6 * RATE);
  }
});

test('a steady noise is not a voice for long, and a voice over it still is', () => {
  const samples = sound([6, 0], [2, 0.3], [2, 0]);
  let seed = 7;
  for (let i = 0; i < samples.length; i++) samples[i] += ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.03;
  const found = closed(cut(samples));
  assert.equal(found.length, 1);
  assert.ok(found[0][0] > 5 && found[0][1] < 9);
});
