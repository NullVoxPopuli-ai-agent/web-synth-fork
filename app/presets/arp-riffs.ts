import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  hits,
  HOLLOW,
  PULSE,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  steps,
  stepsOf,
  THIN_PULSE,
  TO_DIRECT,
  TO_FILTER,
  TO_MAIN,
  TRIANGLE,
} from "./recipe.ts";

const { env, lfo, macro, modWheel, note, random1, velocity } = SOURCES;

const MONO = { kParamMonoToggle: true };
const TWICE_AS_FAST = 5.8;
const ONE_OCTAVE = 25;

/** Whole songs from one held key. Slots 2 to 4 have variations of each one. */
export const RIFF_ARPS: Recipe[] = [
  {
    // a chord sequence of four bars: minor, and then down to where it hurts
    name: "Toccata from Space",
    tags: ["Arp", "Hold one key", "Organ"],
    settings: {
      Global: { kParamMasterVolume: 0.75 },
      "Oscillator 0": { kParamVolume: 0.55, kParamUnison: 3, kParamDetune: 0.07 },
      "WTOsc 0": { kParamTablePos: PULSE },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: SINE, kParamWarpMenu: "kFM_OSC", kParamWarp: 0.05 },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.3, kParamOctave: -1 },
      "WTOsc 2": { kParamTablePos: SAW },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "L18", kParamFreq: 0.5, kParamReso: 25 },
      "Env 0": { kParamDecay: 0.6, kParamSustain: 0.35, kParamRelease: 0.3 },
      "Env 1": { kParamDecay: 0.15, kParamSustain: 0, kParamRelease: 0.1 },
      "LFO 0": { kParamRate: bars(8), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 90 },
    },
    pattern: riff(`
      0! 7 12 15 19! 15 12 7 0! 7 12 15 24! 19 15 12
      -4! 3 8 12 15! 12 8 3 -4! 3 8 12 20! 15 12 8
      -7! 0 5 8 12! 8 5 0 -7! 0 5 8 17! 12 8 5
      -5! 2 7 11 14! 11 7 2 -5! 7 11 14 17! 19 23x2 26x2
    `),
    variations: [
      riff(`
        0+12! 7 0+15 7 0+19! 7 0+15 7 0+12! 7 0+14 7 0+15! 7 0+12 7
        -4+12! 3 -4+15 3 -4+20! 3 -4+15 3 -4+12! 3 -4+10 3 -4+8! 3 -4+12 3
        -7+8! 5 -7+12 5 -7+17! 5 -7+12 5 -7+8! 5 -7+7 5 -7+8! 5 -7+12 5
        -5+11! 7 -5+14 7 -5+19! 7 -5+17 7 -5+14! 7 -5+11 7 -5+23! _ _ _
      `),
      riff(`
        24! 23 24 19 15! 19 12 15 7! 12 3 7 0! 3 -5 0
        24! 23 24 20 15! 20 12 15 8! 12 3 8 -4! 3 0 -4
        24! 23 24 20 17! 20 12 17 8! 12 5 8 -7! 5 0 -7
        23! 22 23 19 17! 19 14 17 11! 14 7 11 -5!x2 7x2 14x2 23x2
      `),
      riff("0+7+12! . 0x3 3x3 7x3 12x3 15+19! _ -4+3+8! . 8x3 12x3 15x3 20x3 11+14+17! _"),
    ],
    effects: [
      ["FXPhaser", { kParamWet: 20, kParamRate: 0.12 }],
      ["FXDelay", { kParamWet: 16 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 32, kParamSize: 90 }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 25],
      [env + 1, "WTOsc 1", "kParamWarp", 18],
      [velocity, "VoiceFilter 0", "kParamFreq", 15],
      [lfo, "VoiceFilter 0", "kParamFreq", 20],
      [macro, "VoiceFilter 0", "kParamFreq", 28],
      [macro + 1, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [macro + 2, "WTOsc 1", "kParamWarp", 30],
    ],
    macros: ["Stops", "Fugue", "Laser"],
  },
  {
    // the low notes are a bass, and the high ones are bells: a band in one patch
    name: "One Key Band",
    tags: ["Arp", "Hold one key", "Bass and lead"],
    settings: {
      Global: { kParamMasterVolume: 0.8, kParamSwing: 55 },
      "Oscillator 0": { kParamVolume: 0.7 },
      "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 0 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 1 },
      "WTOsc 1": {
        kParamTablePos: SINE,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kPD_SUB",
        kParamWarp: 0.12,
      },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN, kParamFXBus1Level: 40 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.25 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL24",
        kParamFreq: 0.28,
        kParamReso: 30,
        kParamDrive: 30,
      },
      "Env 0": { kParamDecay: 0.35, kParamSustain: 0.35, kParamRelease: 0.12 },
      "Env 1": { kParamDecay: 0.14, kParamSustain: 0, kParamRelease: 0.1 },
      "LFO 0": { kParamRate: bars(4), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 85 },
    },
    pattern: riff(`
      0! . 24? 0 27 . 0! 31 . 0 24+31? . 0! 34 3 31?
      -4! . 24? -4 27 . -4! 32 . -4 24+32? . -2! 34 -2 36?x3
    `),
    variations: [
      riff(`
        0! 31? 27? 0 24? 0! 31 27? 0! 24? 34 0 31? 27? 5! 7
        -4! 32? 27? -4 24? -4! 32 27? -2! 26? 34 -2 29? 26? -2!x2 -1x2
      `),
      riff("0! 0 36x3 0! . 0 34 0! 31 . 0! 27+31 . 0 24x2 -2!"),
      riff(`
        0+24! . . 27 . . 31 . 34! . . 31 . 27 24 .
        -7+24! . . 29 . . 32 . 36! . . 32 -5 29 26x2 23x2
      `),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kSoftSat", kParamDrive: 20, kParamWet: 50 }],
      ["FXReverb", { kParamWet: 12, kParamSize: 35 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    bus: [
      ["FXDelay", { kParamWet: 100, kParamFeedback: 50, kParamOffsetL: 0.75 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 60, kParamSize: 70 }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 22],
      [velocity, "VoiceFilter 0", "kParamFreq", 12],
      [lfo, "VoiceFilter 0", "kParamFreq", 12],
      // the higher the note, the more bell
      [note, "Oscillator 1", "kParamVolume", 95],
      [note, "Oscillator 0", "kParamVolume", -55],
      [env + 1, "WTOsc 1", "kParamWarp", 18],
      [random1, "Oscillator 1", "kParamPan", 45],
      [macro, "VoiceFilter 0", "kParamFreq", 28],
      [macro + 1, "RoutingSlot 1", "kParamFXBus1Level", 55],
      [macro + 2, "Arp 0", "kParamChance", -25],
    ],
    macros: ["Funk", "Echo", "Break"],
  },
  {
    // 7/8, and then 5/8. It counts, so that you don't have to.
    name: "Prog Rock Time Machine",
    tags: ["Arp", "Hold one key", "Odd time"],
    settings: {
      Global: { kParamMasterVolume: 0.59 },
      "Oscillator 0": { kParamVolume: 0.65, kParamUnison: 2, kParamDetune: 0.06 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kSync", kParamWarp: 0.12 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.45, kParamOctave: -1, kParamFine: 6 },
      "WTOsc 1": { kParamTablePos: SQUARE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderMg",
        kParamFreq: 0.45,
        kParamReso: 35,
        kParamDrive: 25,
      },
      "Env 0": { kParamDecay: 0.3, kParamSustain: 0.4, kParamRelease: 0.15 },
      "Env 1": { kParamDecay: 0.12, kParamSustain: 0, kParamRelease: 0.08 },
      "LFO 0": { kParamRate: bars(4), kParamDotted: true, kParamMode: "Free" },
      "ArpClip 0": {
        kParamRate: stepsOf(1 / 16),
        kParamGate: 80,
        kParamTransposeShift: 3,
        kParamTransposeRange: 2,
        kParamTransposeShape: "UpDown",
      },
    },
    pattern: riff(`
      0! 7 12 14 15! 14 12 7 10! 12 7 5 3! 5
      0! 7 12 14 19! 17 15 14 12! 10
    `),
    variations: [
      riff("0! 12 7 0! 12 3 0! 12 5 7 0! 12 10 0! 12 7 5 3 2x2"),
      riff("0+12! . 12 0+12! . 10 0+7! . 0+12! . 15 0+14! 12 10x2 7x3"),
      riff("0! 2 3 7 8 12! 8 7 3 2 0! 2 3 7 11 12! 14 15 19 20 24! _ 23 20 19x2 15x2"),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 30, kParamWet: 60 }],
      ["FXPhaser", { kParamWet: 25, kParamRate: 0.2 }],
      ["FXDelay", { kParamWet: 18 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 18, kParamSize: 45 }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 25],
      [velocity, "VoiceFilter 0", "kParamFreq", 14],
      [lfo, "WTOsc 0", "kParamWarp", 35],
      [macro, "WTOsc 0", "kParamWarp", 40],
      [macro + 1, "VoiceFilter 0", "kParamFreq", 28],
      [macro + 2, "Arp 0", "kParamRate", TWICE_AS_FAST],
    ],
    macros: ["Cape", "Solo", "Too fast"],
  },
  {
    name: "Final Boss, Phase Two",
    tags: ["Arp", "Hold one key", "Chiptune"],
    settings: {
      Global: { kParamMasterVolume: 0.76 },
      "RoutingSlot 0": { kParamRoutingDest: TO_MAIN },
      "Oscillator 0": { kParamVolume: 0.6 },
      "WTOsc 0": { kParamTablePos: SQUARE, kParamWarpMenu: "kPWM", kParamWarp: 0 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: TRIANGLE, kParamWarpMenu: "kQuantize", kParamWarp: 0.4 },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "Env 0": { kParamDecay: 0.18, kParamSustain: 0.35, kParamRelease: 0.04 },
      "Env 1": { kParamDecay: 0.03, kParamSustain: 0, kParamRelease: 0.02 },
      // the width of the pulse, as in the old consoles: 50, 25 and 12.5%
      "LFO 0": { kParamRate: bars(2), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 32), kParamGate: 85 },
    },
    curves: { 0: steps(0, 0, 0.55, 0, 0.8, 0.8, 0.55, 0.8) },
    pattern: riff(`
      0! 3 7 12 0 3 7 12 0! 3 7 12 15 12 7 3 1! 5 8 13 1 5 8 13 1! 5 8 13 17 13 8 5
      0! 3 7 12 0 3 7 12 0! 3 7 12 15 12 7 3 -2! 1 5 10 -2 1 5 10 -1! 2 5 8 11! 14 17 20
    `),
    variations: [
      riff(`
        0! _ 0 0 12! _ 0 0 11! _ 0 0 10! _ 0 0 9! _ 0 0 8! _ 7 _ 6! 5 4 3 2! 1 0 -1
      `),
      riff("0!x2 12x2 24x2 12x2 1!x2 13x2 25x2 13x2 6!x2 18x2 30x2 18x2 5!x2 17x2 29x2 17x2"),
      riff(`
        0! 1 2 3 4 5 6 7 8! 9 10 11 12 13 14 15 24! 23 22 21 20 19 18 17 16! 12 8 4 0 -4 -8 -12
      `),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 10, kParamWet: 40 }],
      ["FXDelay", { kParamWet: 14 }],
      ["FXReverb", { kParamWet: 8, kParamSize: 20 }],
    ],
    modulations: [
      [lfo, "WTOsc 0", "kParamWarp", 60],
      [velocity, "Oscillator 3", "kParamVolume", 45, env + 1],
      [macro, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
      [macro + 2, "Arp 0", "kParamTranspose", ONE_OCTAVE],
    ],
    macros: ["Low health", "8 bit", "Phase three"],
  },
  {
    // the walls move: the pattern goes forwards, backwards, and in circles
    name: "Acid Labyrinth",
    tags: ["Arp", "Hold one key", "Acid"],
    settings: {
      Global: { ...MONO, kParamMasterVolume: 0.62, kParamPortamentoTime: 0.035 },
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.75 },
      "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 0 },
      "Oscillator 1": { kParamEnable: true, kParamOctave: -1, kParamVolume: 0.35 },
      "WTOsc 1": { kParamTablePos: SQUARE, kParamWarpMenu: "kPWM", kParamWarp: 0.25 },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderAcid",
        kParamFreq: 0.25,
        kParamReso: 72,
        kParamDrive: 45,
      },
      "Env 0": { kParamDecay: 0.4, kParamSustain: 0.6, kParamRelease: 0.05 },
      "Env 1": { kParamDecay: 0.13, kParamSustain: 0, kParamRelease: 0.08 },
      "LFO 0": { kParamRate: bars(16), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(1 / 2), kParamDotted: true, kParamMode: "Free" },
      "ArpClip 0": {
        kParamRate: stepsOf(1 / 16),
        kParamGate: 75,
        kParamPlaybackMode: "Pendulum",
      },
    },
    pattern: riff(
      "0! 0 12? 0 3! 0x2 10 12! 0 1 0! 13? 12 7! 6 0! . 0 15! 0 3 0x3 12! 10 8 7! 0 -2 1!",
    ),
    variations: [
      riff("0! 0? 12 0! 0? 3 0! 13 12! 0? 0 10! 0x2 1 -2! -1"),
      riff("0! _ 12 _ 0! 1 0 . 7! _ 6 _ 3!x4 1 0 0! _ 12 _ 15! 13 12 . 10! 7 3 1 0!x2 0x2 0x4 0x4"),
      riff("0! 12? 1 13? 0! 12? 3 15? 0! 12? 6 18? 0! 12? 5 17?"),
    ],
    curves: { 1: steps(0.8, 0, 0.3, 1, 0.1, 0.5) },
    effects: [
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 40, kParamWet: 70 }],
      ["FXDelay", { kParamWet: 18, kParamOffsetL: 0.75 }],
      ["FXReverb", { kParamWet: 10, kParamSize: 30 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 26],
      [velocity, "VoiceFilter 0", "kParamFreq", 16],
      [lfo, "VoiceFilter 0", "kParamFreq", 25],
      [lfo + 1, "VoiceFilter 0", "kParamReso", 14],
      [macro, "VoiceFilter 0", "kParamFreq", 28],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [macro + 2, "Arp 0", "kParamGate", 20],
    ],
    macros: ["Squelch", "Burn", "Slide"],
  },
  {
    // a waltz with a bass, chords, and a tune that has seen better days
    name: "Haunted Carousel",
    tags: ["Arp", "Hold one key", "Waltz"],
    settings: {
      Global: { kParamMasterVolume: 0.8 },
      "Oscillator 0": { kParamVolume: 0.55 },
      "WTOsc 0": { kParamTablePos: HOLLOW, kParamWarpMenu: "kASYMPosNeg", kParamWarp: 0.45 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.3, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: SINE },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.12, kParamOctave: 2, kParamFine: 14 },
      "WTOsc 2": { kParamTablePos: THIN_PULSE },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "L12", kParamFreq: 0.6, kParamReso: 15 },
      "Env 0": { kParamAttack: 0.008, kParamDecay: 0.6, kParamSustain: 0.35, kParamRelease: 0.25 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 5.2, kParamMode: "Free" },
      "LFO 1": { kParamBeatSync: false, kParamRate: 0.21, kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 85 },
    },
    pattern: riff(`
      0+24! _ . 27 7+12+15? 24 23! _ 7+12+15? . 24 26
      -5+27! _ . 26 7+11+14? 24 23! _ 7+11+14? . 19 _
      0+24! _ . 27 7+12+15? 31 30! _ 7+12+15? . 31 32
      -5+31! _ . 29 7+11+14? 27 26!x2 23x2 7+11+14? 20x2 24! _
    `),
    variations: [
      riff(`
        0+36! 35 34 33 7+12+15? 32 31! 30 7+12+15? 29 28 27
        1+25! . 29 32 8+13+17? 37 36! 32 8+13+17? 29 25 24x3
      `),
      riff("0! . 7+12+15 . 7+12+15? . -5! . 7+11+14 . 7+11+14? . 0+24! 23 7+15 24 7+15? 27x3"),
      riff("0! 6 12 18 24! 18 12 6 1! 7 13 19 25! 19 13 7 0! 6 12 18 24!x4 30!x4"),
    ],
    effects: [
      ["FXChorus", { kParamWet: 30, kParamRate: 0.8 }],
      ["FXDelay", { kParamWet: 12 }],
      ["FXReverb", { kParamType: "kVintage", kParamWet: 34, kParamSize: 70 }],
    ],
    modulations: [
      [lfo, "Oscillator 0", "kParamVolume", 14],
      [lfo, "Oscillator 0", "kParamFine", 4],
      [lfo + 1, "Oscillator 1", "kParamFine", 12],
      [lfo + 1, "WTOsc 0", "kParamWarp", 20],
      [macro, "Oscillator 1", "kParamFine", 35, lfo + 1],
      [macro + 1, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [macro + 2, "VoiceFilter 0", "kParamFreq", -28],
    ],
    macros: ["Broken", "Spin", "Next room"],
  },
  {
    name: "Drunk Robot Funk",
    tags: ["Arp", "Hold one key", "Glitch"],
    settings: {
      Global: { ...MONO, kParamMasterVolume: 0.66, kParamSwing: 66, kParamPortamentoTime: 0.03 },
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.7 },
      "WTOsc 0": { kParamTablePos: SQUARE, kParamWarpMenu: "kSyncWindow", kParamWarp: 0.1 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.35 },
      "WTOsc 1": { kParamTablePos: SAW, kParamWarpMenu: "kFM_OSC", kParamWarp: 0.1 },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.4, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "FormantTWO",
        kParamFreq: 0.35,
        kParamReso: 55,
        kParamDrive: 25,
      },
      "Env 0": { kParamDecay: 0.3, kParamSustain: 0.55, kParamRelease: 0.05 },
      "Env 1": { kParamDecay: 0.12, kParamSustain: 0, kParamRelease: 0.05 },
      "LFO 0": { kParamType: "RandomSH", kParamRate: bars(1 / 8), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 80 },
    },
    // it forgets a few notes, and finds others
    pattern: riff(
      "0! . 0?%60 12%70 . 10! 0x3%50 . 3! 5%80 6 7! . 0?%50 12x2%70 -2! 0! . 15%60 . 12! 10 0?%50^ 7 . 6x4%60 5! 3 0! -2 -1x2%80 .",
    ),
    variations: [
      riff("0! _ . 0?x2 12! . 0 . 0! . 3x2 5 6! 5 3 0^"),
      riff("0!x3 . 0 12%70 . 0!x3 . 10 0!x2 0x3 0x4 0x5 0!x6 ."),
      riff("0! . . 7^ . . 6! . . 5^ . 3! . 0?%50^ -2 -1"),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 9, kParamWet: 30 }],
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 35, kParamWet: 60 }],
      ["FXDelay", { kParamWet: 12 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 25],
      [lfo, "VoiceFilter 0", "kParamFreq", 35],
      [lfo, "WTOsc 1", "kParamWarp", 20],
      [velocity, "WTOsc 0", "kParamWarp", 35],
      [macro, "VoiceFilter 0", "kParamFreq", 28],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
      [macro + 2, "Arp 0", "kParamChance", -20],
    ],
    macros: ["Talk", "Crash", "Hiccup"],
  },
  {
    // a tune that folds onto itself: each round starts on another step of the scale
    name: "Kaleidoscope",
    tags: ["Arp", "Hold one key", "A minor"],
    settings: {
      Global: { kParamMasterVolume: 0.7 },
      "RoutingSlot 0": { kParamRoutingDest: TO_MAIN, kParamFXBus1Level: 25 },
      "Oscillator 0": { kParamVolume: 0.65 },
      "WTOsc 0": {
        kParamTablePos: SINE,
        kParamRandomPhase: 0,
        kParamWarpMenu: "kPD_OSC",
        kParamWarp: 0.1,
      },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamPitch: 12 },
      "WTOsc 1": { kParamTablePos: SINE },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.25, kParamOctave: 1, kParamUnison: 3 },
      "WTOsc 2": { kParamTablePos: SAW },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "B12", kParamFreq: 0.55, kParamReso: 40 },
      "Env 0": { kParamDecay: 0.7, kParamSustain: 0.05, kParamRelease: 0.6 },
      "Env 1": { kParamDecay: 0.18, kParamSustain: 0, kParamRelease: 0.15 },
      "LFO 0": { kParamType: "Lorenz", kParamBeatSync: false, kParamRate: 0.5, kParamMode: "Free" },
      "ArpClip 0": {
        kParamRate: stepsOf(1 / 16),
        kParamGate: 90,
        kParamTransposeShift: 5,
        kParamTransposeRange: 3,
        kParamTransposeShape: "RandNoDup",
      },
    },
    scale: ["Minor Pentatonic", 10],
    pattern: riff("0! 7 12 3 10! 15 7 12 0+19! 15 12x2 10 7! 5 3x3 12^"),
    variations: [
      riff("0! 12 3 15 5! 17 7 19 10! 22 12 24 15+19! _ 12 7"),
      riff("24! 12x3 19 12 15! 7x3 12 7 10! 3x3 7 3 0! 12x2 7x2 3x2"),
      riff("0+12! . 7 . 3+15! . 10 5+17! . 12 7+19! . 15x2 10+22! . 24x3"),
    ],
    effects: [
      ["FXChorus", { kParamWet: 20 }],
      ["FXDelay", { kParamWet: 26, kParamFeedback: 50, kParamOffsetR: 1.5 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 30, kParamSize: 75 }],
    ],
    bus: [
      ["FXFlanger", { kParamWet: 60, kParamFeedback: 70 }],
      ["FXDelay", { kParamWet: 80, kParamFeedback: 65 }],
    ],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 24],
      [velocity, "WTOsc 0", "kParamWarp", 16, env + 1],
      [lfo, "VoiceFilter 0", "kParamFreq", 35],
      [random1, "Oscillator 2", "kParamPan", 70],
      [macro, "WTOsc 0", "kParamWarp", 35],
      [macro + 1, "RoutingSlot 0", "kParamFXBus1Level", 60],
      [macro + 2, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [modWheel, "VoiceFilter 0", "kParamFreq", 25],
    ],
    macros: ["Colors", "Mirror", "Twist"],
  },
  {
    // too many notes for a human, and some of them only happen sometimes
    name: "Data Storm",
    tags: ["Arp", "Hold one key", "Chance"],
    settings: {
      Global: { kParamMasterVolume: 0.84 },
      "Oscillator 0": { kParamVolume: 0.8 },
      "WTOsc 0": { kParamTablePos: SINE, kParamWarpMenu: "kFM_OSC", kParamWarp: 0.2 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.1, kParamOctave: 1, kParamPitch: 1.3 },
      "WTOsc 1": { kParamTablePos: SINE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.3 },
      "WTOsc 2": { kParamTablePos: PULSE, kParamWarpMenu: "kQuantize", kParamWarp: 0.3 },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "CombL6P",
        kParamFreq: 0.6,
        kParamReso: 55,
        kParamWet: 60,
      },
      "Env 0": { kParamDecay: 0.09, kParamSustain: 0.1, kParamRelease: 0.05 },
      "LFO 0": { kParamType: "RandomSH", kParamRate: bars(1 / 16), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(1), kParamMode: "Free" },
      "ArpClip 0": {
        kParamRate: stepsOf(1 / 32),
        kParamGate: 60,
        kParamPlaybackMode: "RandomStart",
        kParamPlaybackModeTime: 0.5,
      },
    },
    pattern: riff(`
      0! 0 12 24%50 0 7 0x2 12^ 3! 15 3x3 27%50 0 1 12 .
      0! 24x4 0 12 6%60 18 0! 13 1 25%50 0!x4 . 12x2 36%40
    `),
    variations: [
      riff("0! 12 0 24 0! 12 0 36%50 1! 13 1 25 1! 13x3 0 . 0!x2 12x2 24x2 36x2 24! 12 0 ."),
      riff("0!x3 7x3%70 12x3%70 19x3%70 24!x3 19x3%70 12x3%70 7x3%70"),
      { kParamShape: "Rand", kParamTransposeShape: "Rand", kParamTransposeRange: 3 },
    ],
    curves: { 1: hits(1, 0.5, 0.8, 0.3) },
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 12, kParamWet: 35 }],
      ["FXDelay", { kParamWet: 18, kParamFeedback: 45 }],
      ["FXReverb", { kParamWet: 12, kParamSize: 25 }],
    ],
    modulations: [
      [lfo, "WTOsc 0", "kParamWarp", 35],
      [lfo, "Oscillator 0", "kParamPan", 45],
      [lfo, "VoiceFilter 0", "kParamFreq", 25],
      [lfo + 1, "WTOsc 2", "kParamWarp", 40],
      [macro, "WTOsc 0", "kParamWarp", 45],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
      [macro + 2, "Arp 0", "kParamChance", -30],
    ],
    macros: ["Corrupt", "Crush", "Packet loss"],
  },
  {
    // it goes up a step after every bar, until the rails end
    name: "Runaway Train",
    tags: ["Arp", "Hold one key", "Driving"],
    settings: {
      Global: { ...MONO, kParamMasterVolume: 0.66 },
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.65, kParamUnison: 3, kParamDetune: 0.09 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.4, kParamPitch: 7, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: SQUARE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      // the steam
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "Pink" },
      "RoutingSlot 3": { kParamRoutingDest: TO_MAIN },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "DirtyMg",
        kParamFreq: 0.4,
        kParamReso: 25,
        kParamDrive: 35,
      },
      "Env 0": { kParamDecay: 0.22, kParamSustain: 0.4, kParamRelease: 0.05 },
      "Env 1": { kParamDecay: 0.08, kParamSustain: 0, kParamRelease: 0.04 },
      "LFO 0": { kParamRate: bars(8), kParamMode: "Free" },
      "ArpClip 0": {
        kParamRate: stepsOf(1 / 16),
        kParamGate: 70,
        kParamTransposeShift: 1,
        kParamTransposeRange: 7,
      },
    },
    pattern: riff("0! 0? 12 0! 0? 12 0! 0x2 10! 0? 12 7! 0? 6 3! 1"),
    variations: [
      riff("0! 0? 0? 0 0! 0? 12x2 0 0! 0? 0? 13 12! 7 0x3 0x3"),
      riff("0! . 0x2 0! . 0x2 0! 12 0x2 15! 13x2 12 0!x4 0!x4"),
      riff("0+12! 0? 0 0+10! 0? 0 0+7! 0? 0+12! 0? 0 0+15! 0? 0+13! 12x2 10x2"),
    ],
    curves: { 0: { xs: [0, 1], ys: [0, 1], bends: [0.4] } },
    effects: [
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 35, kParamWet: 60 }],
      ["FXDelay", { kParamWet: 10 }],
      ["FXReverb", { kParamWet: 12, kParamSize: 35 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 25],
      [env + 1, "Oscillator 3", "kParamVolume", 30],
      [velocity, "VoiceFilter 0", "kParamFreq", 15],
      // eight bars of climbing, and everything opens with it
      [lfo, "VoiceFilter 0", "kParamFreq", 25],
      [lfo, "Oscillator 3", "kParamVolume", 20, env + 1],
      [macro, "Oscillator 3", "kParamVolume", 40, env + 1],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [macro + 2, "Arp 0", "kParamRate", TWICE_AS_FAST],
    ],
    macros: ["Steam", "Coal", "No brakes"],
  },
];
