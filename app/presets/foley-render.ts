import { FRAME_SIZE } from "#synth/wavetable.ts";

/**
 * Sounds that are computed one sample at a time, the way that the real things make them, and then
 * cut into the waves of a wavetable.
 */

/** The key that plays a sound like it was computed, and the pitch of one wave of the table then */
export const NATURAL_KEY = 60;

const WAVE_KEY = 16;
const WAVE_HZ = 440 * 2 ** ((WAVE_KEY - 69) / 12);

/** How far down the oscillator has to go for that */
export const NATURAL_PITCH = WAVE_KEY - NATURAL_KEY;

/** Samples per second. A wave of the table is long enough for all that we can hear. */
export const RATE = WAVE_HZ * FRAME_SIZE;

export type Sound = Float32Array<ArrayBuffer>;
export type Random = (from?: number, to?: number) => number;

export const silence = (seconds: number): Sound => new Float32Array(Math.ceil(seconds * RATE));

/** The same numbers each time, so that a preset always sounds the same */
export function randomFrom(seed: number): Random {
  let state = seed * 0x9e3779b9;

  return (from = 0, to = 1) => {
    state = (state + 0x6d2b79f5) | 0;

    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);

    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;

    return from + (((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32) * (to - from);
  };
}

/** Mixes one sound into another, and can play it faster, which makes it higher too */
export function add(out: Sound, sound: Sound, seconds: number, gain = 1, speed = 1) {
  const from = Math.round(seconds * RATE);
  const length = Math.min(out.length - from, Math.floor((sound.length - 1) / speed));

  for (let i = 0; i < length; i++) {
    const at = i * speed;
    const index = Math.floor(at);
    const a = sound[index] ?? 0;
    const b = sound[index + 1] ?? 0;

    out[from + i]! += (a + (b - a) * (at - index)) * gain;
  }
}

/** Makes the end go on in the start, for a sound that is played in circles */
export function wrap(sound: Sound, seconds: number): Sound {
  const length = Math.round(seconds * RATE);
  const out = new Float32Array(length);

  for (const [i, value] of sound.entries()) out[i % length]! += value;

  return out;
}

export function loudest(sound: Sound) {
  let peak = 1e-9;

  for (const value of sound) peak = Math.max(peak, Math.abs(value));

  return peak;
}

export function normalize(sound: Sound, level = 1): Sound {
  const gain = level / loudest(sound);

  return sound.map((value) => value * gain);
}

interface Ring {
  /** 1 is the real thing, and 2 is half as large */
  pitch?: number;
  /** 1 is the real thing. A hand on it makes it shorter. */
  length?: number;
  /** Below 0 is a softer hit, which has less of the high overtones */
  brightness?: number;
}

/** Something hard that is hit once: all its overtones start together, and fade on their own */
export function ring(
  modes: string,
  random: Random,
  { pitch = 1, length = 1, brightness = 0 }: Ring = {},
): Sound {
  const overtones = modes
    .trim()
    .split(/\s+/)
    .map((word) => word.split(":").map(Number))
    .map(([hz = 0, level = 0, time = 0]) => ({
      hz: hz * pitch,
      level: (level / 99) * (hz / 3000) ** brightness,
      seconds: (time / 100) * length,
    }))
    .filter(({ hz }) => hz < RATE * 0.47);
  const out = silence(Math.max(...overtones.map(({ seconds }) => seconds)) * 1.05);

  for (const { hz, level, seconds } of overtones) {
    // a point that goes around, and closer to the middle: its height is the sound
    const decay = Math.exp(-6.908 / (seconds * RATE));
    const angle = (2 * Math.PI * hz) / RATE;
    const [cos, sin] = [Math.cos(angle) * decay, Math.sin(angle) * decay];
    const start = random(0, 2 * Math.PI);
    let x = Math.cos(start) * level;
    let y = Math.sin(start) * level;

    for (let i = 0; i < Math.min(out.length, seconds * RATE * 1.05); i++) {
      // the touch takes a moment too
      out[i]! += y * Math.min(1, i / 12);
      [x, y] = [x * cos - y * sin, x * sin + y * cos];
    }
  }

  return normalize(out);
}

/** Two hard things do not touch once. They bounce, faster and faster, and that is the clatter. */
export function chatter(
  hit: Sound,
  random: Random,
  { count = 8, gap = 0.011, speedUp = 0.94, fade = 0.82 },
): Sound {
  const out = silence(hit.length / RATE + count * gap * 1.4);
  let at = 0;
  let level = 1;
  let wait = gap;

  for (let i = 0; i < count; i++) {
    add(out, hit, at, level * random(0.7, 1), random(0.995, 1.005));
    at += wait * random(0.85, 1.15);
    wait *= speedUp;
    level *= fade;
  }

  return normalize(out);
}

/** A filter that rings at one pitch, and that can move */
export class Resonator {
  #a = 0;
  #b = 0;
  #gain = 0;
  #last = 0;
  #before = 0;
  #x = 0;
  #y = 0;

  tune(hz: number, width: number) {
    const radius = Math.exp((-Math.PI * width) / RATE);

    this.#a = 2 * radius * Math.cos((2 * Math.PI * hz) / RATE);
    this.#b = -radius * radius;
    this.#gain = (1 - radius * radius) / 2;
  }

  process(input: number) {
    const out = this.#gain * (input - this.#before) + this.#a * this.#last + this.#b * this.#y;

    this.#before = this.#x;
    this.#x = input;
    this.#y = this.#last;
    this.#last = out;

    return out;
  }
}

/** Reads points of [time from 0 to 1, height] with straight lines between them */
export function lineAt(points: [number, number][], time: number) {
  const next = points.findIndex(([at]) => at > time);

  if (next === -1) return points.at(-1)?.[1] ?? 0;
  if (next === 0) return points[0]?.[1] ?? 0;

  const [x0, y0] = points[next - 1]!;
  const [x1, y1] = points[next]!;

  return y0 + ((y1 - y0) * (time - x0)) / (x1 - x0);
}

/** The first five resonances of a throat, in Hz */
export type Throat = [number, number, number, number, number];

/** How loud the resonances are, and how wide. Most of a burp is between 1 and 2 kHz. */
const LEVELS = [0.55, 1, 0.7, 0.6, 0.7];
const WIDTHS = [190, 190, 300, 380, 600];

export interface Burp {
  seconds: number;
  /** The milliseconds between two pulses, over time */
  gaps: [time: number, ms: number][];
  loudness: [time: number, level: number][];
  mouth: [time: number, throat: Throat][];
  /** How uneven the pulses are, from 0 to 1 */
  mess?: number;
  /** How much air there is between the pulses */
  air?: number;
  /** Bubbles of spit per second */
  wetness?: number;
}

/**
 * Air pushes through a ring of muscle, which opens and slaps shut 30 to 120 times per second and
 * never twice in the same way. Each time, a burst of noise rings in the throat and the mouth.
 */
export function burp(
  { seconds, gaps, loudness, mouth, mess = 0.3, air = 0.1, wetness = 0 }: Burp,
  random: Random,
): Sound {
  const pushed = silence(seconds + 0.15);
  const throat = LEVELS.map(() => new Resonator());
  let at = 0.004;
  let drift = 1;

  while (at < seconds) {
    const time = at / seconds;

    // the muscle speeds up and slows down on its own, and now and then it flaps twice
    drift = 1 + (drift - 1) * 0.8 + random(-0.6, 0.6) * mess;

    const flap = random() < mess * 0.6 ? 0.5 : 1;
    const gap = (lineAt(gaps, time) / 1000) * drift * flap * random(1 - mess, 1 + mess);
    const level = lineAt(loudness, time) * random(1 - mess * 1.8, 1);
    const start = Math.round(at * RATE);
    const burst = Math.min(0.0055, gap * 0.45) * random(0.4, 1.5);
    const length = Math.min(pushed.length - start, Math.round(gap * RATE * 1.2));
    let slow = 0;

    for (let i = 0; i < length; i++) {
      const t = i / RATE;
      const noise = random(-1, 1);

      // the slap itself is low, and the air after it hisses
      slow += (noise - slow) * 0.35;

      const slap = t < 0.0012 ? Math.sin((Math.PI * t) / 0.0012) * 0.8 : 0;
      const opening = Math.exp(-t / burst);

      pushed[start + i]! +=
        level * (slap * (1 - 0.4 * mess) + (noise * 1.1 + slow * 0.6) * opening);
    }

    at += gap;
  }

  const out = new Float32Array(pushed.length);

  for (let i = 0; i < out.length; i++) {
    const time = i / RATE / seconds;

    if (i % 64 === 0) {
      throat.forEach((resonator, formant) =>
        resonator.tune(
          lineAt(
            mouth.map(([x, hz]): [number, number] => [x, hz[formant] ?? 0]),
            time,
          ),
          WIDTHS[formant] ?? 200,
        ),
      );
    }

    const input = pushed[i]! + random(-1, 1) * air * lineAt(loudness, Math.min(1, time));
    let sum = input * 0.035;

    // every second one is upside down, so that they do not cancel each other between the peaks
    throat.forEach((resonator, formant) => {
      sum += resonator.process(input) * (LEVELS[formant] ?? 0) * (formant % 2 === 0 ? 1 : -1);
    });
    out[i] = sum;
  }

  for (let i = 0; i < wetness * seconds; i++) {
    const place = random();

    add(
      out,
      bubble(random(500, 1600), random, random(0.5, 2)),
      place * seconds,
      loudest(out) * 0.35 * random() ** 2 * lineAt(loudness, place),
    );
  }

  // like a microphone that is too close
  const peak = loudest(out);

  return normalize(out.map((value) => Math.tanh((value / peak) * 2)));
}

/**
 * Air that is caught under water rings at a pitch that depends on its size. It rises to the
 * surface, where there is less water around it, and so the pitch goes up while it ends.
 */
export function bubble(hz: number, random: Random, rise = 1): Sound {
  const radius = 3 / hz;
  const damping = 0.13 / radius + 0.0072 * radius ** -1.5;
  const seconds = Math.min(0.35, 6 / damping);
  const out = silence(seconds);
  const speed = rise * 0.1 * damping;
  let phase = random();

  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;

    phase += (hz * (1 + speed * t)) / RATE;
    out[i] = Math.sin(2 * Math.PI * phase) * Math.exp(-damping * t) * Math.min(1, t / 0.0012);
  }

  return out;
}

/** The drop hits the water, a bubble closes behind it, and small ones follow */
export function drop(random: Random, hz = 900): Sound {
  const out = silence(0.42);
  let slow = 0;

  for (let i = 0; i < 0.006 * RATE; i++) {
    const noise = random(-1, 1);

    slow += (noise - slow) * 0.5;
    out[i]! += (noise - slow) * 0.8 * Math.exp(-i / (0.0011 * RATE));
  }

  // the water that flies up falls back in
  for (let i = 0; i < 9; i++) {
    const start = Math.floor(random(0.02, 0.16) * RATE);
    const level = random(0.02, 0.12);
    const length = random(0.0008, 0.004) * RATE;

    for (let k = 0; k < length * 5; k++) {
      slow += (random(-1, 1) - slow) * 0.4;
      out[start + k]! += slow * level * Math.exp(-k / length);
    }
  }

  add(out, bubble(hz * 1.9, random, 0.6), 0.001, 0.2);
  add(out, bubble(hz, random, 1.6), random(0.012, 0.022), 1);
  add(out, bubble(hz * random(1.5, 1.9), random, 1.4), random(0.05, 0.075), 0.4);

  for (let i = 0; i < 9; i++) {
    add(out, bubble(hz * random(1.3, 4.5), random), random(0.03, 0.26), random(0.03, 0.16));
  }

  return normalize(out);
}

/** Many bubbles of all sizes, most of them small and quiet */
export function stream(
  seconds: number,
  random: Random,
  { perSecond = 220, from = 350, to = 5000, rise = 1 },
): Sound {
  const out = silence(seconds + 0.4);

  for (let i = 0; i < perSecond * seconds; i++) {
    // sizes like in a brook: small ones are far more common
    const hz = from * (to / from) ** (random() ** 0.8);
    const level = (from / hz) ** 0.7 * random() ** 2.5;

    add(out, bubble(hz, random, rise * random(0.3, 1.6)), random() * seconds, level);
  }

  return out;
}

/** Bubbles that are too small to have a pitch, and burst in the air */
export function fizz(seconds: number, random: Random, perSecond = 1400): Sound {
  const out = silence(seconds + 0.02);

  for (let i = 0; i < perSecond * seconds; i++) {
    const hz = random(3500, 14_000);
    const start = Math.floor(random() * seconds * RATE);
    const level = random() ** 5;
    const length = random(0.0002, 0.0012) * RATE;

    for (let k = 0; k < length * 5; k++) {
      out[start + k]! += level * Math.sin((2 * Math.PI * hz * k) / RATE) * Math.exp(-k / length);
    }
  }

  return out;
}

/**
 * The waves of a table that is the sound again when its position goes from the first to the last
 * one, one wave per turn of the oscillator.
 *
 * In between two waves, the oscillator plays a mix of both: (1 - x) * wave[n] + x * wave[n + 1],
 * where x is also the place in the wave. So for each place, the waves are the answer to one small
 * set of equations, and the smallest answer sounds best when the timing is a little off.
 *
 * A sound that does not loop gets a last wave of silence, where the oscillator can stay.
 */
export function toWaves(sound: Sound, loops = false): Sound {
  const turns = Math.ceil(sound.length / FRAME_SIZE) + (loops ? 0 : 1);
  // in circles, some waves before and after make sure that both ends fit
  const extra = loops ? 4 : 0;
  const count = turns + 2 * extra + (loops ? 1 : 0);
  const waves = new Float32Array((turns + 1) * FRAME_SIZE);
  const upper = new Float64Array(count);
  const right = new Float64Array(count);
  const CAUTION = 0.0003;
  const sampleAt = (turn: number, i: number) => {
    const at = turn * FRAME_SIZE + i;

    return (loops ? sound[(at + sound.length) % sound.length] : sound[at]) ?? 0;
  };

  for (let i = 0; i < FRAME_SIZE; i++) {
    const x = i / FRAME_SIZE;
    const beside = x * (1 - x);

    for (let n = 0; n < count; n++) {
      const turn = n - extra;
      const own = (!loops || n < count - 1 ? (1 - x) ** 2 : 0) + (n > 0 ? x * x : 0) + CAUTION;
      const wanted =
        (!loops || n < count - 1 ? (1 - x) * sampleAt(turn, i) : 0) +
        (n > 0 ? x * sampleAt(turn - 1, i) : 0);
      const pivot = own - (n > 0 ? beside * upper[n - 1]! : 0);

      upper[n] = beside / pivot;
      right[n] = (wanted - (n > 0 ? beside * right[n - 1]! : 0)) / pivot;
    }

    for (let n = count - 2; n >= 0; n--) right[n]! -= upper[n]! * right[n + 1]!;

    for (let n = 0; n <= turns; n++) {
      // as fine as in a 16 bit file, which makes the preset much smaller
      waves[n * FRAME_SIZE + i] = Math.round((right[n + extra] ?? 0) * 32_768) / 32_768;
    }
  }

  return waves;
}
