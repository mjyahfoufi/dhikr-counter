import { Listener, supported } from './listener.js';
import { Tally, letters } from './matcher.js';
import { dayOf, gain, monthOf, renew, saidInMonth, setMonth, week } from './counts.js';
import { IKHLAS, MONTHS, MONTH_GOALS, USUAL_SHIFT, hijri, hijriText, suggestionsFor } from './suggestions.js';
import { LANGUAGES, TEXTS, number, readNumber } from './texts.js';

const $ = (id) => document.getElementById(id);
const STORE = 'dhikr-counter';
const BEADS_WITHOUT_GOAL = 33;
const MOST_BEADS = 100;
const HEARD_WORDS = 30; // the most words shown of what was heard
const CLEAR_AFTER = 20000; // and how long they stay once nothing more is said, in ms
const TOAST_FOR = 8000; // ms
const MUTED_AFTER = 6000; // ms without the faintest sound, which even a quiet room has

const FIRST_PHRASES = [
  { id: 'salawat', text: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ', goal: 100, per: 'day', count: 0 },
  { id: 'tahlil', text: 'لَا إِلَهَ إِلَّا اللَّهُ', goal: 100, per: 'day', count: 0 },
];

const FIRST_VERSE = letters('قل هو الله أحد');

const ICONS = {
  edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5h4l10-10-4-4-10 10z M13 7l4 4"/></svg>',
  add: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.5v13M5.5 12h13"/></svg>',
};

const state = load();
const tally = new Tally(state.phrases);
let changing = ''; // words the engine has not settled yet
let heardTotal = 0; // counted since the page opened, to react only to real increases
let heardBefore = 0;
let status = { name: 'stopped', problem: false };

function load() {
  const defaults = { ui: 'ar', hijriShift: USUAL_SHIFT, chime: true, days: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved?.phrases?.length) {
      const monthGoals = new Set(MONTH_GOALS.map(letters));
      for (const phrase of saved.phrases) {
        // Saved before the vowel signs were added.
        const same = FIRST_PHRASES.find(({ text }) => letters(text) === letters(phrase.text));
        if (same) phrase.text = same.text;
        // Saved when only the first verse of the surah was listened for.
        if (letters(phrase.text) === FIRST_VERSE) phrase.text = IKHLAS;
        // Saved when only some counts started over each day. Now all do, and a goal is for a
        // day or for the month. A count kept so far is kept until the next day begins.
        phrase.per ??= phrase.daily === false && monthGoals.has(letters(phrase.text)) ? 'month' : 'day';
        delete phrase.daily;
        phrase.day ??= dayOf(new Date());
      }
      delete saved.language; // it was a choice once; the dhikr are Arabic
      return { ...defaults, ...saved };
    }
  } catch { /* unreadable: start again */ }
  return { ...defaults, activeId: 'salawat', phrases: structuredClone(FIRST_PHRASES) };
}

function save() {
  localStorage.setItem(STORE, JSON.stringify(state));
}

const active = () => state.phrases.find((phrase) => phrase.id === state.activeId) ?? state.phrases[0];

/**
 * A phrase's count today and in this Hijri month, and whether its goal, for a day or for the
 * month, is reached. `added` is what was heard but is not settled yet.
 */
function figuresOf(phrase, added = {}) {
  const more = added[phrase.id] ?? 0;
  const today = Math.max(0, phrase.count + more);
  const month = saidInMonth(state, new Date(), state.hijriShift, phrase.id) + more;
  const toward = phrase.per === 'month' ? month : today;
  return { today, month, toward, done: Boolean(phrase.goal) && toward >= phrase.goal };
}
const monthName = () => MONTHS[monthOf(new Date(), state.hijriShift).month - 1][state.ui];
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

// Listening needs the internet, because the speech service is Google's. All else works
// without it, from the copy the service worker keeps.
const offline = () => !navigator.onLine;
let pressedOffline = false; // listening was asked for without the internet: say it louder

function renderStatus() {
  const { running } = listener;
  if (!offline()) pressedOffline = false;
  const shown = !running && status.name === 'stopped' && offline() ? { name: 'noInternet', problem: pressedOffline } : status;
  $('listen').lastElementChild.textContent = running ? texts().stop : texts().start;
  $('listen').setAttribute('aria-pressed', running);
  $('listen').setAttribute('aria-disabled', !running && offline());
  document.body.classList.toggle('listening', running);
  $('status').textContent = texts()[shown.name];
  $('status').classList.toggle('problem', shown.problem);
}
addEventListener('online', renderStatus);
addEventListener('offline', renderStatus);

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
  const figures = new Map(state.phrases.map((phrase) => [phrase.id, figuresOf(phrase, added)]));
  const of = (phrase) => figures.get(phrase.id);

  // The big counter follows whatever was said last.
  const heardNow = heardTotal + changingCount;
  const isNew = heardNow > heardBefore;
  heardBefore = heardNow;
  if (isNew && last) state.activeId = last;

  const phrase = active();
  const { today, month, done } = of(phrase);
  if (isNew) navigator.vibrate?.(30);
  announceGoals(of);

  // The counter is today's. A goal for the month is told under it, and only the month's count
  // goes towards it.
  const byMonth = phrase.per === 'month';
  $('phrase').textContent = phrase.text;
  $('phrase').classList.toggle('long', letters(phrase.text).length > 60);
  $('count').textContent = digits(today);
  $('goal').textContent = !phrase.goal ? ''
    : byMonth && done ? texts().monthGoalReached(digits(phrase.goal))
    : byMonth ? texts().monthGoal(digits(month), digits(phrase.goal))
    : done ? texts().goalReached(digits(phrase.goal))
    : texts().ofGoal(digits(phrase.goal));
  $('ring').classList.toggle('done', done);
  $('minus').disabled = today === 0;
  $('reset').disabled = today === 0;

  renderBeads(byMonth ? null : phrase.goal, today);
  renderSwitch(of);
  renderHeard(words);
  renderPhrases(of, added);
}

function announceGoals(of) {
  for (const phrase of state.phrases) {
    const { done } = of(phrase);
    if (done && !reached.has(phrase.id)) {
      navigator.vibrate?.([80, 60, 80]);
      chime();
    }
    reached[done ? 'add' : 'delete'](phrase.id);
  }
}

// With a goal, the full string is the goal. Without one, it goes round every 33.
function renderBeads(goal, count) {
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

/** The dhikr as chips above the counter, to change between them with one tap. */
let switchedTo = ''; // the chip last brought into sight
function renderSwitch(of) {
  const box = $('switch');
  const ids = state.phrases.map(({ id, text }) => id + text).join('\n');
  if (box.dataset.ids !== ids) {
    box.dataset.ids = ids;
    const add = make('button', { className: 'chip add', innerHTML: ICONS.add, title: texts().add, onclick: () => openEditor(null) });
    add.setAttribute('aria-label', texts().add);
    box.replaceChildren(...state.phrases.map((phrase) => make('button', { className: 'chip', onclick: () => select(phrase.id) },
      make('bdi', { textContent: phrase.text }), make('b'))), add);
  }
  state.phrases.forEach((phrase, i) => {
    const chip = box.children[i];
    const { today, done } = of(phrase);
    chip.classList.toggle('done', done);
    chip.lastElementChild.textContent = digits(today);
    chip.setAttribute('aria-pressed', phrase === active());
  });
  if (switchedTo !== active().id) revealChip();
}

/** Scrolls the chip of the dhikr being counted into sight, once the counter can be seen. */
function revealChip() {
  const chip = $('switch').querySelector('[aria-pressed="true"]');
  if (!chip?.checkVisibility()) return;
  switchedTo = active().id;
  const box = $('switch');
  const { left, right } = chip.getBoundingClientRect();
  const edge = box.getBoundingClientRect();
  const pad = parseFloat(getComputedStyle(box).paddingInlineStart);
  if (left < edge.left + pad) box.scrollBy({ left: left - edge.left - pad });
  else if (right > edge.right - pad) box.scrollBy({ left: right - edge.right + pad });
}

let openCard = null; // the phrase whose days are shown

/** Your dhikr, each with today's count, the month's, and its last seven days when tapped. */
function renderPhrases(of, added) {
  const focused = document.activeElement?.closest('#phrases button')?.dataset.key;
  const month = monthName();
  const items = state.phrases.map((phrase) => {
    const { today, month: inMonth, toward, done } = of(phrase);
    const goal = phrase.goal ? ` / ${digits(phrase.goal)}` : '';
    const byMonth = phrase.per === 'month';
    const open = openCard === phrase.id;
    const pick = make('button', { className: 'pick', onclick: () => { openCard = open ? null : phrase.id; render(); } },
      make('bdi', { textContent: phrase.text }),
      make('span', { className: 'chevron' }),
      make('span', { className: 'figures' },
        make('span', { className: !byMonth && phrase.goal ? (done ? 'goal done' : 'goal') : '', textContent: texts().today(digits(today) + (byMonth ? '' : goal)) }),
        make('span', { className: byMonth && phrase.goal ? (done ? 'goal done' : 'goal') : '', textContent: texts().inMonth(month, digits(inMonth) + (byMonth ? goal : '')) })),
      phrase.goal ? make('span', { className: 'progress' }, make('i', { style: `--done: ${Math.min(100, (toward / phrase.goal) * 100)}%` })) : null);
    pick.setAttribute('aria-expanded', open);
    pick.dataset.key = `pick ${phrase.id}`;
    const item = make('li', { className: [phrase === active() ? 'active' : '', open ? 'open' : ''].join(' ') }, pick);
    if (open) {
      const count = make('button', { className: 'primary small', textContent: texts().countIt, onclick: () => { select(phrase.id); go('counter'); } });
      const edit = make('button', { className: 'small', onclick: () => openEditor(phrase) });
      edit.innerHTML = ICONS.edit;
      edit.append(texts().edit);
      count.dataset.key = `count ${phrase.id}`;
      edit.dataset.key = `edit ${phrase.id}`;
      item.append(make('div', { className: 'more' },
        make('h3', { textContent: texts().week }),
        renderDays(phrase.id, added[phrase.id] ?? 0),
        make('div', { className: 'buttons' }, count, edit)));
    }
    return item;
  });
  $('phrases').replaceChildren(...items);
  if (focused) $('phrases').querySelector(`[data-key="${CSS.escape(focused)}"]`)?.focus();
}

/** One dhikr's last seven days, as bars. */
function renderDays(id, more) {
  const name = new Intl.DateTimeFormat(state.ui, { weekday: 'short' });
  const days = week(state, new Date(), id).map(({ date, total }, i) => ({ date, all: total + (i === 6 ? more : 0) }));
  const most = Math.max(1, ...days.map(({ all }) => all));
  return make('ol', { className: 'days' }, ...days.map(({ date, all }) => {
    // Before dawn it is still the day before, and its name should say so.
    const [year, month, day] = dayOf(date).split('-');
    return make('li', { className: all ? '' : 'none' },
      make('b', { textContent: digits(all) }),
      make('i', { style: `--part: ${all / most}` }),
      make('span', { textContent: name.format(new Date(year, month - 1, day)) }));
  }));
}

// ---- the views: the counter, your dhikr, and what is recommended today

const VIEWS = ['counter', 'mine', 'today'];
const wide = matchMedia('(min-width: 56rem)'); // where the counter stays in sight beside the others
const viewOfAddress = () => (VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'counter');
const counterInSight = () => wide.matches || document.body.dataset.view === 'counter';

function showView(view) {
  const from = document.body.dataset.view;
  document.body.dataset.view = view;
  const current = wide.matches && view === 'counter' ? 'mine' : view;
  for (const button of document.querySelectorAll('[data-go]')) {
    if (button.dataset.go === current) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  if (view !== from) {
    scrollTo({ top: 0, behavior: 'instant' });
    // What was unfolded is folded again, so each view opens tidy.
    if (opened.size || openCard || unfolded.size) {
      opened.clear();
      unfolded.clear();
      openCard = null;
      renderToday();
      render();
    }
  }
  revealChip();
}

/** Opens a view. On a phone, Back from any other view comes back to the counter. */
let stepped = false; // whether this page put the counter one step back in the history
function go(view) {
  const from = document.body.dataset.view;
  if (view === from || (view === 'counter' && wide.matches)) {
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  } else if (view === 'counter' && stepped) {
    history.back(); // and the page shows the counter when it is back
  } else {
    const address = view === 'counter' ? location.pathname + location.search : `#${view}`;
    stepped ||= from === 'counter' && !wide.matches;
    if (from === 'counter' && !wide.matches) history.pushState({ view }, '', address);
    else history.replaceState(null, '', address);
    showView(view);
  }
}

for (const button of document.querySelectorAll('[data-go]')) button.onclick = () => go(button.dataset.go);
addEventListener('popstate', () => {
  stepped = false;
  showView(viewOfAddress());
});
wide.onchange = () => showView(document.body.dataset.view);

const showCounter = () => go('counter');

// ---- actions

/** Says what was done, maybe with a button to take it back or go on from it. */
let closing;
function tell(text, action = '', onclick = null) {
  const toast = $('toast');
  const close = () => { toast.hidden = true; };
  clearTimeout(closing);
  closing = setTimeout(close, TOAST_FOR);
  toast.firstElementChild.textContent = text;
  toast.lastElementChild.textContent = action;
  toast.lastElementChild.onclick = () => {
    clearTimeout(closing);
    onclick?.();
    close();
  };
  toast.hidden = false;
}

function select(id) {
  state.activeId = id;
  save();
  render();
}

/** Adds a phrase, or selects it if it is already there. Returns false in that case. */
function addPhrase(text, goal, per) {
  const key = letters(text);
  const same = state.phrases.find((phrase) => letters(phrase.text) === key);
  if (!same) {
    state.phrases.push({ id: String(Date.now()), text, goal, per, count: 0, day: dayOf(new Date()) });
    tally.setPhrases(state.phrases);
  }
  select(same?.id ?? state.phrases.at(-1).id);
  renderToday();
  return !same;
}

// One form, to add a dhikr or to change one.
let edited = null; // the phrase in the form, when it is there to be changed
function openEditor(phrase) {
  edited = phrase;
  $('adding-title').textContent = phrase ? texts().edit : texts().add;
  $('save').textContent = phrase ? texts().save : texts().addButton;
  $('new-text').value = phrase?.text ?? '';
  $('new-goal').value = phrase?.goal ? digits(phrase.goal) : '';
  $('add').elements.per.value = phrase?.per ?? 'day';
  // A dhikr already counted can have its month's count set right, or started again from 0.
  $('month-field').hidden = !phrase;
  $('month-field').querySelector('label').textContent = texts().monthCount(monthName());
  $('month-count').value = phrase ? digits(figuresOf(phrase).month) : '';
  $('add-note').textContent = '';
  $('remove').hidden = !phrase || state.phrases.length < 2;
  $('editor').showModal();
  // A new one is typed at once. A change may be only the goal, so no keyboard comes up by itself.
  $(phrase ? 'adding-title' : 'new-text').focus();
}
$('adding-title').tabIndex = -1;
$('editor').onclose = () => { edited = null; };
$('cancel').onclick = () => $('editor').close();
$('month-zero').onclick = () => {
  $('month-count').value = digits(0);
  $('month-count').focus();
};
$('add-open').onclick = () => openEditor(null);
$('remove').onclick = () => {
  const phrase = edited;
  $('editor').close();
  removePhrase(phrase);
};

// A tap outside a form closes it, where the browser does not do that itself.
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

function removePhrase(phrase) {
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
  const phrase = active();
  const now = new Date();
  gain(state, phrase, by, now);
  // Taken off a month that was set to 0 by hand: it stays at 0, and owes nothing of what is
  // said next.
  if (by < 0 && !saidInMonth(state, now, state.hijriShift, phrase.id)) setMonth(state, now, state.hijriShift, phrase.id, 0);
  save();
  render();
}

$('ring').onclick = () => adjust(1);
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
  else if (offline()) {
    pressedOffline = true;
    renderStatus(); // it says why it cannot
  }
  else listener.start();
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
  const per = $('add').elements.per.value;
  const monthText = $('month-count').value.trim();
  if (edited && monthText && !/[0-9\u0660-\u0669\u06f0-\u06f9]/.test(monthText)) {
    note.textContent = texts().monthNeedsNumber;
    return;
  }
  const wrongLetters = !/\p{Script=Arabic}/u.test(text);
  if (!edited) {
    const isNew = addPhrase(text, goal, per);
    $('editor').close();
    if (wrongLetters) tell(texts().wrongLetters);
    else if (!isNew) tell(texts().alreadySelected, ...(counterInSight() ? [] : [texts().showIt, showCounter]));
    else tell(texts().wasAdded, ...(counterInSight() ? [] : [texts().showIt, showCounter]));
  } else if (state.phrases.some((phrase) => phrase !== edited && letters(phrase.text) === letters(text))) {
    note.textContent = texts().already;
  } else {
    const phrase = edited;
    Object.assign(phrase, { text, goal, per });
    // An empty count is a month started again from 0.
    const month = monthText ? readNumber(monthText) : 0;
    const fixesBefore = state.monthFix;
    const changedMonth = month !== figuresOf(phrase).month;
    if (changedMonth) setMonth(state, new Date(), state.hijriShift, phrase.id, month);
    tally.setPhrases(state.phrases);
    select(phrase.id);
    renderToday();
    $('editor').close();
    if (wrongLetters) tell(texts().wrongLetters);
    else if (changedMonth) {
      tell(texts().monthWasSet(monthName(), digits(month)), texts().undo, () => {
        state.monthFix = fixesBefore;
        save();
        render();
      });
    }
  }
};

$('open-settings').onclick = () => {
  $('settings').showModal();
  $('settings').querySelector('h2').focus(); // not the first choice, which would look picked
};
$('settings').querySelector('h2').tabIndex = -1;
$('close-settings').onclick = () => $('settings').close();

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

const opened = new Map(); // groups opened by hand, by title, until the view changes

function renderToday() {
  const { title, groups } = suggestionsFor(new Date(), state.hijriShift);
  const ui = state.ui;
  $('today-title').textContent = title[ui];
  $('passages').replaceChildren(...groups.map((group) => {
    const open = opened.get(group.title.ar) ?? false;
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

const unfolded = new Set(); // passages whose hadith is shown, until the view changes
let panels = 0; // to tie each button to the text it shows

function renderPassage(passage) {
  const { quote, source, told, when, per, say } = passage;
  const ui = state.ui;
  const rows = say.map(({ text, goal, note }) => {
    const mine = state.phrases.find((phrase) => letters(phrase.text) === letters(text));
    const many = goal ? texts().times(digits(goal), goal) : texts().noNumber;
    const add = make('button', {
      textContent: !mine ? texts().addIt : !goal || (mine.goal === goal && mine.per === per) ? texts().showIt : texts().setGoal,
      className: mine ? 'mine' : '',
      onclick: () => {
        if (mine && goal) Object.assign(mine, { goal, per });
        addPhrase(text, goal, per);
        if (!mine) tell(texts().wasAdded, ...(counterInSight() ? [] : [texts().showIt, showCounter]));
        else showCounter();
      },
    });
    add.setAttribute('aria-label', `${add.textContent}: ${text}`);
    return make('li', {},
      make('div', {},
        make('p', { className: 'dhikr', textContent: text, lang: 'ar', dir: 'rtl' }),
        make('p', { className: 'note' },
          make('span', { className: 'times', textContent: many }),
          ' ', [when[ui], note?.[ui]].filter(Boolean).join(' · '))),
      add);
  });

  // The whole passage, who it is narrated from and where the book took it from, on demand.
  const hadith = told.kind === 'hadith';
  const panel = make('div', { className: 'hadith', id: `hadith-${++panels}` },
    make('blockquote', {},
      make('q', { textContent: quote.ar, lang: 'ar', dir: 'rtl' }),
      ui === 'ar' ? null : make('p', { textContent: quote[ui] })),
    make('p', { className: 'told', textContent: toldBy(told) }),
    told.from ? make('p', { className: 'told', textContent: texts().takenFrom(told.from[ui]) }) : null);
  const unfold = make('button', { type: 'button', className: 'unfold' });
  unfold.setAttribute('aria-controls', panel.id);
  const show = (open) => {
    panel.hidden = !open;
    unfold.setAttribute('aria-expanded', open);
    unfold.textContent = texts()[`${open ? 'hide' : 'show'}${hadith ? 'Hadith' : 'Text'}`];
  };
  unfold.onclick = () => {
    const open = !unfolded.has(passage);
    unfolded[open ? 'add' : 'delete'](passage);
    show(open);
  };
  show(unfolded.has(passage));

  return make('article', {},
    make('ul', {}, ...rows),
    make('div', { className: 'foot' },
      make('p', { className: 'source', textContent: texts().source(source[ui]) }),
      unfold),
    panel);
}

/** Who a passage is narrated from, or whose words it is. */
function toldBy({ kind, by }) {
  const ui = state.ui;
  if (kind === 'words') return texts().wordsOf(by[0][ui]);
  if (kind === 'deed') return texts().deed;
  return by.length ? texts().narrator(by.map((who) => who[ui])) : texts().noNarrator;
}

$('hijri-shift').onchange = (event) => {
  state.hijriShift = Number(event.target.value);
  save();
  renderToday();
  render(); // the month may be another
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
  $('switch').dataset.ids = ''; // drawn again, in the language
  $('new-goal').placeholder = digits(100);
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

/** Starts every count over when a new day has begun. */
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

showView(viewOfAddress());
startDay();
for (const phrase of state.phrases) if (figuresOf(phrase).done) reached.add(phrase.id);
if (!supported) {
  $('listen').disabled = true;
  status = { name: 'unsupported', problem: true };
}
speakUi();
navigator.serviceWorker?.register('sw.js').catch(() => { /* not over https: online only */ });
