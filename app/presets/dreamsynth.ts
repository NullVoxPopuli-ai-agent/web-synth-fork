import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  hits,
  HOLLOW,
  PULSE,
  PUMP,
  type Recipe,
  SAW,
  SINE,
  SQUARE,
  TO_DIRECT,
  TO_FILTER,
  TRIANGLE,
} from "./recipe.ts";

const { env, lfo, macro, modWheel, velocity } = SOURCES;

/**
 * For the sound that fans of GHOST DATA call dreamsynth: wide chords, strings and small bright keys
 * over a heavy bass at a middle tempo. These are our own sounds, not ones of the artist.
 */
export const DREAMSYNTH: Recipe[] = [
  {
    name: "Dream Chords",
    tags: ["GHOST DATA style", "Chords"],
    settings: {
      Global: { kParamMasterVolume: 0.66 },

      "Oscillator 0": { kParamUnison: 8, kParamDetune: 0.16, kParamVolume: 0.35 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": {
        kParamEnable: true,
        kParamUnison: 6,
        kParamDetune: 0.22,
        kParamOctave: 1,
        kParamVolume: 0.25,
      },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.3 },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "L12", kParamFreq: 0.82, kParamReso: 8 },
      "Env 0": { kParamAttack: 0.01, kParamRelease: 0.4 },
      "LFO 0": { kParamRate: bars(1 / 4), kParamSmooth: 6, kParamMode: "Free" },
    },
    curves: { 0: PUMP },
    effects: [
      ["FXHyperD", { kParamWet: 30, kParamDimEWet: 35 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 32, kParamSize: 65 }],
    ],
    modulations: [
      // makes room for a kick on each beat
      [lfo, "Oscillator 0", "kParamVolume", 35],
      [lfo, "Oscillator 1", "kParamVolume", 25],
      [macro, "VoiceFilter 0", "kParamFreq", -50],
      [macro + 1, "FXReverb 1", "kParamWet", 40],
    ],
    macros: ["Close", "Space"],
  },
  {
    name: "Neon Bassline",
    tags: ["GHOST DATA style", "Bass", "80s"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.7 },
      "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 0 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1, kParamFine: 9 },
      "WTOsc 1": { kParamTablePos: PULSE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL24",
        kParamFreq: 0.35,
        kParamReso: 25,
        kParamDrive: 20,
      },
      "Env 0": { kParamDecay: 0.5, kParamSustain: 0.45, kParamRelease: 0.1 },
      "Env 1": { kParamDecay: 0.18, kParamSustain: 0.1, kParamRelease: 0.1 },
      Global: { kParamMasterVolume: 1, kParamMonoToggle: true },
    },
    effects: [
      ["FXChorus", { kParamWet: 28, kParamRate: 0.5 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 32],
      [velocity, "VoiceFilter 0", "kParamFreq", 10],
      [macro, "VoiceFilter 0", "kParamFreq", 35],
    ],
    macros: ["Open"],
  },
  {
    name: "Crystal Keys",
    tags: ["GHOST DATA style", "Keys"],
    settings: {
      Global: { kParamMasterVolume: 0.8 },

      "Oscillator 0": { kParamVolume: 0.7 },
      "WTOsc 0": {
        kParamTablePos: SINE,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kPD_OSC",
        kParamWarp: 0.05,
      },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 0 },
      "WTOsc 1": { kParamTablePos: SINE, kParamRandomPhase: 0 },
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.12,
        kParamOctave: 2,
        kParamUnison: 2,
        kParamDetune: 0.05,
      },
      "WTOsc 2": { kParamTablePos: TRIANGLE },
      "Env 0": { kParamAttack: 0.002, kParamDecay: 2.2, kParamSustain: 0, kParamRelease: 0.7 },
      "Env 1": { kParamDecay: 0.35, kParamSustain: 0, kParamRelease: 0.3 },
    },
    effects: [
      ["FXChorus", { kParamWet: 25, kParamRate: 0.4 }],
      ["FXDelay", { kParamWet: 18 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 34, kParamSize: 60 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 22],
      [velocity, "WTOsc 0", "kParamWarp", 14],
      [env + 1, "Oscillator 2", "kParamVolume", 25],
    ],
  },
  {
    name: "Cinema Strings",
    tags: ["GHOST DATA style", "Strings"],
    settings: {
      Global: { kParamMasterVolume: 0.82 },

      "Oscillator 0": { kParamUnison: 6, kParamDetune: 0.11, kParamVolume: 0.65 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": {
        kParamEnable: true,
        kParamUnison: 4,
        kParamDetune: 0.09,
        kParamOctave: -1,
        kParamVolume: 0.5,
      },
      "WTOsc 1": { kParamTablePos: SAW, kParamWarpMenu: "kASYMPos", kParamWarp: 0.15 },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      // a little of the bow
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.06 },
      "NoiseOsc 3": { kParamNoiseType: "Pink" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LH12",
        kParamFreq: 0.68,
        kParamReso: 5,
        kParamVar: 25,
      },
      "Env 0": { kParamAttack: 0.35, kParamSustain: 0.85, kParamRelease: 0.9 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 5.2, kParamRise: 0.8 },
    },
    effects: [
      ["FXChorus", { kParamWet: 25 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 38, kParamSize: 75 }],
    ],
    modulations: [
      [lfo, "Oscillator 0", "kParamFine", 5],
      [lfo, "Oscillator 1", "kParamFine", 4],
      [modWheel, "VoiceFilter 0", "kParamFreq", 18],
      [macro, "VoiceFilter 0", "kParamFreq", -30],
    ],
    macros: ["Mute"],
  },
  {
    name: "Midtempo Drop",
    tags: ["GHOST DATA style", "Bass"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.07 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kPD_OSC", kParamWarp: 0.12 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: SQUARE, kParamRandomPhase: 0 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.7, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "DirtyMg",
        kParamFreq: 0.3,
        kParamReso: 35,
        kParamDrive: 55,
      },
      "LFO 0": { kParamRate: bars(1), kParamSmooth: 5 },
      Global: {
        kParamMasterVolume: 0.59,

        kParamMonoToggle: true,
        kParamLegato: true,
        kParamPortamentoTime: 0.06,
      },
    },
    curves: { 0: hits(1, 0, 0.6, 0.8, 1, 0.3, 0.9, 0.5) },
    effects: [
      ["FXComp", { kParamMultiband: true, kParamWet: 60 }],
      ["FXDistortion", { kParamMode: "kDiode2", kParamDrive: 45, kParamWet: 80 }],
      ["FXReverb", { kParamWet: 8, kParamSize: 25 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 50],
      [lfo, "WTOsc 0", "kParamWarp", 30],
      [macro, "VoiceFilter 0", "kParamFreq", 25],
    ],
    macros: ["Open"],
  },
  {
    name: "Moonlit Pluck",
    tags: ["GHOST DATA style", "Pluck"],
    settings: {
      Global: { kParamMasterVolume: 0.86 },

      "Oscillator 0": { kParamVolume: 0.7, kParamUnison: 2, kParamDetune: 0.05 },
      "WTOsc 0": { kParamTablePos: HOLLOW },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL12",
        kParamFreq: 0.42,
        kParamReso: 18,
      },
      "Env 0": { kParamDecay: 0.8, kParamSustain: 0, kParamRelease: 0.5 },
      "Env 1": { kParamDecay: 0.16, kParamSustain: 0, kParamRelease: 0.15 },
    },
    effects: [
      ["FXDelay", { kParamWet: 34, kParamFeedback: 50 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 30, kParamSize: 70 }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 38],
      [velocity, "VoiceFilter 0", "kParamFreq", 12],
      [macro, "FXDelay 0", "kParamWet", 40],
    ],
    macros: ["Echo"],
  },
  {
    name: "Star Choir",
    tags: ["GHOST DATA style", "Pad"],
    settings: {
      Global: { kParamMasterVolume: 0.94 },

      "Oscillator 0": { kParamUnison: 5, kParamDetune: 0.13, kParamVolume: 0.7 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": { kParamEnable: true, kParamUnison: 3, kParamOctave: 1, kParamVolume: 0.2 },
      "WTOsc 1": { kParamTablePos: SINE },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "FormantONE",
        kParamFreq: 0.4,
        kParamReso: 35,
      },
      "Env 0": { kParamAttack: 0.7, kParamRelease: 1.6 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.1, kParamMode: "Free" },
    },
    effects: [
      ["FXChorus", { kParamWet: 40 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 45, kParamSize: 80 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 18],
      [modWheel, "VoiceFilter 0", "kParamFreq", 30],
    ],
  },
];
