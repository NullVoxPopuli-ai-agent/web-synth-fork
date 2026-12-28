import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  hits,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  steps,
  stepsOf,
  THIN_PULSE,
  TO_FILTER,
} from "./recipe.ts";

const { env, lfo, macro, modWheel, velocity } = SOURCES;

const MONO = { kParamMonoToggle: true };

/** White noise that an envelope can turn into a pick or a hit */
const NOISE = {
  "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
  "NoiseOsc 3": { kParamNoiseType: "White" },
  "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
};

/** Argent metal that plays itself. One low key is enough for all of the riffs. */
export const ARGENT_ARPS: Recipe[] = [
  {
    name: "Slay Machine",
    tags: ["Argent metal", "Arp", "Guitar"],
    settings: {
      ...NOISE,
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.75, kParamUnison: 2, kParamDetune: 0.04 },
      "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 20 },
      "Oscillator 1": { kParamEnable: true, kParamOctave: -1, kParamPitch: 7, kParamVolume: 0.5 },
      "WTOsc 1": { kParamTablePos: SAW, kParamRandomPhase: 20 },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LB12",
        kParamFreq: 0.58,
        kParamReso: 20,
        kParamDrive: 35,
      },
      "Env 0": { kParamDecay: 0.25, kParamSustain: 0.55, kParamRelease: 0.02 },
      "Env 1": { kParamDecay: 0.035, kParamSustain: 0 },
      Global: { ...MONO, kParamMasterVolume: 0.61 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 60 },
    },
    // the lowest string, a semitone and a tritone: all that hell needs
    pattern: riff("0! 0 0 . 0! 0 . 1! . 0 0 . 6! _ 5! _ 0! 0 0 . 0! 0 . 1! . 0 3! . 1! . 12! 11!"),
    effects: [
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 65 }],
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 45 }],
      ["FXFilter", { kParamType: "L24", kParamFreq: 0.8, kParamReso: 5 }],
      ["FXEQ", { kParamFreq1: 110, kParamGain1: 5, kParamFreq2: 2600, kParamGain2: 3 }],
    ],
    modulations: [
      [env + 1, "Oscillator 3", "kParamVolume", 50],
      // loud notes ring, the others are muted with the palm
      [velocity, "VoiceFilter 0", "kParamFreq", 22],
      [macro, "FXDistortion 1", "kParamDrive", 45],
      [modWheel, "VoiceFilter 0", "kParamFreq", 20],
    ],
    macros: ["Rage"],
  },
  {
    name: "Blood Sequencer",
    tags: ["Argent metal", "Arp", "Bass"],
    settings: {
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.8 },
      "WTOsc 0": {
        kParamTablePos: SAW,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kSync",
        kParamWarp: 0.05,
      },
      "Oscillator 1": { kParamEnable: true, kParamOctave: -1, kParamVolume: 0.5 },
      "WTOsc 1": { kParamTablePos: SQUARE, kParamRandomPhase: 0 },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderAcid",
        kParamFreq: 0.3,
        kParamReso: 65,
        kParamDrive: 60,
      },
      "Env 0": { kParamDecay: 0.3, kParamSustain: 0.4, kParamRelease: 0.04 },
      "Env 1": { kParamDecay: 0.1, kParamSustain: 0, kParamRelease: 0.05 },
      "LFO 0": { kParamRate: bars(4), kParamMode: "Free" },
      "LFO 1": { kParamType: "RandomSH", kParamRate: bars(1 / 16), kParamMode: "Free" },
      Global: { ...MONO, kParamMasterVolume: 0.74, kParamPortamentoTime: 0.03 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 70 },
    },
    pattern: riff("0! 0 12 0 1! 0 12 6 0! 0 12 0 1 3! 6 7 0! 0 12 0 1! 0 12 6 0! 10 0 8! 0 6! 3 1"),
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 55 }],
      ["FXDistortion", { kParamMode: "kSinFold", kParamDrive: 12, kParamWet: 35 }],
      ["FXDelay", { kParamWet: 14, kParamFeedback: 35 }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 30],
      [velocity, "VoiceFilter 0", "kParamFreq", 15],
      [lfo, "VoiceFilter 0", "kParamFreq", 25],
      [lfo + 1, "WTOsc 0", "kParamWarp", 35],
      [macro, "FXDistortion 1", "kParamDrive", 60],
      [macro + 1, "VoiceFilter 0", "kParamFreq", 35],
    ],
    macros: ["Fold", "Open"],
  },
  {
    name: "Plasma Gatling",
    tags: ["Argent metal", "Arp", "Machine"],
    settings: {
      ...NOISE,
      "Oscillator 0": { kParamOctave: 0, kParamVolume: 0.8 },
      "WTOsc 0": {
        kParamTablePos: THIN_PULSE,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kRM_NOISE",
        kParamWarp: 0.2,
      },
      "Oscillator 1": { kParamEnable: true, kParamOctave: -1, kParamVolume: 0.6 },
      "WTOsc 1": { kParamTablePos: SINE, kParamRandomPhase: 0 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL18",
        kParamFreq: 0.45,
        kParamReso: 50,
        kParamDrive: 45,
      },
      "Env 0": { kParamDecay: 0.09, kParamSustain: 0, kParamRelease: 0.03 },
      "Env 1": { kParamDecay: 0.04, kParamSustain: 0, kParamRelease: 0.03 },
      // the barrels spin up and down
      "LFO 0": { kParamRate: bars(2), kParamMode: "Free" },
      Global: { ...MONO, kParamMasterVolume: 0.68 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 32), kParamGate: 70 },
    },
    pattern: riff(
      "0! 0? 0 0? 0! 0? 0 0? 12! 0? 0 0? 0! 0? 1! 1? 0! 0? 0 0? 0! 0? 0 0? 6! 0? 0 0? 12! 12! 12! 12!",
    ),
    effects: [
      ["FXDistortion", { kParamMode: "kHardClip", kParamDrive: 45 }],
      ["FXFlanger", { kParamRate: 0.1, kParamFeedback: 75, kParamWet: 30 }],
      ["FXReverb", { kParamType: "kVintage", kParamWet: 14, kParamSize: 45 }],
    ],
    modulations: [
      [env + 1, "Oscillator 0", "kParamCoarsePit", 9.375],
      [env + 1, "Oscillator 3", "kParamVolume", 45],
      [lfo, "VoiceFilter 0", "kParamFreq", 32],
      [velocity, "VoiceFilter 0", "kParamFreq", 12],
      [macro, "WTOsc 0", "kParamWarp", 70],
      [macro + 1, "FXFlanger 1", "kParamWet", 60],
    ],
    macros: ["Noise", "Metal"],
  },
  {
    name: "Speed Demon",
    tags: ["Argent metal", "Arp", "Lead"],
    settings: {
      "Oscillator 0": { kParamVolume: 0.75, kParamUnison: 2, kParamDetune: 0.06 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kSync", kParamWarp: 0.2 },
      "Oscillator 1": { kParamEnable: true, kParamOctave: -1, kParamVolume: 0.5 },
      "WTOsc 1": { kParamTablePos: SQUARE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderMg",
        kParamFreq: 0.75,
        kParamReso: 25,
        kParamDrive: 45,
      },
      "Env 0": { kParamDecay: 0.3, kParamSustain: 0.7, kParamRelease: 0.05 },
      "LFO 0": { kParamRate: bars(2), kParamMode: "Free" },
      Global: { ...MONO, kParamMasterVolume: 0.69, kParamPortamentoTime: 0.02 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 32), kParamGate: 90 },
    },
    // a solo of three notes per string, in a harmonic minor scale
    pattern: riff("0! 2 3 0 2 3 5! 3 2 3 5 7 8! 7 5 7 8 11 12! 11 8 11 8 7 8! 7 5 7 5 3 2! 3"),
    effects: [
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 55 }],
      ["FXPhaser", { kParamWet: 20 }],
      ["FXDelay", { kParamWet: 26, kParamFeedback: 45 }],
      ["FXReverb", { kParamWet: 18, kParamSize: 50 }],
    ],
    modulations: [
      [lfo, "WTOsc 0", "kParamWarp", 45],
      [velocity, "WTOsc 0", "kParamWarp", 15],
      [macro, "ArpClip 0", "kParamTransposeRange", 13],
      [modWheel, "WTOsc 0", "kParamWarp", 40],
    ],
    macros: ["Higher"],
  },
  {
    name: "Tank Treads",
    tags: ["Argent metal", "Arp", "Percussion"],
    settings: {
      ...NOISE,
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.95 },
      "WTOsc 0": { kParamTablePos: SINE, kParamRandomPhase: 0, kParamInitialPhase: 0 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.25, kParamOctave: 1, kParamPitch: 6 },
      "WTOsc 1": { kParamTablePos: SQUARE, kParamWarpMenu: "kFM_OSC", kParamWarp: 0.35 },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "CombHL6P",
        kParamFreq: 0.45,
        kParamReso: 60,
      },
      "Env 0": { kParamDecay: 0.3, kParamSustain: 0, kParamRelease: 0.08 },
      "Env 1": { kParamDecay: 0.05, kParamSustain: 0, kParamRelease: 0.05 },
      "Env 2": { kParamDecay: 0.14, kParamSustain: 0, kParamRelease: 0.1 },
      // which link of the track hits the ground
      "LFO 0": { kParamRate: bars(1), kParamMode: "Free" },
      Global: { ...MONO, kParamMasterVolume: 0.62 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 90 },
    },
    pattern: riff("0! . 0? 0? 7! . 0? 0 0! 0? 0! . 7! . 0? 7?"),
    curves: { 0: steps(0.2, 0.9, 0.5, 0.7, 0, 1, 0.4, 0.6) },
    effects: [
      ["FXDistortion", { kParamMode: "kHardClip", kParamDrive: 50 }],
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 8, kParamWet: 40 }],
      ["FXReverb", { kParamType: "kVintage", kParamWet: 20, kParamSize: 55 }],
    ],
    modulations: [
      [env + 1, "Oscillator 0", "kParamCoarsePit", 18.75],
      [env + 2, "Oscillator 3", "kParamVolume", 60, velocity],
      [lfo, "VoiceFilter 0", "kParamFreq", 35],
      [macro, "FXDistortion 1", "kParamDrive", 60],
    ],
    macros: ["Rust"],
  },
  {
    name: "Glory Grinder",
    tags: ["Argent metal", "Arp", "Growl"],
    settings: {
      ...NOISE,
      "Oscillator 0": { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.08 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kPD_OSC", kParamWarp: 0.12 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: SQUARE, kParamRandomPhase: 0 },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1, kParamPitch: 7 },
      "WTOsc 2": { kParamTablePos: SAW },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "Scream",
        kParamFreq: 0.5,
        kParamReso: 45,
        kParamDrive: 50,
      },
      "Env 0": { kParamDecay: 0.4, kParamSustain: 0.7, kParamRelease: 0.03 },
      "Env 1": { kParamDecay: 0.04, kParamSustain: 0 },
      "LFO 0": { kParamRate: bars(1 / 8), kParamTriplets: true, kParamSmooth: 5 },
      Global: { ...MONO, kParamMasterVolume: 0.67, kParamPortamentoTime: 0.04 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 85 },
    },
    // groups of three, three, three, three and four
    pattern: riff("0! _ . 0! _ . 0! _ . 1! _ . 0! . 0 0 0! _ . 0! _ . 3! _ . 6! _ . 5! _ 3! 1!"),
    curves: { 0: hits(1) },
    effects: [
      ["FXComp", { kParamMultiband: true, kParamWet: 50 }],
      ["FXDistortion", { kParamMode: "kStompBox", kParamDrive: 55 }],
      ["FXEQ", { kParamFreq1: 100, kParamGain1: 4, kParamFreq2: 7000, kParamGain2: -7 }],
    ],
    modulations: [
      [env + 1, "Oscillator 3", "kParamVolume", 45],
      [lfo, "WTOsc 0", "kParamWarp", 45],
      [lfo, "VoiceFilter 0", "kParamFreq", 28],
      [macro, "WTOsc 0", "kParamWarp", 45],
      [modWheel, "LFO 0", "kParamRate", 14],
    ],
    macros: ["Grind"],
  },
];
