// Cuts the sound from the microphone into sentences, wherever the voice pauses.
// No browser code in here, so it can be tested with plain Node.

const FRAME = 0.01; // everything below is in seconds
const BEFORE = 0.4; // kept from before the voice is noticed, so no first letter is lost
const AFTER = 0.3; // and after it stops
const VOICE = 0.05; // this much sound in a row is a voice and not a click
const PAUSE = 0.6; // a silence this long ends a sentence
// Speech that goes on without a real pause is cut too, because the speech service loses
// its way in long mixed ones. After LONG, shorter and shorter pauses will do, and at
// LIMIT it is cut at the quietest moment just before. Only just before: a sentence is
// played to the service while it is still being said, BEFORE seconds behind, and what
// was already played must not be in the next one too, or it is counted twice.
const LONG = 5;
const LIMIT = 14;
const SHORTEST_PAUSE = 0.08;
const LOOK_BACK = BEFORE;

// Loudness, in decibels over the background. The gap between the two is so that the
// end of a word, which is quieter than its start, still belongs to it.
const STARTS_AT = 9;
const GOES_ON_AT = 6;
const SILENCE = -62; // nothing under this is a voice, however quiet the room
const FLOOR_MEMORY = 5; // the background is the quietest it has been for this long

export class Segmenter {
  /** `sampleRate` of the sound that will come. Positions are counted in samples. */
  constructor(sampleRate) {
    this.rate = sampleRate;
    this.size = Math.round(sampleRate * FRAME);
    this.position = 0;
    this.sum = 0;
    this.filled = 0;
    this.bass = 0; // for taking away hum and rumble, which are loud but not a voice
    this.level = -100;
    this.recent = []; // { level, at } of the last LOOK_BACK seconds
    this.quietest = []; // the quietest level in each of the last half seconds
    this.frames = 0;
    this.voiced = 0; // of the sound itself, since `loudFrom`
    this.loudFrom = 0;
    this.silent = 0;
    this.open = null;
    this.id = 0;
    this.end = 0; // of the last sentence; none begins before it, or its last word is heard twice
  }

  /** Takes the next samples. Returns what happened: { opened } or { closed }, each { id, from, to }. */
  push(samples) {
    const events = [];
    for (const x of samples) {
      this.bass += (x - this.bass) * 0.02;
      const high = x - this.bass;
      this.sum += high * high;
      this.position++;
      if (++this.filled === this.size) {
        this.#frame(10 * Math.log10(this.sum / this.size + 1e-12), events);
        this.sum = this.filled = 0;
      }
    }
    return events;
  }

  /** Ends the sentence now, if there is one: the listening was stopped. */
  finish() {
    return this.open ? [this.#close(this.position)] : [];
  }

  /** The sentence `id` goes on as another one from `at`. Returns the new one's number. */
  split(id, at) {
    this.id++;
    if (this.open?.id === id) this.open = { id: this.id, from: at, to: null };
    return this.id;
  }

  #frame(level, events) {
    // Up at once, down slowly, so the gaps inside a word do not count as silence.
    this.level = Math.max(level, this.level - 1.2);
    this.recent.push({ level, at: this.position });
    if (this.recent.length > LOOK_BACK / FRAME) this.recent.shift();
    if (this.frames++ % Math.round(0.5 / FRAME) === 0) {
      this.quietest.push(this.level);
      if (this.quietest.length > FLOOR_MEMORY * 2) this.quietest.shift();
    }
    const last = this.quietest.length - 1;
    this.quietest[last] = Math.min(this.quietest[last], this.level);
    const floor = Math.max(Math.min(...this.quietest), SILENCE - STARTS_AT);

    const loud = this.level > floor + (this.open && !this.silent ? GOES_ON_AT : STARTS_AT);
    if (loud) {
      if (!this.voiced) this.loudFrom = this.position - this.size;
      // The level comes down slowly, so a click seems long. Its sound is not.
      if (level > floor + STARTS_AT) this.voiced += FRAME;
      this.silent = 0;
    } else {
      this.voiced = 0;
      this.silent += FRAME;
    }

    if (!this.open) {
      if (this.voiced >= VOICE) {
        const from = this.loudFrom - Math.round(BEFORE * this.rate);
        this.open = { id: ++this.id, from: Math.max(this.end, from), to: null };
        events.push({ opened: { ...this.open } });
      }
      return;
    }

    const length = (this.position - this.open.from) / this.rate;
    const late = Math.max(0, (length - LONG) / (LIMIT - LONG));
    if (this.silent >= PAUSE - late * (PAUSE - SHORTEST_PAUSE)) {
      const spare = Math.max(0, this.silent - AFTER);
      events.push(this.#close(this.position - Math.round(spare * this.rate)));
    } else if (length > LIMIT) {
      const { at } = this.recent.reduce((low, one) => (one.level <= low.level ? one : low));
      events.push(this.#close(at));
      this.open = { id: ++this.id, from: at, to: null };
      events.push({ opened: { ...this.open } });
    }
  }

  #close(to) {
    const closed = { ...this.open, to };
    this.open = null;
    this.voiced = 0;
    this.end = to;
    return { closed };
  }
}
