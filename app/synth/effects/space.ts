import { DelayLine } from "../delay-line.ts";
import { fft } from "../fft.ts";
import { readSample, type Sample } from "../sample.ts";
import {
  dryGain,
  type Effect,
  type EffectContext,
  type EffectExtras,
  type Read,
  wetGain,
} from "./effect.ts";

const LINES = 8;

/** In milliseconds. They have no common factors, so the echoes never line up. */
const TIMES = [29.7, 37.1, 41.1, 43.7, 53.3, 61.7, 71.9, 83.1];
const DIFFUSION = [4.7, 3.6, 12.7, 9.3];

const TYPES = { plate: 0, hall: 1, vintage: 2, abyss: 3, space: 4 };

/** How long the reverb takes to fade by 60 dB. `size` is 0 to 1. */
function decayTime(type: number, size: number, decay: number) {
  switch (type) {
    case TYPES.plate:
      return Math.min(12, 0.2 + 38 * size ** 2.3);
    case TYPES.vintage:
      return 0.5 + 8.5 * size * size;
    case TYPES.abyss:
      return (
        (1.2 + 11 * size) * (0.2 + 0.8 * Math.min(1, decay / 30)) + Math.max(0, decay - 30) * 0.04
      );
    default:
      return Math.min(60, Math.max(3 + 4 * size ** 4, 3 * Math.exp((decay - 30) / 35)));
  }
}

export class Reverb implements Effect {
  #lines: DelayLine[];
  #diffusers: DelayLine[];
  #predelay: DelayLine;
  #low = new Float64Array(LINES);
  #cut = [0, 0, 0, 0];
  #phase = 0;
  #out = new Float64Array(LINES);

  constructor(sampleRate: number) {
    this.#lines = TIMES.map(() => new DelayLine(sampleRate * 0.3));
    this.#diffusers = [...DIFFUSION, ...DIFFUSION].map(() => new DelayLine(sampleRate * 0.03));
    this.#predelay = new DelayLine(sampleRate * 2.6);
  }

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate }: EffectContext,
  ) {
    const type = Math.round(read("kParamType"));
    const room = read("kParamSize") / 100;
    const seconds = decayTime(type, room, read("kParamDelay"));
    const scale = [0.55, 1.3, 0.8, 2, 2.6][type]! * (0.5 + room);
    const wobble = [0.3, 0.8, 1.2, 2, 1][type]! * 0.0002 * sampleRate;
    const spread = type === TYPES.vintage ? 0.3 + read("kParamVintageScaleB") / 250 : 0.65;
    const damp = 1 - (read("kParamFreqC") / 100) * 0.85;
    const highCut = 1 - Math.exp(-6 * (1 - read("kParamFreqB") / 100) ** 2 - 0.01);
    const lowCut = 0.0005 + (read("kParamFreq") / 100) ** 3 * 0.15;
    const width = read("kParamWidth") / 100;
    const mix = read("kParamWet") / 100;
    const wait = Math.max(1, read("kParamPreDelay") * sampleRate);
    const out = this.#out;
    const gains = TIMES.map((ms) => 10 ** ((-3 * ms * scale) / 1000 / seconds));
    const lengths = TIMES.map((ms) =>
      Math.min(sampleRate * 0.29, (ms * scale * sampleRate) / 1000),
    );

    for (let i = 0; i < size; i++) {
      const l = left[i]!;
      const r = right[i]!;

      this.#predelay.write((l + r) * 0.5);

      const input = this.#predelay.read(wait);
      const inL = this.#diffuse(input + (l - r) * 0.25, 0, spread, sampleRate);
      const inR = this.#diffuse(input - (l - r) * 0.25, 4, spread, sampleRate);
      let sum = 0;

      this.#phase += 0.7 / sampleRate;
      if (this.#phase >= 1) this.#phase -= 1;

      const wave = Math.sin(2 * Math.PI * this.#phase) * wobble;

      for (let n = 0; n < LINES; n++) {
        const echo = this.#lines[n]!.read(lengths[n]! + (n % 2 ? wave : -wave) + wobble);

        this.#low[n]! += (echo - this.#low[n]!) * damp;
        out[n] = this.#low[n]! * gains[n]!;
        sum += out[n]!;
      }

      sum *= 2 / LINES;

      for (let n = 0; n < LINES; n++) {
        this.#lines[n]!.write((n % 2 ? inR : inL) * 0.5 + out[n]! - sum);
      }

      const wetL = this.#tone(out[0]! + out[2]! - out[4]! + out[6]!, 0, lowCut, highCut);
      const wetR = this.#tone(out[1]! + out[3]! - out[5]! + out[7]!, 1, lowCut, highCut);
      const mid = (wetL + wetR) * 0.5;
      const side = (wetL - wetR) * 0.5 * width;

      left[i] = l * dryGain(mix) + (mid + side) * wetGain(mix);
      right[i] = r * dryGain(mix) + (mid - side) * wetGain(mix);
    }
  }

  #diffuse(input: number, first: number, spread: number, sampleRate: number) {
    let x = input;

    for (let n = 0; n < DIFFUSION.length; n++) {
      const line = this.#diffusers[first + n]!;
      const echo = line.read((DIFFUSION[n]! * (first ? 1.07 : 1) * sampleRate) / 1000);
      const fed = x + echo * spread;

      line.write(fed);
      x = echo - fed * spread;
    }

    return x;
  }

  #tone(x: number, channel: number, lowCut: number, highCut: number) {
    this.#cut[channel]! += (x - this.#cut[channel]!) * highCut;
    this.#cut[channel + 2]! += (this.#cut[channel]! - this.#cut[channel + 2]!) * lowCut;

    return this.#cut[channel]! - this.#cut[channel + 2]!;
  }
}

const PART = 512;
const FFT_SIZE = PART * 2;
const LONGEST = 10;

/** Gives the sound the echo of a recorded room */
export class Convolution implements Effect {
  #key = "";
  /** The spectrum of each part of the recording, left and right */
  #parts: { re: Float32Array; im: Float32Array }[][] = [[], []];
  #history: { re: Float32Array; im: Float32Array }[][] = [[], []];
  #input = [new Float32Array(FFT_SIZE), new Float32Array(FFT_SIZE)];
  #output = [new Float32Array(PART), new Float32Array(PART)];
  #at = 0;
  #newest = 0;
  #predelay: DelayLine[];
  #re = new Float32Array(FFT_SIZE);
  #im = new Float32Array(FFT_SIZE);
  #sumRe = new Float32Array(FFT_SIZE);
  #sumIm = new Float32Array(FFT_SIZE);

  constructor(sampleRate: number) {
    this.#predelay = [new DelayLine(sampleRate * 1.1), new DelayLine(sampleRate * 1.1)];
  }

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate }: EffectContext,
    { impulse }: EffectExtras,
  ) {
    if (!impulse) return;

    this.#prepare(impulse, read, sampleRate);

    const mix = read("kParamWet") / 100;
    const gain = 10 ** (read("kParamIpTrim") / 20) * wetGain(mix);
    const wait = Math.max(1, read("kParamPredelay") * sampleRate);

    for (let i = 0; i < size; i++) {
      [left, right].forEach((samples, channel) => {
        const x = samples[i]!;

        this.#predelay[channel]!.write(x);
        this.#input[channel]![PART + this.#at] = this.#predelay[channel]!.read(wait);
        samples[i] = x * dryGain(mix) + this.#output[channel]![this.#at]! * gain;
      });

      if (++this.#at === PART) {
        this.#at = 0;
        this.#transform();
      }
    }
  }

  #prepare(impulse: Sample, read: Read, sampleRate: number) {
    const size = read("kParamSize") / 100;
    const attack = read("kParamAttack");
    const decay = read("kParamDecay");
    const damping = read("kParamDamping") / 100;
    const tone = read("kParamTone") / 100;
    // rounded, because each change makes a new recording and that is a lot of work
    const key = [
      impulse.left.length,
      ...[size, attack, decay, damping, tone].map((x) => x.toFixed(2)),
    ].join();

    if (key === this.#key) return;
    this.#key = key;

    const step = impulse.sampleRate / sampleRate / size;
    const length = Math.min(sampleRate * LONGEST, Math.floor(impulse.left.length / step));
    const count = Math.max(1, Math.ceil(length / PART));
    const channels = [impulse.left, impulse.right].map((source) => {
      const shaped = new Float32Array(count * PART);
      let low = 0;

      for (let i = 0; i < length; i++) {
        const time = i / sampleRate;
        const fade =
          Math.min(1, attack > 0 ? time / attack : 1) *
          Math.exp((-6.9 * time) / Math.max(0.01, decay));
        const x =
          readSample(source, i * step) *
          (decay >= 40 ? Math.min(1, attack > 0 ? time / attack : 1) : fade);
        const dark = Math.min(1, damping * time * 2 + Math.max(0, -tone)) * 0.95;

        low += (x - low) * (1 - dark);
        shaped[i] = tone > 0 ? low - low * tone * 0.5 + (x - low) * tone : low;
      }

      return shaped;
    });

    // the same loudness for each recording
    let energy = 0;

    for (const channel of channels) for (const x of channel) energy += x * x;

    const scale = 1 / Math.sqrt(energy / 2 + 1e-9);

    channels.forEach((shaped, channel) => {
      this.#parts[channel] = Array.from({ length: count }, (_, part) => {
        const re = new Float32Array(FFT_SIZE);
        const im = new Float32Array(FFT_SIZE);

        for (let i = 0; i < PART; i++) re[i] = shaped[part * PART + i]! * scale;
        fft(FFT_SIZE).forward(re, im);

        return { re, im };
      });

      if (this.#history[channel]!.length !== count) {
        this.#newest = 0;
        this.#history[channel] = Array.from({ length: count }, () => ({
          re: new Float32Array(FFT_SIZE),
          im: new Float32Array(FFT_SIZE),
        }));
      }
    });
  }

  #transform() {
    const count = this.#parts[0]!.length;

    this.#newest = (this.#newest + 1) % count;

    for (let channel = 0; channel < 2; channel++) {
      const input = this.#input[channel]!;
      const newest = this.#history[channel]![this.#newest]!;
      const sumRe = this.#sumRe;
      const sumIm = this.#sumIm;

      this.#re.set(input);
      this.#im.fill(0);
      fft(FFT_SIZE).forward(this.#re, this.#im);
      newest.re.set(this.#re);
      newest.im.set(this.#im);
      input.copyWithin(0, PART);
      sumRe.fill(0);
      sumIm.fill(0);

      for (let part = 0; part < count; part++) {
        const a = this.#history[channel]![(this.#newest - part + count) % count]!;
        const b = this.#parts[channel]![part]!;

        // the second half of the spectrum mirrors the first, so only half of the work is needed
        for (let i = 0; i <= PART; i++) {
          sumRe[i]! += a.re[i]! * b.re[i]! - a.im[i]! * b.im[i]!;
          sumIm[i]! += a.re[i]! * b.im[i]! + a.im[i]! * b.re[i]!;
        }
      }

      for (let i = 1; i < PART; i++) {
        sumRe[FFT_SIZE - i] = sumRe[i]!;
        sumIm[FFT_SIZE - i] = -sumIm[i]!;
      }

      fft(FFT_SIZE).inverse(sumRe, sumIm);
      this.#output[channel]!.set(sumRe.subarray(PART));
    }
  }
}
