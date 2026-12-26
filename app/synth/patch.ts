import type { EffectName } from "./params.ts";
import type { Sample, Zone } from "./sample.ts";
import type { Wavetable } from "./wavetable.ts";

/** The numbers of the modulation sources in a Serum 2 preset */
export const SOURCES = {
  modWheel: 1,
  env: 2,
  lfo: 6,
  velocity: 16,
  note: 17,
  aftertouch: 18,
  polyAftertouch: 19,
  noise: 20,
  random1: 21,
  random2: 22,
  alternate1: 23,
  alternate2: 24,
  macro: 25,
  pitchBend: 33,
  expressionX: 34,
  expressionY: 35,
  expressionZ: 36,
  releaseVelocity: 37,
  fixed: 38,
  oscillator: 49,
  sub: 52,
  filter: 53,
  activeVoices: 55,
  voiceIndex: 58,
  randomSteps: 59,
};

export const SOURCE_COUNT = 64;

const numbered = (name: string, first: number, count: number): [number, string][] =>
  Array.from({ length: count }, (_, i) => [first + i, `${name} ${i + 1}`]);

export const SOURCE_NAMES = new Map<number, string>([
  ...numbered("Env", SOURCES.env, 4),
  ...numbered("LFO", SOURCES.lfo, 10),
  ...numbered("Macro", SOURCES.macro, 8),
  [SOURCES.velocity, "Velocity"],
  [SOURCES.note, "Note"],
  [SOURCES.modWheel, "Mod wheel"],
  [SOURCES.pitchBend, "Pitch bend"],
  [SOURCES.aftertouch, "Aftertouch"],
  [SOURCES.polyAftertouch, "Poly aftertouch"],
  [SOURCES.releaseVelocity, "Release velocity"],
  [SOURCES.random1, "Random 1"],
  [SOURCES.random2, "Random 2"],
  [SOURCES.randomSteps, "Random steps"],
  [SOURCES.alternate1, "Alternate 1"],
  [SOURCES.alternate2, "Alternate 2"],
  [SOURCES.expressionX, "Expression X"],
  [SOURCES.expressionY, "Expression Y"],
  [SOURCES.expressionZ, "Expression Z"],
  [SOURCES.fixed, "Fixed"],
  [SOURCES.oscillator, "Osc A"],
  [SOURCES.oscillator + 1, "Osc B"],
  [SOURCES.oscillator + 2, "Osc C"],
  [SOURCES.sub, "Sub"],
  [SOURCES.noise, "Noise"],
  ...numbered("Filter", SOURCES.filter, 2),
  [SOURCES.activeVoices, "Active voices"],
  [SOURCES.voiceIndex, "Voice index"],
]);

export interface Modulation {
  source: number;
  /** A second source that scales the first, or 0 */
  aux: number;
  /** The number of the setting in the layout, or -1 */
  target: number;
  /** Changes the amount of another modulation, by its place in the list, instead of a setting */
  ofModulation?: number;
  /** -1 to 1 */
  amount: number;
  isBipolar: boolean;
}

/** A preset, in the form that the audio thread uses */
export interface Patch {
  racks: EffectName[][];
  /** All settings, in the order of the layout */
  values: Float32Array;
  modulations: Modulation[];
  lfos: { table: Float32Array; loopFrom: number }[];
  /** The remap graph of each oscillator */
  graphs: Float32Array[];
  noteCurve: Float32Array;
  velocityCurve: Float32Array;
  /** The ids of the sounds of oscillator A, B, C and the noise */
  sounds: (string | undefined)[];
  /** The ids of the recordings of the convolution effects */
  impulses: (string | undefined)[];
  /** The graphs of the distortion effects */
  distortionGraphs: Float32Array[][];
}

export type Sound =
  | { kind: "wavetable"; wavetable: Wavetable }
  | { kind: "sample"; sample: Sample }
  | { kind: "zones"; zones: Zone[] };

export type ToEngine =
  /** `isNew` is false when it is the same preset with a change in its structure */
  | { type: "patch"; patch: Patch; isNew: boolean }
  | { type: "value"; index: number; value: number }
  | { type: "sound"; id: string; sound: Sound }
  | { type: "forget"; ids: string[] }
  | { type: "note-on"; note: number; velocity: number }
  | { type: "note-off"; note: number; velocity: number }
  | { type: "sustain"; isDown: boolean }
  | { type: "bend"; value: number }
  | { type: "mod-wheel"; value: number }
  | { type: "pressure"; value: number; note?: number }
  | { type: "tempo"; bpm: number }
  | { type: "stop" };

/** A look at what plays, for the screen */
export interface EngineStatus {
  voices: number;
  /** 0 to 1 */
  lfoPhases: Float32Array;
  /** The settings that are modulated, and where their knobs are now */
  targets: Int32Array;
  positions: Float32Array;
  peak: number;
}
