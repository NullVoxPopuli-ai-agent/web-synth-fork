import { fft } from "#synth/fft.ts";

import * as real from "./drum-profiles.ts";
import { add, normalize, type Random, RATE, silence, type Sound } from "./foley-render.ts";
import { mix, newWaves, type Wave } from "./waves.ts";

import type { Profile } from "./drum-profiles.ts";

const wave = newWaves();

const LOWEST = 55;
const BANDS_PER_OCTAVE = 3;
const CURVE = 4;
const BLOCK = 32;
const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
const LOUDEST = DIGITS.length - 1;

interface Treatment {
  pitch?: number;
  length?: number;
  tilt?: number;
  metal?: number;
  tone?: number;
  lowest?: number;
}

function levelsOf(digits: number[], seconds: number, size: number, tilt: number) {
  const out = new Float32Array(Math.ceil(size / BLOCK) + 2);
  const last = digits.length - 1;

  for (let i = 0; i < out.length; i++) {
    const time = (i * BLOCK) / RATE / seconds;
    const at = (Math.log(1 + time * (Math.exp(CURVE) - 1)) / CURVE) * last;
    const cell = Math.floor(at);

    if (cell >= last) break;

    const one = digits[cell]!;
    const digit = one + (digits[cell + 1]! - one) * (at - cell);

    out[i] = digit <= 0.2 ? 0 : 10 ** (((digit - LOUDEST) * 2 + tilt) / 20);
  }

  return out;
}

function noiseBand(size: number, low: number, high: number, random: Random): Sound {
  const whole = 2 ** Math.ceil(Math.log2(size));
  const re = new Float64Array(whole);
  const im = new Float64Array(whole);
  const from = Math.max(1, Math.floor((low / RATE) * whole));
  const to = Math.min(whole / 2 - 1, Math.max(from + 1, Math.ceil((high / RATE) * whole)));
  const level = whole / Math.sqrt(2 * (to - from));

  for (let i = from; i < to; i++) {
    const angle = random(0, 2 * Math.PI);

    re[i] = level * Math.cos(angle);
    im[i] = level * Math.sin(angle);
    re[whole - i] = re[i]!;
    im[whole - i] = -im[i]!;
  }

  fft(whole).inverse(re, im);

  return Float32Array.from(re.subarray(0, size));
}

export function strike(
  { seconds, tones, picture }: Profile,
  random: Random,
  { pitch = 1, length = 1, tilt = 0, metal = 0, tone = 0.85, lowest = 0 }: Treatment = {},
): Sound {
  const long = seconds * length;
  const out = silence(long);

  picture.split(" ").forEach((row, band) => {
    const low = LOWEST * 2 ** (band / BANDS_PER_OCTAVE);
    const high = low * 2 ** (1 / BANDS_PER_OCTAVE);

    if (low * pitch > 20_000 || high * pitch < lowest) return;

    const levels = levelsOf(
      [...row].map((digit) => DIGITS.indexOf(digit)),
      long,
      out.length,
      tilt * Math.log2((low * pitch) / 1000),
    );
    const pitches = tones.filter((hz) => hz >= low && hz < high);

    while (pitches.length < metal) pitches.push(random(low, high));

    const share = pitches.length > 0 ? tone : 0;
    const noise = noiseBand(out.length, low * pitch, Math.min(20_000, high * pitch), random);
    const mixed = Math.sqrt(1 - share);
    const each = Math.sqrt((2 * share) / Math.max(1, pitches.length));
    const sines = pitches.map((hz) => {
      const angle = (2 * Math.PI * hz * pitch) / RATE;
      const start = random(0, 2 * Math.PI);

      return { cos: Math.cos(angle), sin: Math.sin(angle), x: Math.cos(start), y: Math.sin(start) };
    });

    for (let block = 0; block * BLOCK < out.length; block++) {
      const from = levels[block]!;
      const step = (levels[block + 1]! - from) / BLOCK;
      const start = block * BLOCK;
      const end = Math.min(out.length, start + BLOCK);

      if (from === 0 && step === 0) continue;

      for (let i = start; i < end; i++) out[i]! += noise[i]! * mixed * (from + step * (i - start));

      for (const sine of sines) {
        const { cos, sin } = sine;
        let { x, y } = sine;

        for (let i = start; i < end; i++) {
          out[i]! += y * each * (from + step * (i - start));

          const next = x * cos - y * sin;

          y = x * sin + y * cos;
          x = next;
        }

        sine.x = x;
        sine.y = y;
      }
    }
  });

  for (let i = 0; i < 24; i++) out[i]! *= i / 24;

  return normalize(out);
}

const drum = (name: string, profile: Profile, treatment: Treatment = {}): Wave =>
  wave(name, profile.seconds * (treatment.length ?? 1), (random) =>
    strike(profile, random, treatment),
  );
const cymbal = (name: string, profile: Profile, treatment: Treatment = {}): Wave =>
  drum(name, profile, { metal: 10, tone: 0.75, ...treatment });
const backwards = (sound: Sound) => sound.slice().reverse();

export const THIN_CRASH = cymbal("Thin Crash", real.THIN_CRASH);
export const DARK_CRASH = cymbal("Dark Crash", real.DARK_CRASH);
export const CLASH = cymbal("Clash Cymbals", real.CLASH);
export const CHOKED = cymbal("Choked Cymbals", real.CHOKED);
export const SUSPENDED = cymbal("Suspended Cymbal", real.SUSPENDED);
export const CHINA = wave("China Cymbal", 1.5, (random) =>
  normalize(
    strike(real.HEAVY, random, { pitch: 1.35, length: 0.54, tilt: 2, metal: 20 }).map((value, i) =>
      Math.tanh(value * (5 + 4 * Math.sin(i / 160))),
    ),
  ),
);
export const SPLASH = cymbal("Splash Cymbal", real.THIN_CRASH, { pitch: 1.6, length: 0.32 });
export const CUP = cymbal("Cymbal Cup", real.CUP, { metal: 2, tone: 0.95 });
export const HIGH_BELL = cymbal("Ride Bell", real.HIGH_BELL, { metal: 2, tone: 0.95 });
export const PING = cymbal("Ride Ping", real.PING);
export const DRY_RIDE = cymbal("Dry Ride", real.DRY_RIDE, { metal: 6 });
export const SIZZLE = wave("Sizzle Ride", 2.2, (random) => {
  const out = strike(real.DRY_RIDE, random, { metal: 8, length: 1.1, pitch: 0.9 });
  const rivet = strike(real.HAT, random, { pitch: 1.3, length: 0.12, metal: 6 });

  for (let at = 0.05; at < 2; at += random(0.008, 0.03))
    add(out, rivet, at, random(0.05, 0.3) * Math.exp(-at * 0.9), random(0.8, 1.2));

  return normalize(out);
});
export const BOWED = cymbal("Bowed Cymbal", real.BOWED, { metal: 3, tone: 0.97 });
export const FINGER = cymbal("Finger Cymbals", real.FINGER, { metal: 1, tone: 0.98 });
export const TAM = cymbal("Tam-tam", real.TAM, { metal: 8 });
export const HAT = cymbal("Real Closed Hat", real.HAT);
export const LOOSE_HAT = cymbal("Loose Hat", real.LOOSE_HAT);
export const OPEN_HAT = cymbal("Real Open Hat", real.OPEN_HAT);
export const FOOT_HAT = cymbal("Foot Hat", real.FOOT_HAT);
export const SCRAPE = cymbal("Cymbal Scrape", real.SCRAPE);
export const SWELL = cymbal("Cymbal Swell", real.SWELL);
export const BACKWARDS_CRASH = wave("Backwards Crash", 2.1, (random) =>
  backwards(strike(real.DARK_CRASH, random, { metal: 14, length: 0.8, tone: 0.75 })),
);
export const STACK = wave("Cymbal Stack", 0.4, (random) => {
  const plate = strike(real.CHOKED, random, { pitch: 1.2, length: 0.4, metal: 9 });
  const other = strike(real.HAT, random, { pitch: 0.62, metal: 9 });

  return mix(0.4, [plate, 0], [other, 0.009, 0.9], [plate, 0.021, 0.5, 1.1], [other, 0.034, 0.4]);
});

export const STUDIO = drum("Studio Snare", real.STUDIO);
export const SNARES_OFF = drum("Snares Off", real.SNARES_OFF);
export const ROCK = drum("Rock Snare", real.ROCK);
export const FUNK = drum("Funk Snare", real.FUNK);
export const CROSS_STICK = drum("Cross Stick", real.CROSS_STICK);
export const ROPE = drum("Rope Drum", real.ROPE);
export const FIELD_DRUM = drum("Field Drum", real.FIELD_DRUM);
export const MARCHING = drum("Marching Snare", real.MARCHING);
export const REAL_RIMSHOT = drum("Real Rimshot", real.RIMSHOT);
export const PICCOLO = drum("Piccolo Snare", real.PICCOLO);
export const DEEP = drum("Deep Snare", real.DEEP);
export const METAL = drum("Aluminium Snare", real.METAL);
export const WOOD = drum("Wooden Snare", real.WOOD);
export const GARBAGE = drum("Garbage Snare", real.GARBAGE);
export const STATIC = drum("Static Snare", real.STATIC);
export const GLITTER = drum("Glitter Snare", real.GLITTER);
export const BOOM = drum("Booming Snare", real.BOOM);
export const HOUSE_CLAP = drum("House Clap", real.HOUSE_CLAP);
export const BIG_CLAP = drum("Big Clap", real.BIG_CLAP);
export const SNAPPY = drum("Snappy Snare", real.SNAPPY);
export const PIPE = drum("Pipe Snare", real.PIPE);
export const CARDBOARD = drum("Cardboard Snare", real.CARDBOARD);
export const SNAP = drum("Finger Snap", real.SNAP);
export const CROWD = drum("Clapping Crowd", real.CROWD);
export const ONE_CLAP = drum("Single Clap", real.ONE_CLAP);
export const PRESS_ROLL = wave(
  "Press Roll",
  1.365,
  (random) => {
    const out = silence(1.6);
    const tap = strike(real.STUDIO, random, { length: 0.5, tilt: 1 });

    for (let at = 0; at < 1.36; at += random(0.024, 0.036))
      add(out, tap, at, random(0.5, 1), random(0.94, 1.06));

    return out;
  },
  true,
);
export const FLAM = wave("Flam", 0.5, (random) =>
  mix(
    0.5,
    [strike(real.FUNK, random, { length: 0.6 }), 0, 0.4],
    [strike(real.DEEP, random, { length: 0.8 }), 0.038],
  ),
);
export const BACKWARDS_SNARE = wave("Backwards Snare", 0.5, (random) =>
  backwards(strike(real.DEEP, random, { length: 0.8 })),
);
