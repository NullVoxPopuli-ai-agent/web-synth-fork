import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  hits,
  PUMP,
  type Recipe,
  SAW,
  SINE,
  SQUARE,
  steps,
  THIN_PULSE,
  TO_FILTER,
} from "./recipe.ts";

const { env, lfo, macro, modWheel } = SOURCES;

const MONO = { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.04 };

/**
 * Heavy and mechanical, for a game like DOOM: a plain low tone and some noise go through one
 * distortion after the other. These are our own sounds, not ones of the game.
 */
export const DOOM: Recipe[] = [
  {
    name: "Hell Engine",
    tags: ["DOOM style", "Bass", "Industrial"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.9 },
      "WTOsc 0": { kParamTablePos: SINE, kParamRandomPhase: 0 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.08 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "LFO 0": { kParamRate: bars(1 / 2), kParamSmooth: 4 },
      Global: { kParamMasterVolume: 0.61, ...MONO },
    },
    curves: { 0: hits(1, 0.4, 0.7, 0.4, 1, 0.8, 0.4, 0.7) },
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 60 }],
      ["FXFlanger", { kParamRate: 0.05, kParamDepth: 70, kParamFeedback: 82, kParamWet: 40 }],
      ["FXComp", { kParamMultiband: true, kParamWet: 50 }],
      ["FXDistortion", { kParamMode: "kHardClip", kParamDrive: 45 }],
      ["FXEQ", { kParamFreq1: 90, kParamGain1: 5, kParamFreq2: 6500, kParamGain2: -6 }],
    ],
    modulations: [
      [lfo, "Oscillator 3", "kParamVolume", 30],
      [macro, "FXDistortion 0", "kParamDrive", 40],
      [macro + 1, "FXFlanger 1", "kParamWet", 50],
    ],
    macros: ["Rage", "Metal"],
  },
  {
    name: "Chainsaw",
    tags: ["DOOM style", "Bass", "Industrial"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.1 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kSync", kParamWarp: 0.2 },
      "Oscillator 1": { kParamEnable: true, kParamOctave: 0, kParamVolume: 0.5, kParamFine: -11 },
      "WTOsc 1": { kParamTablePos: SQUARE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "Scream",
        kParamFreq: 0.6,
        kParamReso: 40,
        kParamDrive: 50,
      },
      // the motor
      "LFO 0": { kParamBeatSync: false, kParamRate: 27, kParamMode: "Free" },
      "Env 1": { kParamAttack: 0.25, kParamDecay: 0.5, kParamSustain: 0.7, kParamRelease: 0.3 },
      Global: { kParamMasterVolume: 0.69, ...MONO },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kLinFold", kParamDrive: 30, kParamWet: 60 }],
      ["FXDistortion", { kParamMode: "kStompBox", kParamDrive: 45 }],
      ["FXEQ", { kParamFreq1: 120, kParamGain1: 4, kParamFreq2: 7000, kParamGain2: -8 }],
    ],
    modulations: [
      [lfo, "Oscillator 0", "kParamVolume", -30],
      [env + 1, "WTOsc 0", "kParamWarp", 30],
      [env + 1, "LFO 0", "kParamRate", 5],
      [modWheel, "WTOsc 0", "kParamWarp", 40],
    ],
  },
  {
    name: "Demon Riff",
    tags: ["DOOM style", "Guitar", "Industrial"],
    settings: {
      // the note, a fifth and an octave, like a power chord on a low string
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.75 },
      "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 20 },
      "Oscillator 1": { kParamEnable: true, kParamOctave: -1, kParamPitch: 7, kParamVolume: 0.55 },
      "WTOsc 1": { kParamTablePos: SAW, kParamRandomPhase: 20 },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Oscillator 2": { kParamEnable: true, kParamOctave: 0, kParamVolume: 0.45, kParamFine: 5 },
      "WTOsc 2": { kParamTablePos: SQUARE, kParamRandomPhase: 20 },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LH12",
        kParamFreq: 0.7,
        kParamReso: 10,
        kParamVar: 25,
      },
      "Env 0": { kParamDecay: 0.35, kParamSustain: 0.55, kParamRelease: 0.03 },
      "Env 1": { kParamDecay: 0.03, kParamSustain: 0 },
      Global: { kParamMasterVolume: 0.61, kParamMonoToggle: true },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 65 }],
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 40 }],
      // a speaker box has nothing much above 5 kHz
      ["FXFilter", { kParamType: "L24", kParamFreq: 0.8, kParamReso: 5 }],
      ["FXEQ", { kParamFreq1: 110, kParamGain1: 4, kParamFreq2: 2500, kParamGain2: 3 }],
    ],
    modulations: [
      // the pick
      [env + 1, "Oscillator 3", "kParamVolume", 50],
      [macro, "Env 0", "kParamSustain", -55],
    ],
    macros: ["Palm mute"],
  },
  {
    name: "Plasma Pulse",
    tags: ["DOOM style", "Sequence", "Industrial"],
    settings: {
      "Oscillator 0": { kParamOctave: 0, kParamVolume: 0 },
      "WTOsc 0": {
        kParamTablePos: THIN_PULSE,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kRM_NOISE",
        kParamWarp: 0.15,
      },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: 0 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL18",
        kParamFreq: 0.5,
        kParamReso: 45,
        kParamDrive: 40,
      },
      "LFO 0": { kParamRate: bars(1 / 2), kParamSmooth: 4 },
      "LFO 1": { kParamRate: bars(2), kParamMode: "Free" },
      Global: { ...MONO },
    },
    curves: { 0: hits(1, 0.6, 1, 0.6, 1, 1, 0.6, 1) },
    effects: [
      ["FXDistortion", { kParamMode: "kZeroSquare", kParamDrive: 15, kParamWet: 40 }],
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 45 }],
      ["FXDelay", { kParamWet: 14, kParamFeedback: 30 }],
    ],
    modulations: [
      [lfo, "Oscillator 0", "kParamVolume", 85],
      [lfo, "Oscillator 4", "kParamVolume", 50],
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 25],
      [macro, "WTOsc 0", "kParamWarp", 70],
      [modWheel, "VoiceFilter 0", "kParamFreq", 30],
    ],
    macros: ["Noise"],
  },
  {
    name: "Cult Choir",
    tags: ["DOOM style", "Pad", "Dark"],
    settings: {
      Global: { kParamMasterVolume: 0.63 },

      "Oscillator 0": { kParamOctave: 0, kParamUnison: 6, kParamDetune: 0.2, kParamVolume: 0.75 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": {
        kParamEnable: true,
        kParamOctave: -1,
        kParamUnison: 3,
        kParamDetune: 0.12,
        kParamVolume: 0.6,
      },
      "WTOsc 1": { kParamTablePos: THIN_PULSE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "FormantTWO",
        kParamFreq: 0.3,
        kParamReso: 45,
      },
      "Env 0": { kParamAttack: 0.5, kParamRelease: 1.4 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.15, kParamMode: "Free" },
    },
    effects: [
      ["FXBode", { kParamShift: -20, kParamRange: 40, kParamWet: 25 }],
      ["FXDistortion", { kParamMode: "kTapeSat", kParamDrive: 35, kParamWet: 60 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 45, kParamSize: 85 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 25],
      [modWheel, "FXDistortion 1", "kParamDrive", 60],
    ],
  },
  {
    name: "Warp Alarm",
    tags: ["DOOM style", "FX", "Industrial"],
    settings: {
      "Oscillator 0": { kParamVolume: 0.7 },
      "WTOsc 0": { kParamTablePos: SQUARE, kParamWarpMenu: "kRM_OSC", kParamWarp: 0.4 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamPitch: 6 },
      "WTOsc 1": { kParamTablePos: SINE },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "B12", kParamFreq: 0.65, kParamReso: 30 },
      "LFO 0": { kParamRate: bars(1 / 2), kParamSmooth: 12 },
      Global: { kParamMasterVolume: 0.83, ...MONO },
    },
    curves: { 0: steps(0, 1) },
    effects: [
      ["FXDistortion", { kParamMode: "kDiode2", kParamDrive: 50 }],
      ["FXDelay", { kParamWet: 20 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 28, kParamSize: 70 }],
    ],
    modulations: [
      // three semitones up and down
      [lfo, "Oscillator 0", "kParamCoarsePit", 2.35],
      [macro, "LFO 0", "kParamRate", 12],
    ],
    macros: ["Panic"],
  },
  {
    name: "Rip Lead",
    tags: ["DOOM style", "Lead", "Industrial"],
    settings: {
      "Oscillator 0": { kParamVolume: 0.75, kParamUnison: 2, kParamDetune: 0.06 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kSync", kParamWarp: 0.25 },
      "Oscillator 1": { kParamEnable: true, kParamOctave: 0, kParamVolume: 0.5 },
      "WTOsc 1": { kParamTablePos: SQUARE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderMg",
        kParamFreq: 0.78,
        kParamReso: 25,
        kParamDrive: 45,
      },
      "Env 1": { kParamDecay: 0.7, kParamSustain: 0.2, kParamRelease: 0.3 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 5.8, kParamRise: 0.6 },
      Global: {
        ...MONO,
        kParamMasterVolume: 0.68,

        kParamPortamentoTime: 0.09,
        kParamBendRangeUp: 12,
        kParamBendRangeDn: -12,
      },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 50 }],
      ["FXDelay", { kParamWet: 22 }],
      ["FXReverb", { kParamWet: 16 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 35],
      [lfo, "Oscillator 0", "kParamFine", 10],
      [lfo, "Oscillator 1", "kParamFine", 10],
      [modWheel, "WTOsc 0", "kParamWarp", 40],
    ],
  },
  {
    name: "Death Stomp",
    tags: ["DOOM style", "Percussion", "Industrial"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.95 },
      "WTOsc 0": { kParamTablePos: SINE, kParamRandomPhase: 0, kParamInitialPhase: 0 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "Brown" },
      "Env 0": { kParamDecay: 0.9, kParamSustain: 0, kParamRelease: 0.4 },
      "Env 1": { kParamDecay: 0.09, kParamSustain: 0, kParamRelease: 0.08 },
      "Env 2": { kParamDecay: 0.3, kParamSustain: 0, kParamRelease: 0.2 },
      "LFO 0": { kParamRate: bars(1 / 4), kParamMode: "Envelope" },
      Global: { kParamMasterVolume: 0.62, kParamMonoToggle: true },
    },
    curves: { 0: PUMP },
    effects: [
      ["FXDistortion", { kParamMode: "kHardClip", kParamDrive: 45 }],
      ["FXReverb", { kParamType: "kVintage", kParamWet: 0, kParamSize: 60 }],
    ],
    modulations: [
      [env + 1, "Oscillator 0", "kParamCoarsePit", 25],
      [env + 2, "Oscillator 3", "kParamVolume", 75],
      // the room comes up after the hit
      [lfo, "FXReverb 1", "kParamWet", 35],
      [macro, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Rage"],
  },
];
