import { SOURCES } from "#synth/patch.ts";

import { BENT_BASS, GLASS_KEYS, SINGING_BASS } from "./arcadia-waves.ts";
import { CRUNCH_BASS, GROWL_BASS } from "./bounce-waves.ts";
import { METAL_BASS, SUGAR } from "./hyper-waves.ts";
import { dirt, type Effect, moving, squash } from "./moving.ts";
import { TIGHT, tone } from "./phat.ts";
import {
  bars,
  DRIVEN,
  hits,
  HOLLOW,
  PULSE,
  type Recipe,
  SAW,
  SINE,
  SQUARE,
  steps,
  THIN_PULSE,
  TRIANGLE,
  VOCAL,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { style } from "./styles.ts";
import { SEMITONE } from "./vocals.ts";

const { alternate1, env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const color = style("Color bass", 145);
const phaser = (rate: number, wet: number): Effect => [
  "FXPhaser",
  { kParamRate: rate, kParamWet: wet, kParamFeedback: 60, kParamDepth: 70 },
];
const free = (rate: number) => ({ kParamBeatSync: false, kParamRate: rate, kParamMode: "Free" });

export const MORE_COLOR_BASS: Recipe[] = [
  color("Aurora Throat", ["Bass", "Talking", "Chord", "Mono"], 0.54, {
    voices: [
      [VOCAL, 0.8, -1, 3, 0.08],
      [SAW, 0.7, 0, 5, 0.12],
      [SAW, 0.6, 0, 5, 0.12],
    ],
    tune: [0, 7, 14],
    sub: 0.9,
    type: "FormantONE",
    filter: [0.2, 50, 45],
    wobble: {
      rate: 1 / 2,
      curve: line([0, 0.1], [0.2, 0.9], [0.45, 0.4], [0.7, 1], [1, 0.1]),
      amount: 65,
      isFree: false,
    },
    effects: [dirt("kSoftSat", 45, 75), phaser(0.2, 35), squash(55), tone(3, 3)],
    modulations: [[modWheel, "LFO 0", "kParamRate", 10]],
  }),
  color("Pastel Chainsaw", ["Bass", "Tearing", "Sync", "Mono"], 0.42, {
    voices: [
      [SAW, 0.8, -1, 3, 0.09],
      [SAW, 0.65, 0, 7, 0.16],
      [THIN_PULSE, 0.55, 1, 3, 0.1],
    ],
    warps: [["kSyncHalfWindow", 0.3]],
    sub: 0.95,
    type: "CombHL6P",
    filter: [0.5, 45, 40],
    wobble: { rate: 1 / 12, amount: 25, isFree: false },
    effects: [dirt("kOverdrive", 45, 70), squash(60), tone(4, 2)],
    modulations: [
      [lfo, "WTOsc 0", "kParamWarp", 40],
      [modWheel, "LFO 0", "kParamRate", -8],
    ],
  }),
  color("Neon Koi", ["Bass", "Glide", "Vocal", "Mono"], 0.59, {
    voices: [
      [SAW, 0.75, 0, 5, 0.11],
      [VOCAL, 0.75, 0, 3, 0.07],
      [SQUARE, 0.6, -1],
    ],
    tune: [12, 0, 0],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.18 },
    sub: 0.85,
    type: "FormantTWB",
    filter: [0.35, 40, 35],
    wobble: { rate: 0.9, amount: 30, isFree: true },
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 5.8 } },
    effects: [dirt("kTube", 40, 65), squash(50), tone(3, 3)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 0.5 * SEMITONE, modWheel],
      [lfo + 1, "Oscillator 1", "kParamCoarsePit", 0.5 * SEMITONE, modWheel],
    ],
  }),
  color("Hologram Sticker Book", ["Bass", "Drop", "Resonator"], 0.46, {
    voices: [
      [DRIVEN, 0.75, -1, 2, 0.05],
      [SAW, 0.65, 0, 5, 0.12],
      [SAW, 0.6, 0, 5, 0.12],
    ],
    tune: [0, 3, 10],
    sub: 0.95,
    type: "Combs",
    filter: [0.62, 60, 35],
    pluck: [-28, 0.2],
    shape: [0.0005, 0.4, 0.6, 0.02],
    effects: [dirt("kSoftSat", 50, 75), squash(60), tone(4, 2)],
    modulations: [[random1, "VoiceFilter 0", "kParamFreq", 22]],
    riffs: [
      "0! _ 0x3 _ 7! _ . 0 12!x2 _ 0 10 _ 5x6 _",
      "0!x4 _ . 3! _ 5x3 _ 7! . 15 12 10! _ 8x4 _",
      "0! 12 0 15! _ 0x3 0! 10 0 14! _ 5x3 7x6 _",
    ],
  }),
  color("Bismuth Crystal", ["Chords", "Growl", "Wide"], 0.5, {
    voices: [
      [SAW, 0.75, 0, 5, 0.13],
      [HOLLOW, 0.7, 0, 3, 0.08],
      [DRIVEN, 0.5, -1],
    ],
    warps: [
      ["kOff", 0],
      ["kFM_OSC", 0.12],
    ],
    isPoly: true,
    sub: 0.5,
    type: "FormantTWO",
    filter: [0.25, 40, 30],
    wobble: {
      rate: 1 / 4,
      curve: line([0, 0], [0.4, 1], [1, 0.1]),
      amount: 55,
      isFree: false,
    },
    effects: [dirt("kTube", 40, 65), squash(60), tone(3, 3)],
    modulations: [
      [lfo, "WTOsc 1", "kParamWarp", 18],
      [modWheel, "LFO 0", "kParamRate", 9],
    ],
  }),
  color("Church of Refraction", ["Chords", "Organ", "Gated"], 0.47, {
    voices: [
      [HOLLOW, 0.75, 0, 3, 0.05],
      [SINE, 0.7, 1],
      [SAW, 0.65, -1, 5, 0.11],
    ],
    isPoly: true,
    sub: 0.5,
    type: "CombL6P",
    filter: [0.78, 50, 25],
    gate: {
      curve: steps(1, 1, 0, 1, 0.8, 0, 1, 0, 1, 0, 1, 1, 0, 0.7, 1, 1),
      rate: 1,
    },
    settings: { "LFO 1": free(0.4) },
    effects: [dirt("kSoftSat", 45, 70), squash(55), tone(3, 3)],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", -20],
      [modWheel, "LFO 5", "kParamRate", 9],
    ],
  }),
  moving({
    name: "Melted Crayon Box",
    tags: ["Color bass", "Bass", "Growl", "Chord", "Mono", "145 BPM"],
    volume: 0.52,
    sub: 0.9,
    layers: [
      { wave: BENT_BASS, seconds: 0.5, volume: 0.75, repeats: bars(1 / 2) },
      {
        wave: SUGAR,
        seconds: 0.5,
        octave: 0,
        volume: 0.6,
        repeats: bars(1 / 4),
        settings: { kParamCoarsePit: 4, kParamUnison: 3, kParamDetune: 0.1 },
      },
      {
        wave: SUGAR,
        seconds: 0.5,
        octave: 0,
        volume: 0.6,
        repeats: bars(1 / 4),
        settings: { kParamCoarsePit: 7, kParamUnison: 3, kParamDetune: 0.1 },
      },
    ],
    release: 0.05,
    drop: [7, 0.06],
    effects: [dirt("kTapeSat", 50, 75), squash(60), tone(4, 3), TIGHT],
    modulations: [
      [macro, "Oscillator 1", "kParamCoarsePit", -SEMITONE],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Major to minor", "Dirt"],
  }),
  moving({
    name: "Glass Dolphin Growl",
    tags: ["Color bass", "Bass", "Vocal", "Glassy", "Mono"],
    volume: 0.62,
    sub: 0.95,
    layers: [
      { wave: SINGING_BASS, seconds: 0.5, volume: 0.8, repeats: 0.6 },
      { wave: GLASS_KEYS, seconds: 0.4, octave: 1, volume: 0.45 },
      { wave: METAL_BASS, seconds: 0.3, octave: 0, volume: 0.4 },
    ],
    release: 0.05,
    effects: [dirt("kSoftSat", 45, 70), phaser(0.5, 40), squash(55), tone(3, 2), TIGHT],
    modulations: [
      [macro, "Oscillator 1", "kParamVolume", 40],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [modWheel, "FXPhaser 1", "kParamRate", 35],
    ],
    macros: ["Glass", "Dirt"],
  }),
];

const midtempo = style("Midtempo bass", 100);

export const MORE_MIDTEMPO: Recipe[] = [
  midtempo("Velvet Guillotine", ["Bass", "Dark", "Punch", "Mono"], 0.46, {
    voices: [
      [SAW, 0.8, -1, 3, 0.09],
      [DRIVEN, 0.6, -1],
      [THIN_PULSE, 0.4, 0, 2, 0.07],
    ],
    sub: 0.95,
    type: "DirtyMg",
    filter: [0.3, 35, 70],
    pluck: [50, 0.35],
    shape: [0.0005, 0.7, 0.5, 0.05],
    drop: 12,
    effects: [dirt("kDiode2", 50, 80), squash(45), tone(4, 0)],
  }),
  midtempo("Black Leather Bassline", ["Bass", "Electro", "Heavy"], 0.56, {
    voices: [
      [SAW, 0.8, -1, 2, 0.06],
      [SQUARE, 0.65, -1],
      [SAW, 0.4, 0, 3, 0.11],
    ],
    sub: 0.95,
    kick: { duck: true },
    type: "MgL24",
    filter: [0.34, 35, 65],
    pluck: [38, 0.14],
    shape: [0.0005, 0.35, 0.55, 0.03],
    effects: [dirt("kTube", 50, 80), squash(40), tone(4, 0)],
    riffs: [
      "0! _ . 0 . 0 12! . 0! _ . 0 3 . -2 .",
      "0! _ 0 0 . 3! _ . 0! _ . 7 6! _ 5 3",
      "0! . 0x3 _ . 12! 10 0! . 0x3 _ 1! _ -2 .",
    ],
  }),
  midtempo("Subway Predator", ["Bass", "Growl", "Hollow", "Mono"], 0.57, {
    voices: [
      [HOLLOW, 0.8, -1, 2, 0.05],
      [SAW, 0.7, -1, 4, 0.15],
      [SINE, 0.5, 0],
    ],
    warps: [["kFM_OSC", 0.18]],
    sub: 0.9,
    type: "FormantTWO",
    filter: [0.12, 45, 60],
    wobble: {
      rate: 1 / 2,
      curve: line([0, 0], [0.1, 0.7], [0.3, 0.15], [0.55, 1], [0.8, 0.3], [1, 0]),
      amount: 60,
      isFree: false,
    },
    effects: [dirt("kOverdrive", 50, 80), squash(50), tone(5, -1)],
    modulations: [
      [lfo, "WTOsc 0", "kParamWarp", 25],
      [modWheel, "LFO 0", "kParamRate", 9],
    ],
  }),
  midtempo("Red Room Strobe", ["Chords", "Gated", "Dark"], 0.51, {
    voices: [
      [SAW, 0.8, 0, 5, 0.13],
      [SAW, 0.65, -1, 4, 0.1],
      [PULSE, 0.5, 0, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.5,
    type: "MgL24",
    filter: [0.5, 25, 45],
    gate: { curve: hits(1, 0, 0.7, 1, 0, 0.8, 1, 0.5), rate: 1 },
    settings: { "LFO 1": { kParamRate: bars(4) } },
    effects: [dirt("kDiode1", 45, 70), squash(50), tone(4, 0)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 25]],
  }),
  midtempo("Slow Motion Car Crash", ["Bass", "Downsweep", "Cinematic", "Mono"], 0.46, {
    voices: [
      [SAW, 0.8, -1, 5, 0.16],
      [DRIVEN, 0.7, -1, 2, 0.06],
      [SAW, 0.5, 0, 5, 0.22],
    ],
    sub: 0.95,
    filter: [0.4, 25, 75],
    pluck: [45, 1.4],
    shape: [0.0005, 2.5, 0.6, 0.1],
    drop: 24,
    noise: { amount: 45 },
    settings: { "Env 2": { kParamAttack: 0, kParamDecay: 0.7, kParamSustain: 0 } },
    effects: [dirt("kHardClip", 45, 75), squash(50), tone(4, -1)],
  }),
  midtempo("Vampire Nightclub", ["Lead", "Electro", "Minor"], 0.57, {
    voices: [
      [SAW, 0.8, 0, 3, 0.08],
      [SQUARE, 0.6, -1],
      [SAW, 0.45, 1, 3, 0.12],
    ],
    sub: 0.65,
    type: "LadderAcid",
    filter: [0.42, 45, 55],
    pluck: [32, 0.12],
    shape: [0.0005, 0.25, 0.45, 0.03],
    effects: [dirt("kDiode1", 45, 75), squash(40), tone(4, 0)],
    riffs: [
      "0! 7 8 7 12! 8 7 3 0! 7 8 7 11! 8 7 2",
      "12! . 11 12 . 8 7! . 3 . 2 3 0! . -1 .",
      "0! 3 7 11 12! 11 7 3 -4! 0 3 8 -5! -1 2 7",
    ],
  }),
  moving({
    name: "Iron Lung",
    tags: ["Midtempo bass", "Bass", "Breathing", "Industrial", "Mono", "100 BPM"],
    volume: 0.59,
    sub: 0.95,
    layers: [
      { wave: CRUNCH_BASS, seconds: 0.8, volume: 0.8, repeats: bars(1 / 2) },
      { wave: METAL_BASS, seconds: 0.8, volume: 0.55, repeats: bars(1) },
      { wave: GROWL_BASS, seconds: 0.8, octave: 0, volume: 0.35, repeats: bars(1 / 2) },
    ],
    release: 0.06,
    effects: [dirt("kTapeSat", 55, 80), squash(50), tone(5, -1), TIGHT],
    modulations: [
      [macro, "LFO 0", "kParamRate", 9],
      [macro, "LFO 2", "kParamRate", 9],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
      [velocity, "Oscillator 2", "kParamVolume", 20],
    ],
    macros: ["Panic", "Dirt"],
  }),
  midtempo("Knife Behind the Curtain", ["Pluck", "Metallic", "Dark"], 0.53, {
    voices: [
      [TRIANGLE, 0.8, 0, 2, 0.04],
      [THIN_PULSE, 0.5, 0, 2, 0.07],
      [SQUARE, 0.6, -1],
    ],
    warps: [["kRM_OSC", 0.35]],
    tune: [0, 6, 0],
    isPoly: true,
    sub: 0.5,
    filter: [0.45, 30, 50],
    pluck: [40, 0.1],
    shape: [0.0005, 0.45, 0.05, 0.08],
    effects: [dirt("kDiode2", 45, 70), squash(35), tone(4, 0)],
    modulations: [
      [alternate1, "VoiceFilter 0", "kParamFreq", 12],
      [env + 1, "WTOsc 0", "kParamWarp", 30],
    ],
  }),
];
