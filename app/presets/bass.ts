import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  DRIVEN,
  hits,
  type Recipe,
  SAW,
  SINE,
  SQUARE,
  TO_DIRECT,
  TO_FILTER,
  TRIANGLE,
} from "./recipe.ts";

const { env, lfo, macro, modWheel, velocity } = SOURCES;

const MONO = { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.05 };

/** A clean low end that does not go through the filter or the effects */
const CLEAN_SUB = {
  "Oscillator 4": { kParamEnable: true, kParamVolume: 0.65, kParamOctave: -1 },
  "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
};

export const BASSES: Recipe[] = [
  {
    name: "Night Reese",
    tags: ["Bass", "Reese"],
    settings: {
      ...CLEAN_SUB,
      "Oscillator 0": {
        kParamOctave: -1,
        kParamUnison: 2,
        kParamDetune: 0.16,
        kParamUnisonStereo: 60,
      },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": { kParamEnable: true, kParamOctave: -1, kParamFine: 14, kParamVolume: 0.6 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LN12",
        kParamFreq: 0.6,
        kParamReso: 25,
        kParamDrive: 25,
      },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.18, kParamMode: "Free" },
      Global: { kParamMasterVolume: 0.64, ...MONO },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kTapeSat", kParamDrive: 30, kParamWet: 70 }],
      ["FXPhaser", { kParamWet: 30, kParamRate: 0.12 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 22],
      [macro, "VoiceFilter 0", "kParamFreq", 30],
      [modWheel, "Oscillator 0", "kParamDetune", 30],
    ],
    macros: ["Open"],
  },
  {
    name: "808 Boom",
    tags: ["Bass", "808"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.9 },
      "WTOsc 0": { kParamTablePos: SINE, kParamRandomPhase: 0, kParamInitialPhase: 0 },
      "Env 0": { kParamDecay: 2.4, kParamSustain: 0, kParamRelease: 0.35 },
      "Env 1": { kParamDecay: 0.07, kParamSustain: 0, kParamRelease: 0.05 },
      Global: { kParamMasterVolume: 0.66, kParamMonoToggle: true, kParamPortamentoTime: 0.09 },
    },
    effects: [["FXDistortion", { kParamMode: "kTube", kParamDrive: 28, kParamWet: 60 }]],
    modulations: [
      // two octaves down to the note, which makes the knock
      [env + 1, "Oscillator 0", "kParamCoarsePit", 18.75],
      [macro, "FXDistortion 0", "kParamDrive", 55],
    ],
    macros: ["Dirt"],
  },
  {
    name: "Acid Line",
    tags: ["Bass", "Acid"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.8 },
      "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 0 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderAcid",
        kParamFreq: 0.25,
        kParamReso: 80,
        kParamDrive: 35,
      },
      "Env 0": { kParamDecay: 0.6, kParamSustain: 0.4, kParamRelease: 0.05 },
      "Env 1": { kParamDecay: 0.2, kParamSustain: 0, kParamRelease: 0.1 },
      Global: { ...MONO, kParamMasterVolume: 0.69, kParamPortamentoTime: 0.08 },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 35, kParamWet: 65 }],
      ["FXDelay", { kParamWet: 12 }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 35],
      [velocity, "VoiceFilter 0", "kParamFreq", 15],
      [macro, "VoiceFilter 0", "kParamFreq", 40],
      [modWheel, "VoiceFilter 0", "kParamFreq", 40],
    ],
    macros: ["Cutoff"],
  },
  {
    name: "FM Growl",
    tags: ["Bass", "Growl"],
    settings: {
      ...CLEAN_SUB,
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.75 },
      "WTOsc 0": {
        kParamTablePos: SINE,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kPD_OSC",
        kParamWarp: 0.15,
      },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 0 },
      "WTOsc 1": { kParamTablePos: DRIVEN, kParamRandomPhase: 0 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderEMS",
        kParamFreq: 0.65,
        kParamReso: 25,
      },
      "LFO 0": { kParamRate: bars(1 / 8), kParamSmooth: 10 },
      Global: { kParamMasterVolume: 0.64, ...MONO },
    },
    effects: [
      ["FXComp", { kParamMultiband: true, kParamWet: 60 }],
      ["FXDistortion", { kParamMode: "kSoftClip", kParamDrive: 45, kParamWet: 70 }],
    ],
    modulations: [
      [lfo, "WTOsc 0", "kParamWarp", 50],
      [lfo, "VoiceFilter 0", "kParamFreq", 15],
      [macro, "LFO 0", "kParamRate", 14],
    ],
    macros: ["Speed"],
  },
  {
    name: "Donk",
    tags: ["Bass", "House"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.85 },
      "WTOsc 0": {
        kParamTablePos: SINE,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kPD_OSC",
        kParamWarp: 0.05,
      },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 0, kParamPitch: 7 },
      "WTOsc 1": { kParamTablePos: SINE, kParamRandomPhase: 0 },
      "Env 0": { kParamDecay: 0.45, kParamSustain: 0.55, kParamRelease: 0.08 },
      "Env 1": { kParamDecay: 0.08, kParamSustain: 0, kParamRelease: 0.05 },
      Global: { kParamMasterVolume: 0.74, kParamMonoToggle: true },
    },
    effects: [["FXDistortion", { kParamMode: "kTube", kParamDrive: 22, kParamWet: 50 }]],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 55],
      [env + 1, "Oscillator 0", "kParamCoarsePit", 5],
      [velocity, "WTOsc 0", "kParamWarp", 10],
    ],
  },
  {
    name: "Foghorn",
    tags: ["Bass", "Drum and bass"],
    settings: {
      ...CLEAN_SUB,
      "Oscillator 0": { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.08 },
      "WTOsc 0": { kParamTablePos: SQUARE, kParamWarpMenu: "kASYMPos", kParamWarp: 0.2 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LB12",
        kParamFreq: 0.4,
        kParamReso: 50,
        kParamDrive: 60,
      },
      "Env 1": { kParamAttack: 0.12, kParamDecay: 0.6, kParamSustain: 0.5, kParamRelease: 0.2 },
      Global: { ...MONO, kParamMasterVolume: 0.61, kParamPortamentoTime: 0.12 },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kAsym", kParamDrive: 50, kParamWet: 75 }],
      ["FXReverb", { kParamWet: 10, kParamSize: 30 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 25],
      [env + 1, "WTOsc 0", "kParamWarp", 40],
    ],
  },
  {
    name: "Bouncing Bass",
    tags: ["Bass", "Pluck"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.8 },
      "WTOsc 0": { kParamTablePos: TRIANGLE, kParamRandomPhase: 0 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.65, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL24",
        kParamFreq: 0.25,
        kParamReso: 30,
      },
      "LFO 0": { kParamRate: bars(1 / 2) },
      Global: { kParamMasterVolume: 0.8, ...MONO },
    },
    curves: { 0: hits(1, 0.35, 0.7, 0.5) },
    effects: [
      ["FXDistortion", { kParamMode: "kSoftSat", kParamDrive: 25, kParamWet: 60 }],
      ["FXChorus", { kParamWet: 12 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 55],
      [macro, "VoiceFilter 0", "kParamFreq", 30],
    ],
    macros: ["Open"],
  },
];
