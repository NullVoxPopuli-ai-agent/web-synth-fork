import { SOURCES } from "#synth/patch.ts";

import { type Recipe, SINE, TO_DIRECT, TO_MAIN, type Values } from "./recipe.ts";
import { line } from "./speech.ts";
import { SEMITONE } from "./vocals.ts";

import type { Wave } from "./waves.ts";
import type { Curve } from "#synth/curve.ts";

const { env, lfo } = SOURCES;

export type Effect = NonNullable<Recipe["effects"]>[number];
export type Modulations = NonNullable<Recipe["modulations"]>;

export const room = (wet: number, size = 45, type = "kHall"): Effect => [
  "FXReverb",
  { kParamType: type, kParamWet: wet, kParamSize: size },
];
export const dirt = (mode: string, drive: number, wet = 100): Effect => [
  "FXDistortion",
  { kParamMode: mode, kParamDrive: drive, kParamWet: wet },
];
/** Pushes the quiet parts of the lows, mids and highs up */
export const squash = (wet: number): Effect => [
  "FXComp",
  { kParamMultiband: true, kParamWet: wet },
];
export const clear = (mud: number, air: number): Effect => [
  "FXEQ",
  {
    kParamType1: "1",
    kParamFreq1: 300,
    kParamReso1: 25,
    kParamGain1: -mud,
    kParamFreq2: 3600,
    kParamGain2: air,
  },
];
export const wide = (wet: number): Effect => [
  "FXHyperD",
  { kParamWet: wet, kParamDimEWet: wet * 1.4 },
];

export const MONO = { kParamMonoToggle: true };
export const GLIDE = { ...MONO, kParamLegato: true, kParamPortamentoTime: 0.06 };

export interface Layer {
  wave: Wave;
  /** From the first to the last moment */
  seconds: number;
  volume?: number;
  octave?: number;
  /** How it goes through the moments. Without one, it is a straight line. */
  curve?: Curve;
  /** The LFO starts again at the end, at this length of a note */
  repeats?: number;
  settings?: Values;
  route?: string;
}

interface Moving extends Omit<Recipe, "waves" | "settings"> {
  layers: Layer[];
  volume: number;
  /** A pure tone under it that skips the effects */
  sub?: number;
  subOctave?: number;
  global?: Values;
  /** In seconds. Without a decay, it holds as long as the key. */
  decay?: number;
  sustain?: number;
  release?: number;
  /** It starts this many semitones too high, and falls to the note in this many seconds */
  drop?: [semitones: number, seconds: number];
  settings?: Recipe["settings"];
}

/** Tables that play at the pitch of the key, and that an LFO goes through: see bounce-waves.ts */
export function moving({
  layers,
  volume,
  sub = 0,
  subOctave = -1,
  global = GLIDE,
  decay,
  sustain = 0,
  release = 0.08,
  drop,
  settings = {},
  modulations = [],
  curves = {},
  ...rest
}: Moving): Recipe {
  const own: Recipe["settings"] = {};
  const moves: Modulations = [];
  const waves: NonNullable<Recipe["waves"]> = {};
  const shapes: NonNullable<Recipe["curves"]> = {};

  layers.forEach(({ wave, seconds, volume: loud = 0.85, octave = -1, ...layer }, id) => {
    waves[id] = wave;
    shapes[id] = layer.curve ?? line([0, 0], [1, 1]);
    own[`Oscillator ${id}`] = {
      kParamEnable: true,
      kParamVolume: loud,
      kParamOctave: octave,
      ...layer.settings,
      ...settings[`Oscillator ${id}`],
    };
    own[`WTOsc ${id}`] = {
      kParamTablePos: 1,
      kParamRandomPhase: 0,
      ...settings[`WTOsc ${id}`],
    };
    own[`RoutingSlot ${id}`] = { kParamRoutingDest: layer.route ?? TO_MAIN };
    own[`LFO ${id}`] = layer.repeats
      ? { kParamRate: layer.repeats, kParamMode: "Retrig" }
      : { kParamBeatSync: false, kParamRate: 1 / seconds, kParamMode: "Envelope" };
    moves.push([lfo + id, `WTOsc ${id}`, "kParamTablePos", 100]);
    if (drop) moves.push([env + 3, `Oscillator ${id}`, "kParamCoarsePit", drop[0] * SEMITONE]);
  });

  if (sub > 0) {
    own["Oscillator 4"] = { kParamEnable: true, kParamVolume: sub, kParamOctave: subOctave };
    own["RoutingSlot 4"] = { kParamRoutingDest: TO_DIRECT };
  }

  return {
    ...rest,
    waves,
    curves: { ...shapes, ...curves },
    settings: {
      Global: { kParamMasterVolume: volume, ...global },
      "Env 0": {
        kParamAttack: 0.0005,
        kParamRelease: release,
        ...(decay === undefined ? {} : { kParamDecay: decay, kParamSustain: sustain }),
      },
      ...(drop ? { "Env 3": { kParamAttack: 0, kParamDecay: drop[1], kParamSustain: 0 } } : {}),
      ...settings,
      ...own,
    },
    modulations: [...moves, ...modulations],
  };
}

/** An oscillator with one of the shapes of our default table */
export const plain = (
  id: number,
  shape: number,
  volume: number,
  more: Values = {},
  route = TO_MAIN,
): Recipe["settings"] => ({
  [`Oscillator ${id}`]: { kParamEnable: true, kParamVolume: volume, ...more },
  [`WTOsc ${id}`]: { kParamTablePos: shape, ...(shape === SINE ? { kParamRandomPhase: 0 } : {}) },
  [`RoutingSlot ${id}`]: { kParamRoutingDest: route },
});
