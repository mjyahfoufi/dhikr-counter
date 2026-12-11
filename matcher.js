// Decides how many times each phrase was said in what the speech engine wrote.
// No browser code in here, so it can be tested with plain Node.

// The share of letters that may differ and still count. The engine writes
// "صلي" for "صل" or "وعلى آل" for "وآل"; those must count. Leaving out
// "وآل محمد" altogether is a third of the phrase, and must not.
const TOLERANCE = 0.25;

// With very short phrases one wrong letter is another word ("اله" / "الله").
const EXACT_UP_TO = 4;

// Right after other talk the engine sometimes drops the first word of a phrase: it
// hears "اللهم" and writes only "صلي على محمد وال محمد". From this many words on, the
// first may be missing if the rest is nearly exact. Nearly, so that "صلوا على محمد
// وآل محمد", which asks others to say it, is not taken for saying it.
const FIRST_MAY_DROP_FROM = 5;
const MISTAKES_WITHOUT_FIRST = 1;

// In something long, like a whole surah, a few words may come twice: the reciter goes
// back to them, or the end of one sentence is heard again at the start of the next. From
// this many words on, going back to the start of any word costs as much as one letter.
const MAY_REPEAT_FROM = 5;
const GOING_BACK = 1;
const LONGEST_WITH_REPEATS = 2; // times the phrase itself

// Unfinished words kept from one result to the next, for a phrase cut by a pause.
const MAX_PENDING = 60;
// Words already dealt with, kept only to show what was heard.
const MAX_HISTORY = 30;

/** The letters that matter: no vowels, no hamza or alef variants, no punctuation, no spaces. */
export function letters(text) {
  return text
    .normalize('NFKD') // أ إ آ ؤ ئ become a plain letter plus a mark
    .replace(/\p{M}/gu, '') // which goes here, with the tashkeel
    .toLowerCase()
    .replace(/ٱ/g, 'ا')
    .replace(/[ىی]/g, 'ي')
    .replace(/ک/g, 'ك')
    .replace(/ة/g, 'ه')
    .replace(/[ءـ]/g, '')
    .replace(/[^\p{L}\p{N}]/gu, '');
}

export function toWords(text) {
  return text
    .split(/\s+/)
    .map((raw) => ({ raw, key: letters(raw) }))
    .filter((word) => word.key);
}

export function allowedMistakes(target) {
  return target.length <= EXACT_UP_TO ? 0 : Math.floor(target.length * TOLERANCE);
}

/** The forms a phrase is recognised in: whole, and for long ones without its first word. */
export function toTarget(phrase) {
  const words = toWords(phrase).map((word) => word.key);
  const whole = words.join('');
  const forms = [{ key: whole, mistakes: allowedMistakes(whole), missing: 0, starts: [] }];
  if (words.length >= MAY_REPEAT_FROM) {
    let at = 0;
    for (const word of words) {
      forms[0].starts.push(at);
      at += word.length;
    }
  }
  if (words.length >= FIRST_MAY_DROP_FROM) {
    forms.push({ key: words.slice(1).join(''), mistakes: MISTAKES_WITHOUT_FIRST, missing: words[0].length, starts: [] });
  }
  return { length: whole.length, forms };
}

/**
 * Finds every phrase in `words`. `targets` are phrases already through `toTarget`.
 * Returns { start, end, target } in order, where `target` is a position in the list
 * and start/end are word positions. Occurrences never overlap: when phrases share
 * words, the reading that explains the most letters wins, so "لا إله إلا الله" inside
 * a longer dhikr on the list counts for the longer one only.
 */
export function findMatches(words, targets) {
  // best[i]: the best reading of the first i words.
  const best = [{ score: 0, match: null, before: null }];
  const offer = (i, option) => {
    if (!best[i] || option.score > best[i].score) best[i] = option;
  };

  for (let start = 0; start < words.length; start++) {
    const here = best[start];
    offer(start + 1, { score: here.score, match: null, before: here });
    targets.forEach((target, t) => {
      for (const form of target.forms) {
        for (const { end, cost } of endings(words, start, form)) {
          offer(end, {
            score: here.score + target.length - 2 * (cost + form.missing),
            match: { start, end, target: t },
            before: here,
          });
        }
      }
    });
  }

  const matches = [];
  for (let at = best[words.length]; at; at = at.before) {
    if (at.match) matches.unshift(at.match);
  }
  return matches;
}

/** Where `key` can end if it begins at word `start`, and how many letters differ. */
function endings(words, start, { key, mistakes, starts }) {
  const found = [];
  if (!key) return found;

  const longest = key.length * (starts.length ? LONGEST_WITH_REPEATS : 1) + mistakes;
  // Edit distance, one spoken letter at a time.
  let row = Array.from({ length: key.length + 1 }, (_, i) => i);
  let length = 0;
  for (let w = start; w < words.length; w++) {
    // Whatever was reached by now, this word may be an earlier one again.
    let reached = Infinity;
    for (let i = key.length, s = starts.length - 1; s >= 0; s--) {
      for (; i > starts[s]; i--) reached = Math.min(reached, row[i]);
      row[starts[s]] = Math.min(row[starts[s]], reached + GOING_BACK);
    }
    for (const letter of words[w].key) {
      length++;
      const next = [length];
      for (let i = 1; i <= key.length; i++) {
        next[i] = Math.min(
          row[i] + 1,
          next[i - 1] + 1,
          row[i - 1] + (key[i - 1] === letter ? 0 : 1),
        );
      }
      row = next;
    }
    if (length > longest || Math.min(...row) > mistakes) break;
    if (row[key.length] <= mistakes) found.push({ end: w + 1, cost: row[key.length] });
  }
  return found;
}

/**
 * Follows what is being said, for a list of phrases ({ id, text }) at once.
 * Settled text is committed; text that may still change is previewed.
 */
export class Tally {
  constructor(phrases) {
    this.words = []; // recent words; `hit` numbers the occurrence a word belongs to
    this.pending = 0; // words from here on are not part of a counted phrase yet
    this.hits = 0;
    this.setPhrases(phrases);
  }

  /** Change the list. What was said before does not count for a phrase added now. */
  setPhrases(phrases) {
    this.ids = phrases.map((phrase) => phrase.id);
    this.targets = phrases.map((phrase) => toTarget(phrase.text));
    const longest = Math.max(0, ...phrases.map((phrase) => toWords(phrase.text).length));
    this.keep = Math.max(MAX_PENDING, 2 * longest);
    this.pending = this.words.length;
  }

  /**
   * Add settled text: one string, or the several it may be, the likeliest first. After
   * other talk the engine's first guess can bend the start of a phrase into ordinary
   * words, so when it has no phrase, the next that has one is taken. When it has some,
   * it is trusted: the other guesses then tend to repeat a phrase that was said once.
   * `added` says how many each phrase gained, `last` which came last.
   */
  commit(text) {
    const results = [text].flat().map((one) => this.preview(one));
    const result = results.find(({ count }) => count) ?? results[0];
    this.words = result.words;
    if (result.end) {
      this.hits += result.count;
      this.pending += result.end;
    }
    this.pending = Math.max(this.pending, this.words.length - this.keep);
    const extra = Math.max(0, Math.min(this.pending, this.words.length - MAX_HISTORY));
    this.words.splice(0, extra);
    this.pending -= extra;
    return result;
  }

  /** Drop the words heard so far. The counts are not kept here, so they stay. */
  forget() {
    this.words = [];
    this.pending = 0;
  }

  /** What `commit(text)` would give, without keeping it. */
  preview(text) {
    return this.#read([...this.words.map((word) => ({ ...word })), ...toWords(text)]);
  }

  #read(words) {
    const matches = findMatches(words.slice(this.pending), this.targets);
    const added = {};
    matches.forEach(({ start, end, target }, i) => {
      const id = this.ids[target];
      added[id] = (added[id] ?? 0) + 1;
      for (let w = start; w < end; w++) words[this.pending + w].hit = this.hits + i + 1;
    });
    const last = matches.at(-1);
    return { words, added, count: matches.length, last: last && this.ids[last.target], end: last?.end ?? 0 };
  }
}
