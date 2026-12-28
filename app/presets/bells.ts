import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  BUS,
  hits,
  keys,
  type Recipe,
  SINE,
  steps,
  stepsOf,
  TO_FILTER,
  TO_MAIN,
  TRIANGLE,
} from "./recipe.ts";

const { env, lfo, macro, modWheel, velocity } = SOURCES;

/** A sine that starts at the same place each time, so that each hit sounds the same */
const PURE = { kParamTablePos: SINE, kParamRandomPhase: 0 };

/** Another oscillator bends the sine, which is where the metal comes from */
const struck = (amount: number) => ({ ...PURE, kParamWarpMenu: "kPD_OSC", kParamWarp: amount });

/** Only heard through what it does to another oscillator */
const SILENT = { kParamEnable: true, kParamVolume: 0 };

export const BELLS: Recipe[] = [
  {
    name: "Glass Bell",
    tags: ["Bells", "Keys"],
    settings: {
      Global: { kParamMasterVolume: 0.69 },

      "Oscillator 0": { kParamVolume: 0.7 },
      "WTOsc 0": struck(0.06),
      // 3.5 times the note
      "Oscillator 1": { ...SILENT, kParamOctave: 1, kParamPitch: 9.69 },
      "WTOsc 1": PURE,
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.3, kParamOctave: 2, kParamFine: 4 },
      "WTOsc 2": PURE,
      "Env 0": { kParamDecay: 3.2, kParamSustain: 0, kParamRelease: 1.6 },
      "Env 1": { kParamDecay: 0.7, kParamSustain: 0, kParamRelease: 0.5 },
    },
    effects: [
      ["FXChorus", { kParamWet: 20, kParamRate: 0.3 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 30, kParamSize: 55 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 28],
      [velocity, "WTOsc 0", "kParamWarp", 14],
      [env + 1, "Oscillator 2", "kParamVolume", 30],
      [macro, "WTOsc 0", "kParamWarp", 30],
      [macro + 1, "FXReverb 1", "kParamWet", 45],
    ],
    macros: ["Hardness", "Space"],
  },
  {
    name: "Cathedral Bell",
    tags: ["Bells", "Dark"],
    settings: {
      Global: { kParamMasterVolume: 0.66 },

      // the tones of a church bell: the hum an octave down, the note, and a minor third
      "Oscillator 0": { kParamVolume: 0.6 },
      "WTOsc 0": struck(0.05),
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.42, kParamOctave: 1, kParamPitch: 3.1 },
      "WTOsc 1": PURE,
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.35,
        kParamOctave: 2,
        kParamPitch: 7.2,
        kParamUnison: 2,
        kParamDetune: 0.04,
      },
      "WTOsc 2": PURE,
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "Pink" },
      "Env 0": { kParamDecay: 7, kParamSustain: 0, kParamRelease: 4 },
      "Env 1": { kParamDecay: 1.4, kParamSustain: 0, kParamRelease: 1.2 },
      "Env 2": { kParamDecay: 0.05, kParamSustain: 0 },
    },
    effects: [["FXReverb", { kParamType: "kHall", kParamWet: 42, kParamSize: 90 }]],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 30],
      [env + 1, "Oscillator 2", "kParamVolume", 25],
      [env + 2, "Oscillator 3", "kParamVolume", 45],
      [macro, "FXReverb 0", "kParamWet", 50],
    ],
    macros: ["Space"],
  },
  {
    name: "Music Box",
    tags: ["Bells", "Keys"],
    settings: {
      Global: { kParamMasterVolume: 0.77 },

      "Oscillator 0": { kParamVolume: 0.65, kParamOctave: 1 },
      "WTOsc 0": { ...PURE, kParamTablePos: 8 },
      // the short tick of the comb
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 3, kParamPitch: 7.8 },
      "WTOsc 1": PURE,
      "Env 0": { kParamDecay: 1.5, kParamSustain: 0, kParamRelease: 1 },
      "Env 1": { kParamDecay: 0.09, kParamSustain: 0, kParamRelease: 0.08 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.7, kParamMode: "Free" },
    },
    effects: [
      ["FXDelay", { kParamWet: 14, kParamFeedback: 30 }],
      ["FXReverb", { kParamWet: 24, kParamSize: 30 }],
    ],
    modulations: [
      [env + 1, "Oscillator 1", "kParamVolume", 50],
      // an old spring does not turn evenly
      [lfo, "Oscillator 0", "kParamFine", 4],
      [modWheel, "Oscillator 0", "kParamFine", 12],
    ],
  },
  {
    name: "Ice Chimes",
    tags: ["Bells", "FX"],
    settings: {
      Global: { kParamMasterVolume: 0.98 },

      "Oscillator 0": { kParamVolume: 0.6, kParamOctave: 1, kParamUnison: 3, kParamDetune: 0.05 },
      "WTOsc 0": { ...PURE, kParamWarpMenu: "kRM_OSC", kParamWarp: 0.55 },
      "Oscillator 1": { ...SILENT, kParamOctave: 1, kParamPitch: 5.6 },
      "WTOsc 1": PURE,
      "Env 0": { kParamDecay: 1.1, kParamSustain: 0, kParamRelease: 1.1 },
      "Env 1": { kParamDecay: 0.25, kParamSustain: 0, kParamRelease: 0.3 },
      "Arp 0": { kParamEnabled: true },
      "ArpClip 0": { kParamShape: "RandNoDup", kParamTransposeRange: 2, kParamChance: 80 },
    },
    effects: [
      ["FXDelay", { kParamWet: 32, kParamFeedback: 55 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 38, kParamSize: 75 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 40],
      [SOURCES.random1, "Oscillator 0", "kParamPan", 40],
      [macro, "ArpClip 0", "kParamChance", -60],
    ],
    macros: ["Sparse"],
  },
  {
    name: "Haunted Bell",
    tags: ["Bells", "Dark"],
    settings: {
      Global: { kParamMasterVolume: 0.77 },

      "Oscillator 0": { kParamVolume: 0.65 },
      "WTOsc 0": struck(0.12),
      // a tritone and a bit, which does not fit with anything
      "Oscillator 1": { ...SILENT, kParamPitch: 6.4 },
      "WTOsc 1": PURE,
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.35, kParamFine: -22, kParamOctave: 1 },
      "WTOsc 2": { ...PURE, kParamTablePos: TRIANGLE },
      "Env 0": { kParamDecay: 4.5, kParamSustain: 0, kParamRelease: 3 },
      "Env 1": { kParamDecay: 2, kParamSustain: 0, kParamRelease: 1.5 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.25, kParamMode: "Free" },
    },
    effects: [
      ["FXBode", { kParamShift: 12, kParamRange: 60, kParamFeedback: 35, kParamWet: 35 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 45, kParamSize: 80 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 30],
      [lfo, "Oscillator 0", "kParamFine", 10],
      [macro, "FXBode 0", "kParamShift", 40],
    ],
    macros: ["Dread"],
  },
  {
    name: "Gamelan",
    tags: ["Bells", "Percussion"],
    settings: {
      Global: { kParamMasterVolume: 0.79 },

      "Oscillator 0": { kParamVolume: 0.6 },
      "WTOsc 0": struck(0.1),
      "Oscillator 1": { ...SILENT, kParamOctave: 1, kParamPitch: 5.3 },
      "WTOsc 1": PURE,
      // two bars that are a little apart, so that they beat
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.5, kParamHzOffset: 6 },
      "WTOsc 2": struck(0.1),
      "RoutingSlot 0": { kParamRoutingDest: TO_FILTER },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "B12",
        kParamFreq: 0.6,
        kParamReso: 5,
        kParamWet: 45,
      },
      "Env 0": { kParamDecay: 1.8, kParamSustain: 0, kParamRelease: 0.9 },
      "Env 1": { kParamDecay: 0.3, kParamSustain: 0, kParamRelease: 0.3 },
    },
    effects: [["FXReverb", { kParamWet: 20, kParamSize: 40 }]],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 38],
      [env + 1, "WTOsc 2", "kParamWarp", 38],
      [velocity, "WTOsc 0", "kParamWarp", 12],
    ],
  },

  {
    name: "Frozen Lake",
    tags: ["Bells", "Texture", "Evolving"],
    settings: {
      Global: { kParamMasterVolume: 0.75 },
      "Oscillator 0": { kParamVolume: 0.65 },
      "WTOsc 0": struck(0.05),
      "Oscillator 1": { ...SILENT, kParamOctave: 1, kParamPitch: 9.69 },
      "WTOsc 1": PURE,
      // the ice under the bell: a choir of sines that comes up when the bell is gone
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0,
        kParamUnison: 7,
        kParamDetune: 0.2,
        kParamUnisonStack: "kOctaveFifth2",
      },
      "WTOsc 2": { kParamTablePos: TRIANGLE, kParamUnisonWTPos: 20 },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER, kParamFXBus1Level: 40 },
      "RoutingSlot 0": { kParamFXBus1Level: 45 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "Phase24P",
        kParamFreq: 0.5,
        kParamReso: 45,
      },
      "Env 0": { kParamDecay: 9, kParamSustain: 0.3, kParamRelease: 3 },
      "Env 1": { kParamDecay: 0.8, kParamSustain: 0, kParamRelease: 0.6 },
      "Env 2": { kParamAttack: 2.2, kParamDecay: 5, kParamSustain: 0.5, kParamRelease: 2.5 },
      "LFO 0": { kParamType: "Lorenz", kParamBeatSync: false, kParamRate: 0.4, kParamMode: "Free" },
    },
    effects: [["FXReverb", { kParamType: "kHall", kParamWet: 26, kParamSize: 70 }]],
    // cracks that run over the ice
    bus: [
      ["FXDelay", { kParamWet: 60, kParamFeedback: 65 }],
      [
        "FXBode",
        {
          kParamShift: 25,
          kParamRange: 40,
          kParamFeedback: 45,
          kParamDelayTime: 0.2,
          kParamWet: 70,
        },
      ],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 80, kParamSize: 90 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 30],
      [velocity, "WTOsc 0", "kParamWarp", 12, env + 1],
      [env + 2, "Oscillator 2", "kParamVolume", 45],
      [lfo, "VoiceFilter 0", "kParamFreq", 30],
      [lfo, `FXBode ${BUS + 1}`, "kParamShift", 15],
      [macro, "Oscillator 2", "kParamVolume", 40],
      [macro + 1, "RoutingSlot 0", "kParamFXBus1Level", 55],
    ],
    macros: ["Ice", "Cracks"],
  },
  {
    name: "Clockwork Garden",
    tags: ["Bells", "Arp", "Texture"],
    settings: {
      Global: { kParamMasterVolume: 0.81 },
      "RoutingSlot 0": { kParamRoutingDest: TO_MAIN },
      "Oscillator 0": { kParamVolume: 0.6, kParamOctave: 1 },
      "WTOsc 0": struck(0.04),
      "Oscillator 1": { ...SILENT, kParamOctave: 1, kParamPitch: 5.3 },
      "WTOsc 1": PURE,
      // wood, an octave below, only on some notes
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0 },
      "WTOsc 2": {
        ...PURE,
        kParamTablePos: TRIANGLE,
        kParamWarpMenu: "kFM_NOISE",
        kParamWarp: 0.1,
      },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "B24", kParamFreq: 0.8, kParamReso: 60 },
      "Env 0": { kParamDecay: 0.9, kParamSustain: 0, kParamRelease: 0.6 },
      "Env 1": { kParamDecay: 0.14, kParamSustain: 0, kParamRelease: 0.1 },
      "Env 2": { kParamDecay: 0.03, kParamSustain: 0 },
      // five against sixteen, so that the gears line up only once in a while
      "LFO 0": { kParamRate: bars(1 / 2), kParamDotted: true, kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(1), kParamTriplets: true, kParamMode: "Free" },
      "ArpClip 0": {
        kParamRate: stepsOf(1 / 16),
        kParamGate: 60,
        kParamWrapRange: 2,
        kParamTransposeShift: 12,
      },
    },
    pattern: keys(
      "0! . 2 1? 3! . 1? 2 4! 0? . 3 2! . 1 5? 0! 3 . 1? 2! . 4 3? 1! . 5 . 2! 6 4? 3?",
    ),
    curves: { 0: steps(1, 0, 0.6, 0, 0.3), 1: steps(0, 0.8, 0.2, 1, 0, 0.5, 0) },
    effects: [
      ["FXDelay", { kParamWet: 26, kParamFeedback: 48, kParamOffsetR: 1.33 }],
      ["FXReverb", { kParamWet: 28, kParamSize: 45 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 30],
      [lfo, "Oscillator 2", "kParamVolume", 55],
      [lfo + 1, "WTOsc 0", "kParamWarp", 25],
      [env + 2, "Oscillator 3", "kParamVolume", 50, lfo + 1],
      [SOURCES.random1, "Oscillator 0", "kParamPan", 40],
      [lfo, "VoiceFilter 0", "kParamFreq", 14],
      [macro, "ArpClip 0", "kParamChance", -60],
      [macro + 1, "ArpClip 0", "kParamTransposeRange", 13],
    ],
    macros: ["Rust", "Bloom"],
  },
  {
    name: "Singing Bowl",
    tags: ["Bells", "Drone", "Evolving"],
    settings: {
      Global: { kParamMasterVolume: 0.59 },
      "RoutingSlot 0": { kParamRoutingDest: TO_MAIN },
      // pairs of tones that are almost the same, so that each one beats at its own speed
      "Oscillator 0": { kParamVolume: 0.65, kParamUnison: 2, kParamDetune: 0.03 },
      "WTOsc 0": struck(0.02),
      "Oscillator 1": {
        kParamEnable: true,
        kParamVolume: 0.4,
        kParamOctave: 1,
        kParamPitch: 5.2,
        kParamHzOffset: 1.3,
        kParamUnison: 2,
        kParamDetune: 0.025,
      },
      "WTOsc 1": PURE,
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.22,
        kParamOctave: 2,
        kParamPitch: 5.4,
        kParamUnison: 2,
        kParamDetune: 0.03,
      },
      "WTOsc 2": PURE,
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "Pink" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      // the stick that goes around the rim
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "B24",
        kParamFreq: 0.5282,
        kParamReso: 88,
        kParamKeyTrack: true,
      },
      "Env 0": { kParamAttack: 0.01, kParamDecay: 12, kParamSustain: 0.5, kParamRelease: 5 },
      "Env 1": { kParamAttack: 2.5, kParamRelease: 2 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.32, kParamMode: "Free" },
      "LFO 1": {
        kParamType: "Rossler",
        kParamBeatSync: false,
        kParamRate: 0.35,
        kParamMode: "Free",
      },
    },
    effects: [
      ["FXChorus", { kParamWet: 12, kParamRate: 0.15 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 42, kParamSize: 85 }],
    ],
    modulations: [
      [env + 1, "Oscillator 3", "kParamVolume", 45, lfo],
      [lfo, "Oscillator 0", "kParamPan", 25],
      [lfo + 1, "Oscillator 1", "kParamVolume", 25],
      [lfo + 1, "Oscillator 2", "kParamVolume", 20],
      [lfo + 1, "WTOsc 0", "kParamWarp", 16],
      [modWheel, "Oscillator 3", "kParamVolume", 35],
    ],
  },
  {
    name: "Rust Chimes",
    tags: ["Bells", "Texture", "Metal"],
    settings: {
      Global: { kParamMasterVolume: 0.91 },
      // a burst of noise goes around in two combs, like a wave in a pipe
      "Oscillator 0": { kParamEnable: false },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.2, kParamOctave: 1 },
      "WTOsc 1": { ...PURE, kParamWarpMenu: "kRM_NOISE", kParamWarp: 0.35 },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 0 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 0 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "CombP",
        kParamFreq: 0.4402,
        kParamReso: 96,
        kParamKeyTrack: true,
      },
      "VoiceFilter 1": {
        kParamEnable: true,
        kParamType: "CombHL6P",
        kParamFreq: 0.5834,
        kParamReso: 94,
        kParamKeyTrack: true,
      },
      "RoutingSlot 6": { kParamFXBus1Level: 45 },
      "Env 0": { kParamDecay: 3.5, kParamSustain: 0.1, kParamRelease: 2 },
      "Env 1": { kParamDecay: 0.03, kParamSustain: 0, kParamRelease: 0.03 },
      // the wind hits them again
      "LFO 0": { kParamType: "RandomSH", kParamRate: bars(1 / 8), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(1 / 8) },
    },
    curves: { 1: hits(1, 0) },
    effects: [["FXReverb", { kParamWet: 26, kParamSize: 50 }]],
    bus: [
      ["FXDistortion", { kParamMode: "kSinFold", kParamDrive: 25, kParamWet: 60 }],
      ["FXDelay", { kParamWet: 50, kParamFeedback: 55 }],
      ["FXReverb", { kParamType: "kVintage", kParamWet: 60, kParamSize: 70 }],
    ],
    modulations: [
      [env + 1, "Oscillator 3", "kParamVolume", 75],
      [lfo + 1, "Oscillator 3", "kParamVolume", 28, lfo],
      [lfo, "RoutingSlot 3", "kParamFilterBalance", 40],
      [SOURCES.random2, "VoiceFilter 1", "kParamFreq", 1.2],
      [macro, "Oscillator 3", "kParamVolume", 22],
      [macro + 1, "RoutingSlot 6", "kParamFXBus1Level", 50],
    ],
    macros: ["Wind", "Rust"],
  },
  {
    name: "Aurora Bells",
    tags: ["Bells", "Texture", "Pad"],
    settings: {
      Global: { kParamMasterVolume: 0.86 },
      "Oscillator 0": {
        kParamVolume: 0.6,
        kParamUnison: 5,
        kParamDetune: 0.08,
        kParamUnisonWarp: 30,
      },
      // each voice is bent by another amount, so one key is a small carillon
      "WTOsc 0": struck(0.12),
      "Oscillator 1": { ...SILENT, kParamOctave: 1, kParamPitch: 7 },
      "WTOsc 1": PURE,
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.3,
        kParamOctave: 1,
        kParamUnison: 6,
        kParamDetune: 0.16,
      },
      "WTOsc 2": {
        kParamTablePos: SINE,
        kParamUnisonWTPos: 30,
        kParamWarpMenu: "kMirror",
        kParamWarp: 0.2,
      },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "Phase48HL6P",
        kParamFreq: 0.45,
        kParamReso: 65,
      },
      "Env 0": { kParamDecay: 5, kParamSustain: 0.35, kParamRelease: 2.5 },
      "Env 1": { kParamDecay: 0.6, kParamSustain: 0, kParamRelease: 0.4 },
      "LFO 0": { kParamType: "Lorenz", kParamBeatSync: false, kParamRate: 0.6, kParamMode: "Free" },
      "LFO 1": { kParamBeatSync: false, kParamRate: 0.09, kParamMode: "Free" },
    },
    effects: [
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 45 }],
      ["FXDelay", { kParamWet: 22, kParamFeedback: 55 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 40, kParamSize: 85 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 28],
      [lfo, "VoiceFilter 0", "kParamFreq", 32],
      [lfo, "WTOsc 0", "kParamWarp", 12],
      [lfo + 1, "WTOsc 2", "kParamWarp", 55],
      [lfo + 1, "Oscillator 2", "kParamVolume", 20],
      [modWheel, "VoiceFilter 0", "kParamReso", 25],
      [macro, "WTOsc 2", "kParamTablePos", 60],
    ],
    macros: ["Colors"],
  },
  {
    name: "Sunken Temple",
    tags: ["Bells", "Dark", "Texture"],
    settings: {
      Global: { kParamMasterVolume: 0.68 },
      "Oscillator 0": { kParamVolume: 0.7, kParamOctave: -1 },
      "WTOsc 0": struck(0.1),
      "Oscillator 1": { ...SILENT, kParamOctave: 0, kParamPitch: 5.8 },
      "WTOsc 1": PURE,
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.4,
        kParamPitch: 3.1,
        kParamUnison: 3,
        kParamDetune: 0.06,
      },
      "WTOsc 2": { ...PURE, kParamWarpMenu: "kPD_OSC2", kParamWarp: 0.08 },
      "RoutingSlot 0": { kParamRoutingDest: TO_FILTER, kParamFXBus1Level: 30 },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      // bubbles
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.1 },
      "NoiseOsc 3": { kParamNoiseType: "Brown" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "L12", kParamFreq: 0.6, kParamReso: 20 },
      "VoiceFilter 1": { kParamEnable: true, kParamType: "B24", kParamFreq: 0.5, kParamReso: 85 },
      "Env 0": { kParamAttack: 0.006, kParamDecay: 8, kParamSustain: 0.2, kParamRelease: 4 },
      "Env 1": { kParamDecay: 1.6, kParamSustain: 0, kParamRelease: 1 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.23, kParamMode: "Free" },
      "LFO 1": {
        kParamType: "RandomSH",
        kParamBeatSync: false,
        kParamRate: 9,
        kParamSmooth: 22,
        kParamMode: "Free",
      },
    },
    effects: [
      ["FXChorus", { kParamRate: 0.25, kParamDepth: 14, kParamWet: 40 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 40, kParamSize: 90 }],
    ],
    bus: [
      ["FXBode", { kParamShift: -18, kParamRange: 50, kParamFeedback: 55, kParamDelayTime: 0.35 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 90, kParamSize: 95 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 28],
      [env + 1, "WTOsc 2", "kParamWarp", 22],
      [lfo, "VoiceFilter 0", "kParamFreq", -14],
      [lfo, "Oscillator 0", "kParamFine", 9],
      [lfo + 1, "VoiceFilter 1", "kParamFreq", 22],
      [lfo + 1, "Oscillator 3", "kParamVolume", 25],
      [macro, "VoiceFilter 0", "kParamFreq", -22],
      [macro + 1, "RoutingSlot 0", "kParamFXBus1Level", 60],
    ],
    macros: ["Depth", "Ghosts"],
  },
];
