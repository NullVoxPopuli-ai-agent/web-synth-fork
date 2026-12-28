import { SOURCES } from "#synth/patch.ts";

import { type Recipe, SAW, SINE, SQUARE, TO_FILTER } from "./recipe.ts";

const { env, lfo, macro, modWheel, velocity } = SOURCES;

/** One of each kind of sound */
export const BASICS: Recipe[] = [
  { name: "Init", tags: ["Init"], settings: {} },
  {
    name: "Wide Supersaw",
    tags: ["Lead"],
    settings: {
      "Oscillator 0": { kParamUnison: 7, kParamDetune: 0.14, kParamVolume: 0.7 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": {
        kParamEnable: true,
        kParamUnison: 5,
        kParamDetune: 0.2,
        kParamOctave: 1,
        kParamVolume: 0.5,
      },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "MgL12", kParamFreq: 0.8, kParamReso: 5 },
      "Env 0": { kParamAttack: 0.004, kParamRelease: 0.25 },
    },
    effects: [
      ["FXHyperD", { kParamWet: 25, kParamDimEWet: 30 }],
      ["FXDelay", { kParamWet: 18 }],
      ["FXReverb", { kParamWet: 22, kParamSize: 50 }],
    ],
    modulations: [
      [macro, "VoiceFilter 0", "kParamFreq", -60],
      [macro + 1, "FXReverb 2", "kParamWet", 50],
      [modWheel, "Oscillator 0", "kParamDetune", 30],
    ],
    macros: ["Close", "Space"],
  },
  {
    name: "Sub Bass",
    tags: ["Bass"],
    settings: {
      "Oscillator 0": { kParamVolume: 0.55, kParamOctave: -1 },
      "WTOsc 0": { kParamTablePos: SQUARE, kParamRandomPhase: 0 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.8, kParamOctave: -1 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL24",
        kParamFreq: 0.3,
        kParamReso: 15,
        kParamDrive: 20,
      },
      "Env 0": { kParamSustain: 0.9, kParamRelease: 0.08 },
      "Env 1": { kParamDecay: 0.35, kParamSustain: 0, kParamRelease: 0.1 },
      Global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.06 },
    },
    effects: [["FXDistortion", { kParamMode: "kTube", kParamDrive: 20, kParamWet: 60 }]],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 28],
      [macro, "VoiceFilter 0", "kParamFreq", 40],
    ],
    macros: ["Open"],
  },
  {
    name: "Wobble",
    tags: ["Bass"],
    settings: {
      "Oscillator 0": { kParamUnison: 3, kParamDetune: 0.05, kParamOctave: -1 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kSync", kParamWarp: 0.1 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.65, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: "kRoutingDestDirect" },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderAcid",
        kParamFreq: 0.28,
        kParamReso: 45,
        kParamDrive: 45,
      },
      "LFO 0": { kParamRate: 15.6 },
      Global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.05 },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 35, kParamWet: 70 }],
      ["FXComp", { kParamMultiband: true, kParamWet: 45 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 45],
      [lfo, "WTOsc 0", "kParamWarp", 35],
      [macro, "LFO 0", "kParamRate", 20],
    ],
    macros: ["Speed"],
  },
  {
    name: "Slow Pad",
    tags: ["Pad"],
    settings: {
      "Oscillator 0": { kParamUnison: 6, kParamDetune: 0.18, kParamVolume: 0.6 },
      "WTOsc 0": { kParamTablePos: 200 },
      "Oscillator 1": {
        kParamEnable: true,
        kParamUnison: 4,
        kParamDetune: 0.12,
        kParamOctave: -1,
        kParamVolume: 0.55,
      },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "L12", kParamFreq: 0.5, kParamReso: 12 },
      "Env 0": { kParamAttack: 0.9, kParamRelease: 1.8 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.12, kParamMode: "Free" },
    },
    effects: [
      ["FXChorus", { kParamWet: 40 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 40, kParamSize: 70 }],
    ],
    modulations: [
      [lfo, "WTOsc 0", "kParamTablePos", 18],
      [lfo, "VoiceFilter 0", "kParamFreq", 15],
      [macro, "VoiceFilter 0", "kParamFreq", 40],
    ],
    macros: ["Bright"],
  },
  {
    name: "FM Bell",
    tags: ["Keys"],
    settings: {
      "Oscillator 0": { kParamVolume: 0.75 },
      "WTOsc 0": {
        kParamTablePos: SINE,
        kParamWarpMenu: "kPD_OSC",
        kParamWarp: 0.12,
        kParamRandomPhase: 0,
      },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 1, kParamPitch: 7 },
      "WTOsc 1": { kParamTablePos: SINE, kParamRandomPhase: 0 },
      "Env 0": { kParamDecay: 2.6, kParamSustain: 0, kParamRelease: 1.2 },
      "Env 1": { kParamDecay: 0.9, kParamSustain: 0, kParamRelease: 0.6 },
    },
    effects: [["FXReverb", { kParamWet: 28 }]],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 40],
      [velocity, "WTOsc 0", "kParamWarp", 15],
    ],
  },
  {
    name: "Pluck Arp",
    tags: ["Arp"],
    settings: {
      "Oscillator 0": { kParamUnison: 2, kParamDetune: 0.06 },
      "WTOsc 0": { kParamTablePos: SAW },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL24",
        kParamFreq: 0.35,
        kParamReso: 25,
      },
      "Env 0": { kParamDecay: 0.5, kParamSustain: 0, kParamRelease: 0.2 },
      "Env 1": { kParamDecay: 0.22, kParamSustain: 0, kParamRelease: 0.15 },
      "Arp 0": { kParamEnabled: true },
      "ArpClip 0": { kParamShape: "UpDown", kParamTransposeRange: 1, kParamGate: 50 },
    },
    effects: [
      ["FXDelay", { kParamWet: 30 }],
      ["FXReverb", { kParamWet: 18 }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 38],
      [macro, "VoiceFilter 0", "kParamFreq", 40],
    ],
    macros: ["Open"],
  },
  {
    name: "Noise Sweep",
    tags: ["FX"],
    settings: {
      "Oscillator 0": { kParamEnable: false },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.7 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "B24", kParamFreq: 0.35, kParamReso: 50 },
      "LFO 0": { kParamRate: 0.6 },
    },
    effects: [["FXReverb", { kParamWet: 35, kParamSize: 80 }]],
    modulations: [[lfo, "VoiceFilter 0", "kParamFreq", 50]],
  },
];
