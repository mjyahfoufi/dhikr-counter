import { Listener, supported } from './listener.js';
import { Tally, letters } from './matcher.js';
import { dayOf, gain, renew, saidOn, week } from './counts.js';
import { USUAL_SHIFT, hijri, hijriText, suggestionsFor } from './suggestions.js';
import { LANGUAGES, SPOKEN, TEXTS, number, readNumber } from './texts.js';

const $ = (id) => document.getElementById(id);
const STORE = 'dhikr-counter';
const BEADS_WITHOUT_GOAL = 33;
const MOST_BEADS = 100;
const HEARD_WORDS = 30; // the most words shown of what was heard
const CLEAR_AFTER = 20000; // and how long they stay once nothing more is said, in ms
const TOAST_FOR = 8000; // ms
const MUTED_AFTER = 6000; // ms without the faintest sound, which even a quiet room has
const OPEN_PASSAGES = 4; // of what is recommended, shown without a tap
const LONG_QUOTE = 110; // letters; a longer one is folded

const FIRST_PHRASES = [
  { id: 'salawat', text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ', goal: 100, count: 0 },
  { id: 'tahlil', text: 'لَا إِلَهَ إِلَّا اللَّهُ', goal: 100, count: 0 },
];

const state = load();
const tally = new Tally(state.phrases);
let changing = ''; // words the engine has not settled yet
let heardTotal = 0; // counted since the page opened, to react only to real increases
let heardBefore = 0;
let status = { name: 'stopped', problem: false };

function load() {
  const defaults = { ui: 'ar', language: 'ar-LB', hijriShift: USUAL_SHIFT, chime: true, days: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved?.phrases?.length) {
      // Saved before the vowel signs were added.
      for (const phrase of saved.phrases) {
        const same = FIRST_PHRASES.find(({ text }) => letters(text) === letters(phrase.text));
        if (same) phrase.text = same.text;
      }
      const all = { ...defaults, ...saved };
      if (!SPOKEN[all.language]) all.language = defaults.language;
      return all;
    }
  } catch { /* unreadable: start again */ }
  return { ...defaults, activeId: 'salawat', phrases: structuredClone(FIRST_PHRASES) };
}

function save() {
  localStorage.setItem(STORE, JSON.stringify(state));
}

const active = () => state.phrases.find((phrase) => phrase.id === state.activeId) ?? state.phrases[0];
const texts = () => TEXTS[state.ui];
const digits = (value) => number(value, state.ui);

/** Makes an element: make('p', { className: 'note' }, 'text', child, …). */
function make(tag, properties, ...children) {
  const element = Object.assign(document.createElement(tag), properties);
  element.append(...children.filter((child) => child !== null && child !== undefined));
  return element;
}

// ---- listening

const listener = new Listener({
  onSettled(alternatives) {
    settle(alternatives);
    render();
    clearLater();
  },
  onChanging(text) {
    if (text === changing) return;
    changing = text;
    render();
    if (text) clearLater();
  },
  onState(name, problem) {
    status = { name: problem ?? name, problem: Boolean(problem) };
    soundAt = Date.now();
    renderStatus();
    keepScreenOn(listener.running);
  },
  onLevel(level) {
    // Quiet speech should show too, so it is drawn on a scale that rises fast.
    $('ring').style.setProperty('--voice', Math.min(1, Math.sqrt(level) * 1.4).toFixed(2));
    noticeMuted(level);
  },
});

let soundAt = 0;
function noticeMuted(level) {
  if (level > 0.0001) soundAt = Date.now();
  const muted = Date.now() - soundAt > MUTED_AFTER;
  if (!listener.running || status.name !== (muted ? 'listening' : 'muted')) return;
  status = { name: muted ? 'muted' : 'listening', problem: muted };
  renderStatus();
}

function renderStatus() {
  const { running } = listener;
  $('listen').textContent = running ? texts().stop : texts().start;
  $('listen').setAttribute('aria-pressed', running);
  document.body.classList.toggle('listening', running);
  $('status').textContent = texts()[status.name];
  $('status').classList.toggle('problem', status.problem);
}

let clearing;
function clearLater() {
  clearTimeout(clearing);
  clearing = setTimeout(() => {
    if (changing) return; // it will be settled, and that calls this again
    tally.forget();
    render();
  }, CLEAR_AFTER);
}

let screenLock = null;
async function keepScreenOn(on) {
  if (!on) {
    screenLock?.release();
    screenLock = null;
  } else if (!screenLock || screenLock.released) {
    try {
      screenLock = await navigator.wakeLock?.request('screen');
      if (!listener.running) keepScreenOn(false);
    } catch { /* low battery or a hidden tab: it still listens */ }
  }
}

function settle(alternatives) {
  startDay();
  const { added, count, last } = tally.commit(alternatives);
  for (const phrase of state.phrases) {
    if (added[phrase.id]) gain(state, phrase, added[phrase.id], new Date());
  }
  heardTotal += count;
  if (heardTotal > heardBefore) state.activeId = last;
  changing = '';
  save();
}

/** Two soft notes, so a goal is noticed without looking. */
let sound;
function chime() {
  if (!state.chime) return;
  sound ??= new AudioContext();
  sound.resume();
  for (const [after, pitch] of [[0, 660], [0.18, 880]]) {
    const note = new OscillatorNode(sound, { frequency: pitch });
    const volume = new GainNode(sound, { gain: 0 });
    const at = sound.currentTime + after;
    volume.gain.linearRampToValueAtTime(0.12, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.7);
    note.connect(volume).connect(sound.destination);
    note.start(at);
    note.stop(at + 0.75);
  }
}

// ---- drawing

const reached = new Set(); // phrases whose goal was already announced

function render() {
  const { added, words, count: changingCount, last } = tally.preview(changing);
  const countOf = (phrase) => Math.max(0, phrase.count + (added[phrase.id] ?? 0));

  // The big counter follows whatever was said last.
  const heardNow = heardTotal + changingCount;
  const isNew = heardNow > heardBefore;
  heardBefore = heardNow;
  if (isNew && last) state.activeId = last;

  const phrase = active();
  const count = countOf(phrase);
  if (isNew) navigator.vibrate?.(30);
  announceGoals(countOf);

  $('phrase').textContent = phrase.text;
  $('phrase').classList.toggle('long', letters(phrase.text).length > 60);
  $('count').textContent = digits(count);
  const done = phrase.goal && count >= phrase.goal;
  $('goal').textContent = !phrase.goal ? ''
    : done ? texts().goalReached(digits(phrase.goal))
    : texts().ofGoal(digits(phrase.goal));
  $('ring').classList.toggle('done', Boolean(done));
  $('minus').disabled = count === 0;
  $('reset').disabled = count === 0;
  $('today-count').textContent = texts().today(digits(saidOn(state, new Date(), phrase.id) + (added[phrase.id] ?? 0)));

  renderBeads(phrase, count);
  renderHeard(words);
  renderPhrases(countOf);
  renderWeek(changingCount);
}

function announceGoals(countOf) {
  for (const phrase of state.phrases) {
    const done = Boolean(phrase.goal) && countOf(phrase) >= phrase.goal;
    if (done && !reached.has(phrase.id)) {
      navigator.vibrate?.([80, 60, 80]);
      chime();
    }
    reached[done ? 'add' : 'delete'](phrase.id);
  }
}

// With a goal, the full string is the goal. Without one, it goes round every 33.
function renderBeads({ goal }, count) {
  const beads = goal ? Math.min(goal, MOST_BEADS) : BEADS_WITHOUT_GOAL;
  const told = goal
    ? Math.min(beads, Math.floor((count / goal) * beads))
    : count && (count % beads || beads);
  const group = $('beads');
  if (group.childElementCount !== beads) {
    const radius = Math.min(11, (Math.PI * 145) / beads - 0.8);
    group.replaceChildren(...Array.from({ length: beads }, (_, i) => {
      const angle = (i / beads) * 2 * Math.PI - Math.PI / 2;
      const bead = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      bead.setAttribute('cx', 145 * Math.cos(angle));
      bead.setAttribute('cy', 145 * Math.sin(angle));
      bead.setAttribute('r', radius);
      bead.setAttribute('class', 'bead');
      return bead;
    }));
  }
  [...group.children].forEach((bead, i) => bead.classList.toggle('told', i < told));
}

function renderHeard(all) {
  // Only the latest words, without starting in the middle of a counted phrase.
  let from = Math.max(0, all.length - HEARD_WORDS);
  while (from > 0 && all[from]?.hit && all[from].hit === all[from - 1].hit) from++;

  const nodes = [];
  let mark = null;
  let hit;
  for (const word of all.slice(from)) {
    if (!word.hit) {
      mark = null;
      nodes.push(`${word.raw} `);
    } else if (mark && hit === word.hit) {
      mark.textContent += ` ${word.raw}`;
    } else {
      mark = make('mark', { textContent: word.raw });
      nodes.push(mark, ' ');
    }
    hit = word.hit;
  }
  const box = $('heard');
  box.replaceChildren(...nodes);
  box.dir = all.length ? 'auto' : ''; // the hint shown in an empty one follows the page
  box.scrollTop = box.scrollHeight;
}

function renderPhrases(countOf) {
  const focused = document.activeElement?.closest('#phrases button')?.dataset.key;
  $('phrases').replaceChildren(...state.phrases.map((phrase) => {
    const count = countOf(phrase);
    const pick = make('button', { className: 'pick', onclick: () => select(phrase.id) },
      make('bdi', { textContent: phrase.text }),
      make('span', {
        className: phrase.goal && count >= phrase.goal ? 'tally done' : 'tally',
        textContent: digits(count) + (phrase.goal ? ` / ${digits(phrase.goal)}` : ''),
      }));
    pick.setAttribute('aria-pressed', phrase === active());
    pick.dataset.key = `pick ${phrase.id}`;
    if (phrase.daily) pick.append(make('small', { textContent: texts().renews }));
    const act = (name, sign, onclick) => {
      const button = make('button', { className: 'act', textContent: sign, title: texts()[name], onclick });
      button.setAttribute('aria-label', `${texts()[name]}: ${phrase.text}`);
      button.dataset.key = `${name} ${phrase.id}`;
      return button;
    };
    return make('li', {}, pick,
      act('edit', '✎', () => editPhrase(phrase)),
      state.phrases.length > 1 ? act('remove', '✕', () => removePhrase(phrase)) : null);
  }));
  if (focused) $('phrases').querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus();
}

function renderWeek(changingCount) {
  const name = new Intl.DateTimeFormat(state.ui, { weekday: 'short' });
  const now = new Date();
  $('week').replaceChildren(...week(state, now).map(({ date, total }, i) => {
    // Before dawn it is still the day before, and its name should say so.
    const [year, month, day] = dayOf(date).split('-');
    const all = total + (i === 6 ? changingCount : 0);
    return make('li', { className: all ? '' : 'none' },
      make('span', { textContent: name.format(new Date(year, month - 1, day)) }),
      make('b', { textContent: digits(all) }));
  }));
}

// ---- actions

/** Says what was done, with a button to take it back or go on from it. */
let closing;
function tell(text, action, onclick) {
  const toast = $('toast');
  const close = () => { toast.hidden = true; };
  clearTimeout(closing);
  closing = setTimeout(close, TOAST_FOR);
  toast.firstElementChild.textContent = text;
  toast.lastElementChild.textContent = action;
  toast.lastElementChild.onclick = () => {
    clearTimeout(closing);
    onclick();
    close();
  };
  toast.hidden = false;
}

const showCounter = () => scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });

function select(id) {
  state.activeId = id;
  save();
  render();
}

/** Adds a phrase, or selects it if it is already there. Returns false in that case. */
function addPhrase(text, goal, daily) {
  const key = letters(text);
  const same = state.phrases.find((phrase) => letters(phrase.text) === key);
  if (!same) {
    state.phrases.push({ id: String(Date.now()), text, goal, daily, count: 0, day: dayOf(new Date()) });
    tally.setPhrases(state.phrases);
  }
  select(same?.id ?? state.phrases.at(-1).id);
  renderToday();
  return !same;
}

let edited = null; // the phrase in the form, when it is there to be changed
function editPhrase(phrase) {
  edited = phrase;
  if (phrase) $('adding').open = true;
  $('adding-title').textContent = phrase ? texts().edit : texts().add;
  $('save').textContent = phrase ? texts().save : texts().addButton;
  $('new-text').value = phrase?.text ?? '';
  $('new-goal').value = phrase?.goal ? digits(phrase.goal) : '';
  $('new-daily').checked = phrase?.daily ?? false;
  $('add-note').textContent = '';
  if (phrase) focusForm(); // when it was open already
}
const focusForm = () => $(edited ? 'new-goal' : 'new-text').focus();
$('adding').ontoggle = () => {
  if ($('adding').open) focusForm();
  else if (edited) editPhrase(null);
};

function removePhrase(phrase) {
  if (edited === phrase) editPhrase(null);
  const at = state.phrases.indexOf(phrase);
  const { activeId } = state;
  const change = (phrases, id) => {
    state.phrases = phrases;
    tally.setPhrases(state.phrases);
    select(id);
    renderToday();
  };
  change(state.phrases.filter((other) => other !== phrase), activeId === phrase.id ? state.phrases[at ? at - 1 : 1].id : activeId);
  tell(texts().removed, texts().undo, () => change(state.phrases.toSpliced(at, 0, phrase), activeId));
}

function adjust(by) {
  startDay();
  gain(state, active(), by, new Date());
  save();
  render();
}

$('plus').onclick = $('ring').onclick = () => adjust(1);
$('minus').onclick = () => adjust(-1);

$('reset').onclick = () => {
  const phrase = active();
  const { count } = phrase;
  // What is still being settled is already on screen, so it is cancelled out too.
  phrase.count = -(tally.preview(changing).added[phrase.id] ?? 0);
  save();
  render();
  tell(texts().wasReset, texts().undo, () => {
    phrase.count += count;
    save();
    render();
  });
};

$('listen').onclick = () => {
  if (listener.running) listener.stop();
  else listener.start(state.language);
};

$('language').onchange = (event) => {
  state.language = event.target.value;
  const wasRunning = listener.running;
  if (changing) settle([changing]);
  listener.cancel();
  save();
  render();
  if (wasRunning) listener.start(state.language);
};

$('add').onsubmit = (event) => {
  event.preventDefault();
  const text = $('new-text').value.trim().replace(/\s+/g, ' ');
  const note = $('add-note');
  if (!letters(text)) {
    note.textContent = texts().needsLetters;
    return;
  }
  const goal = readNumber($('new-goal').value) || null;
  if (!goal && $('new-goal').value.trim()) {
    note.textContent = texts().needsNumber;
    return;
  }
  const daily = $('new-daily').checked;
  const wrongLetters = /^(ar|fa|ur)/.test(state.language) && !/\p{Script=Arabic}/u.test(text);
  if (!edited) {
    const isNew = addPhrase(text, goal, daily);
    event.target.reset();
    note.textContent = !isNew ? texts().alreadySelected : wrongLetters ? texts().wrongLetters : '';
  } else if (state.phrases.some((phrase) => phrase !== edited && letters(phrase.text) === letters(text))) {
    note.textContent = texts().already;
  } else {
    Object.assign(edited, { text, goal, daily, day: dayOf(new Date()) });
    tally.setPhrases(state.phrases);
    select(edited.id);
    renderToday();
    editPhrase(null);
    note.textContent = wrongLetters ? texts().wrongLetters : '';
  }
};

$('chime').onchange = (event) => {
  state.chime = event.target.checked;
  save();
  chime();
};

$('other-language').onclick = () => {
  state.ui = state.ui === 'ar' ? 'en' : 'ar';
  save();
  speakUi();
};

// ---- recommended today

const opened = new Map(); // groups opened or closed by hand, by title

function renderToday() {
  const { title, groups } = suggestionsFor(new Date(), state.hijriShift);
  const ui = state.ui;
  $('today-title').textContent = title[ui];
  let shown = 0;
  $('today').replaceChildren(...groups.map((group) => {
    const open = opened.get(group.title.ar) ?? shown < OPEN_PASSAGES;
    if (open) shown += group.passages.length;
    const details = make('details', { className: `group ${group.kind}`, open },
      make('summary', {},
        make('h3', { textContent: group.title[ui] }),
        make('span', { className: 'many', textContent: digits(group.passages.length) }),
        make('span', { className: 'why', textContent: group.reason[ui] })),
      ...group.passages.map(renderPassage));
    details.querySelector('summary').onclick = () => opened.set(group.title.ar, !details.open);
    return details;
  }));
}

const unfolded = new Set(); // quotes shown whole

function renderPassage({ quote, source, when, daily, say }) {
  const ui = state.ui;
  const rows = say.map(({ text, goal, note }) => {
    const mine = state.phrases.find((phrase) => letters(phrase.text) === letters(text));
    const many = goal ? texts().times(digits(goal), goal) : texts().noNumber;
    const add = make('button', {
      textContent: !mine ? texts().addIt : !goal || mine.goal === goal ? texts().showIt : texts().setGoal,
      className: mine ? 'mine' : '',
      onclick: () => {
        if (mine && goal) Object.assign(mine, { goal, daily, day: dayOf(new Date()) });
        addPhrase(text, goal, daily);
        if (!mine) tell(texts().wasAdded, texts().showIt, showCounter);
        else showCounter();
      },
    });
    add.setAttribute('aria-label', `${add.textContent}: ${text}`);
    return make('li', {},
      make('div', {},
        make('p', { className: 'dhikr', textContent: text, lang: 'ar', dir: 'rtl' }),
        make('p', { className: 'note', textContent: [many, when[ui], note?.[ui]].filter(Boolean).join(' · ') })),
      add);
  });

  const hadith = make('blockquote', {}, make('q', { textContent: quote.ar, lang: 'ar', dir: 'rtl' }));
  if (ui !== 'ar') hadith.append(make('p', { textContent: quote[ui] }));
  if (Math.max(quote.ar.length, ui === 'ar' ? 0 : quote[ui].length) > LONG_QUOTE) {
    const unfold = make('button', { className: 'unfold' });
    const show = (whole) => {
      hadith.classList.toggle('folded', !whole);
      unfold.textContent = whole ? texts().lessQuote : texts().wholeQuote;
      unfold.setAttribute('aria-expanded', whole);
    };
    unfold.onclick = () => {
      const whole = !unfolded.has(quote);
      unfolded[whole ? 'add' : 'delete'](quote);
      show(whole);
    };
    hadith.classList.add('long');
    hadith.append(unfold);
    show(unfolded.has(quote));
  }
  return make('article', {},
    make('ul', {}, ...rows),
    hadith,
    make('p', { className: 'source', textContent: texts().source(source[ui]) }));
}

$('hijri-shift').onchange = (event) => {
  state.hijriShift = Number(event.target.value);
  save();
  renderToday();
};

// ---- the language of the page, and the day

function speakUi() {
  document.documentElement.lang = state.ui;
  document.documentElement.dir = LANGUAGES[state.ui];
  document.title = texts().title;
  for (const element of document.querySelectorAll('[data-text]')) element.textContent = texts()[element.dataset.text];
  for (const element of document.querySelectorAll('[data-label]')) element.setAttribute('aria-label', texts()[element.dataset.label]);
  for (const element of document.querySelectorAll('[data-title]')) element.title = texts()[element.dataset.title];
  $('other-language').lang = state.ui === 'ar' ? 'en' : 'ar';
  $('heard').dataset.empty = texts().heardEmpty;
  editPhrase(null);
  $('new-goal').placeholder = digits(100);
  $('language').replaceChildren(...Object.entries(SPOKEN).map(([code, name]) => new Option(name[state.ui], code, false, code === state.language)));
  $('chime').checked = state.chime;
  $('toast').hidden = true;
  renderDay();
  renderStatus();
}

function renderDay() {
  $('hijri-shift').replaceChildren(...[1, 0, -1, -2, -3].map((shift) => new Option(
    texts().isToday(hijriText(hijri(new Date(), shift), false)[state.ui]), shift, false, shift === state.hijriShift)));
  renderToday();
  render();
}

/** Starts the daily counts over when a new day has begun. */
function startDay() {
  if (renew(state, new Date())) save();
}

// The page may stay open past midnight and past dawn.
let hour = new Date().getHours();
function checkDay() {
  if (document.hidden || new Date().getHours() === hour) return;
  hour = new Date().getHours();
  startDay();
  renderDay();
}
setInterval(checkDay, 30000);
document.addEventListener('visibilitychange', () => {
  checkDay();
  if (!document.hidden && listener.running) keepScreenOn(true);
});

// ---- start

startDay();
for (const phrase of state.phrases) if (phrase.goal && phrase.count >= phrase.goal) reached.add(phrase.id);
if (!supported) {
  $('listen').disabled = true;
  status = { name: 'unsupported', problem: true };
}
speakUi();
