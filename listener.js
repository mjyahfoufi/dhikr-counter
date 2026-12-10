// Keeps the browser's speech recognition running and turns its results into
// two callbacks: text that is settled, and text that may still change.

const Recognition = globalThis.SpeechRecognition ?? globalThis.webkitSpeechRecognition;

export const supported = Boolean(Recognition);

// Chrome on Android repeats earlier text inside later results when asked to
// listen continuously, which would count twice. There, one result per session.
const ONE_AT_A_TIME = /Android/i.test(navigator.userAgent);

// Browsers built on Chrome's engine (VS Code's own browser, Chromium, Brave) offer
// speech recognition but have no service behind it, and report a network error.
const brands = navigator.userAgentData?.brands?.map(({ brand }) => brand);
const NO_SERVICE = Boolean(brands) && !brands.some((brand) => /^(Google Chrome|Microsoft Edge)$/.test(brand));

const FATAL = {
  'not-allowed': 'The microphone is blocked. Allow it for this page in the address bar, then try again.',
  'service-not-allowed': 'This browser does not allow speech recognition here. Try Google Chrome.',
  'audio-capture': 'No microphone was found.',
  'language-not-supported': 'The speech service does not know this language. Choose another one.',
};

export class Listener {
  #recognition = null;
  #wanted = false;
  #retry = 0;

  constructor({ onSettled, onChanging, onState }) {
    this.onSettled = onSettled;
    this.onChanging = onChanging;
    this.onState = onState;
  }

  get running() {
    return this.#wanted;
  }

  start(language) {
    this.#wanted = true;
    this.#retry = 0;
    this.onState('starting');
    this.#open(language);
  }

  stop() {
    if (!this.#wanted) return;
    this.#wanted = false;
    this.#recognition?.stop(); // what was already said still arrives, then `onend`
    this.onState('stopped');
  }

  /** Stop now and drop whatever has not arrived yet. */
  cancel() {
    const recognition = this.#recognition;
    if (recognition) {
      recognition.onstart = recognition.onresult = recognition.onerror = recognition.onend = null;
      recognition.abort();
    }
    this.#recognition = null;
    this.#wanted = false;
    this.onState('stopped');
  }

  #open(language) {
    const recognition = new Recognition();
    this.#recognition = recognition;
    recognition.lang = language;
    recognition.continuous = !ONE_AT_A_TIME;
    recognition.interimResults = true;

    let settled = 0; // results already passed on, so none is passed on twice
    let changing = '';

    recognition.onstart = () => {
      if (this.#wanted) this.onState('listening');
    };

    recognition.onresult = (event) => {
      this.#retry = 0;
      while (settled < event.results.length && event.results[settled].isFinal) {
        this.onSettled(event.results[settled++][0].transcript);
      }
      changing = '';
      for (let i = settled; i < event.results.length; i++) {
        changing += ` ${event.results[i][0].transcript}`;
      }
      this.onChanging(changing);
    };

    recognition.onerror = ({ error }) => {
      const fatal = error === 'network' && NO_SERVICE
        ? 'This browser has no speech service. Copy the address and open it in Google Chrome itself.'
        : FATAL[error];
      if (fatal) {
        this.#wanted = false;
        this.onState('error', fatal);
      } else if (error === 'network') {
        this.#retry++;
        if (this.#wanted) this.onState('offline', this.#retry < 3
          ? 'Cannot reach the speech service. Trying again.'
          : 'Still cannot reach the speech service. Check the internet connection, or try an Incognito window: a VPN or an extension may be blocking it.');
      }
      // 'no-speech' and 'aborted' are only silence: `onend` follows and reopens it.
    };

    recognition.onend = () => {
      // The browser may end a session without settling its last words. They were said.
      if (changing.trim()) this.onSettled(changing);
      changing = '';
      this.onChanging('');
      if (!this.#wanted || this.#recognition !== recognition) return;
      const wait = this.#retry ? Math.min(1000 * 2 ** this.#retry, 15000) : 0;
      setTimeout(() => {
        if (this.#wanted && this.#recognition === recognition) this.#open(language);
      }, wait);
    };

    recognition.start();
  }
}
