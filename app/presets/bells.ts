import { SOURCES } from "#synth/patch.ts";

import { type Recipe, SINE, TO_FILTER, TRIANGLE } from "./recipe.ts";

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
];
