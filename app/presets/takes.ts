import { SOURCES } from "#synth/patch.ts";

import { NATURAL_PITCH } from "./foley-render.ts";
import { type Recipe, TO_MAIN, type Values } from "./recipe.ts";
import { line } from "./speech.ts";
import { SEMITONE } from "./vocals.ts";

import type { Wave } from "./waves.ts";

const { lfo, macro, note, random1, random2 } = SOURCES;

type Modulations = NonNullable<Recipe["modulations"]>;

/*
 * Each sound is a wavetable that is read from the first to the last wave by an LFO, one wave per
 * turn of the oscillator. So when a sound gets higher, its LFO has to go faster by the same part.
 *
 * The knob of the rate goes from 0 to 1 for 0 to 100 Hz, to the power of 4. So `k` semitones more
 * are 2 ** (k / 48) times the knob. That is almost a line, and a parabola is close enough for all
 * keys of a small keyboard. The source "Note" is 0 to 1 for the keys 0 to 127.
 */
const NATURAL_NOTE = 60 / 127;
const GROWTH = (Math.LN2 * 127) / 48;
const AT_ZERO = 1 - GROWTH * NATURAL_NOTE;

const knobFor = (seconds: number, semitones: number) =>
  (2 ** (semitones / 12) / seconds / 100) ** 0.25;

export interface Take {
  wave: Wave;
  volume?: number;
  /** In semitones, from how it was computed */
  pitch?: number;
  /** How many semitones it is higher at most, because no two hits are the same */
  wild?: number;
  settings?: Values;
  route?: string;
}

/** Plays the waves together, on oscillator A, B and C with LFO 1, 2 and 3 */
export function play(...takes: Take[]) {
  const settings: Recipe["settings"] = {};
  const modulations: Modulations = [];
  const waves: NonNullable<Recipe["waves"]> = {};
  const curves: NonNullable<Recipe["curves"]> = {};

  takes.forEach(({ wave, volume = 0.85, pitch = 0, wild = 0, route = TO_MAIN, ...take }, id) => {
    const knob = knobFor(wave.seconds, pitch);

    waves[id] = wave;
    curves[id] = line([0, 0], [1, 1]);
    settings[`Oscillator ${id}`] = {
      kParamEnable: true,
      kParamVolume: volume,
      kParamCoarsePit: NATURAL_PITCH + pitch,
      ...take.settings,
    };
    settings[`WTOsc ${id}`] = { kParamTablePos: 1, kParamInitialPhase: 0, kParamRandomPhase: 0 };
    settings[`RoutingSlot ${id}`] = { kParamRoutingDest: route };
    settings[`LFO ${id}`] = {
      kParamBeatSync: false,
      kParamRate: 100 * (knob * (AT_ZERO + (GROWTH * NATURAL_NOTE) ** 2 / 2)) ** 4,
      kParamMode: wave.isLoop ? "Retrig" : "Envelope",
    };
    modulations.push(
      [lfo + id, `WTOsc ${id}`, "kParamTablePos", 100],
      [note, `LFO ${id}`, "kParamRate", 100 * knob * GROWTH * AT_ZERO],
      [note, `LFO ${id}`, "kParamRate", 50 * knob * GROWTH ** 2, note],
    );
    if (wild > 0) modulations.push(...tune(id % 2 === 0 ? random1 : random2, wild, takes, id));
  });

  return { settings, modulations, waves, curves };
}

/** Makes a sound higher or lower, and with that also shorter or longer */
export function tune(source: number, semitones: number, takes: Take[], only?: number): Modulations {
  return takes.flatMap(({ wave, pitch = 0 }, id): Modulations => {
    if (only !== undefined && only !== id) return [];

    const more = 100 * knobFor(wave.seconds, pitch) * (2 ** (semitones / 48) - 1);

    return [
      [source, `Oscillator ${id}`, "kParamCoarsePit", semitones * SEMITONE],
      [source, `LFO ${id}`, "kParamRate", more * AT_ZERO],
      [source, `LFO ${id}`, "kParamRate", more * GROWTH, note],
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
