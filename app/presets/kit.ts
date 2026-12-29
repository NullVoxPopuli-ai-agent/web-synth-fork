import { SOURCES } from "#synth/patch.ts";

import { bars } from "./recipe.ts";
import { SEMITONE } from "./vocals.ts";

import type { Effect, Modulations } from "./moving.ts";

const { lfo, macro, modWheel } = SOURCES;

type Move = Modulations[number];

export const CHORUS: Effect = ["FXChorus", { kParamWet: 40 }];
export const DEEP_CHORUS: Effect = [
  "FXChorus",
  { kParamWet: 55, kParamRate: 0.4, kParamDepth: 14 },
];
export const PHASER: Effect = ["FXPhaser", { kParamRate: 0.2, kParamWet: 50, kParamDepth: 70 }];
export const FLANGER: Effect = ["FXFlanger", { kParamRate: 0.15, kParamWet: 45, kParamDepth: 60 }];
export const crush = (amount: number, wet: number): Effect => [
  "FXDistortion",
  { kParamMode: "kDownsample", kParamDrive: amount, kParamWet: wet },
];
export const sweep = (type: string, cutoff: number, resonance = 30): Effect => [
  "FXFilter",
  { kParamType: type, kParamFreq: cutoff, kParamReso: resonance },
];
export const free = (rate: number) => ({
  kParamBeatSync: false,
  kParamRate: rate,
  kParamMode: "Free",
});
export const synced = (length: number) => ({ kParamRate: bars(length), kParamSmooth: 4 });
export const slide = (seconds: number) => ({
  kParamMonoToggle: true,
  kParamLegato: true,
  kParamPortamentoTime: seconds,
});
export const VIBRATO = { "LFO 4": { kParamBeatSync: false, kParamRate: 5.4, kParamRise: 0.4 } };
export const vibrato = (cents: number, voices = 3): Modulations =>
  Array.from({ length: voices }, (_, id): Move => [
    lfo + 4,
    `Oscillator ${id}`,
    "kParamFine",
    cents / 2,
  ]);
export const ROOMY = ["Open", "Dirt", "Room"];
export const roomy = (slot: number): Move => [macro + 2, `FXReverb ${slot}`, "kParamWet", 45];
export const warping = (source: number, voice: number, amount: number): Move => [
  source,
  `WTOsc ${voice}`,
  "kParamWarp",
  amount,
];
export const sweeping = (source: number, slot: number, amount: number): Move => [
  source,
  `FXFilter ${slot}`,
  "kParamFreq",
  amount,
];
export const louder = (source: number, voice: number, amount: number): Move => [
  source,
  `Oscillator ${voice}`,
  "kParamVolume",
  amount,
];
export const higher = (source: number, voice: number, semitones: number): Move => [
  source,
  `Oscillator ${voice}`,
  "kParamCoarsePit",
  semitones * SEMITONE,
];
export const faster = (id: number): Move => [modWheel, `LFO ${id}`, "kParamRate", 9];
