import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');
const kept = JSON.parse(read('sw.js').match(/const FILES = (\[[^\]]*\])/)[1].replaceAll("'", '"').replace(/,\s*\]/, ']'));

/** Every file the page loads: what index.html links, what each script imports, the icon. */
function needed() {
  const found = new Set();
  const page = read('index.html');
  for (const [, file] of page.matchAll(/(?:href|src)="([^":#]+)"/g)) found.add(file);
  for (const file of [...found].filter((f) => f.endsWith('.webmanifest'))) {
    for (const { src } of JSON.parse(read(file)).icons) found.add(src);
  }
  const scripts = ['app.js'];
  for (const script of scripts) {
    found.add(script);
    const code = read(script);
    for (const [, file] of code.matchAll(/(?:from |import\(|new URL\()'\.\/([^']+)'/g)) {
      if (!scripts.includes(file)) scripts.push(file);
    }
    for (const [, file] of code.matchAll(/register\('([^']+)'/g)) found.add(file);
  }
  found.delete('sw.js'); // the worker itself is fetched by the browser, not kept
  return found;
}

test('the service worker keeps every file the page needs, and only files that exist', () => {
  for (const file of needed()) assert.ok(kept.includes(file), `${file} is not kept for use offline`);
  assert.ok(kept.includes('./'), 'the page itself');
  for (const file of kept.filter((f) => f !== './')) assert.ok(existsSync(new URL(file, import.meta.url)), file);
});
