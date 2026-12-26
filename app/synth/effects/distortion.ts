import { distort, DISTORTION_NAMES } from "../distortion.ts";
import { OnePole } from "../filter.ts";
import {
  dryGain,
  type Effect,
  type EffectContext,
  type EffectExtras,
  type Read,
  wetGain,
} from "./effect.ts";

const BEFORE = 1;
const AFTER = 2;

/** One filter that goes from low-pass over band-pass to high-pass */
class ToneFilter {
  #a = [0, 0];
  #b = [0, 0];

  process(
    samples: Float32Array,
    size: number,
    channel: number,
    g: number,
    k: number,
    type: number,
  ) {
    const scale = 1 / (1 + g * (g + k));
    const low = Math.max(0, 1 - type * 2);
    const high = Math.max(0, type * 2 - 1);
    const band = 1 - low - high;
    let a = this.#a[channel]!;
    let b = this.#b[channel]!;

    for (let i = 0; i < size; i++) {
      const x = samples[i]!;
      const v1 = (a + g * (x - b)) * scale;
      const v2 = b + g * v1;

      a = 2 * v1 - a;
      b = 2 * v2 - b;
      samples[i] = low * v2 + band * k * v1 + high * (x - k * v1 - v2);
    }

    this.#a[channel] = a;
    this.#b[channel] = b;
  }
}

export class Distortion implements Effect {
  #tone = new ToneFilter();
  #dc = new OnePole();
  #held = [0, 0];
  #count = [0, 0];
  #wet = new Float32Array(128);

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate }: EffectContext,
    { graphs }: EffectExtras,
  ) {
    const name = DISTORTION_NAMES[Math.round(read("kParamMode"))] ?? "Tube";
    const drive = read("kParamDrive") / 100;
    const place = Math.round(read("kParamPrePost"));
    const hz = 440 * 2 ** ((read("kParamFreq") * 128 - 69) / 12);
    const g = Math.tan(Math.PI * Math.min(0.48, hz / sampleRate));
    const k = Math.min(2, Math.max(0.05, read("kParamBW") / 2));
    const type = read("kParamLPHP") / 100;
    const stages = name === "Overdrive" ? Math.min(16, Math.round(read("kParamNumStages"))) : 1;
    const mix = read("kParamWet") / 100;
    const wet = this.#wet;

    [left, right].forEach((samples, channel) => {
      wet.set(samples.subarray(0, size));
      if (place === BEFORE) this.#tone.process(wet, size, channel, g, k, type);

      if (name === "Downsample") {
        this.#downsample(wet, size, channel, drive);
      } else {
        for (let stage = 0; stage < stages; stage++) {
          for (let i = 0; i < size; i++) wet[i] = distort(name, wet[i]!, drive, graphs?.[0]);
        }
      }

      // the uneven shapes add a constant offset
      this.#dc.high(wet, size, channel, (Math.PI * 8) / sampleRate);
      if (place === AFTER) this.#tone.process(wet, size, channel, g, k, type);

      for (let i = 0; i < size; i++) {
        samples[i] = samples[i]! * dryGain(mix) + wet[i]! * wetGain(mix);
      }
    });
  }

  #downsample(samples: Float32Array, size: number, channel: number, drive: number) {
    const every = 1 + drive * drive * 60;
    const steps = 2 ** (16 - drive * 11);

    for (let i = 0; i < size; i++) {
      if (++this.#count[channel]! >= every) {
        this.#count[channel]! -= every;
        this.#held[channel] = Math.round(samples[i]! * steps) / steps;
      }

      samples[i] = this.#held[channel]!;
    }
  }
}
