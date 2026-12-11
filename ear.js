// Runs beside the page, on the sound itself (an AudioWorklet). It remembers the last
// minute, cuts it into sentences, and plays any sentence on request into one of its
// outputs, from its first moment, even while it is still being said.
import { Segmenter } from './segmenter.js';

const MEMORY = 60; // seconds
const TAIL = 0.3; // silence after a sentence, so the speech service sees it has ended
const LEAST = 1; // of a sentence, for the rest of it to be worth another try
// The text comes this much after the sound it is for, so the rest starts this much before
// the last moment that brought new text. It is less than the shortest dhikr takes to say,
// or one could be heard twice. When no text came at all, there is nothing to hear twice.
const LATE = 0.5;
const LATE_AT_FIRST = 1.5;
const LEVEL_EVERY = 0.06;

registerProcessor('ear', class extends AudioWorkletProcessor {
  constructor() {
    super();
    this.segmenter = new Segmenter(sampleRate);
    this.memory = new Float32Array(MEMORY * sampleRate);
    this.written = 0;
    this.sentences = new Map();
    this.playing = []; // by output: { sentence, at, tail }
    this.peak = 0;
    this.untilLevel = 0;
    this.port.onmessage = ({ data }) => {
      if (data.play) {
        const sentence = this.sentences.get(data.play);
        if (sentence) this.playing[data.output] = { sentence, at: sentence.from, tail: 0 };
      }
      if (data.forget) {
        this.sentences.delete(data.forget);
        const output = this.playing.findIndex((one) => one?.sentence.id === data.forget);
        if (output >= 0) this.playing[output] = null;
      }
      if (data.understood) this.#understood(this.sentences.get(data.understood));
      if (data.split) this.#split(this.sentences.get(data.split));
      if (data.ended) {
        this.#rest(this.sentences.get(data.ended));
        this.port.postMessage({ ended: data.ended });
      }
      if (data.finish) this.#tell(this.segmenter.finish());
    };
  }

  #playing = (sentence) => this.playing.find((one) => one?.sentence === sentence);

  /** New text came for it: remember how far it was played by then. */
  #understood(sentence) {
    if (sentence) sentence.understood = this.#playing(sentence)?.at ?? sentence.to;
  }

  /** No new text comes though the voice goes on: the rest becomes another sentence. */
  #split(sentence) {
    const playing = sentence && this.#playing(sentence);
    if (!playing || sentence.rest) return;
    const from = this.#from(sentence, playing.at);
    if ((sentence.to ?? this.written) - from < LEAST * sampleRate) return;
    this.#open(sentence, from);
    sentence.to = from;
  }

  /**
   * Its session is over. If the text stopped well before the voice did, the rest is tried
   * again. If the voice still goes on, the session ended by itself, and there must be one.
   */
  #rest(sentence) {
    if (!sentence || sentence.rest) return;
    const { to, understood } = sentence;
    if (to === null) {
      this.#open(sentence, this.#from(sentence, this.written));
      sentence.to = this.written;
    } else if (understood && to - understood >= LEAST * sampleRate) {
      this.#open(sentence, this.#from(sentence));
    }
  }

  #from({ from, understood }, at) {
    const start = understood ? understood - LATE * sampleRate : at - LATE_AT_FIRST * sampleRate;
    return Math.round(Math.max(start, from + LATE * sampleRate)); // each try gets further
  }

  #open(sentence, from) {
    const id = this.segmenter.split(sentence.id, from);
    this.sentences.set(id, { id, from, to: sentence.to });
    sentence.rest = id;
    this.port.postMessage({ opened: id, after: sentence.id });
  }

  #tell(events) {
    for (const { opened, closed } of events) {
      if (opened) this.sentences.set(opened.id, opened);
      if (closed) Object.assign(this.sentences.get(closed.id) ?? {}, closed);
      this.port.postMessage({ opened: opened?.id, closed: closed?.id });
    }
  }

  process([[input]], outputs) {
    if (input) {
      for (const x of input) {
        this.memory[this.written++ % this.memory.length] = x;
        this.peak = Math.max(this.peak, Math.abs(x));
      }
      this.#tell(this.segmenter.push(input));
      this.untilLevel -= input.length / sampleRate;
      if (this.untilLevel <= 0) {
        this.port.postMessage({ level: this.peak });
        this.peak = 0;
        this.untilLevel = LEVEL_EVERY;
      }
    }

    outputs.forEach(([output], i) => {
      const playing = this.playing[i];
      if (!playing) return;
      const { sentence } = playing;
      const count = Math.min(output.length, (sentence.to ?? this.written) - playing.at);
      for (let k = 0; k < count; k++) output[k] = this.memory[playing.at++ % this.memory.length];
      if (sentence.to === null || count > 0) return;
      playing.tail += output.length / sampleRate;
      if (playing.tail >= TAIL) {
        this.playing[i] = null;
        this.port.postMessage({ played: sentence.id });
      }
    });
    return true;
  }
});
