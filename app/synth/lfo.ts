import { type LfoShape, readShape, readShapePath } from "./lfo-shape.ts";

export const LFO_MODES = { retrig: 0, envelope: 1, free: 2 };
export const LFO_TYPES = { normal: 0, path: 1, lorenz: 2, rossler: 3, random: 4 };

export interface LfoSettings {
  mode: number;
  type: number;
  /** Cycles per second */
  rate: number;
  delay: number;
  rise: number;
  /** 0 to 1 */
  smooth: number;
  /** 0 to 1 */
  phase: number;
  /** 0 forward, 1 backward, 2 back and forth */
  direction: number;
  shape: LfoShape;
  /** What the point modulations move the points by */
  buses: ArrayLike<number>;
}

/**
 * The synced rate knob has 15 positions, from 32 bars to 1/512, each half as long as the one before.
 * The file stores the value that the knob has without sync.
 */
export function syncedRate(stored: number, bpm: number, isDotted: boolean, isTriplet: boolean) {
  const step = Math.round((Math.max(0, stored) / 100) ** 0.25 * 14);
  const beats = 4 * 2 ** (5 - step);
  const feel = isDotted ? 1.5 : isTriplet ? 2 / 3 : 1;

  return bpm / 60 / (beats * feel);
}

/** From which value of a synced knob on it is twice as long. The first is 1/8 of a beat. */
const LONGER = [1.32, 1.65, 1.95, 2.22, 2.55, 2.85, 3.05, 3.35, 3.65];

/** With sync, the rise and delay knobs go in steps of beats. The file stores the free seconds. */
export function syncedSeconds(stored: number, bpm: number) {
  if (stored <= 0) return 0;

  let beats = 1 / 8;

  for (const from of LONGER) if (stored >= from) beats *= 2;

  return (beats * 60) / bpm;
}

const SYNCED = ["32 bar", "16 bar", "8 bar", "4 bar", "2 bar", "1 bar"];

export function syncedRateLabel(stored: number) {
  const step = Math.round((Math.max(0, stored) / 100) ** 0.25 * 14);

  return SYNCED[step] ?? `1/${2 ** (step - 5)}`;
}

export class Lfo {
  value = 0;
  /** The second output, which only drawn paths and the chaos shapes have */
  second = 0;
  phase = 0;

  #age = 0;
  #isDone = false;
  #random = 0.5;
  #next = 0.5;
  #smoothed = 0;
  #smoothedSecond = 0;
  #isFresh = true;
  #first = 0;
  #firstSecond = 0;

  // the state of the chaos shapes
  #x = 0.1;
  #y = 0;
  #z = 20;

  start(phase: number) {
    this.phase = phase;
    this.#age = 0;
    this.#isDone = false;
    this.#isFresh = true;
    this.#random = Math.random();
    this.#next = Math.random();
    this.#x = Math.random() * 2 - 1;
    this.#y = Math.random() * 2 - 1;
    this.#z = 20;
  }

  advance(time: number, settings: LfoSettings) {
    if (this.#isFresh) {
      this.#first = this.#read(settings, false);
      this.#firstSecond = this.#read(settings, true);
    }

    this.#age += time;

    if (this.#age >= settings.delay) this.#move(settings.rate * time, settings);

    let raw = this.#read(settings, false);
    let second = this.#read(settings, true);

    if (settings.rise > 0) {
      const share = Math.min(1, Math.max(0, (this.#age - settings.delay) / settings.rise));

      // it starts as a flat line at the height of the first point
      raw = this.#first + (raw - this.#first) * share;
      second = this.#firstSecond + (second - this.#firstSecond) * share;
    }

    if (settings.smooth > 0 && !this.#isFresh) {
      const slowness = settings.smooth ** 2 * 0.5;
      const step = 1 - Math.exp(-time / slowness);

      this.#smoothed += (raw - this.#smoothed) * step;
      this.#smoothedSecond += (second - this.#smoothedSecond) * step;
    } else {
      this.#smoothed = raw;
      this.#smoothedSecond = second;
    }

    this.#isFresh = false;
    this.value = this.#smoothed;
    this.second = this.#smoothedSecond;

    return this.value;
  }

  #move(amount: number, settings: LfoSettings) {
    if (settings.type === LFO_TYPES.lorenz || settings.type === LFO_TYPES.rossler) {
      this.#chaos(amount, settings.type === LFO_TYPES.lorenz);

      return;
    }

    if (this.#isDone) return;
    this.phase += amount;
    if (this.phase < 1) return;

    this.#random = this.#next;
    this.#next = Math.random();

    if (settings.mode !== LFO_MODES.envelope) {
      this.phase %= 1;
    } else if (settings.shape.loopFrom < 1) {
      this.phase = settings.shape.loopFrom + ((this.phase - 1) % (1 - settings.shape.loopFrom));
    } else {
      this.phase = 1;
      this.#isDone = true;
    }
  }

  #chaos(amount: number, isLorenz: boolean) {
    // about one swing per cycle
    let left = Math.min(amount * (isLorenz ? 0.8 : 6), 2);
    const largest = isLorenz ? 0.01 : 0.05;

    while (left > 0) {
      const step = Math.min(left, largest);
      const x = this.#x;
      const y = this.#y;
      const z = this.#z;

      if (isLorenz) {
        this.#x += 10 * (y - x) * step;
        this.#y += (x * (28 - z) - y) * step;
        this.#z += (x * y - (8 / 3) * z) * step;
      } else {
        this.#x += (-y - z) * step;
        this.#y += (x + 0.2 * y) * step;
        this.#z += (0.2 + z * (x - 5.7)) * step;
      }

      left -= step;
    }

    if (!Number.isFinite(this.#x + this.#y + this.#z)) {
      this.#x = 0.1;
      this.#y = 0;
      this.#z = 0;
    }
  }

  #read({ type, shape, buses, phase, direction, mode }: LfoSettings, isSecond: boolean) {
    const place = isSecond ? this.#y : this.#x;

    if (type === LFO_TYPES.lorenz) return Math.min(1, Math.max(0, 0.5 + place / 50));
    if (type === LFO_TYPES.rossler) return Math.min(1, Math.max(0, 0.5 + place / 24));
    if (type === LFO_TYPES.random) return isSecond ? 0 : this.#random;
    if (type !== LFO_TYPES.path && isSecond) return 0;

    let at = mode === LFO_MODES.envelope ? this.phase : (this.phase + phase) % 1;

    if (direction === 1) at = 1 - at;
    if (direction === 2) at = at < 0.5 ? at * 2 : 2 - at * 2;

    return type === LFO_TYPES.path
      ? readShapePath(shape, at, buses, isSecond)
      : readShape(shape, at, buses);
  }
}
