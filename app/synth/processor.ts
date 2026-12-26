import { Morpher } from "./morph.ts";

import type { ToEngine } from "./patch.ts";

// the types of the audio thread are not part of TypeScript's "dom" types
declare const sampleRate: number;
declare const registerProcessor: (name: string, processor: unknown) => void;
declare class AudioWorkletProcessor {
  readonly port: MessagePort;
}

/** How often the screen gets a new look at the engine, in blocks of 128 samples */
const STATUS_EVERY = 12;

class SynthProcessor extends AudioWorkletProcessor {
  #engine = new Morpher(sampleRate);
  #blocks = 0;

  constructor() {
    super();
    this.port.onmessage = ({ data }: MessageEvent<ToEngine>) => this.#engine.handle(data);
  }

  process(_inputs: Float32Array[][], [output]: Float32Array[][]) {
    const [left, right] = output ?? [];

    if (left && right) this.#engine.process(left, right);

    if (++this.#blocks % STATUS_EVERY === 0) this.port.postMessage(this.#engine.status());

    return true;
  }
}

registerProcessor("web-synth", SynthProcessor);
