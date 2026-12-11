// Turns the microphone into text, with the browser's speech recognition, through two
// callbacks: text that is settled, and text that may still change.
//
// One long recognition session does not work for this. After the first sentence, Chrome
// often hears the next ones and then returns nothing for them, which lost about half of
// the phrases said after other talk. So each sentence gets a session of its own. The
// sound is kept in memory meanwhile (ear.js), so nothing said between two is missed.
// Inside a sentence Chrome can also fall silent after the first few words. When the voice
// goes on and the text does not, the rest is given to a new session.

const Recognition = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;

export const supported = Boolean(Recognition);

// Browsers built on Chrome's engine (VS Code's own browser, Chromium, Brave) offer
// speech recognition but have no service behind it, and report a network error.
const brands = navigator.userAgentData?.brands?.map(({ brand }) => brand);
const NO_SERVICE = Boolean(brands) && !brands.some((brand) => /^(Google Chrome|Microsoft Edge)$/.test(brand));

const FATAL = {
  'not-allowed': 'blocked',
  'service-not-allowed': 'notHere',
  'audio-capture': 'noMicrophone',
  'language-not-supported': 'noLanguage',
};

const ALTERNATIVES = 5; // the engine's second or third guess is often the right one
const SESSIONS = 4; // sentences being recognised at the same moment
const ANSWER_WITHIN = 5000; // ms, once all of a sentence was played to it
const TRIES = 5; // for one sentence, when the service cannot be reached
// ms without new text while the voice goes on. New text normally comes every second.
const STUCK = 2000;
const STUCK_AT_FIRST = 4500; // the first words take longer
const SAME = 3; // letters; the same words may be written a little longer

/** The alternatives of the results that are settled, and the text of the others. */
function read(results) {
  const settled = [];
  let changing = '';
  for (const result of results) {
    if (result.isFinal) settled.push([...result].map(({ transcript }) => transcript));
    else changing += ` ${result[0].transcript}`;
  }
  return { settled, changing };
}

const asText = ({ settled, changing }) => [...settled.map(([text]) => text), changing].join(' ').trim();
const withoutSpaces = (text) => text.replace(/\s/g, '');
const lettersOf = (sentence) => withoutSpaces(asText(sentence)).length;

function recognition(language, continuous) {
  const session = new Recognition();
  session.lang = language;
  session.continuous = continuous;
  session.interimResults = true;
  session.maxAlternatives = ALTERNATIVES;
  return session;
}

const pause = (tries) => Math.min(500 * 2 ** tries, 15000);

/**
 * `onSettled(alternatives)`: something was said; the texts it may be, the likeliest first.
 * `onChanging(text)`: what is being said now, as far as it is understood.
 * `onState(name, problem)`: starting, listening, offline, finishing, stopped or error.
 * `onLevel(level)`: how loud it is, 0 to 1. Only where the browser allows it.
 */
export class Listener {
  #route = null;

  constructor(callbacks) {
    this.callbacks = { onLevel() {}, ...callbacks };
  }

  get running() {
    return Boolean(this.#route?.wanted);
  }

  start(language) {
    if (this.running) this.cancel();
    else this.#route?.leave(); // it may still be finishing what was said before the stop
    this.#route = takesATrack() ? new BySentence(this.callbacks) : new Plain(this.callbacks);
    this.callbacks.onState('starting');
    this.#route.start(language);
  }

  /** Stop. What was already said still arrives. */
  stop() {
    if (!this.running) return;
    this.#route.stop();
    this.callbacks.onState(this.#route.finishing ? 'finishing' : 'stopped');
  }

  /** Stop now and drop whatever has not arrived yet. */
  cancel() {
    if (!this.#route) return;
    this.#route.cancel();
    this.#route = null;
    this.callbacks.onState('stopped');
  }
}

/** Whether recognition can be given a sound other than the microphone's own. */
let tracks;
const takesATrack = () => (tracks ??= tryATrack());
function tryATrack() {
  if (/Android/i.test(navigator.userAgent)) return false; // there the system listens, not the browser
  if (!globalThis.AudioWorkletNode || !navigator.mediaDevices) return false;
  const context = new AudioContext();
  const [track] = context.createMediaStreamDestination().stream.getAudioTracks();
  track.stop();
  context.close();
  const session = new Recognition();
  try {
    session.start(track); // an ended track is refused, but only by a browser that looks at it
  } catch {
    return true;
  }
  session.abort();
  return false;
}

class BySentence {
  wanted = true;
  #sentences = []; // in the order they were said
  #free = [...Array(SESSIONS).keys()]; // outputs of the ear nobody is listening to
  #stream;
  #context;
  #ear;
  #tracks;

  constructor(callbacks) {
    Object.assign(this, callbacks);
  }

  async start(language) {
    this.language = language;
    // Asked for now, while the click that started this still counts as one.
    this.#context = new AudioContext();
    try {
      this.#stream = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      await this.#context.audioWorklet.addModule(new URL('./ear.js', import.meta.url));
    } catch (error) {
      if (this.wanted) this.#fail(error.name === 'NotFoundError' ? 'noMicrophone' : error.name === 'NotAllowedError' ? 'blocked' : 'noSound');
      else this.#close();
      return;
    }
    if (!this.wanted) return this.#close();

    this.#ear = new AudioWorkletNode(this.#context, 'ear', {
      numberOfOutputs: SESSIONS,
      outputChannelCount: Array(SESSIONS).fill(1),
      channelCount: 1,
      channelCountMode: 'explicit',
    });
    this.#tracks = this.#free.map((i) => {
      const destination = this.#context.createMediaStreamDestination();
      this.#ear.connect(destination, i);
      return destination.stream.getAudioTracks()[0];
    });
    this.#ear.port.onmessage = ({ data }) => this.#onEar(data);
    this.#context.createMediaStreamSource(this.#stream).connect(this.#ear);
    this.#stream.getAudioTracks()[0].onended = () => {
      if (this.wanted) this.#fail('noMicrophone');
    };
    this.onState('listening');
  }

  stop() {
    this.wanted = false;
    this.#ear?.port.postMessage({ finish: true });
    this.#stream?.getTracks().forEach((track) => track.stop());
    this.onLevel(0);
    this.#flush();
  }

  get finishing() {
    return this.#sentences.length > 0;
  }

  /** Another one listens now: only the words still to come matter. */
  leave() {
    this.onState = this.onChanging = this.onLevel = () => {};
  }

  cancel() {
    this.wanted = false;
    if (this.#ear) this.#ear.port.onmessage = null;
    for (const sentence of this.#sentences) {
      clearTimeout(sentence.timer);
      clearTimeout(sentence.stuck);
      sentence.session?.abort();
    }
    this.#sentences = [];
    this.onLevel(0);
    this.#close();
  }

  #fail(problem) {
    this.cancel();
    this.onState('error', problem);
  }

  #close() {
    this.#stream?.getTracks().forEach((track) => track.stop());
    if (this.#context.state !== 'closed') this.#context.close();
  }

  #onEar({ opened, after, played, ended, level }) {
    if (level !== undefined && this.wanted) this.onLevel(level);
    if (opened) {
      const sentence = { id: opened, settled: [], changing: '', tries: 0, state: 'waiting' };
      const before = after ? this.#sentences.findIndex(({ id }) => id === after) : this.#sentences.length - 1;
      if (after) {
        const cut = this.#sentences[before];
        cut.hasRest = true;
        if (cut.changing) cut.kept = { ...cut };
      }
      this.#sentences.splice(before + 1, 0, sentence);
      this.#next();
    }
    if (played) {
      const sentence = this.#sentences.find(({ id }) => id === played);
      if (!sentence?.session) return;
      clearTimeout(sentence.stuck);
      sentence.session.stop();
      sentence.timer = setTimeout(() => sentence.session?.abort(), ANSWER_WITHIN);
    }
    if (ended) {
      const sentence = this.#sentences.find(({ id }) => id === ended);
      if (!sentence) return;
      sentence.state = 'done';
      this.#ear.port.postMessage({ forget: ended });
      this.#flush();
      this.#next();
    }
  }

  #next() {
    for (const sentence of this.#sentences) {
      if (sentence.state !== 'waiting' || !this.#free.length) continue;
      this.#recognise(sentence, this.#free.shift());
    }
  }

  #recognise(sentence, output) {
    const session = recognition(this.language, true);
    Object.assign(sentence, { state: 'heard', session, settled: [], changing: '', problem: null });
    let left = false;

    const expectText = (within) => {
      clearTimeout(sentence.stuck);
      sentence.stuck = setTimeout(() => this.#ear.port.postMessage({ split: sentence.id }), within);
    };
    let before = '';

    session.onstart = () => {
      this.#ear.port.postMessage({ play: sentence.id, output });
      expectText(STUCK_AT_FIRST);
    };
    session.onresult = ({ results }) => {
      Object.assign(sentence, read(results));
      this.#show();
      const now = withoutSpaces(asText(sentence));
      // Settling often rewrites the same words. Only more of them is something new.
      if (now === before || (!sentence.changing && now.length <= before.length)) return;
      before = now;
      this.#ear.port.postMessage({ understood: sentence.id });
      expectText(STUCK);
    };
    session.onerror = ({ error }) => { sentence.problem = error; };
    session.onend = () => {
      if (left) return;
      left = true;
      clearTimeout(sentence.timer);
      clearTimeout(sentence.stuck);
      sentence.session = null;
      this.#free.push(output);
      if (this.#sentences.includes(sentence)) this.#answered(sentence);
    };
    session.start(this.#tracks[output]);
  }

  #answered(sentence) {
    const { problem } = sentence;
    const nothing = !sentence.changing.trim() && !sentence.settled.some(([text]) => text.trim());
    if (FATAL[problem]) return this.#fail(FATAL[problem]);
    if (problem === 'network' && NO_SERVICE) return this.#fail('noService');
    if (problem === 'network') {
      sentence.tries++;
      if (this.wanted) this.onState('offline', sentence.tries < 3 ? 'offline' : 'stillOffline');
      if (sentence.tries < TRIES) {
        sentence.state = 'resting';
        setTimeout(() => {
          sentence.state = 'waiting';
          this.#next();
        }, pause(sentence.tries));
        return;
      }
    } else if (!nothing && this.wanted) {
      this.onState('listening');
    }
    sentence.state = 'ended';
    this.#ear.port.postMessage({ ended: sentence.id }); // it may have a rest to hear
  }

  /** Passes on the sentences that are finished, in the order they were said. */
  #flush() {
    while (this.#sentences[0]?.state === 'done') {
      const sentence = this.#sentences.shift();
      const { kept, hasRest } = sentence;
      // The rest of a sentence is heard again as one of its own. So what came for it after
      // all does not count here, nor does a guess that goes on longer than the first one.
      const { settled, changing } = kept && lettersOf(sentence) > lettersOf(kept) + SAME ? kept : sentence;
      for (const alternatives of settled) {
        const most = withoutSpaces(alternatives[0]).length + SAME;
        this.onSettled(hasRest ? alternatives.filter((text) => withoutSpaces(text).length <= most) : alternatives);
      }
      // The session may end without settling its last words. They were said.
      if (changing.trim()) this.onSettled([changing]);
    }
    this.#show();
    if (this.wanted || this.#sentences.length) return;
    this.#close();
    this.onState('stopped');
  }

  #show() {
    this.onChanging(this.#sentences.map(asText).join(' ').trim());
  }
}

/** For browsers that only listen to the microphone themselves: one sentence after another. */
class Plain {
  wanted = true;
  #session;
  #tries = 0;

  constructor(callbacks) {
    Object.assign(this, callbacks);
  }

  start(language) {
    this.language = language;
    this.#open();
  }

  stop() {
    this.wanted = false;
    this.#session?.stop();
  }

  leave() {
    this.onState = this.onChanging = () => {};
  }

  cancel() {
    this.wanted = false;
    const session = this.#session;
    this.#session = null;
    session?.abort();
  }

  #open() {
    const session = recognition(this.language, false);
    this.#session = session;
    let heard = { settled: [], changing: '' };
    const isCurrent = () => this.#session === session;

    session.onstart = () => {
      if (this.wanted && isCurrent()) this.onState('listening');
    };
    session.onresult = ({ results }) => {
      if (!isCurrent()) return;
      this.#tries = 0;
      heard = read(results);
      this.onChanging(asText(heard));
    };
    session.onerror = ({ error }) => {
      if (!isCurrent()) return;
      const fatal = error === 'network' && NO_SERVICE ? 'noService' : FATAL[error];
      if (fatal) {
        this.wanted = false;
        this.onState('error', fatal);
      } else if (error === 'network') {
        this.#tries++;
        if (this.wanted) this.onState('offline', this.#tries < 3 ? 'offline' : 'stillOffline');
      }
      // 'no-speech' and 'aborted' are only silence: `onend` follows and reopens it.
    };
    session.onend = () => {
      if (!isCurrent()) return;
      for (const alternatives of heard.settled) this.onSettled(alternatives);
      if (heard.changing.trim()) this.onSettled([heard.changing]);
      this.onChanging('');
      if (!this.wanted) return;
      setTimeout(() => {
        if (this.wanted && isCurrent()) this.#open();
      }, this.#tries ? pause(this.#tries) : 0);
    };
    session.start();
  }
}
