import { SOURCES } from "#synth/patch.ts";

import { ARCADE_BELL, CHIP, GLASS_KEYS, PLUSH_KEYS } from "./arcadia-waves.ts";
import { GLITTER, SUGAR } from "./hyper-waves.ts";
import { clear, dirt, type Effect, moving, room, squash, wide } from "./moving.ts";
import { TIGHT, tone } from "./phat.ts";
import {
  bars,
  HOLLOW,
  keys,
  PULSE,
  PUMP,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  steps,
  stepsOf,
  THIN_PULSE,
  TRIANGLE,
  VOCAL,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { style } from "./styles.ts";
import { NO_LOWS, scene, thin } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";
import { SYLLABLES } from "./voice-waves.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 75 };
const POLY = { kParamPolyCount: 10 };
const air = (slot: number): NonNullable<Recipe["modulations"]>[number] => [
  macro + 2,
  `FXReverb ${slot}`,
  "kParamWet",
  40,
];
const AIRY = ["Open", "Dirt", "Room"];
const HALL: Effect = room(0, 45);

const kawaii = style("Kawaii future bass", 150);

export const KAWAII: Recipe[] = [
  kawaii("Mochi Bounce Chords", ["Chords", "Supersaw", "Bouncy"], 0.55, {
    voices: [
      [SAW, 0.8, 0, 7, 0.16],
      [SAW, 0.6, -1, 4, 0.1],
      [SQUARE, 0.35, 1],
    ],
    isPoly: true,
    sub: 0.45,
    filter: [0.6, 10, 30],
    pluck: [40, 0.18],
    gate: { curve: PUMP, rate: 1 / 4 },
    effects: [dirt("kSoftSat", 25, 60), squash(45), tone(3, 3), HALL],
    modulations: [air(3)],
    macros: AIRY,
  }),
  kawaii("Strawberry Wobble", ["Chords", "Wobble", "Supersaw"], 0.54, {
    voices: [
      [SAW, 0.8, 0, 7, 0.15],
      [SAW, 0.65, -1, 4, 0.09],
      [VOCAL, 0.4, 0, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.45,
    filter: [0.36, 15, 25],
    wobble: { rate: 1 / 8, amount: 45, isFree: false },
    effects: [dirt("kSoftSat", 25, 60), squash(45), tone(3, 3), HALL],
    modulations: [[modWheel, "LFO 0", "kParamRate", -6], air(3)],
    macros: AIRY,
  }),
  moving({
    name: "Pocket Console Love",
    tags: ["Kawaii future bass", "Lead", "Chiptune", "Cute", "Mono"],
    volume: 0.86,
    layers: [{ wave: CHIP, seconds: 1, octave: 0, volume: 0.65 }],
    settings: {
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.4, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: SQUARE },
      "LFO 4": { kParamBeatSync: false, kParamRate: 6 },
    },
    sub: 0.4,
    decay: 0.4,
    sustain: 0.6,
    release: 0.05,
    drop: [-12, 0.02],
    effects: [dirt("kDownsample", 4, 40), squash(25), tone(4, 0), HALL],
    modulations: [
      [lfo + 4, "Oscillator 0", "kParamCoarsePit", 0.6 * SEMITONE, modWheel],
      [macro, "FXDistortion 0", "kParamDrive", 35],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Crunch", "Room"],
  }),
  moving({
    name: "Peach Soda Bells",
    tags: ["Kawaii future bass", "Bell", "Keys", "Cute"],
    volume: 0.61,
    global: POLY,
    layers: [
      { wave: ARCADE_BELL, seconds: 0.8, octave: 0, volume: 0.7 },
      { wave: GLASS_KEYS, seconds: 0.5, octave: 0, volume: 0.6 },
      { wave: PLUSH_KEYS, seconds: 0.5, octave: -1, volume: 0.6 },
    ],
    decay: 0.7,
    release: 0.15,
    effects: [dirt("kSoftSat", 15, 50), squash(20), tone(3, 1), HALL],
    modulations: [
      [velocity, "Oscillator 0", "kParamVolume", 20],
      [macro, "Oscillator 0", "kParamVolume", 30],
      [macro + 1, "FXReverb 3", "kParamWet", 45],
    ],
    macros: ["Sparkle", "Room"],
  }),
  kawaii("Bunny Hop Bass", ["Bass", "Bouncy", "Mono"], 0.56, {
    voices: [
      [SQUARE, 0.8, -1],
      [SAW, 0.6, 0, 3, 0.08],
      [SINE, 0.5, 0],
    ],
    sub: 0.9,
    filter: [0.52, 20, 45],
    pluck: [40, 0.12],
    shape: [0.0005, 0.25, 0.35, 0.04],
    drop: -7,
    effects: [dirt("kTube", 30, 60), squash(35), tone(3, 2)],
  }),
  kawaii("Idol Rocket Drop", ["Chords", "Drop", "Supersaw"], 0.51, {
    voices: [
      [SAW, 0.8, 0, 7, 0.17],
      [SAW, 0.6, -1, 5, 0.1],
      [SAW, 0.4, 1, 3, 0.12],
    ],
    global: POLY,
    sub: 0.5,
    filter: [0.52, 10, 25],
    pluck: [40, 0.2],
    hold: 90,
    effects: [dirt("kSoftSat", 30, 60), squash(50), tone(3, 3), HALL],
    modulations: [air(3)],
    macros: AIRY,
    chords: [
      "0+1+2+3! _ . 0+1+2+3 _ . 0+1+2+3! . 0+1+2+3x2 . 0+1+2+3! _ . 3 4 5",
      "0+1+2+3! . 0+1+2+3 . . 0+1+2+3! . 0+1+2+3x3 _ . 0+1+2+3! . 0+1+2+3x2 0+1+2+3x2 5 6",
    ],
  }),
  moving({
    name: "Sticker Collection",
    tags: ["Kawaii future bass", "Arp", "Hold a chord", "Chiptune", "Bell", "150 BPM"],
    volume: 0.76,
    global: POLY,
    layers: [
      { wave: CHIP, seconds: 1, octave: 0, volume: 0 },
      { wave: ARCADE_BELL, seconds: 0.5, octave: 0, volume: 0 },
      { wave: PLUSH_KEYS, seconds: 0.4, octave: -1, volume: 0.6 },
    ],
    settings: { "ArpClip 0": { ...SIXTEENTHS, kParamGate: 65 } },
    sub: 0.35,
    decay: 0.3,
    release: 0.05,
    effects: [dirt("kSoftSat", 20, 50), squash(30), tone(3, 1), HALL],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 60],
      [alternate2, "Oscillator 1", "kParamVolume", 70],
      [macro, "Oscillator 1", "kParamVolume", 25],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Sparkle", "Room"],
    pattern: keys("0! 2 4 . 3! 5 2x2 . 1! 3 5 . 6! 4 3x2 5"),
    variations: [
      keys("0! 1 2 3 4! 3 2 1 0! 2 4 6 5! 3 7x2 6x2"),
      keys("3! . 5 4 . 2! . 3 5! . 7 6 . 4! 2x3 1"),
    ],
  }),
  scene({
    name: "Hologram Hello",
    tags: ["Kawaii future bass", "Vocals", "Chop", "Arp", "Hold one key", "150 BPM"],
    volume: 0.76,
    global: { kParamMonoToggle: true, kParamLegato: false, kParamPortamentoTime: 0 },
    release: 0.04,
    size: 7,
    takes: [
      thin({ wave: SYLLABLES.hey, volume: 0, pitch: 12 }),
      thin({ wave: SYLLABLES.yeah, volume: 0, pitch: 12 }),
    ],
    settings: {
      ...NO_LOWS,
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.35,
        kParamOctave: -1,
        kParamUnison: 5,
        kParamDetune: 0.13,
      },
      "WTOsc 2": { kParamTablePos: SAW },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.4, kParamOctave: -2 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 90 },
    },
    effects: [squash(40), dirt("kSoftSat", 25, 60), clear(4, 2), HALL],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 85],
      [alternate2, "Oscillator 1", "kParamVolume", 85],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Smaller", "Room"],
    pattern: riff("0! _ 4 . 7! _ 4x2 . 9! _ 7 . 4! 2 0x4 ."),
    variations: [
      riff("7! _ _ 4 2! _ 4 . 0!x3 _ 2 4 7! . 9x4 ."),
      riff("0!x2 . 4x2 . 7!x3 _ . 11! _ 9 7x2 4 2! 4x4"),
    ],
  }),
];

const hardwave = style("Hardwave", 145);
const ICE = tone(3, 2);

export const HARDWAVE: Recipe[] = [
  hardwave("Permafrost Lead", ["Lead", "Icy", "Trance", "Mono"], 0.57, {
    voices: [
      [SAW, 0.8, 0, 7, 0.15],
      [SAW, 0.6, 1, 5, 0.12],
      [THIN_PULSE, 0.45, -1, 2, 0.06],
    ],
    sub: 0.5,
    filter: [0.66, 10, 25],
    pluck: [25, 0.3],
    effects: [dirt("kSoftSat", 30, 60), squash(40), ICE, room(6, 50)],
    modulations: [air(3)],
    macros: AIRY,
  }),
  hardwave("Glacier Reese", ["Bass", "Reese", "Deep", "Mono"], 0.54, {
    voices: [
      [SAW, 0.8, -1, 4, 0.14],
      [SAW, 0.6, -1, 2, 0.25],
      [PULSE, 0.4, 0, 2, 0.08],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.12 },
    sub: 0.95,
    filter: [0.4, 15, 50],
    wobble: { rate: 0.2, amount: 20, isFree: true },
    effects: [dirt("kTapeSat", 45, 75), squash(35), tone(4, 0)],
  }),
  hardwave("Aurora Stormfront", ["Chords", "Supersaw", "Huge"], 0.5, {
    voices: [
      [SAW, 0.8, 0, 9, 0.2],
      [SAW, 0.65, -1, 5, 0.12],
      [SAW, 0.45, 1, 5, 0.18],
    ],
    isPoly: true,
    sub: 0.45,
    filter: [0.62, 8, 25],
    pluck: [15, 0.5],
    shape: [0.004, 0.8, 0.85, 0.12],
    effects: [dirt("kSoftSat", 25, 60), squash(45), ICE, wide(15), room(6, 55)],
    modulations: [air(4)],
    macros: AIRY,
  }),
  moving({
    name: "Black Ice Keys",
    tags: ["Hardwave", "Keys", "Icy", "Bell", "Dark"],
    volume: 0.64,
    global: POLY,
    layers: [
      { wave: GLASS_KEYS, seconds: 0.5, octave: 0, volume: 0.75 },
      { wave: GLITTER, seconds: 0.4, octave: 0, volume: 0.35 },
      { wave: PLUSH_KEYS, seconds: 0.6, octave: -1, volume: 0.65 },
    ],
    decay: 0.8,
    release: 0.18,
    sub: 0.35,
    effects: [dirt("kSoftSat", 25, 60), squash(25), tone(3, 0), room(6, 55)],
    modulations: [
      [velocity, "Oscillator 1", "kParamVolume", 25],
      [macro, "Oscillator 1", "kParamVolume", 35],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Ice", "Room"],
  }),
  hardwave("Midnight Ski Lift", ["Trance", "Supersaw", "Gated"], 0.56, {
    voices: [
      [SAW, 0.8, 0, 7, 0.16],
      [SAW, 0.6, -1, 5, 0.1],
      [HOLLOW, 0.4, 1, 2, 0.05],
    ],
    isPoly: true,
    sub: 0.4,
    filter: [0.6, 12, 25],
    gate: { curve: steps(1, 0, 0.8, 1, 0, 0.9, 1, 0, 1, 0, 0.8, 1, 0, 0.7, 1, 0.9), rate: 1 },
    effects: [dirt("kSoftSat", 30, 60), squash(40), ICE, room(5, 50)],
    modulations: [air(3)],
    macros: AIRY,
  }),
  hardwave("Snowblind Anthem", ["Lead", "Trance", "Supersaw"], 0.53, {
    voices: [
      [SAW, 0.8, 1, 7, 0.14],
      [SAW, 0.65, 0, 5, 0.12],
      [SQUARE, 0.4, 0],
    ],
    sub: 0.6,
    filter: [0.58, 12, 25],
    pluck: [30, 0.18],
    effects: [dirt("kSoftSat", 30, 60), squash(40), ICE, HALL],
    modulations: [air(3)],
    macros: AIRY,
    riffs: [
      "0! . 0 7 . 0 8! . 7 . 3 7 . 5! 3 2",
      "12! . 10 12 . 7! . 10 8! . 7 8 . 3! 5 7",
      "0!x2 7 12 0!x2 7 14 0!x2 8 15 0!x2 7 12x2 10x2",
    ],
  }),
  hardwave("Frozen Trap Eight", ["Bass", "808", "Slide", "Mono"], 0.59, {
    voices: [
      [SINE, 0.9, -1],
      [TRIANGLE, 0.5, -1],
      [SAW, 0.4, 0, 5, 0.15],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.1 },
    filter: [0.56, 10, 80],
    pluck: [30, 0.1],
    shape: [0.0005, 1.6, 0.25, 0.08],
    drop: 24,
    effects: [dirt("kTapeSat", 45, 75), squash(25), tone(3, 0)],
  }),
  hardwave("Wolf Under Neon", ["Lead", "Vocal", "Lonely", "Mono"], 0.64, {
    voices: [
      [VOCAL, 0.8, 0, 3, 0.07],
      [SAW, 0.55, 0, 5, 0.12],
      [SINE, 0.55, -1],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.16 },
    type: "FormantONE",
    filter: [0.55, 20, 25],
    settings: {
      "LFO 1": { kParamBeatSync: false, kParamRate: 5, kParamRise: 0.4 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 0.3 },
    },
    effects: [dirt("kSoftSat", 25, 60), squash(35), tone(5, 1), room(8, 55)],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 25],
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 0.4 * SEMITONE],
      [lfo + 1, "Oscillator 1", "kParamCoarsePit", 0.4 * SEMITONE],
      air(3),
    ],
    macros: AIRY,
  }),
];

const jungle = style("Atmospheric drum and bass", 170);
const HAZE: Effect = ["FXChorus", { kParamWet: 30 }];

export const ATMOSPHERIC: Recipe[] = [
  jungle("Memory Card Pad", ["Pad", "Warm", "Nostalgic"], 0.52, {
    voices: [
      [SAW, 0.7, 0, 5, 0.12],
      [TRIANGLE, 0.7, -1, 2, 0.05],
      [HOLLOW, 0.4, 0, 3, 0.09],
    ],
    isPoly: true,
    sub: 0.35,
    type: "MgL24",
    filter: [0.42, 10, 20],
    pluck: [5, 1],
    wobble: { rate: 0.12, amount: 18, isFree: true },
    shape: [0.25, 1, 0.9, 0.45],
    effects: [
      dirt("kTapeSat", 25, 60),
      HAZE,
      dirt("kDownsample", 3, 30),
      tone(3, -1),
      room(12, 60),
    ],
    modulations: [air(4)],
    macros: AIRY,
  }),
  jungle("Save Point Sub", ["Bass", "Sub", "Deep", "Mono"], 0.54, {
    voices: [
      [SINE, 0.9, -1],
      [TRIANGLE, 0.4, -1],
    ],
    filter: [0.4, 5, 45],
    pluck: [15, 0.15],
    shape: [0.003, 0.5, 0.85, 0.08],
    effects: [dirt("kTube", 25, 50), tone(2, 0)],
  }),
  moving({
    name: "Low Poly Rain",
    tags: ["Atmospheric drum and bass", "Keys", "Nostalgic", "Soft"],
    volume: 0.65,
    global: POLY,
    layers: [
      { wave: PLUSH_KEYS, seconds: 0.8, octave: 0, volume: 0.7 },
      { wave: GLASS_KEYS, seconds: 0.6, octave: 0, volume: 0.4 },
      { wave: PLUSH_KEYS, seconds: 1, octave: -1, volume: 0.6 },
    ],
    decay: 1.2,
    release: 0.25,
    effects: [
      dirt("kDownsample", 4, 40),
      ["FXChorus", { kParamWet: 35 }],
      squash(20),
      tone(3, -1),
      room(10, 55),
    ],
    modulations: [
      [velocity, "Oscillator 1", "kParamVolume", 25],
      [macro, "FXDistortion 0", "kParamDrive", 30],
      [macro + 1, "FXReverb 4", "kParamWet", 40],
    ],
    macros: ["Old console", "Room"],
  }),
  jungle("Loading Screen Strings", ["Strings", "Pad", "Cinematic"], 0.54, {
    voices: [
      [SAW, 0.75, 0, 6, 0.14],
      [SAW, 0.6, -1, 4, 0.1],
      [SAW, 0.35, 1, 3, 0.12],
    ],
    isPoly: true,
    filter: [0.5, 5, 20],
    pluck: [8, 0.8],
    shape: [0.12, 1, 0.85, 0.3],
    effects: [dirt("kTapeSat", 20, 50), HAZE, tone(4, -1), room(12, 60)],
    modulations: [[lfo + 1, "Oscillator 0", "kParamFine", 8], air(3)],
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 4.5 } },
    macros: AIRY,
  }),
  jungle("Rolling Tide Reese", ["Bass", "Reese", "Warm", "Mono"], 0.49, {
    voices: [
      [SAW, 0.75, -1, 2, 0.1],
      [SAW, 0.6, -1, 2, 0.18],
    ],
    sub: 1,
    type: "MgL24",
    filter: [0.34, 10, 35],
    pluck: [10, 0.3],
    wobble: { rate: 0.25, amount: 14, isFree: true },
    effects: [dirt("kTube", 30, 60), tone(3, 0)],
  }),
  jungle("Demo Disc Dolphins", ["Lead", "Glide", "Whale", "Mono"], 0.68, {
    voices: [
      [SINE, 0.8, 0],
      [TRIANGLE, 0.6, 0, 2, 0.05],
      [VOCAL, 0.4, -1],
    ],
    warps: [["kFM_OSC2", 0.08]],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.3 },
    filter: [0.62, 10, 20],
    shape: [0.03, 1, 0.8, 0.25],
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 5.5 } },
    effects: [dirt("kSoftSat", 20, 50), HAZE, tone(3, 0), room(14, 60)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 0.8 * SEMITONE, modWheel],
      [modWheel, "WTOsc 0", "kParamWarp", 25],
      air(3),
    ],
    macros: AIRY,
  }),
  jungle("Second Disc Chords", ["Chords", "Stab", "Warm"], 0.58, {
    voices: [
      [SAW, 0.75, 0, 3, 0.08],
      [SQUARE, 0.5, -1],
      [SAW, 0.5, 0, 3, 0.1],
    ],
    tune: [0, 0, 7],
    isPoly: true,
    sub: 0.4,
    type: "MgL24",
    filter: [0.36, 25, 30],
    pluck: [32, 0.3],
    shape: [0.002, 0.7, 0.15, 0.15],
    effects: [dirt("kTapeSat", 30, 60), HAZE, tone(3, 0), room(8, 50)],
    modulations: [air(3)],
    macros: AIRY,
  }),
  moving({
    name: "Underwater Level",
    tags: ["Atmospheric drum and bass", "Arp", "Hold a chord", "Dreamy", "Keys", "170 BPM"],
    volume: 0.8,
    global: POLY,
    layers: [
      { wave: PLUSH_KEYS, seconds: 0.5, octave: 0, volume: 0.75 },
      { wave: ARCADE_BELL, seconds: 0.5, octave: 0, volume: 0.35 },
      { wave: SUGAR, seconds: 2, octave: -1, volume: 0.35, repeats: bars(2) },
    ],
    settings: { "ArpClip 0": { ...SIXTEENTHS, kParamGate: 85 } },
    sub: 0.35,
    decay: 0.45,
    release: 0.15,
    curves: { 2: line([0, 0], [0.5, 0.4], [1, 0]) },
    effects: [
      dirt("kSoftSat", 20, 50),
      ["FXChorus", { kParamWet: 35 }],
      tone(3, -2),
      room(10, 55),
      TIGHT,
    ],
    modulations: [
      [random1, "Oscillator 1", "kParamVolume", 25],
      [macro, "Oscillator 1", "kParamVolume", 35],
      [macro + 1, "FXReverb 3", "kParamWet", 35],
      [env, "Oscillator 0", "kParamFine", 4],
    ],
    macros: ["Coins", "Room"],
    pattern: keys("0! . 2 3 . 4 . 2 1! . 3 5 . 4 . 6?"),
    variations: [
      keys("0! 3 . 5 2 . 4 . 7! . 5 . 3 1? 4 ."),
      keys("4! . . 2 . . 5 . 3! . . 1 . 6 . 2"),
    ],
  }),
];
