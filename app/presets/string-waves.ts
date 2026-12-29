import { FRAME_SIZE } from "#synth/wavetable.ts";

import { loudest, type Random, randomFrom, RATE, ring, type Sound } from "./foley-render.ts";
import {
  BASS,
  BASS_PIZZICATO,
  CELLOS,
  HARP,
  HARPSICHORD,
  NYLON_GUITAR,
  PSALTERY,
  STEEL_GUITAR,
  type Strings,
  STRUMSTICK,
  VIOLIN,
  VIOLIN_PIZZICATO,
  VIOLINS,
  ZITHER,
} from "./string-spectra.ts";
import { newWaves, paint, type Wave, waveOf, WAVES } from "./waves.ts";

const wave = newWaves();

/*
 * The waves of these tables are not moments in time, but keys: the first one is for key 0 and the
 * last one for key 127. The source "Note" chooses the wave, so that each key has the overtones that
 * the real string has there. The body of a violin or a guitar makes some pitches louder, no matter
 * which overtone of which string they are, and that only works when each key has its own wave.
 */
const FRAMES = 43;
const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
const DB_PER_STEP = 1.2;
const SINGLES = 20;
const HIGHEST = 16_000;

const hertz = (key: number) => 440 * 2 ** ((key - 69) / 12);

interface Measured {
  key: number;
  /** In dB, for each part of the sound */
  parts: number[][];
}

export const measured = (notes: string): Measured[] =>
  notes
    .trim()
    .split(/\s+/)
    .map((line) => {
      const [key, ...parts] = line.split(":");

      return {
        key: Number(key),
        parts: parts.map((part) =>
          [...part].map((letter) => (ALPHABET.indexOf(letter) - 63) * DB_PER_STEP),
        ),
      };
    });

/** The level of an overtone, which can be between two measured ones */
function levelOf({ key, parts }: Measured, part: number, overtone: number) {
  const levels = parts[part] ?? [];
  const at = Math.max(1, overtone);

  if (at <= SINGLES) {
    const index = Math.floor(at) - 1;
    const low = levels[index] ?? -76;
    const high = levels[Math.min(index + 1, SINGLES - 1)] ?? -76;

    return low + (high - low) * (at - 1 - index);
  }

  const from = (SINGLES + 0.5) * hertz(key);
  const band = (16 * Math.log((at * hertz(key)) / from)) / Math.log(HIGHEST / from);

  return from < 14_000
    ? (levels[SINGLES + Math.max(0, Math.min(15, Math.floor(band)))] ?? -76)
    : -76;
}

/**
 * The overtones of any key, from the measured keys next to it. With `body` at 1, a level belongs to
 * a pitch, like the body of a violin. With 0 it belongs to the number of the overtone, like the
 * place where a string is plucked.
 */
export function overtonesOf(notes: Measured[], part: number, key: number, body: number) {
  const after = notes.findIndex((note) => note.key >= key);
  const high = notes[after === -1 ? notes.length - 1 : after];
  const low = notes[Math.max(0, (after === -1 ? notes.length : after) - 1)];

  if (!low || !high) return [];

  const mix =
    high.key > low.key ? Math.max(0, Math.min(1, (key - low.key) / (high.key - low.key))) : 0;
  const count = Math.min(FRAME_SIZE / 2 - 1, Math.floor(HIGHEST / hertz(key)));
  const read = (note: Measured, overtone: number) => {
    const samePitch = (overtone * hertz(key)) / hertz(note.key);

    return levelOf(note, part, overtone ** (1 - body) * samePitch ** body);
  };

  return Array.from({ length: Math.max(1, count) }, (_, i) => {
    const level = read(low, i + 1) * (1 - mix) + read(high, i + 1) * mix;

    // a key far above the instrument still has its first overtone
    return level < -74 && i > 0 ? 0 : 10 ** (level / 20);
  });
}

/** The waves of the keys 36 to 96 */
const LOWEST = 12;
const HIGHEST_USUAL = 33;

interface Look {
  body: number;
  phase: number;
  grain?: number;
}

const MODES = 70;

function woodOf(grain: number, random: Random) {
  const modes = Array.from({ length: HIGHEST / MODES + 2 }, () => random(-1, 1) + random(-1, 1));

  return (hz: number) => {
    const at = Math.min(hz / MODES, modes.length - 2);
    const index = Math.floor(at);
    const low = modes[index] ?? 0;

    return 10 ** ((grain * (low + ((modes[index + 1] ?? 0) - low) * (at - index))) / 20);
  };
}

/** All parts of a string, with every key equally loud */
function render({ notes }: Strings, { body, phase, grain = 0 }: Look, random: Random): Sound[] {
  const known = measured(notes);
  const parts = known[0]?.parts.length ?? 0;
  const phases = Array.from({ length: FRAME_SIZE / 2 }, () => random(-phase, phase) * Math.PI);
  const out = Array.from({ length: parts }, () => new Float32Array(FRAMES * FRAME_SIZE));
  const wood = woodOf(grain, random);

  for (let frame = 0; frame < FRAMES; frame++) {
    const key = (frame * 127) / (FRAMES - 1);
    const levels = out.map((_, part) =>
      overtonesOf(known, part, key, body).map((level, i) => level * wood((i + 1) * hertz(key))),
    );
    const power = levels.flat().reduce((sum, level) => sum + level ** 2, 0);

    out.forEach((sound, part) => {
      const scaled = (levels[part] ?? []).map((level) => level / Math.sqrt(power));

      paint(waveOf(sound, frame), scaled, phases);
    });
  }

  // a very low key is a row of sharp spikes, which would make all the others quiet
  const peaks = Array.from({ length: FRAMES }, (_, frame) =>
    Math.max(...out.map((sound) => loudest(waveOf(sound, frame)))),
  );
  const usual = Math.max(...peaks.slice(LOWEST, HIGHEST_USUAL));

  for (const sound of out) {
    peaks.forEach((peak, frame) => {
      const gain = 0.95 / Math.max(usual, peak);

      waveOf(sound, frame).forEach((value, i, all) => (all[i] = value * gain));
    });
  }

  return out;
}

function tables(names: string[], strings: Strings, look: Look, seed = 0): Wave[] {
  let parts: Sound[] | undefined;

  return names.map((name, part) => {
    const made: Wave = {
      name,
      seconds: 0,
      isLoop: true,
      samples: () => {
        // not by `part`, or the sound would depend on which one is asked for first
        parts ??= render(strings, look, randomFrom(seed + 1));

        return parts[part] ?? new Float32Array(FRAME_SIZE);
      },
    };

    WAVES.set(name, made);

    return made;
  });
}

export interface Plucked {
  strings: Strings;
  /** The part that is gone quickly, and the part that rings */
  fast: Wave;
  slow: Wave;
  knock: Wave;
}

/*
 * How well this guesses a note that it does not know tells which `body` is best. Without one of the
 * measured notes, the first 20 overtones of it are off by 2 to 5.5 dB for a bow at 1.
 */
const BOWED = 1;
const PLUCKED = 0.75;

/** A bow pulls the string along and lets it go once per wave, so the overtones start close together */
export interface Bowed {
  close: Wave;
  far: Wave;
}

const GRAIN = 6;

const bowed = (name: string, strings: Strings): Bowed => ({
  close: tables([name], strings, { body: BOWED, phase: 0.5, grain: GRAIN })[0]!,
  far: tables([`${name} Room`], strings, { body: BOWED, phase: 1, grain: GRAIN }, 1)[0]!,
});

/** The finger, and the wood that it shakes: a lot of short overtones that belong to no key */
const knockOf = ({ knock = [] }: Strings, random: Random) => {
  const modes = knock.flatMap((level, octave) =>
    Array.from({ length: 14 }, () => {
      const hz = 62.5 * 2 ** (octave + random());
      const centiseconds = 100 * Math.min(0.28, 25 / hz + 0.02) * random(0.7, 1.3);

      return `${hz.toFixed(1)}:${(level * 99 * random(0.5, 1.2)).toFixed(3)}:${centiseconds.toFixed(2)}`;
    }),
  );

  return ring(modes.join(" "), random);
};

function plucked(name: string, strings: Strings, grain = 3): Plucked {
  const [fast, slow] = tables([`${name} Attack`, `${name} Ring`], strings, {
    body: PLUCKED,
    phase: 1,
    grain,
  });

  return {
    strings,
    fast: fast!,
    slow: slow!,
    knock: wave(`${name} Knock`, 0.3, (random) => {
      const sound = knockOf(strings, random);
      const out = new Float32Array(Math.ceil(0.3 * RATE));

      out.set(sound.subarray(0, out.length));

      return out;
    }),
  };
}

export const VIOLIN_BOW = bowed("Violin Bow", VIOLIN);
export const VIOLINS_BOW = bowed("Violins Bow", VIOLINS);
export const CELLO_BOW = bowed("Cello Bow", CELLOS);
export const BASS_BOW = bowed("Bass Bow", BASS);
export const PSALTERY_BOW = bowed("Psaltery Bow", PSALTERY);

const lines = ({ notes }: Strings, from: number, to: number) =>
  notes
    .trim()
    .split(/\s+/)
    .filter((line) => Number.parseInt(line) >= from && Number.parseInt(line) <= to);

/** Basses on the low keys, then cellos, and violins from G4 on */
export const ORCHESTRA_BOW = bowed("Orchestra Bow", {
  notes: [...lines(BASS, 0, 43), ...lines(CELLOS, 48, 64), ...lines(VIOLINS, 67, 127)].join("\n"),
});

export const VIOLIN_FINGER = plucked("Violin Pizzicato", VIOLIN_PIZZICATO);
export const BASS_FINGER = plucked("Bass Pizzicato", BASS_PIZZICATO);
export const HARP_STRING = plucked("Harp", HARP);
export const NYLON_STRING = plucked("Nylon Guitar", NYLON_GUITAR);
export const STEEL_STRING = plucked("Steel Guitar", STEEL_GUITAR, 4);
export const HARPSICHORD_STRING = plucked("Harpsichord", HARPSICHORD, 8);
export const STRUMSTICK_STRING = plucked("Strumstick", STRUMSTICK);
export const ZITHER_STRING = plucked("Zither", ZITHER);
