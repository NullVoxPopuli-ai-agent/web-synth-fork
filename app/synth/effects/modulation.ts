import { DelayLine } from "../delay-line.ts";
import { OnePole } from "../filter.ts";
import {
  dryGain,
  type Effect,
  type EffectContext,
  effectRate,
  type Read,
  wetGain,
} from "./effect.ts";

const TWO_PI = 2 * Math.PI;

export class Chorus implements Effect {
  #lines: DelayLine[];
  #filters = [new OnePole(), new OnePole()];
  #phase = 0;
  #wet = [new Float32Array(128), new Float32Array(128)];

  constructor(sampleRate: number) {
    this.#lines = [new DelayLine(sampleRate * 0.08), new DelayLine(sampleRate * 0.08)];
  }

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate, bpm }: EffectContext,
  ) {
    const rate = effectRate(read("kParamRate"), read("kParamBeatSync") > 0.5, bpm);
    const depth = (read("kParamDepth") / 1000) * sampleRate * 0.5;
    const delays = [read("kParamDelay"), read("kParamDelay2")].map(
      (ms) => (ms / 1000) * sampleRate + 2,
    );
    const feedback = (read("kParamFeedback") / 100) * 0.95;
    const mix = read("kParamWet") / 100;
    const g = Math.tan(Math.PI * Math.min(0.48, read("kParamFilt") / sampleRate));

    [left, right].forEach((samples, channel) => {
      const line = this.#lines[channel]!;
      const wet = this.#wet[channel]!;
      let phase = this.#phase + channel * 0.25;

      for (let i = 0; i < size; i++) {
        phase += rate / sampleRate;

        // two voices per side, at opposite places in the wave
        const a = line.read(delays[0]! + depth * (1 + Math.sin(TWO_PI * phase)));
        const b = line.read(delays[1]! + depth * (1 + Math.sin(TWO_PI * (phase + 0.5))));
        const echo = (a + b) * 0.7;

        line.write(samples[i]! + echo * feedback * 0.7);
        wet[i] = echo;
      }

      const filter = this.#filters[channel]!;

      if (read("kParamFiltMode") > 0.5) filter.high(wet, size, 0, g);
      else filter.low(wet, size, 0, g);

      for (let i = 0; i < size; i++) {
        samples[i] = samples[i]! * dryGain(mix) + wet[i]! * wetGain(mix);
      }
    });

    this.#phase = (this.#phase + (rate * size) / sampleRate) % 1;
  }
}

export class Flanger implements Effect {
  #lines: DelayLine[];
  #phase = 0;

  constructor(sampleRate: number) {
    this.#lines = [new DelayLine(sampleRate * 0.02), new DelayLine(sampleRate * 0.02)];
  }

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate, bpm }: EffectContext,
  ) {
    const rate = effectRate(read("kParamRate"), read("kParamBeatSync") > 0.5, bpm);
    const depth = read("kParamDepth") / 100;
    const feedback = (read("kParamFeedback") / 100) * 0.95;
    const mix = read("kParamWet") / 100;
    const width = read("kParamWidth") / 360;

    [left, right].forEach((samples, channel) => {
      const line = this.#lines[channel]!;
      let phase = this.#phase + channel * width;

      for (let i = 0; i < size; i++) {
        phase += rate / sampleRate;

        const wave = 0.5 - 0.5 * Math.cos(TWO_PI * phase);
        const echo = line.read((0.0005 + 0.008 * depth * wave) * sampleRate + 1);

        line.write(samples[i]! + echo * feedback);
        samples[i] = samples[i]! * dryGain(mix * 0.7) + echo * wetGain(mix);
      }
    });

    this.#phase = (this.#phase + (rate * size) / sampleRate) % 1;
  }
}

const MAX_POLES = 18;

export class Phaser implements Effect {
  #state = [new Float64Array(MAX_POLES), new Float64Array(MAX_POLES)];
  #last = [0, 0];
  #phase = 0;

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate, bpm }: EffectContext,
  ) {
    const rate = effectRate(read("kParamRate"), read("kParamBeatSync") > 0.5, bpm);
    const depth = (read("kParamDepth") / 100) * 3;
    const center = read("kParamFreq");
    const feedback = (read("kParamFeedback") / 100) * 0.93;
    const poles = Math.min(MAX_POLES, Math.max(1, Math.round(read("kParamNumPoles"))));
    const width = read("kParamWidth") / 360;
    // spreads the notches out
    const spread = 1 + read("kParamDepth2") * 0.35;
    const mix = read("kParamWet") / 100;

    [left, right].forEach((samples, channel) => {
      const state = this.#state[channel]!;
      const wave = Math.sin(TWO_PI * (this.#phase + channel * width));
      const hz = center * 2 ** (wave * depth);
      let last = this.#last[channel]!;

      for (let i = 0; i < size; i++) {
        let y = samples[i]! + last * feedback;
        let at = hz;

        for (let pole = 0; pole < poles; pole++) {
          // close to tan for the low frequencies, where the notches are
          const g = Math.min(4, (Math.PI * at) / sampleRate);
          const v = ((y - state[pole]!) * g) / (1 + g);
          const low = v + state[pole]!;

          state[pole] = low + v;
          y = 2 * low - y;
          at *= spread;
        }

        last = y;
        samples[i] = samples[i]! * dryGain(mix * 0.7) + y * wetGain(mix);
      }

      this.#last[channel] = Number.isFinite(last) ? last : 0;
    });

    this.#phase = (this.#phase + (rate * size) / sampleRate) % 1;
  }
}

const HYPER_VOICES = 7;

/** Many copies that drift in pitch, and two short fixed delays that make it wide */
export class Hyper implements Effect {
  #lines: DelayLine[];
  #dimension: DelayLine[];
  #phases = new Float64Array(HYPER_VOICES * 2);

  constructor(sampleRate: number) {
    this.#lines = [new DelayLine(sampleRate * 0.05), new DelayLine(sampleRate * 0.05)];
    this.#dimension = [new DelayLine(sampleRate * 0.05), new DelayLine(sampleRate * 0.05)];
    this.#scatter();
  }

  #scatter() {
    for (let i = 0; i < this.#phases.length; i++) this.#phases[i] = Math.random();
  }

  retrigger() {
    for (let i = 0; i < this.#phases.length; i++) this.#phases[i] = i / this.#phases.length;
  }

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate }: EffectContext,
  ) {
    const voices = Math.min(HYPER_VOICES, Math.round(read("kParamUnison")));
    const detune = read("kParamDetune") / 100;
    const rate = 0.2 + (read("kParamRate") / 100) ** 2 * 6;
    const mix = voices > 0 ? read("kParamWet") / 100 : 0;
    const dimension = read("kParamDimEWet") / 100;
    const time = (0.003 + (read("kParamDimESize") / 100) * 0.025) * sampleRate;
    const step = rate / sampleRate;
    const depth = detune * 0.012 * sampleRate;
    const gain = wetGain(mix) / Math.sqrt(Math.max(1, voices));

    [left, right].forEach((samples, channel) => {
      const line = this.#lines[channel]!;

      for (let i = 0; i < size; i++) {
        const x = samples[i]!;
        let sum = 0;

        line.write(x);

        for (let voice = 0; voice < voices; voice++) {
          const at = voice * 2 + channel;
          let phase = this.#phases[at]! + step * (1 + voice * 0.11);

          if (phase >= 1) phase -= 1;
          this.#phases[at] = phase;
          // a triangle keeps the pitch of each copy steady, instead of wobbling
          sum += line.read(2 + depth * (1 - Math.abs(2 * phase - 1)));
        }

        samples[i] = x * dryGain(mix) + sum * gain;
      }
    });

    for (let i = 0; i < size; i++) {
      const l = left[i]!;
      const r = right[i]!;

      this.#dimension[0]!.write(l);
      this.#dimension[1]!.write(r);

      if (dimension > 0) {
        const a = this.#dimension[0]!.read(time);
        const b = this.#dimension[1]!.read(time * 1.37);

        left[i] = l + (a - b) * dimension * 0.6;
        right[i] = r + (b - a) * dimension * 0.6;
      }
    }
  }
}
