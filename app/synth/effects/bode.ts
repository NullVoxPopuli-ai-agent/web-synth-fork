import { DelayLine } from "../delay-line.ts";
import { dryGain, type Effect, type EffectContext, type Read, wetGain } from "./effect.ts";

/** Two rows of all-pass filters whose outputs are a quarter wave apart, at every frequency */
const ROW_A = [0.6923878, 0.9360654322959, 0.988229522686, 0.9987488452737];
const ROW_B = [0.4021921162426, 0.856171088242, 0.9722909545651, 0.9952884791278];

class QuarterWave {
  #x = new Float64Array(16);
  #y = new Float64Array(16);
  #last = 0;
  cos = 0;
  sin = 0;

  push(input: number) {
    this.sin = this.#row(input, ROW_B, 8);

    const a = this.#row(input, ROW_A, 0);

    this.cos = this.#last;
    this.#last = a;
  }

  #row(input: number, row: number[], start: number) {
    let x = input;

    for (let n = 0; n < 4; n++) {
      const at = start + n * 2;
      const c = row[n]! ** 2;
      const y = c * (x + this.#y[at + 1]!) - this.#x[at + 1]!;

      this.#x[at + 1] = this.#x[at]!;
      this.#x[at] = x;
      this.#y[at + 1] = this.#y[at]!;
      this.#y[at] = y;
      x = y;
    }

    return x;
  }
}

/** Moves all frequencies by the same number of Hz, which breaks up the harmonics */
export class Bode implements Effect {
  #waves = [new QuarterWave(), new QuarterWave()];
  #lines: DelayLine[];
  #blur = [0, 0].map(() => new DelayLine(4096));
  #phase = 0;
  #last = [0, 0];

  constructor(sampleRate: number) {
    this.#lines = [new DelayLine(sampleRate * 2.1), new DelayLine(sampleRate * 2.1)];
  }

  retrigger() {
    this.#phase = 0;
  }

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate }: EffectContext,
  ) {
    const step = ((read("kParamShift") / 100) * read("kParamRange")) / sampleRate;
    const feedback = (read("kParamFeedback") / 100) * 0.95;
    const time = read("kParamDelayTime") * sampleRate;
    const balance = read("kParamDelayBalance") / 100;
    const direction = read("kParamOutputMix") / 100;
    const width = read("kParamOutputWidth") / 100;
    const blur = (read("kParamBlur") / 100) * 0.75;
    const isMono = read("kParamMonoInput") > 0.5;
    const isSwapped = read("kParamSwapAB") > 0.5;
    const mix = read("kParamWet") / 100;
    const channels = [left, right];

    for (let i = 0; i < size; i++) {
      this.#phase = (this.#phase + step) % 1;

      const cos = Math.cos(2 * Math.PI * this.#phase);
      const sin = Math.sin(2 * Math.PI * this.#phase);
      const mono = (left[i]! + right[i]!) / 2;

      for (let channel = 0; channel < 2; channel++) {
        const samples = channels[channel]!;
        const x = isMono ? mono : samples[i]!;
        const wave = this.#waves[channel]!;
        const line = this.#lines[channel]!;
        const smear = this.#blur[channel]!;

        wave.push(x + Math.tanh(this.#last[channel]!) * feedback);

        const up = wave.cos * cos - wave.sin * sin;
        const down = wave.cos * cos + wave.sin * sin;
        const side = (channel ? -1 : 1) * (isSwapped ? -1 : 1);
        const pick = Math.min(1, Math.max(-1, direction * (1 - width) + side * width));
        const shifted = (up * (1 + pick) + down * (1 - pick)) / 2;
        const echo = smear.read(613 + channel * 97);
        const fed = shifted + echo * blur;

        smear.write(fed);
        line.write(blur > 0 ? echo - fed * blur : shifted);
        this.#last[channel] = line.read(1 + time * Math.min(1, 1 + balance * (channel ? 1 : -1)));
        samples[i] = samples[i]! * dryGain(mix) + this.#last[channel]! * wetGain(mix);
      }
    }
  }
}
