import { SOURCES } from "#synth/patch.ts";

import { NATURAL_PITCH } from "./foley-render.ts";
import { NEXT_SLOT, type Recipe, TO_FILTER, TO_MAIN, type Values } from "./recipe.ts";
import { line } from "./speech.ts";
import { SEMITONE } from "./vocals.ts";

import type { Wave } from "./waves.ts";

const { lfo, macro, note, random1, random2 } = SOURCES;

type Modulations = NonNullable<Recipe["modulations"]>;

/*
 * Each sound is a wavetable that is read from the first to the last wave by an LFO, one wave per
 * turn of the oscillator. So when a sound gets higher, its LFO has to go faster by the same part.
 * When it does not, copies of the sound are heard where it should be silent.
 *
 * The knob of the rate goes from 0 to 1 for 0 to 100 Hz, to the power of 4. So `k` semitones more
 * are 2 ** (k / 48) times the knob. The first five terms of its series are exact enough for all
 * keys. The source "Note" is 0 to 1 for the keys 0 to 127.
 */
const NATURAL_NOTE = 60 / 127;
const TERMS = [1, 1, 1 / 2, 1 / 6, 1 / 24];
/** Below this many semitones, a straight line is exact enough */
const SMALL = 3;
/** Below this many semitones, the fourth power is too small to matter */
const LARGE = 15;

/** What to multiply the powers of a source with, to get 2 ** (semitones * (source - center) / 48) */
function powersFor(semitones: number, center = 0, count = TERMS.length) {
  const growth = (Math.LN2 * semitones) / 48;

  return TERMS.slice(0, count).map((term, power) => {
    const rest = TERMS.slice(0, count - power).reduce(
      (sum, value, i) => sum + value * (-growth * center) ** i,
      0,
    );

    return term * growth ** power * rest;
  });
}

const knobFor = (seconds: number, semitones: number) =>
  (2 ** (semitones / 12) / seconds / 100) ** 0.25;

/** Moves the rate of an LFO by the powers 1 to 4 of a source */
function follow(source: number, id: number, knob: number, powers: number[]): Modulations {
  const [, one = 0, two = 0, three = 0, four = 0] = powers.map((power) => 100 * knob * power);

  return [
    [source, `LFO ${id}`, "kParamRate", one],
    [source, NEXT_SLOT, "kParamAmount", four / 2, source],
    [source, NEXT_SLOT, "kParamAmount", three / 2],
    [source, `LFO ${id}`, "kParamRate", two, source],
  ];
}

export interface Take {
  wave: Wave;
  volume?: number;
  /** In semitones, from how it was computed */
  pitch?: number;
  /** How many semitones it is higher at most, because no two hits are the same */
  wild?: number;
  settings?: Values;
  route?: string;
  /** Sounds the same on every key */
  isFixed?: boolean;
  follow?: number;
}

export const thin = (take: Take): Take => ({ ...take, route: TO_FILTER });
export const NO_LOWS = {
  "VoiceFilter 0": { kParamEnable: true, kParamType: "H12", kParamFreq: 0.37, kParamReso: 0 },
};

const PART_OCTAVES = 3;

const byNotes = (follow: number, count?: number) => powersFor(127 * follow, NATURAL_NOTE, count);

/** Plays the waves together, on oscillator A, B and C with LFO 1, 2 and 3 */
export function play(...takes: Take[]) {
  const settings: Recipe["settings"] = {};
  const modulations: Modulations = [];
  const waves: NonNullable<Recipe["waves"]> = {};
  const curves: NonNullable<Recipe["curves"]> = {};

  takes.forEach(
    (
      {
        wave,
        volume = 0.85,
        pitch = 0,
        wild = 0,
        route = TO_MAIN,
        isFixed,
        follow: part = 1,
        ...take
      },
      id,
    ) => {
      const knob = knobFor(wave.seconds, pitch);
      const powers = byNotes(part);
      const [atZero = 1] = powers;
      const isPartly = !isFixed && part !== 1;

      waves[id] = wave;
      curves[id] = line([0, 0], [1, 1]);
      settings[`Oscillator ${id}`] = {
        kParamEnable: true,
        kParamVolume: volume,
        kParamCoarsePit: NATURAL_PITCH + pitch + (isPartly ? 12 * PART_OCTAVES - 60 * part : 0),
        ...(isFixed ? { kParamPitchTrack: false, kParamPitchBendTrack: false } : {}),
        ...(isPartly ? { kParamPitchTrack: false, kParamOctave: -PART_OCTAVES } : {}),
        ...take.settings,
      };
      settings[`WTOsc ${id}`] = { kParamTablePos: 1, kParamInitialPhase: 0, kParamRandomPhase: 0 };
      settings[`RoutingSlot ${id}`] = { kParamRoutingDest: route };
      settings[`LFO ${id}`] = {
        kParamBeatSync: false,
        kParamRate: 100 * (knob * (isFixed ? 1 : atZero)) ** 4,
        kParamMode: wave.isLoop ? "Retrig" : "Envelope",
      };
      modulations.push(
        [lfo + id, `WTOsc ${id}`, "kParamTablePos", 100],
        ...(isFixed ? [] : follow(note, id, knob, powers)),
        ...(isPartly
          ? ([[note, `Oscillator ${id}`, "kParamCoarsePit", 127 * part * SEMITONE]] as Modulations)
          : []),
      );
      if (wild > 0) modulations.push(...tune(id % 2 === 0 ? random1 : random2, wild, takes, id));
    },
  );

  return { settings, modulations, waves, curves };
}

/** Makes a sound higher or lower, and with that also shorter or longer */
export function tune(source: number, semitones: number, takes: Take[], only?: number): Modulations {
  return takes.flatMap(({ wave, pitch = 0, isFixed, follow: part = 1 }, id): Modulations => {
    if (only !== undefined && only !== id) return [];

    const knob = 100 * knobFor(wave.seconds, pitch);
    const rate = `LFO ${id}`;
    // an engine or a held voice has no silence, so nobody hears when it is a little off
    const isSimple = Math.abs(semitones) < SMALL || (wave.isLoop && !isFixed);
    const all = knob * (2 ** (semitones / 48) - 1);
    const [, one = 0, two = 0, three = 0, four = 0] = powersFor(semitones).map((it) => it * knob);
    const [base = 1, byNote = 0, byNoteTwice = 0] = isFixed ? [] : byNotes(part, isSimple ? 2 : 3);
    const higher: Modulations[number] = [
      source,
      `Oscillator ${id}`,
      "kParamCoarsePit",
      semitones * SEMITONE,
    ];
    const changes = (amount: number): Modulations =>
      isFixed ? [] : [[note, NEXT_SLOT, "kParamAmount", (amount * byNote) / 2]];

    if (isSimple) return [higher, ...changes(all), [source, rate, "kParamRate", all * base]];

    return [
      higher,
      ...changes(one),
      ...(isFixed
        ? []
        : ([[note, NEXT_SLOT, "kParamAmount", (one * byNoteTwice) / 2, note]] as Modulations)),
      [source, rate, "kParamRate", one * base],
      ...changes(two),
      [source, NEXT_SLOT, "kParamAmount", (three * base) / 2],
      ...(Math.abs(semitones) < LARGE
        ? []
        : ([[source, NEXT_SLOT, "kParamAmount", (four * base) / 2, source]] as Modulations)),
      [source, rate, "kParamRate", two * base, source],
    ];
  });
}

export interface Scene extends Omit<Recipe, "waves" | "settings"> {
  takes: Take[];
  volume: number;
  /** In seconds, after the key is up */
  release: number;
  settings?: Recipe["settings"];
  global?: Values;
  /** What the first macro does to the pitch */
  size?: number;
}

export function scene({ takes, volume, release, global, size, ...rest }: Scene): Recipe {
  const { settings, modulations, waves, curves } = play(...takes);

  return {
    ...rest,
    waves,
    settings: {
      Global: { kParamMasterVolume: volume, ...global },
      ...settings,
      "Env 0": { kParamAttack: 0.0005, kParamRelease: release },
      ...rest.settings,
    },
    curves: { ...curves, ...rest.curves },
    modulations: [
      ...modulations,
      ...(size === undefined ? [] : tune(macro, size, takes)),
      ...(rest.modulations ?? []),
    ],
  };
}
