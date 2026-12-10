import { Listener, supported } from './listener.js';
import { Tally, letters } from './matcher.js';
import { USUAL_SHIFT, hijri, suggestionsFor } from './suggestions.js';

const $ = (id) => document.getElementById(id);
const STORE = 'dhikr-counter';
const BEADS_WITHOUT_GOAL = 33;
const MOST_BEADS = 100;
const HEARD_WORDS = 30; // the most words shown under "What it heard"
const CLEAR_AFTER = 20000; // and how long they stay once nothing more is said, in ms

const state = load();
const tally = new Tally(state.phrases);
let changing = ''; // words the engine has not settled yet
let heardTotal = 0; // counted since the page opened, to react only to real increases
let heardBefore = 0;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved?.phrases?.length) return { hijriShift: USUAL_SHIFT, ...saved };
  } catch { /* unreadable: start again */ }
  return {
    language: 'ar-LB',
    hijriShift: USUAL_SHIFT,
    activeId: 'salawat',
    phrases: [
      { id: 'salawat', text: 'اللهم صل على محمد وآل محمد', goal: 100, count: 0 },
      { id: 'tahlil', text: 'لا إله إلا الله', goal: 100, count: 0 },
    ],
  };
}

function save() {
  localStorage.setItem(STORE, JSON.stringify(state));
}

function active() {
  return state.phrases.find((phrase) => phrase.id === state.activeId) ?? state.phrases[0];
}

// ---- listening

const listener = new Listener({
  onSettled(text) {
    settle(text);
    render();
    clearLater();
  },
  onChanging(text) {
    changing = text;
    render();
    if (text) clearLater();
  },
  onState(name, message) {
    const listening = listener.running;
    $('listen').textContent = listening ? 'Stop listening' : 'Start listening';
    $('listen').setAttribute('aria-pressed', listening);
    $('status').textContent = message ?? {
      starting: 'Starting the microphone…',
      listening: 'Listening. Say the phrase.',
      stopped: '',
    }[name];
    $('status').classList.toggle('problem', Boolean(message));
    keepScreenOn(listening);
  },
});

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
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && listener.running) keepScreenOn(true);
});

function settle(text) {
  const { added, count, last } = tally.commit(text);
  for (const phrase of state.phrases) {
    if (added[phrase.id]) phrase.count = Math.max(0, phrase.count + added[phrase.id]);
  }
  heardTotal += count;
  if (heardTotal > heardBefore) state.activeId = last;
  changing = '';
  save();
}

// ---- drawing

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
  if (isNew) navigator.vibrate?.(count === phrase.goal ? [80, 60, 80] : 30);

  $('phrase').textContent = phrase.text;
  $('count').textContent = count.toLocaleString('en');
  $('goal').textContent = !phrase.goal ? ''
    : count >= phrase.goal ? `Goal of ${phrase.goal.toLocaleString('en')} reached`
    : `of ${phrase.goal.toLocaleString('en')}`;
  $('minus').disabled = count === 0;
  $('reset').disabled = count === 0;

  renderBeads(phrase, count);
  renderHeard(words);
  renderPhrases(countOf);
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
  const words = all.slice(from);

  const nodes = [];
  let mark = null;
  let hit;
  for (const word of words) {
    if (!word.hit) {
      mark = null;
      nodes.push(`${word.raw} `);
    } else if (mark && hit === word.hit) {
      mark.textContent += ` ${word.raw}`;
    } else {
      mark = document.createElement('mark');
      mark.textContent = word.raw;
      nodes.push(mark, ' ');
    }
    hit = word.hit;
  }
  const box = $('heard');
  box.replaceChildren(...nodes);
  box.scrollTop = box.scrollHeight;
}

function renderPhrases(countOf) {
  $('phrases').replaceChildren(...state.phrases.map((phrase) => {
    const isActive = phrase === active();
    const item = document.createElement('li');

    const pick = document.createElement('button');
    pick.className = 'pick';
    pick.setAttribute('aria-pressed', isActive);
    const text = document.createElement('bdi');
    text.textContent = phrase.text;
    const number = document.createElement('span');
    number.textContent = countOf(phrase).toLocaleString('en')
      + (phrase.goal ? ` / ${phrase.goal.toLocaleString('en')}` : '');
    pick.append(text, number);
    pick.onclick = () => select(phrase.id);
    item.append(pick);

    if (state.phrases.length > 1) {
      const remove = document.createElement('button');
      remove.className = 'remove';
      remove.textContent = '✕';
      remove.setAttribute('aria-label', `Remove ${phrase.text}`);
      remove.onclick = () => removePhrase(phrase);
      item.append(remove);
    }
    return item;
  }));
}

// ---- actions

function select(id) {
  state.activeId = id;
  save();
  render();
}

/** Adds a phrase, or selects it if it is already there. Returns false in that case. */
function addPhrase(text, goal) {
  const key = letters(text);
  const same = state.phrases.find((phrase) => letters(phrase.text) === key);
  if (!same) {
    state.phrases.push({ id: String(Date.now()), text, goal, count: 0 });
    tally.setPhrases(state.phrases);
  }
  select(same?.id ?? state.phrases.at(-1).id);
  renderToday();
  return !same;
}

function removePhrase(phrase) {
  if (phrase.count > 0 && !confirm(`Remove “${phrase.text}” and its count of ${phrase.count}?`)) return;
  state.phrases = state.phrases.filter((other) => other !== phrase);
  tally.setPhrases(state.phrases);
  select(active().id);
  renderToday();
}

function adjust(by) {
  active().count += by;
  save();
  render();
}

$('plus').onclick = () => adjust(1);
$('minus').onclick = () => adjust(-1);

$('reset').onclick = () => {
  if (!confirm(`Set the count back to 0? It is ${$('count').textContent} now.`)) return;
  // Words still being settled are already on screen, so they are cancelled out too.
  active().count = -(tally.preview(changing).added[active().id] ?? 0);
  save();
  render();
};

$('listen').onclick = () => {
  if (listener.running) listener.stop();
  else listener.start(state.language);
};

$('language').onchange = (event) => {
  state.language = event.target.value;
  const wasRunning = listener.running;
  if (changing) settle(changing);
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
    note.textContent = 'Write the phrase in letters.';
    return;
  }
  const isNew = addPhrase(text, Number($('new-goal').value) || null);
  event.target.reset();
  note.textContent = !isNew ? 'That phrase is already in the list. It is selected now.'
    : /^(ar|fa|ur)/.test(state.language) && !/\p{Script=Arabic}/u.test(text)
      ? 'This phrase is in Latin letters, but the language you chose is written in Arabic letters, so it will never match. Write it in Arabic letters or change the language below.'
      : '';
};

// ---- recommended today

function renderToday() {
  const now = new Date();
  const { title, groups } = suggestionsFor(now, state.hijriShift);
  for (const option of $('hijri-shift').options) {
    const { day, monthName } = hijri(now, Number(option.value));
    option.textContent = `Today is ${day} ${monthName}`;
  }
  $('today-title').textContent = title;
  $('today').replaceChildren(...groups.flatMap(({ kind, title: groupTitle, reason, items }) => {
    const heading = document.createElement('h3');
    heading.textContent = groupTitle;
    const why = document.createElement('p');
    why.className = `why ${kind}`;
    why.textContent = reason;
    const list = document.createElement('ul');
    list.append(...items.map((item) => {
      const row = document.createElement('li');
      const body = document.createElement('div');
      const text = document.createElement('p');
      text.className = 'dhikr';
      text.dir = 'auto';
      text.textContent = item.text;
      const detail = document.createElement('p');
      detail.className = 'note';
      detail.textContent = `${item.goal.toLocaleString('en')} times${item.when ? `. ${item.when}` : ''}. Source: ${item.source.replace(/\.$/, '')}.`;
      body.append(text, detail);
      const add = document.createElement('button');
      const mine = state.phrases.find((phrase) => letters(phrase.text) === letters(item.text));
      add.textContent = !mine ? 'Add' : mine.goal === item.goal ? 'Show' : 'Set goal';
      add.setAttribute('aria-label', `${add.textContent}: ${item.text}, ${item.goal} times`);
      add.onclick = () => {
        if (mine) mine.goal = item.goal;
        addPhrase(item.text, item.goal);
      };
      row.append(body, add);
      return row;
    }));
    return [heading, why, list];
  }));
}

$('hijri-shift').onchange = (event) => {
  state.hijriShift = Number(event.target.value);
  save();
  renderToday();
};

// The page may stay open past midnight.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) renderToday();
});

// ---- start

if (![...$('language').options].some((option) => option.value === state.language)) state.language = 'ar-LB';
$('language').value = state.language;
$('hijri-shift').value = state.hijriShift;
$('heard').dataset.empty = 'The words appear here, with each counted phrase marked.';
if (!supported) {
  $('listen').disabled = true;
  $('status').textContent = 'This browser cannot listen. Open this page in Google Chrome. The +1 and −1 buttons still work.';
  $('status').classList.add('problem');
}
render();
renderToday();
