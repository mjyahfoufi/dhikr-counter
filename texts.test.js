import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SPOKEN, TEXTS, number, readNumber } from './texts.js';

test('everything is said in both languages', () => {
  assert.deepEqual(Object.keys(TEXTS.ar), Object.keys(TEXTS.en));
  for (const key of Object.keys(TEXTS.ar)) assert.equal(typeof TEXTS.ar[key], typeof TEXTS.en[key], key);
  for (const name of Object.values(SPOKEN)) assert.ok(name.ar && name.en);
});

test('the page asks only for texts that exist', () => {
  const page = readFileSync(new URL('index.html', import.meta.url), 'utf8');
  const asked = [...page.matchAll(/data-(?:text|label|title)="(\w+)"/g)].map(([, key]) => key);
  assert.ok(asked.length > 15);
  for (const key of asked) assert.equal(typeof TEXTS.ar[key], 'string', key);
});

test('a number typed in any digits', () => {
  for (const typed of ['1000', '١٠٠٠', '۱۰۰۰', '1,000', '١٬٠٠٠', ' 1000 ']) assert.equal(readNumber(typed), 1000, typed);
  assert.equal(readNumber('مائة'), 0);
});

test('numbers and their nouns', () => {
  assert.equal(number(1234, 'ar'), '١٬٢٣٤');
  assert.equal(number(1234, 'en'), '1,234');
  assert.equal(TEXTS.ar.times('٧', 7), '٧ مرات');
  assert.equal(TEXTS.ar.times('١٠٠', 100), '١٠٠ مرة');
  assert.equal(TEXTS.en.times('1', 1), '1 time');
});
