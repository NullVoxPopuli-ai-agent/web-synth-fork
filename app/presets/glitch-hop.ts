import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  hits,
  PULSE,
  type Recipe,
  SAW,
  SINE,
  SQUARE,
  steps,
  TO_DIRECT,
  TO_FILTER,
  VOCAL,
} from "./recipe.ts";

const { env, lfo, macro, modWheel, velocity } = SOURCES;

const MONO = { kParamMonoToggle: true, kParamLegato: true };

export const GLITCH_HOP: Recipe[] = [
  {
    name: "Talking Robot",
    tags: ["Glitch-hop", "Bass", "Growl"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.8 },
      "WTOsc 0": {
        kParamTablePos: SAW,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kPD_OSC",
        kParamWarp: 0.1,
      },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: SINE, kParamRandomPhase: 0 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.6, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "FormantTWO",
        kParamFreq: 0.25,
        kParamReso: 55,
      },
      "LFO 0": { kParamRate: bars(1 / 4), kParamSmooth: 8 },
      Global: { ...MONO, kParamMasterVolume: 0.64, kParamPortamentoTime: 0.05 },
    },
    curves: { 0: { xs: [0, 0.3, 0.55, 1], ys: [0, 1, 0.35, 0], bends: [0.6, 0.5, 0.4] } },
    effects: [
      ["FXComp", { kParamMultiband: true, kParamWet: 55 }],
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 40, kParamWet: 75 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 60],
      [lfo, "WTOsc 0", "kParamWarp", 35],
      [macro, "LFO 0", "kParamRate", 14],
      [macro + 1, "WTOsc 0", "kParamWarp", 40],
    ],
    macros: ["Speed", "Dirt"],
  },
  {
    name: "Broken Steps",
    tags: ["Glitch-hop", "Bass"],
    settings: {
      "Oscillator 0": { kParamOctave: -1 },
      "WTOsc 0": { kParamTablePos: SQUARE, kParamWarpMenu: "kSync", kParamWarp: 0.05 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.6, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL24",
        kParamFreq: 0.3,
        kParamReso: 40,
        kParamDrive: 40,
      },
      "LFO 0": { kParamRate: bars(1), kParamSmooth: 6 },
      "LFO 1": { kParamRate: bars(1 / 2), kParamSmooth: 6 },
      Global: { kParamMasterVolume: 0.6, ...MONO },
    },
    curves: {
      0: steps(0.9, 0.2, 0.6, 0, 1, 0.1, 0.1, 0.7, 0, 0.8, 0.3, 1, 0.5, 0, 0.9, 0.4),
      1: steps(0, 0.6, 0.15, 1, 0.3, 0.8),
    },
    effects: [
      ["FXDistortion", { kParamMode: "kHardClip", kParamDrive: 30, kParamWet: 50 }],
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 10, kParamWet: 40 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 48],
      [lfo + 1, "WTOsc 0", "kParamWarp", 45],
      [macro, "FXDistortion 1", "kParamDrive", 60],
    ],
    macros: ["Crush"],
  },
  {
    name: "Stutter Chord",
    tags: ["Glitch-hop", "Stab"],
    settings: {
      Global: { kParamMasterVolume: 0.74 },

      "Oscillator 0": { kParamVolume: 0, kParamUnison: 4, kParamDetune: 0.12 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamUnison: 3, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: PULSE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL12",
        kParamFreq: 0.72,
        kParamReso: 20,
      },
      "LFO 0": { kParamRate: bars(1), kParamSmooth: 5 },
      "Env 0": { kParamRelease: 0.12 },
    },
    // long and short holes, with a roll at the end
    curves: { 0: steps(1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0) },
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 14, kParamWet: 35 }],
      ["FXHyperD", { kParamWet: 25, kParamDimEWet: 25 }],
      ["FXReverb", { kParamWet: 14, kParamSize: 25 }],
    ],
    modulations: [
      [lfo, "Oscillator 0", "kParamVolume", 65],
      [lfo, "Oscillator 1", "kParamVolume", 40],
      [macro, "VoiceFilter 0", "kParamFreq", -50],
    ],
    macros: ["Close"],
  },
  {
    name: "Funk Squelch",
    tags: ["Glitch-hop", "Lead"],
    settings: {
      "Oscillator 0": { kParamVolume: 0.75 },
      "WTOsc 0": {
        kParamTablePos: SQUARE,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kPWM",
        kParamWarp: 0.3,
      },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1, kParamFine: 6 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderAcid",
        kParamFreq: 0.3,
        kParamReso: 72,
        kParamDrive: 30,
      },
      "Env 0": { kParamDecay: 0.5, kParamSustain: 0.6, kParamRelease: 0.08 },
      "Env 1": { kParamAttack: 0.02, kParamDecay: 0.24, kParamSustain: 0.1, kParamRelease: 0.1 },
      Global: { kParamMasterVolume: 0.75, kParamMonoToggle: true, kParamPortamentoTime: 0.07 },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 20, kParamWet: 45 }],
      ["FXPhaser", { kParamWet: 25 }],
      ["FXDelay", { kParamWet: 12 }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 42],
      [velocity, "VoiceFilter 0", "kParamFreq", 12],
      [modWheel, "VoiceFilter 0", "kParamFreq", 25],
    ],
  },
  {
    name: "Circuit Bent",
    tags: ["Glitch-hop", "FX"],
    settings: {
      "Oscillator 0": { kParamOctave: -2, kParamVolume: 0.7 },
      "WTOsc 0": {
        kParamTablePos: SQUARE,
        kParamWarpMenu: "kQuantize",
        kParamWarp: 0.35,
        kParamXfadeMode: true,
      },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "SampHold",
        kParamFreq: 0.75,
        kParamReso: 10,
      },
      "LFO 0": { kParamType: "RandomSH", kParamRate: bars(1 / 16) },
      "LFO 1": { kParamType: "RandomSH", kParamRate: bars(1 / 8) },
      "LFO 2": { kParamRate: bars(1 / 2), kParamSmooth: 4 },
      Global: { kParamMasterVolume: 0.79, kParamMonoToggle: true },
    },
    curves: { 2: steps(1, 1, 0.5, 1, 0.5, 1, 1, 0.75) },
    effects: [
      ["FXDistortion", { kParamMode: "kZeroSquare", kParamDrive: 12, kParamWet: 25 }],
      ["FXDelay", { kParamWet: 15, kParamFeedback: 25 }],
    ],
    modulations: [
      [lfo, "WTOsc 0", "kParamTablePos", 60],
      [lfo + 1, "VoiceFilter 0", "kParamFreq", -30],
      // an octave down on some steps
      [lfo + 2, "Oscillator 0", "kParamCoarsePit", 18.75],
      [macro, "WTOsc 0", "kParamWarp", 50],
    ],
    macros: ["Bits"],
  },
  {
    name: "Rubber Zap",
    tags: ["Glitch-hop", "Stab"],
    settings: {
      Global: { kParamMasterVolume: 0.67 },

      "Oscillator 0": { kParamVolume: 0.8 },
      "WTOsc 0": {
        kParamTablePos: VOCAL,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kBendPos",
        kParamWarp: 0.2,
      },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "German",
        kParamFreq: 0.55,
        kParamReso: 30,
      },
      "Env 0": { kParamDecay: 0.35, kParamSustain: 0, kParamRelease: 0.1 },
      "Env 1": { kParamDecay: 0.11, kParamSustain: 0, kParamRelease: 0.08 },
      "LFO 0": { kParamRate: bars(1 / 16), kParamMode: "Envelope" },
    },
    curves: { 0: hits(1, 0.6) },
    effects: [
      ["FXDistortion", { kParamMode: "kSinFold", kParamDrive: 22, kParamWet: 40 }],
      ["FXDelay", { kParamWet: 16 }],
    ],
    modulations: [
      [env + 1, "Oscillator 0", "kParamCoarsePit", 18.75],
      [env + 1, "VoiceFilter 0", "kParamFreq", 35],
      [lfo, "WTOsc 0", "kParamWarp", 45],
    ],
  },
];
