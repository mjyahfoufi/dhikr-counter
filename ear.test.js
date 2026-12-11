import test from 'node:test';
import assert from 'node:assert/strict';

// Stands in for what the browser gives an AudioWorklet.
const RATE = 16000;
let Ear;
globalThis.sampleRate = RATE;
globalThis.AudioWorkletProcessor = class {
  port = { sent: [], postMessage(data) { this.sent.push(data); } };
};
globalThis.registerProcessor = (_, processor) => { Ear = processor; };
await import('./ear.js');

const OUTPUTS = 4;
const BLOCK = 128;

/** An ear that can be fed a voice or silence. `heard[i]` is all that output i has played. */
function ear() {
  const processor = new Ear();
  const heard = Array.from({ length: OUTPUTS }, () => []);
  let clock = 0;
  return {
    heard,
    tell: (data) => processor.port.onmessage({ data }),
    /** The messages since the last call, without the loudness. */
    messages: () => processor.port.sent.splice(0).filter(({ level }) => level === undefined),
    feed(seconds, loudness) {
      for (let n = 0; n < (seconds * RATE) / BLOCK; n++) {
        const input = Float32Array.from({ length: BLOCK }, () => loudness * Math.sin(clock++ * 0.35) * (0.6 + 0.4 * Math.sin(clock / 900)));
        const outputs = Array.from({ length: OUTPUTS }, () => [new Float32Array(BLOCK)]);
        processor.process([[input]], outputs);
        outputs.forEach(([samples], i) => heard[i].push(...samples));
      }
    },
  };
}
const QUIET = 0.0002;
const opened = (messages) => messages.find((message) => message.opened);
const seconds = (samples) => samples.filter((x) => Math.abs(x) > 0.01).length / RATE;

/** An ear two seconds into a sentence that plays on `output`. */
function speaking(output) {
  const one = ear();
  one.feed(1, QUIET);
  one.feed(0.5, 0.3);
  const id = opened(one.messages()).opened;
  one.tell({ play: id, output });
  one.feed(1.5, 0.3);
  return { one, id };
}

test('a sentence is played whole, though it was asked for late', () => {
  const { one, id } = speaking(0);
  one.feed(2, QUIET);
  assert.ok(one.messages().some(({ played }) => played === id));
  const { one: prompt } = speaking(1);
  prompt.feed(2, QUIET);
  assert.ok(Math.abs(seconds(one.heard[0]) - seconds(prompt.heard[1])) < 0.01);
});

test('when the text stops and the voice goes on, the rest is another sentence, on any output', () => {
  for (let output = 0; output < OUTPUTS; output++) {
    const { one, id } = speaking(output);
    one.tell({ understood: id });
    one.feed(2, 0.3);
    one.tell({ split: id });
    const rest = opened(one.messages());
    assert.equal(rest?.after, id, `output ${output}`);
    const free = (output + 1) % OUTPUTS;
    one.tell({ play: rest.opened, output: free });
    one.feed(1, 0.3);
    one.feed(4, QUIET); // it is played from its start, so it ends later than it was said
    assert.deepEqual(one.messages().flatMap(({ played }) => played ?? []), [id, rest.opened]);
    assert.ok(seconds(one.heard[free]) > 2);
    one.tell({ split: id }); // only once
    assert.equal(opened(one.messages()), undefined);
  }
});

test('a text that stopped before its sentence did gets the rest tried again', () => {
  const { one, id } = speaking(2);
  one.tell({ understood: id });
  one.feed(1.6, 0.3);
  one.feed(2, QUIET);
  one.messages();
  one.tell({ ended: id });
  const [rest, ended] = one.messages();
  assert.equal(rest.after, id);
  assert.equal(ended.ended, id);
});

test('a text that came to the end of its sentence does not', () => {
  const { one, id } = speaking(2);
  one.feed(0.5, QUIET);
  one.tell({ understood: id });
  one.feed(2, QUIET);
  one.tell({ understood: id });
  one.messages();
  one.tell({ ended: id });
  assert.deepEqual(one.messages(), [{ ended: id }]);
});

test('a session that ends by itself in the middle is followed by another', () => {
  const { one, id } = speaking(3);
  one.tell({ ended: id });
  const rest = opened(one.messages());
  assert.equal(rest.after, id);
  one.tell({ forget: id });
  one.tell({ play: rest.opened, output: 0 });
  one.feed(1, 0.3);
  one.feed(4, QUIET);
  assert.ok(one.messages().some(({ played }) => played === rest.opened));
});

test('what is no longer known is not an error', () => {
  const { one, id } = speaking(0);
  one.tell({ forget: id });
  for (const name of ['play', 'understood', 'split', 'ended', 'forget']) one.tell({ [name]: id, output: 1 });
  assert.deepEqual(one.messages(), [{ ended: id }]);
});
