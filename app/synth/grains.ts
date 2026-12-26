import { readSample, type Sample } from "./sample.ts";

const MAX_GRAINS = 64;
const TABLE = 256;

const table = (shape: (t: number) => number) =>
  Float32Array.from({ length: TABLE + 1 }, (_, i) => shape(i / TABLE));

const harris = (t: number) =>
  0.35875 -
  0.48829 * Math.cos(2 * Math.PI * t) +
  0.14128 * Math.cos(4 * Math.PI * t) -
  0.01168 * Math.cos(6 * Math.PI * t);

/** The order is the order of the options of `kParamWindowShape` */
const WINDOWS: ((t: number, amount: number) => number)[] = [
  (t) => 0.5 - 0.5 * Math.cos(2 * Math.PI * t),
  (t, amount) => {
    const edge = Math.max(0.01, 0.5 * (1 - amount));
    const near = Math.min(t, 1 - t);

    return near >= edge ? 1 : 0.5 - 0.5 * Math.cos((Math.PI * near) / edge);
  },
  (t) => 1 - Math.abs(2 * t - 1),
  (t, amount) => Math.min(1, t * 50) * Math.exp(-t * (2 + amount * 8)) * (1 - t),
  harris,
  (t, amount) => Math.exp(-0.5 * ((t - 0.5) / (0.25 - amount * 0.18)) ** 2),
];

/** Each window for a few amounts, because a grain reads it for every sample */
const AMOUNTS = 8;
const TABLES = WINDOWS.map((shape) =>
  Array.from({ length: AMOUNTS + 1 }, (_, i) => table((t) => shape(t, i / AMOUNTS))),
);

export interface GrainSettings {
  /** Grains per second */
  density: number;
  /** In seconds */
  length: number;
  window: number;
  windowAmount: number;
  /** -1 to 1 */
  skew: number;
  randomPan: number;
  randomLength: number;
  randomDirection: number;
  randomOffset: number;
  /** In semitones */
  randomPitch: number;
  randomGain: number;
  randomSkew: number;
  randomWindow: number;
  isRandomlyTimed: boolean;
}

/** Many short pieces of a sample, on top of each other */
export class Grains {
  #sampleRate: number;
  #count = 0;
  #next = 0;
  #voice = 0;

  #position = new Float64Array(MAX_GRAINS);
  #rate = new Float64Array(MAX_GRAINS);
  #age = new Float64Array(MAX_GRAINS);
  #length = new Float64Array(MAX_GRAINS);
  #left = new Float64Array(MAX_GRAINS);
  #right = new Float64Array(MAX_GRAINS);
  #power = new Float64Array(MAX_GRAINS);
  #window: Float32Array[] = Array.from({ length: MAX_GRAINS }, () => TABLES[0]![0]!);

  constructor(sampleRate: number) {
    this.#sampleRate = sampleRate;
  }

  start() {
    this.#count = 0;
    this.#next = 0;
    this.#voice = 0;
  }

  render(
    left: Float32Array,
    right: Float32Array,
    size: number,
    sample: Sample,
    position: number,
    rate: number,
    voices: number,
    ratios: Float64Array,
    lefts: Float64Array,
    rights: Float64Array,
    settings: GrainSettings,
  ) {
    const perSample = (settings.density * voices) / this.#sampleRate;

    this.#next -= perSample * size;

    while (this.#next <= 0) {
      const voice = this.#voice++ % voices;

      this.#spawn(sample, position, rate * ratios[voice]!, lefts[voice]!, rights[voice]!, settings);
      this.#next += settings.isRandomlyTimed ? -Math.log(1 - Math.random()) : 1;
      // a density of 0 never makes a grain, and this stops a burst after it
      if (perSample === 0) this.#next = 1;
    }

    // more grains at the same time would only get louder
    const overlap = Math.max(1, settings.density * settings.length * voices);
    const gain = 1 / Math.sqrt(overlap);

    for (let grain = this.#count - 1; grain >= 0; grain--) {
      this.#play(grain, left, right, size, sample, gain * Math.sqrt(voices));
      if (this.#age[grain]! >= 1) this.#remove(grain);
    }
  }

  #spawn(
    sample: Sample,
    position: number,
    rate: number,
    left: number,
    right: number,
    settings: GrainSettings,
  ) {
    if (this.#count === MAX_GRAINS) return;

    const grain = this.#count++;
    const around = (amount: number) => (Math.random() * 2 - 1) * amount;
    const length = Math.max(0.001, settings.length * (1 + around(settings.randomLength) * 0.95));
    const isReversed = Math.random() < settings.randomDirection * 0.5;
    const pan = around(settings.randomPan);
    const gain = 1 - Math.random() * settings.randomGain;
    const pitch = 2 ** (around(settings.randomPitch) / 12);
    const speed = rate * pitch * (isReversed ? -1 : 1);
    const samples = length * this.#sampleRate;
    const amount = Math.min(1, Math.max(0, settings.windowAmount + around(settings.randomWindow)));
    const skew = Math.min(1, Math.max(-1, settings.skew + around(settings.randomSkew)));

    this.#position[grain] =
      position +
      around(settings.randomOffset) * sample.left.length * 0.5 +
      (isReversed ? -speed * samples : 0);
    this.#rate[grain] = speed;
    this.#age[grain] = 0;
    this.#length[grain] = 1 / samples;
    this.#left[grain] = left * gain * Math.min(1, 1 - pan);
    this.#right[grain] = right * gain * Math.min(1, 1 + pan);
    this.#power[grain] = 2 ** (skew * 2);
    this.#window[grain] = (TABLES[settings.window] ?? TABLES[0]!)[Math.round(amount * AMOUNTS)]!;
  }

  #play(
    grain: number,
    left: Float32Array,
    right: Float32Array,
    size: number,
    sample: Sample,
    gain: number,
  ) {
    const window = this.#window[grain]!;
    const rate = this.#rate[grain]!;
    const step = this.#length[grain]!;
    const power = this.#power[grain]!;
    const leftGain = this.#left[grain]! * gain;
    const rightGain = this.#right[grain]! * gain;
    let position = this.#position[grain]!;
    let age = this.#age[grain]!;

    for (let i = 0; i < size && age < 1; i++) {
      const volume = window[Math.floor((power === 1 ? age : age ** power) * TABLE)]!;

      left[i]! += readSample(sample.left, position) * volume * leftGain;
      right[i]! += readSample(sample.right, position) * volume * rightGain;
      position += rate;
      age += step;
    }

    this.#position[grain] = position;
    this.#age[grain] = age;
  }

  #remove(grain: number) {
    const last = --this.#count;

    if (grain === last) return;

    for (const list of [
      this.#position,
      this.#rate,
      this.#age,
      this.#length,
      this.#left,
      this.#right,
      this.#power,
    ]) {
      list[grain] = list[last]!;
    }

    this.#window[grain] = this.#window[last]!;
  }
}
