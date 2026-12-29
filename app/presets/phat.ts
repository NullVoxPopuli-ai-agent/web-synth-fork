import { SOURCES } from "#synth/patch.ts";

import { CLEAN_BASS, GROWL_BASS, ROUND_BASS, RUBBER_BASS, SLAP_BASS } from "./bounce-waves.ts";
import { SUGAR } from "./hyper-waves.ts";
import { dirt, type Effect, GLIDE, type Modulations, moving, squash } from "./moving.ts";
import {
  bars,
  DRIVEN,
  hits,
  HOLLOW,
  keys,
  PULSE,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  stepsOf,
  TO_DIRECT,
  TO_FILTER,
  TRIANGLE,
  type Values,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { SEMITONE } from "./vocals.ts";

const { env, lfo, macro, modWheel, random1, velocity } = SOURCES;

/** Each note starts again, for riffs */
export const STACCATO = { kParamMonoToggle: true, kParamLegato: false, kParamPortamentoTime: 0 };
export const POLY = { kParamPolyCount: 10 };
export const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 75 };

/** The lows stay in the middle, whatever the layers on top do */
export const TIGHT: Effect = ["FXUtils", { kParamLFMono: true }];
export const tone = (low: number, high: number, at = 120): Effect => [
  "FXEQ",
  { kParamFreq1: at, kParamGain1: low, kParamFreq2: 3200, kParamGain2: high },
];

/** Shape, volume, octave, number of voices, and how far they are apart */
type Voice = [shape: number, volume: number, octave: number, voices?: number, detune?: number];

export interface Phat extends Partial<Omit<Recipe, "name" | "tags" | "effects">> {
  /** Up to three oscillators that go through the filter together, like in an old mono synth */
  voices: Voice[];
  /** A pure tone that skips all of it, at this volume */
  sub?: number;
  subOctave?: number;
  /** Where the filter is, from 0 to 1, how much it rings, and how hot the sound goes in */
  filter?: [cutoff: number, resonance: number, drive: number];
  type?: string;
  /** How far the filter opens on each note, and how many seconds it takes to close */
  pluck?: [amount: number, seconds: number];
  /** Of the loudness: attack, decay, sustain and release */
  shape?: [attack: number, decay: number, sustain: number, release: number];
  global?: Values;
  effects: Effect[];
}

/**
 * What makes these big: weight between 40 and 250 Hz, several voices that are a little out of tune,
 * a filter that is driven, and saturation instead of echo. All of them stop when the key is up.
 */
export function phat(
  name: string,
  tags: string[],
  volume: number,
  {
    voices,
    sub = 0,
    subOctave = -1,
    filter: [cutoff, resonance, drive] = [0.6, 10, 30],
    type = "LadderMg",
    pluck: [amount, seconds] = [25, 0.3],
    shape: [attack, decay, sustain, release] = [0.001, 0.4, 0.8, 0.06],
    global = GLIDE,
    effects,
    settings = {},
    modulations = [],
    ...rest
  }: Phat,
): Recipe {
  const own: Recipe["settings"] = {};

  voices.forEach(([wave, loud, octave, count = 1, detune = 0.06], id) => {
    own[`Oscillator ${id}`] = {
      kParamEnable: true,
      kParamVolume: loud,
      kParamOctave: octave,
      ...(count > 1
        ? { kParamUnison: count, kParamDetune: detune, kParamUnisonStereo: octave < 0 ? 45 : 90 }
        : {}),
      ...settings[`Oscillator ${id}`],
    };
    own[`WTOsc ${id}`] = { kParamTablePos: wave, ...settings[`WTOsc ${id}`] };
    own[`RoutingSlot ${id}`] = { kParamRoutingDest: TO_FILTER, ...settings[`RoutingSlot ${id}`] };
  });

  if (sub > 0) {
    own["Oscillator 4"] = { kParamEnable: true, kParamVolume: sub, kParamOctave: subOctave };
    own["RoutingSlot 4"] = { kParamRoutingDest: TO_DIRECT };
  }

  return {
    name,
    tags: ["Phat", ...tags],
    macros: ["Open", "Dirt"],
    ...rest,
    settings: {
      Global: { kParamMasterVolume: volume, ...global },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: type,
        kParamFreq: cutoff,
        kParamReso: resonance,
        kParamDrive: drive,
      },
      "Env 0": {
        kParamAttack: attack,
        kParamDecay: decay,
        kParamSustain: sustain,
        kParamRelease: release,
      },
      "Env 1": { kParamAttack: 0.001, kParamDecay: seconds, kParamSustain: 0, kParamRelease: 0.05 },
      ...settings,
      ...own,
    },
    effects: [...effects, TIGHT],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", amount],
      [velocity, "VoiceFilter 0", "kParamFreq", 10],
      [macro, "VoiceFilter 0", "kParamFreq", 30],
      [modWheel, "VoiceFilter 0", "kParamFreq", 25],
      [macro + 1, "FXDistortion 0", "kParamDrive", 50],
      ...modulations,
    ],
  };
}

/** It starts too high and falls to the note, which is the punch of a kick */
export const punch = (semitones: number, voices = 3): Modulations =>
  Array.from({ length: voices }, (_, id) => [
    env + 2,
    `Oscillator ${id}`,
    "kParamCoarsePit",
    semitones * SEMITONE,
  ]);
export const PUNCH: Recipe["settings"] = {
  "Env 2": { kParamAttack: 0, kParamDecay: 0.05, kParamSustain: 0, kParamRelease: 0.05 },
};

export const PHAT: Recipe[] = [
  // basses
  phat("Phat Stack Bass", ["Bass", "Analog", "Mono"], 0.54, {
    voices: [
      [SAW, 0.75, -1, 3, 0.07],
      [SQUARE, 0.6, -1],
      [SAW, 0.45, 0, 2, 0.08],
    ],
    sub: 0.8,
    filter: [0.56, 12, 45],
    pluck: [25, 0.35],
    effects: [dirt("kTube", 30, 70), squash(25), tone(3, 0)],
  }),
  phat("Three Fat Oscillators", ["Bass", "Analog", "Classic", "Mono"], 0.53, {
    voices: [
      [SAW, 0.75, -1],
      [SAW, 0.75, -1],
      [PULSE, 0.65, -2],
    ],
    settings: { "Oscillator 0": { kParamFine: -6 }, "Oscillator 1": { kParamFine: 7 } },
    filter: [0.52, 18, 60],
    pluck: [32, 0.45],
    shape: [0.001, 0.8, 0.7, 0.07],
    effects: [dirt("kTapeSat", 30, 60), tone(3, 0)],
  }),
  phat("Cellar Reese", ["Bass", "Reese", "Dark", "Mono"], 0.61, {
    voices: [
      [SAW, 0.75, -1, 4, 0.14],
      [SAW, 0.6, -1, 3, 0.2],
    ],
    sub: 0.7,
    filter: [0.56, 15, 40],
    pluck: [0, 0.3],
    settings: { "LFO 0": { kParamBeatSync: false, kParamRate: 0.35, kParamMode: "Free" } },
    effects: [dirt("kTube", 40, 70), squash(35), tone(2, 0)],
    modulations: [[lfo, "VoiceFilter 0", "kParamFreq", 14]],
  }),
  phat("Velvet Hammer", ["Bass", "Round", "Pluck", "Mono"], 0.67, {
    voices: [
      [TRIANGLE, 0.85, -1],
      [SQUARE, 0.45, -1],
      [SINE, 0.5, 0],
    ],
    sub: 0.5,
    filter: [0.56, 5, 50],
    pluck: [30, 0.12],
    shape: [0.0005, 0.7, 0.45, 0.06],
    settings: PUNCH,
    effects: [dirt("kSoftSat", 45, 80), squash(20), tone(2, 1)],
    modulations: punch(12),
  }),
  phat("Concrete Donk", ["Bass", "Donk", "Punch", "Mono"], 0.61, {
    voices: [
      [DRIVEN, 0.8, -1],
      [SQUARE, 0.6, -1],
      [SAW, 0.4, 0, 2, 0.05],
    ],
    sub: 0.65,
    filter: [0.54, 25, 55],
    pluck: [38, 0.09],
    shape: [0.0005, 0.35, 0.35, 0.04],
    settings: PUNCH,
    effects: [dirt("kTube", 45, 80), squash(35), tone(3, 0)],
    modulations: punch(24),
  }),
  phat("Thicc Wobble", ["Bass", "Wobble", "Dubstep", "Mono"], 0.56, {
    voices: [
      [SAW, 0.75, -1, 4, 0.09],
      [SQUARE, 0.65, -1],
      [DRIVEN, 0.5, 0, 2, 0.05],
    ],
    sub: 0.75,
    filter: [0.32, 30, 60],
    pluck: [0, 0.3],
    settings: { "LFO 0": { kParamRate: bars(1 / 8), kParamSmooth: 6 } },
    curves: { 0: line([0, 0], [0.4, 1], [1, 0]) },
    effects: [dirt("kDiode2", 35, 60), squash(45), tone(3, 0)],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 42],
      [macro + 2, "LFO 0", "kParamRate", 8],
    ],
    macros: ["Open", "Dirt", "Faster"],
  }),
  phat("Truck Horn Bass", ["Bass", "Distorted", "Heavy", "Mono"], 0.51, {
    voices: [
      [SAW, 0.8, -1, 5, 0.1],
      [DRIVEN, 0.7, -1, 2, 0.05],
      [SAW, 0.55, 0, 3, 0.12],
    ],
    sub: 0.9,
    filter: [0.62, 15, 70],
    pluck: [15, 0.2],
    effects: [dirt("kDiode1", 55, 75), squash(50), dirt("kSoftSat", 30, 60), tone(3, -1)],
  }),
  moving({
    name: "Big Rubber Boots",
    tags: ["Phat", "Bass", "Bouncy", "Funk", "Mono"],
    volume: 0.68,
    sub: 0.85,
    layers: [
      { wave: RUBBER_BASS, seconds: 0.8 },
      { wave: SLAP_BASS, seconds: 0.4, volume: 0.6 },
      { wave: ROUND_BASS, seconds: 0.4, volume: 0.7 },
    ],
    decay: 0.9,
    sustain: 0.3,
    release: 0.05,
    drop: [5, 0.05],
    effects: [dirt("kTube", 35, 70), squash(35), tone(3, 1)],
    modulations: [
      [macro, "Env 3", "kParamDecay", 12],
      [macro + 1, "FXDistortion 0", "kParamDrive", 50],
    ],
    macros: ["Stretch", "Dirt"],
  }),
  moving({
    name: "Growl Daddy",
    tags: ["Phat", "Bass", "Growl", "Mono"],
    volume: 0.55,
    sub: 0.9,
    layers: [
      { wave: GROWL_BASS, seconds: 0.4, repeats: bars(1 / 4) },
      { wave: ROUND_BASS, seconds: 0.4, repeats: bars(1 / 4), volume: 0.7 },
    ],
    settings: {
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.5,
        kParamOctave: -1,
        kParamUnison: 4,
        kParamDetune: 0.1,
      },
      "WTOsc 2": { kParamTablePos: SAW },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderMg",
        kParamFreq: 0.4,
        kParamReso: 30,
        kParamDrive: 60,
      },
    },
    release: 0.05,
    effects: [dirt("kTube", 45, 80), squash(50), tone(3, 0), TIGHT],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 35],
      [macro, "LFO 0", "kParamRate", 8],
      [macro, "LFO 1", "kParamRate", 8],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [modWheel, "VoiceFilter 0", "kParamFreq", 30],
    ],
    macros: ["Faster", "Dirt"],
  }),
  moving({
    name: "Subwoofer Test",
    tags: ["Phat", "Bass", "808", "Sub", "Mono"],
    volume: 0.54,
    sub: 0.6,
    layers: [
      { wave: CLEAN_BASS, seconds: 0.6, volume: 0.95 },
      { wave: ROUND_BASS, seconds: 0.25, volume: 0.5 },
    ],
    decay: 1.8,
    sustain: 0.4,
    release: 0.08,
    drop: [19, 0.045],
    effects: [dirt("kTube", 50, 80), dirt("kSoftSat", 25, 60), tone(2, 0)],
    modulations: [
      [macro, "Env 3", "kParamDecay", 12],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Longer dive", "Dirt"],
  }),
  // leads
  phat("Honey Mono Lead", ["Lead", "Analog", "Glide", "Mono"], 0.55, {
    voices: [
      [SAW, 0.75, 0],
      [SAW, 0.7, 0, 2, 0.07],
      [SQUARE, 0.65, -1],
    ],
    settings: {
      "Oscillator 0": { kParamFine: -5 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 5.3, kParamDelay: 0.35, kParamRise: 0.4 },
    },
    sub: 0.4,
    filter: [0.68, 15, 55],
    pluck: [18, 0.5],
    effects: [dirt("kTapeSat", 35, 70), tone(3, 0), ["FXChorus", { kParamWet: 15 }]],
    modulations: [
      [lfo, "Oscillator 0", "kParamFine", 7],
      [lfo, "Oscillator 1", "kParamFine", 7],
      [lfo, "Oscillator 2", "kParamFine", 7],
    ],
  }),
  phat("Stadium Lead", ["Lead", "Supersaw", "Wide", "Mono"], 0.63, {
    voices: [
      [SAW, 0.8, 0, 7, 0.17],
      [SAW, 0.7, -1, 5, 0.12],
      [SQUARE, 0.45, 0, 2, 0.06],
    ],
    sub: 0.6,
    filter: [0.82, 5, 25],
    pluck: [10, 0.2],
    effects: [dirt("kTube", 30, 60), squash(35), tone(3, 0)],
  }),
  phat("Sync Monster", ["Lead", "Bass", "Aggressive", "Mono"], 0.58, {
    voices: [
      [SAW, 0.8, -1, 2, 0.05],
      [SAW, 0.7, -1, 3, 0.09],
      [SQUARE, 0.6, -1],
    ],
    sub: 0.75,
    settings: { "WTOsc 0": { kParamWarpMenu: "kSync", kParamWarp: 0.1 } },
    filter: [0.68, 12, 55],
    pluck: [15, 0.4],
    effects: [dirt("kOverdrive", 35, 60), squash(35), tone(3, -1)],
    modulations: [[env + 1, "WTOsc 0", "kParamWarp", 45]],
  }),
  // chords and keys
  phat("Wall of Saws", ["Chords", "Supersaw", "Wide"], 0.52, {
    voices: [
      [SAW, 0.75, 0, 7, 0.19],
      [SAW, 0.75, -1, 5, 0.13],
      [PULSE, 0.4, 0, 3, 0.1],
    ],
    global: POLY,
    sub: 0.45,
    filter: [0.85, 0, 20],
    pluck: [8, 0.25],
    effects: [dirt("kSoftSat", 30, 60), squash(35), tone(2, 0)],
  }),
  phat("Chunky Stab", ["Chords", "Stab", "House"], 0.56, {
    voices: [
      [SAW, 0.75, 0, 5, 0.12],
      [SQUARE, 0.65, -1, 2, 0.05],
      [SAW, 0.6, -1, 3, 0.09],
    ],
    global: POLY,
    sub: 0.4,
    filter: [0.45, 15, 45],
    pluck: [38, 0.16],
    shape: [0.001, 0.28, 0, 0.05],
    effects: [dirt("kTube", 35, 70), squash(40), tone(3, 0)],
  }),
  phat("Brass Knuckles", ["Chords", "Brass", "Big"], 0.51, {
    voices: [
      [SAW, 0.8, 0, 4, 0.09],
      [SAW, 0.75, -1, 3, 0.07],
      [PULSE, 0.4, 0],
    ],
    global: POLY,
    sub: 0.35,
    filter: [0.42, 10, 50],
    pluck: [0, 0.3],
    shape: [0.012, 0.5, 0.85, 0.08],
    settings: {
      // the lips need a moment, and then the horn opens
      "Env 3": {
        kParamAttack: 0.045,
        kParamDecay: 0.45,
        kParamSustain: 0.55,
        kParamRelease: 0.08,
      },
      ...PUNCH,
    },
    effects: [dirt("kTapeSat", 35, 70), squash(30), tone(2, 0)],
    modulations: [[env + 3, "VoiceFilter 0", "kParamFreq", 36], ...punch(-1)],
  }),
  phat("Warm Blanket", ["Pad", "Chords", "Warm", "Analog"], 0.49, {
    voices: [
      [SAW, 0.7, 0, 4, 0.12],
      [SAW, 0.7, -1, 3, 0.1],
      [TRIANGLE, 0.7, -1],
    ],
    global: POLY,
    sub: 0.35,
    filter: [0.6, 5, 35],
    pluck: [0, 0.3],
    shape: [0.12, 0.5, 0.9, 0.25],
    settings: { "LFO 0": { kParamBeatSync: false, kParamRate: 0.22, kParamMode: "Free" } },
    effects: [
      dirt("kTapeSat", 25, 60),
      ["FXChorus", { kParamWet: 30, kParamRate: 0.3 }],
      tone(2, 0),
    ],
    modulations: [[lfo, "VoiceFilter 0", "kParamFreq", 10]],
  }),
  phat("Sunday Organ", ["Keys", "Organ", "House"], 0.46, {
    voices: [
      [SINE, 0.85, 0],
      [SINE, 0.85, -1],
      [HOLLOW, 0.5, 0, 2, 0.04],
    ],
    global: POLY,
    sub: 0.4,
    filter: [0.7, 0, 60],
    pluck: [12, 0.05],
    shape: [0.0005, 0.3, 0.85, 0.04],
    effects: [dirt("kTube", 50, 80), ["FXChorus", { kParamWet: 25, kParamRate: 5 }], tone(2, 1)],
  }),
  moving({
    name: "Thick Electric Keys",
    tags: ["Phat", "Keys", "Chords", "Warm"],
    volume: 0.53,
    global: POLY,
    sub: 0.35,
    layers: [
      { wave: SUGAR, seconds: 0.9, octave: 0, volume: 0.75 },
      { wave: CLEAN_BASS, seconds: 0.6, octave: 0, volume: 0.7, settings: { kParamFine: 5 } },
      { wave: ROUND_BASS, seconds: 0.35, octave: -1, volume: 0.45 },
    ],
    decay: 1.6,
    sustain: 0.25,
    release: 0.09,
    effects: [
      dirt("kTube", 40, 75),
      ["FXChorus", { kParamWet: 25, kParamRate: 0.6 }],
      squash(20),
      tone(3, 1),
    ],
    modulations: [
      [velocity, "FXDistortion 0", "kParamDrive", 20],
      [random1, "Oscillator 1", "kParamFine", 4],
      [macro, "FXDistortion 0", "kParamDrive", 40],
      [macro + 1, "FXChorus 1", "kParamWet", 45],
    ],
    macros: ["Growl", "Swirl"],
  }),
  // hyperpop, with weight
  phat("Hyper Chunk", ["Hyperpop", "Chords", "Stab", "Supersaw"], 0.5, {
    voices: [
      [SAW, 0.8, 0, 7, 0.18],
      [SAW, 0.75, -1, 5, 0.12],
      [SQUARE, 0.5, -1, 2, 0.05],
    ],
    global: POLY,
    sub: 0.5,
    filter: [0.6, 12, 45],
    pluck: [32, 0.18],
    shape: [0.0005, 0.35, 0.3, 0.04],
    settings: PUNCH,
    effects: [dirt("kHardClip", 25, 60), squash(50), tone(3, 0)],
    modulations: punch(12),
  }),
  phat("Bubblegum Truck", ["Hyperpop", "Bass", "Bouncy", "Mono"], 0.57, {
    voices: [
      [SQUARE, 0.8, -1, 2, 0.04],
      [SAW, 0.7, -1, 4, 0.1],
      [HOLLOW, 0.5, 0],
    ],
    sub: 0.75,
    filter: [0.42, 45, 55],
    pluck: [45, 0.13],
    shape: [0.0005, 0.4, 0.5, 0.04],
    settings: PUNCH,
    effects: [dirt("kTube", 45, 80), squash(45), dirt("kSoftSat", 25, 50), tone(3, 0)],
    modulations: punch(12),
  }),
  // riffs
  phat("Disco Hammer", ["Arp", "Hold one key", "Bass", "Funk"], 0.58, {
    voices: [
      [SAW, 0.75, -1, 3, 0.06],
      [SQUARE, 0.65, -1],
      [SAW, 0.4, 0, 2, 0.07],
    ],
    global: STACCATO,
    sub: 0.8,
    filter: [0.42, 22, 50],
    pluck: [34, 0.13],
    shape: [0.0005, 0.25, 0.4, 0.03],
    settings: { "ArpClip 0": SIXTEENTHS },
    effects: [dirt("kTube", 35, 70), squash(35), tone(3, 0)],
    pattern: riff("0! . 12 . 0 . 12! 0? . 0 12 . -2! . 10 ."),
    variations: [
      riff("0! 0? 12 0? 0! . 12 10 7! . 7? 10 . 12! 10 7"),
      riff("0! _ . 0 12! . 0x2 . 3! _ . 3 15! . 5 7"),
      riff("0! . 0 0? 7! . 0 0? 10! . 0 0? 12! 10 7 3"),
    ],
  }),
  phat("Heavyweight Chord Machine", ["Arp", "Hold a chord", "Chords", "House"], 0.51, {
    voices: [
      [SAW, 0.75, 0, 5, 0.13],
      [SAW, 0.75, -1, 3, 0.09],
      [SQUARE, 0.5, -1],
    ],
    global: POLY,
    sub: 0.4,
    filter: [0.5, 12, 45],
    pluck: [34, 0.16],
    shape: [0.0005, 0.3, 0.2, 0.04],
    settings: { "ArpClip 0": SIXTEENTHS },
    effects: [dirt("kTube", 35, 65), squash(45), tone(3, 0)],
    pattern: keys("0+1+2+3! . . 0+1+2+3 . . 0+1+2+3! . . . 0+1+2+3 . 0+1+2+3! . . ."),
    variations: [
      keys("0! . 1+2+3 . 0 . 1+2+3! . 0! . 1+2+3 0? . 1+2+3! . ."),
      keys("0+1+2+3! . 0+1+2+3 . . 0+1+2+3! . 0 0+1+2+3! . . 0+1+2+3x2 . 0 1+2+3! ."),
      keys("0+1+2+3! _ _ . 0+1+2+3x3 . 0! . 0+1+2+3! _ . 0 0+1+2+3x2 0+1+2+3x2 0+1+2+3x4 ."),
    ],
  }),
  phat("Pumping Iron", ["Chords", "Supersaw", "Pump", "Wide"], 0.51, {
    voices: [
      [SAW, 0.8, 0, 7, 0.18],
      [SAW, 0.8, -1, 5, 0.13],
      [SQUARE, 0.45, -1],
    ],
    global: POLY,
    sub: 0.5,
    filter: [0.3, 8, 40],
    pluck: [0, 0.3],
    settings: { "LFO 0": { kParamRate: bars(1 / 4) } },
    curves: { 0: hits(1) },
    effects: [dirt("kSoftSat", 35, 65), squash(45), tone(3, 0)],
    // the chord hits on each beat, and closes before the next one
    modulations: [[lfo, "VoiceFilter 0", "kParamFreq", 55]],
  }),
];
