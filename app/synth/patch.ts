import type { LfoShape } from "./lfo-shape.ts";
import type { Pair } from "./pair.ts";
import type { EffectName } from "./params.ts";
import type { Sample, Zone } from "./sample.ts";
import type { NoteClip } from "./sequence.ts";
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
  /** The second output of each LFO. Only the one of LFO 2 is confirmed, the rest follows from it. */
  lfoY: 39,
  oscillator: 49,
  sub: 52,
  filter: 53,
  activeVoices: 55,
  voiceMod: 56,
  voiceIndex: 58,
  randomSteps: 59,
};

export const SOURCE_COUNT = 64;

const numbered = (name: string, first: number, count: number): [number, string][] =>
  Array.from({ length: count }, (_, i) => [first + i, `${name} ${i + 1}`]);

export const SOURCE_NAMES = new Map<number, string>([
  ...numbered("Env", SOURCES.env, 4),
  ...numbered("LFO", SOURCES.lfo, 10),
  ...Array.from({ length: 10 }, (_, i): [number, string] => [SOURCES.lfoY + i, `LFO ${i + 1} Y`]),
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
  ...numbered("Voice mod", SOURCES.voiceMod, 2),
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
  racks: (EffectName | undefined)[][];
  /** All settings, in the order of the layout */
  values: Float32Array;
  modulations: Modulation[];
  lfos: LfoShape[];
  /** The remap graph of each oscillator */
  graphs: Float32Array[];
  noteCurve: Float32Array;
  velocityCurve: Float32Array;
  /** The ids of the sounds of oscillator A, B, C and the noise */
  sounds: (string | undefined)[];
  /** The ids of the recordings of the convolution effects, by the number of the effect */
  impulses: Record<number, string | undefined>;
  /** The graphs of the distortion effects, by the number of the effect */
  distortionGraphs: Record<number, Float32Array[]>;
  /** The drawn patterns of the arpeggiator, where a note is a place in the held chord */
  arpPatterns: NoteClip[];
  clips: NoteClip[];
  /** For each of the 12 notes, from the key on: how far the nearest note of the scale is */
  scale: number[];
  /** In semitones, for controllers that bend each note by itself */
  mpeBendRange: number;
  /** The preset that this one can morph into */
  morph?: Patch;
}

export type Sound =
  | { kind: "wavetable"; wavetable: Wavetable }
  | { kind: "sample"; sample: Sample }
  | { kind: "zones"; zones: Zone[] };

/** What a finger does on an MPE controller. The bend goes from -1 to 1, and the others from 0 to 1. */
export type Axis = "bend" | "x" | "y" | "z";

export type ToEngine =
  /** `isNew` is false when it is the same preset with a change in its structure */
  | { type: "patch"; patch: Patch; isNew: boolean }
  | { type: "value"; index: number; value: number }
  | { type: "sound"; id: string; sound: Sound }
  | { type: "forget"; ids: string[] }
  /** `channel` is only there for MPE: the MIDI channel, from 1, that this note has for itself */
  | { type: "note-on"; note: number; velocity: number; channel?: number }
  | { type: "note-off"; note: number; velocity: number; channel?: number }
  | { type: "expression"; channel: number; axis: Axis; value: number }
  | { type: "sustain"; isDown: boolean }
  | { type: "bend"; value: number }
  | { type: "mod-wheel"; value: number }
  | { type: "pressure"; value: number; note?: number }
  | { type: "tempo"; bpm: number }
  /** Starts a clip, or stops it */
  | { type: "clip"; id: number }
  /** The places to copy the sound from, by their names in `TAPS` */
  | { type: "taps"; names: string[] }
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
  /** Where the arpeggiator is in a drawn pattern, in beats, or -1 */
  arpPosition: number;
  /** Where each clip is, in beats, or -1 when it does not play */
  clipPositions: Float32Array;
  /** The sound at each place that a scope listens to, since the last status */
  taps: Record<string, Pair>;
}
