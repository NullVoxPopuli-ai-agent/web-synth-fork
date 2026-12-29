import { fft } from "#synth/fft.ts";

import { add, NATURAL_KEY, type Random, RATE, silence, type Sound } from "./foley-render.ts";

/**
 * Says the words of voice-words.ts again.
 *
 * The voice is a train of pulses, one each time that the vocal folds close, and some breath. The
 * throat and the mouth filter it. Because those are apart, a word can have any pitch, any speed and
 * any size of head.
 */

export const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";

const BANDS = 32;
const BREATHS = 3;
const FRAME = 1 + BREATHS + BANDS;

export const FRAME_SECONDS = 0.015;

/** How the ear divides the frequencies */
const toEar = (hz: number) => 21.4 * Math.log10(1 + 0.00437 * hz);
const LOW = toEar(90);
const HIGH = toEar(16_000);

const SIZE = 1024;
const HALF = SIZE / 2;
const BIN_HZ = RATE / SIZE;

export interface Word {
  frames: number[][];
  seconds: number;
  /** The pitch in the middle of all pitches, in semitones above 60 Hz */
  middle: number;
}

const words = new Map<string, Word>();

function read(text: string): Word {
  const known = words.get(text);

  if (known) return known;

  const digits = Array.from(text.replaceAll(/\s/g, ""), (digit) => DIGITS.indexOf(digit));
  const frames: number[][] = [];

  for (let i = 0; i < digits.length; i += FRAME) frames.push(digits.slice(i, i + FRAME));

  const pitches = frames.map(([pitch = 0]) => pitch * 0.6).filter((pitch) => pitch > 0);
  const word = {
    frames,
    seconds: (frames.length - 1) * FRAME_SECONDS,
    middle: pitches.toSorted((a, b) => a - b)[Math.floor(pitches.length / 2)] ?? 0,
  };

  words.set(text, word);

  return word;
}

/** A piece of a word. Times are in seconds. */
export interface Chop {
  word: string;
  /** Which part of the word. When `to` is before `from`, it plays backwards. */
  from?: number;
  to?: number;
  /** When it starts */
  at?: number;
  /** How long it takes, when it is not as long as in the word */
  lasts?: number;
  /** In semitones, from the key. Two of them are a slide. */
  pitch?: number | [from: number, to: number];
  gain?: number;
  /** How much of the melody of the speaker is left. 0 is a robot, and most pop songs. */
  melody?: number;
  /** 1 is the real head, and 1.2 is a smaller one */
  head?: number;
  /** 1 is the real breath, and 0 is none */
  breath?: number;
  /** In semitones, 5.5 times per second, after a moment */
  vibrato?: number;
  rough?: number;
  /** Without the cut at both ends, for a loop */
  isOpen?: boolean;
}

/** The band of each frequency of the transform, for this size of head */
const places = new Map<number, Float64Array>();

function placesFor(head: number) {
  const known = places.get(head);

  if (known) return known;

  const made = Float64Array.from(
    { length: HALF + 1 },
    (_, bin) => ((toEar((bin * BIN_HZ) / head) - LOW) / (HIGH - LOW)) * (BANDS - 1),
  );

  places.set(head, made);

  return made;
}

const re = new Float64Array(SIZE);
const im = new Float64Array(SIZE);
const noiseRe = new Float64Array(SIZE);
const noiseIm = new Float64Array(SIZE);
const levels = new Float64Array(HALF + 1);

/** The end of a chop is a cut, but not a click */
const CUT_SECONDS = 0.003;

export function say(chop: Chop, random: Random): Sound {
  const word = read(chop.word);
  const { from = 0, to = word.seconds, pitch = 0, melody = 0, head = 1, breath = 0.6 } = chop;
  const lasts = chop.lasts ?? Math.abs(to - from);
  const [startPitch, endPitch] = typeof pitch === "number" ? [pitch, pitch] : pitch;
  const out = silence(lasts + 0.03);
  const transform = fft(SIZE);
  const bands = placesFor(head);
  let at = 0;

  while (at < lasts) {
    const share = at / lasts;
    const place = Math.max(0, (from + (to - from) * share) / FRAME_SECONDS);
    const index = Math.min(word.frames.length - 1, Math.floor(place));
    const a = word.frames[index]!;
    const b = word.frames[Math.min(word.frames.length - 1, index + 1)]!;
    const mix = place - Math.floor(place);
    const valueOf = (i: number) => a[i]! + (b[i]! - a[i]!) * mix;
    const nearest = mix < 0.5 ? a : b;
    const isVoiced = nearest[0]! > 0;
    const hum = a[0]! > 0 && b[0]! > 0 ? valueOf(0) : nearest[0]!;
    const spoken = isVoiced ? (hum * 0.6 - word.middle) * melody : 0;
    const shake = (chop.vibrato ?? 0) * Math.min(1, at / 0.3) * Math.sin(2 * Math.PI * 5.5 * at);
    const semitones = startPitch + (endPitch - startPitch) * share + spoken + shake;
    const hz = isVoiced ? 440 * 2 ** ((NATURAL_KEY + semitones - 69) / 12) : 220;
    const uneven = chop.rough ? 1 + random(-chop.rough, chop.rough) : 1;
    const period = (RATE / hz) * uneven;

    // what the mouth lets through, as the logarithm of the level
    for (let bin = 0; bin <= HALF; bin++) {
      const frequency = (bin * BIN_HZ) / head;
      const band = bands[bin]!;
      const lower = Math.min(BANDS - 1, Math.max(0, Math.floor(band)));
      const upper = Math.min(BANDS - 1, lower + 1);
      const left = valueOf(1 + BREATHS + lower);
      const height = left + (valueOf(1 + BREATHS + upper) - left) * Math.max(0, band - lower);
      const rumble = frequency < 90 ? (90 - frequency) * 0.4 : 0;
      const hiss = frequency > 16_000 ? (frequency - 16_000) * 0.01 : 0;

      levels[bin] = ((height - 63) * 1.1 - rumble - hiss) * (Math.LN10 / 20);
    }

    shortest(levels);

    // `re` and `im` are now what one pulse sounds like, and the breath goes through the same mouth
    noiseRe.fill(0);
    noiseIm.fill(0);
    for (let i = 0; i < Math.min(SIZE, period); i++) noiseRe[i] = random(-1, 1) * 1.732;
    transform.forward(noiseRe, noiseIm);

    const start = at * RATE;
    const whole = Math.floor(start);
    const late = start - whole;
    const pulse = isVoiced ? Math.sqrt(period) : 0;

    for (let bin = 0; bin <= HALF; bin++) {
      const frequency = bin * BIN_HZ;
      const area = frequency < 2000 ? 0 : frequency < 7000 ? 1 : 2;
      const airy = isVoiced ? Math.min(1, (valueOf(1 + area) / 63) * breath) : 1;
      const folds = pulse * Math.sqrt(1 - airy);
      const air = Math.sqrt(airy);
      const angle = (-2 * Math.PI * bin * late) / SIZE;
      const x = folds * Math.cos(angle) + air * noiseRe[bin]!;
      const y = folds * Math.sin(angle) + air * noiseIm[bin]!;
      const mouthX = re[bin]!;
      const mouthY = im[bin]!;

      re[bin] = mouthX * x - mouthY * y;
      im[bin] = mouthX * y + mouthY * x;
    }

    im[0] = 0;
    im[HALF] = 0;

    for (let bin = 1; bin < HALF; bin++) {
      re[SIZE - bin] = re[bin]!;
      im[SIZE - bin] = -im[bin]!;
    }

    transform.inverse(re, im);

    // the last part fades, because it is longer than the transform
    for (let i = 0; i < SIZE && whole + i < out.length; i++)
      out[whole + i]! += re[i]! * Math.min(1, (SIZE - i) / 200);

    at += period / RATE;
  }

  const end = Math.floor(lasts * RATE);
  const cut = CUT_SECONDS * RATE;

  if (chop.isOpen) return out;

  for (let i = 0; i < out.length; i++)
    out[i]! *= Math.min(1, i / (cut / 3)) * Math.min(1, Math.max(0, (end - i) / cut));

  return out;
}

/** Of all sounds with these levels, a real mouth makes the one that is over the soonest */
function shortest(logarithms: Float64Array) {
  im.fill(0);
  for (let bin = 0; bin <= HALF; bin++) re[bin] = logarithms[bin]!;
  for (let bin = 1; bin < HALF; bin++) re[SIZE - bin] = logarithms[bin]!;
  fft(SIZE).inverse(re, im);
  for (let i = 1; i < HALF; i++) re[i]! *= 2;
  for (let i = HALF + 1; i < SIZE; i++) re[i] = 0;
  im.fill(0);
  fft(SIZE).forward(re, im);

  for (let bin = 0; bin < SIZE; bin++) {
    const size = Math.exp(re[bin]!);
    const angle = im[bin]!;

    re[bin] = size * Math.cos(angle);
    im[bin] = size * Math.sin(angle);
  }
}

/** Says all pieces, each at its time */
export function speak(seconds: number, chops: Chop[], random: Random): Sound {
  const out = silence(seconds);

  for (const chop of chops) add(out, say(chop, random), chop.at ?? 0, chop.gain ?? 1);

  return out;
}
