import { SOURCES } from "#synth/patch.ts";

import { GROWL_BASS } from "./bounce-waves.ts";
import { METAL_BASS, SUGAR } from "./hyper-waves.ts";
import { dirt, moving, room, squash } from "./moving.ts";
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

const { env, lfo, macro, modWheel, velocity } = SOURCES;

const color = style("Color bass", 145);

export const COLOR_BASS: Recipe[] = [
  color("Stained Glass Growl", ["Bass", "Growl", "Chord", "Mono"], 0.6, {
    voices: [
      [SAW, 0.75, 0, 3, 0.07],
      [SAW, 0.65, 0, 3, 0.07],
      [VOCAL, 0.7, -1],
    ],
    tune: [0, 7, 0],
    sub: 0.85,
    type: "FormantTWO",
    filter: [0.3, 45, 45],
    wobble: {
      rate: 1 / 4,
      curve: line([0, 0], [0.35, 1], [0.6, 0.3], [1, 0]),
      amount: 50,
      isFree: false,
    },
    effects: [dirt("kSoftSat", 40, 70), squash(55), tone(3, 4)],
    modulations: [[modWheel, "LFO 0", "kParamRate", 10]],
  }),
  color("Prism Chord Bass", ["Bass", "Chord", "Bright", "Mono"], 0.56, {
    voices: [
      [SAW, 0.75, 0, 5, 0.1],
      [SAW, 0.7, 0, 5, 0.1],
      [SAW, 0.65, 0, 5, 0.1],
    ],
    tune: [0, 7, 15],
    sub: 0.9,
    type: "CombHL6P",
    filter: [0.62, 55, 20],
    pluck: [22, 0.35],
    effects: [dirt("kSoftSat", 35, 60), squash(55), tone(4, 3)],
    modulations: [[macro + 2, "Oscillator 2", "kParamCoarsePit", 100 / 128]],
    macros: ["Open", "Dirt", "Minor to major"],
  }),
  color("Glass Resonator", ["Bass", "Resonator", "Metallic", "Mono"], 0.45, {
    voices: [
      [DRIVEN, 0.75, -1, 2, 0.05],
      [THIN_PULSE, 0.65, 0, 3, 0.08],
      [HOLLOW, 0.5, 1, 2, 0.06],
    ],
    sub: 0.9,
    type: "Combs",
    filter: [0.45, 70, 30],
    wobble: { rate: 1 / 2, curve: line([0, 0.9], [0.5, 0.1], [1, 0.9]), amount: 35, isFree: false },
    effects: [dirt("kTube", 35, 60), squash(50), tone(4, 2)],
  }),
  moving({
    name: "Opal Screamer",
    tags: ["Color bass", "Bass", "Growl", "Wide", "Mono", "145 BPM"],
    volume: 0.5,
    sub: 0.9,
    layers: [
      { wave: GROWL_BASS, seconds: 0.4, repeats: bars(1 / 4) },
      {
        wave: SUGAR,
        seconds: 0.5,
        octave: 1,
        volume: 0.6,
        repeats: bars(1 / 2),
        settings: { kParamUnison: 5, kParamDetune: 0.12, kParamUnisonStereo: 100 },
      },
      {
        wave: SUGAR,
        seconds: 0.5,
        octave: 0,
        volume: 0.55,
        repeats: bars(1 / 2),
        settings: {
          kParamCoarsePit: 7,
          kParamUnison: 5,
          kParamDetune: 0.12,
          kParamUnisonStereo: 100,
        },
      },
    ],
    release: 0.05,
    effects: [dirt("kTube", 40, 70), squash(60), tone(4, 3), TIGHT],
    modulations: [
      [macro, "LFO 0", "kParamRate", 8],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Faster", "Dirt"],
  }),
  color("Rainbow Laser Cat", ["Bass", "Sync", "Talking", "Mono"], 0.55, {
    voices: [
      [SAW, 0.75, 0, 3, 0.06],
      [VOCAL, 0.7, 0, 2, 0.05],
      [SAW, 0.5, 1, 5, 0.13],
    ],
    warps: [["kSync", 0.1]],
    sub: 0.9,
    type: "FormantONE",
    filter: [0.35, 35, 40],
    settings: { "LFO 1": { kParamRate: bars(1 / 4) } },
    curves: { 1: line([0, 0], [0.3, 1], [0.5, 0.5], [0.7, 0.9], [1, 0]) },
    effects: [dirt("kSoftSat", 45, 70), squash(55), tone(4, 2)],
    modulations: [
      [lfo + 1, "WTOsc 0", "kParamWarp", 55],
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 40],
      [modWheel, "LFO 1", "kParamRate", 10],
    ],
  }),
  color("Kaleidoscope Drop", ["Bass", "Growl", "Drop"], 0.53, {
    voices: [
      [SAW, 0.75, 0, 5, 0.11],
      [SAW, 0.65, 0, 5, 0.11],
      [DRIVEN, 0.7, -1],
    ],
    tune: [0, 7, 0],
    sub: 0.95,
    type: "FormantTWB",
    filter: [0.3, 40, 45],
    pluck: [50, 0.22],
    shape: [0.0005, 0.5, 0.6, 0.03],
    drop: 12,
    effects: [dirt("kSoftSat", 45, 70), squash(60), tone(4, 3)],
    riffs: [
      "0! _ _ 0x3 3! _ _ . 7! _ 5x2 5 3! _ 2x4 .",
      "0! _ 12! 0x2 _ _ 10! _ 8x3 _ 7! _ 3! _ 5x4 7",
      "0!x3 _ _ 0! 15 12 0!x6 _ 7! . 10!x3 _ 12! .",
    ],
  }),
  color("Liquid Crystal Chords", ["Chords", "Supersaw", "Resonator", "Wide"], 0.5, {
    voices: [
      [SAW, 0.8, 0, 7, 0.16],
      [SAW, 0.65, -1, 4, 0.1],
      [HOLLOW, 0.5, 1, 3, 0.08],
    ],
    isPoly: true,
    sub: 0.45,
    type: "CombL6P",
    filter: [0.7, 40, 15],
    wobble: { rate: 0.35, amount: 18, isFree: true },
    pluck: [15, 0.3],
    effects: [dirt("kSoftSat", 30, 60), squash(50), tone(3, 3)],
  }),
  moving({
    name: "Shattered Prism",
    tags: ["Color bass", "Bass", "Metallic", "Bell", "Mono"],
    volume: 0.54,
    sub: 0.95,
    layers: [
      { wave: METAL_BASS, seconds: 0.35, octave: 0, volume: 0.7 },
      {
        wave: METAL_BASS,
        seconds: 0.5,
        octave: 0,
        volume: 0.5,
        settings: { kParamCoarsePit: 7, kParamUnison: 3, kParamDetune: 0.09 },
      },
      { wave: GROWL_BASS, seconds: 0.3, volume: 0.75 },
    ],
    decay: 0.7,
    sustain: 0.35,
    release: 0.05,
    drop: [12, 0.04],
    effects: [dirt("kSoftSat", 40, 70), squash(55), tone(4, 2), TIGHT],
    modulations: [
      [macro, "WTOsc 0", "kParamTablePos", -50],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [velocity, "Oscillator 1", "kParamVolume", 20],
    ],
    macros: ["Sharper", "Dirt"],
  }),
];

const midtempo = style("Midtempo bass", 100);

export const MIDTEMPO: Recipe[] = [
  midtempo("Chrome Panther", ["Bass", "Cyberpunk", "Dark", "Mono"], 0.52, {
    voices: [
      [SAW, 0.8, -1, 2, 0.05],
      [SQUARE, 0.65, -1],
      [DRIVEN, 0.5, 0, 2, 0.06],
    ],
    sub: 0.8,
    filter: [0.36, 30, 75],
    wobble: {
      rate: 1 / 2,
      curve: line([0, 1], [0.25, 0.3], [0.5, 0.75], [1, 0]),
      amount: 35,
      isFree: false,
    },
    effects: [dirt("kDiode1", 55, 80), squash(45), tone(4, -1)],
  }),
  midtempo("Neon Butcher", ["Bass", "Distorted", "Cyberpunk"], 0.52, {
    voices: [
      [SAW, 0.8, -1, 3, 0.06],
      [PULSE, 0.65, -1],
      [SQUARE, 0.5, 0],
    ],
    sub: 0.9,
    filter: [0.36, 35, 70],
    pluck: [38, 0.16],
    shape: [0.0005, 0.35, 0.55, 0.03],
    effects: [dirt("kDiode2", 55, 85), squash(45), tone(4, 0)],
    riffs: [
      "0! . 0 0 . 0! . 0 3! . 0 0x2 . 1! . 0",
      "0! _ . 0x3 0! . 12 . 0! _ . 0x3 1! 0 -2! .",
      "0! 0 . 0 7! . 6! . 0! 0 . 0 3!x3 . 1! .",
    ],
  }),
  midtempo("Hypnotic Goggles", ["Bass", "Wobble", "Hypnotic", "Mono"], 0.58, {
    voices: [
      [SQUARE, 0.75, -1, 2, 0.04],
      [SAW, 0.65, -1, 2, 0.08],
      [SINE, 0.6, 0],
    ],
    sub: 0.75,
    type: "MgL24",
    filter: [0.3, 45, 60],
    wobble: { rate: 1 / 3, amount: 38, isFree: false },
    effects: [dirt("kTube", 50, 80), squash(35), tone(3, 0)],
    modulations: [[modWheel, "LFO 0", "kParamRate", 9]],
  }),
  midtempo("Steel Jaw", ["Bass", "Talking", "Growl", "Mono"], 0.52, {
    voices: [
      [DRIVEN, 0.8, -1, 2, 0.04],
      [SAW, 0.7, -1, 3, 0.08],
      [VOCAL, 0.6, 0],
    ],
    warps: [["kBendPos", 0.2]],
    sub: 0.85,
    type: "FormantTWO",
    filter: [0.2, 30, 65],
    settings: { "LFO 1": { kParamRate: bars(1) } },
    curves: { 1: line([0, 0.1], [0.2, 0.9], [0.3, 0.2], [0.6, 0.6], [0.75, 0], [1, 0.8]) },
    effects: [dirt("kOverdrive", 50, 75), squash(50), dirt("kSoftSat", 30, 60), tone(4, 0)],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 60],
      [lfo + 1, "WTOsc 0", "kParamWarp", 50],
    ],
  }),
  midtempo("Night City Siren", ["Lead", "Glide", "Cyberpunk", "Mono"], 0.53, {
    voices: [
      [SQUARE, 0.75, 0, 2, 0.06],
      [SAW, 0.75, 0, 3, 0.1],
      [SAW, 0.6, -1, 2, 0.05],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.18 },
    sub: 0.5,
    filter: [0.58, 25, 60],
    pluck: [15, 0.3],
    effects: [dirt("kDiode2", 45, 70), squash(40), tone(4, 0)],
  }),
  midtempo("Droid Funeral", ["Chords", "Stab", "Dark"], 0.51, {
    voices: [
      [SAW, 0.75, -1, 5, 0.12],
      [PULSE, 0.6, -1, 2, 0.06],
      [SAW, 0.55, 0, 5, 0.15],
    ],
    tune: [0, 7, 0],
    isPoly: true,
    sub: 0.5,
    filter: [0.38, 15, 60],
    pluck: [35, 0.35],
    shape: [0.001, 0.8, 0.35, 0.06],
    effects: [dirt("kTapeSat", 45, 75), squash(45), tone(4, -1)],
  }),
  midtempo("Hydraulic Press", ["Bass", "Industrial", "Punch", "Mono"], 0.5, {
    voices: [
      [SAW, 0.75, -1, 2, 0.05],
      [HOLLOW, 0.7, -1],
      [THIN_PULSE, 0.5, 0],
    ],
    warps: [
      ["kFM_OSC", 0.2],
      ["kOff", 0],
    ],
    sub: 0.95,
    filter: [0.42, 20, 80],
    pluck: [30, 0.12],
    shape: [0.0005, 0.6, 0.6, 0.04],
    drop: 24,
    effects: [dirt("kHardClip", 40, 70), squash(50), tone(5, 0)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 40],
      [macro + 2, "WTOsc 0", "kParamWarp", 50],
    ],
    macros: ["Open", "Dirt", "Metal"],
  }),
  midtempo("Replicant Heartbeat", ["Bass", "Sequence", "Dark"], 0.55, {
    voices: [
      [SAW, 0.75, -1, 2, 0.06],
      [SQUARE, 0.7, -1],
      [SAW, 0.45, 0, 4, 0.1],
    ],
    sub: 0.85,
    filter: [0.28, 40, 65],
    pluck: [25, 0.1],
    shape: [0.0005, 0.25, 0.4, 0.03],
    settings: { "LFO 1": { kParamRate: bars(4) } },
    effects: [dirt("kTube", 50, 80), squash(40), tone(4, 0)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 35]],
    riffs: [
      "0! 0 12 0 0! 0 12 13 0! 0 12 0 3! 1 0 -2",
      "0! 0? 0 0? 7! 0? 0 0? 8! 0? 0 0? 7! 3 1x2 0x2",
    ],
  }),
];

const neuro = style("Neurofunk", 174);
const NOTCHES = (rate: number): Recipe["settings"] => ({
  "LFO 1": { kParamBeatSync: false, kParamRate: rate, kParamMode: "Free" },
});

export const NEUROFUNK: Recipe[] = [
  neuro("Tearing Reese", ["Bass", "Reese", "Dark", "Mono"], 0.48, {
    voices: [
      [SAW, 0.8, -1, 4, 0.13],
      [SAW, 0.7, -1, 3, 0.2],
      [SINE, 0.4, 0],
    ],
    warps: [["kAM_OSC2", 0.3]],
    sub: 0.85,
    type: "NN12",
    filter: [0.45, 35, 55],
    wobble: { rate: 0.4, amount: 35, isFree: true },
    effects: [dirt("kDiode1", 50, 75), squash(55), dirt("kSoftSat", 30, 60), tone(4, 0)],
  }),
  neuro("Snarling Turbine", ["Bass", "Growl", "Twisting", "Mono"], 0.52, {
    voices: [
      [SAW, 0.8, -1, 3, 0.1],
      [DRIVEN, 0.7, -1, 2, 0.06],
      [SAW, 0.5, 0, 3, 0.12],
    ],
    warps: [["kFM_OSC", 0.15]],
    sub: 0.85,
    type: "Phase48P",
    filter: [0.4, 60, 50],
    wobble: {
      rate: 1 / 2,
      curve: line([0, 0.2], [0.3, 1], [0.45, 0.4], [0.7, 0.8], [1, 0.2]),
      amount: 45,
      isFree: false,
    },
    effects: [dirt("kOverdrive", 45, 75), squash(55), tone(4, 0)],
    modulations: [[lfo, "WTOsc 0", "kParamWarp", 30]],
  }),
  neuro("Razor Roller", ["Bass", "Rolling"], 0.51, {
    voices: [
      [SAW, 0.8, -1, 3, 0.09],
      [SQUARE, 0.6, -1],
      [SAW, 0.5, 0, 2, 0.07],
    ],
    sub: 0.9,
    type: "LN12",
    filter: [0.5, 35, 60],
    pluck: [25, 0.1],
    shape: [0.0005, 0.3, 0.6, 0.02],
    settings: NOTCHES(0.5),
    effects: [dirt("kDiode2", 50, 80), squash(50), tone(4, 0)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 22]],
    riffs: [
      "0! . 0 0x2 . 0 3! . 0! . 0x3 . 1! 0 . 0",
      "0! 0 . 12x2 0! . 0 0 0! 0 . 7x3 5! 3 1! .",
      "0!x2 0 . 0! _ 13x3 12 0! . 0x2 0 6! 5 3! 1",
    ],
  }),
  neuro("Alien Transmission", ["Bass", "Talking", "Weird", "Mono"], 0.58, {
    voices: [
      [HOLLOW, 0.8, -1, 2, 0.05],
      [SAW, 0.7, -1, 2, 0.1],
      [SINE, 0.5, 1],
    ],
    warps: [
      ["kFM_OSC2", 0.2],
      ["kBendPosNeg", 0.5],
    ],
    sub: 0.9,
    type: "BP12",
    filter: [0.4, 40, 55],
    settings: { "LFO 1": { kParamRate: bars(1 / 2) }, "LFO 2": { kParamRate: bars(1) } },
    curves: {
      1: line([0, 0], [0.2, 1], [0.4, 0.1], [0.5, 0.7], [1, 0]),
      2: steps(0.2, 0.9, 0.5, 0),
    },
    effects: [
      dirt("kTube", 50, 75),
      ["FXBode", { kParamShift: 0, kParamRange: 300, kParamWet: 25 }],
      squash(55),
      tone(5, 0),
    ],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 45],
      [lfo + 1, "WTOsc 1", "kParamWarp", 45],
      [lfo + 2, "FXBode 1", "kParamShift", 40],
    ],
  }),
  neuro("Black Mamba", ["Bass", "Slide", "Heavy", "Mono"], 0.57, {
    voices: [
      [SAW, 0.8, -1, 2, 0.07],
      [SAW, 0.8, -1, 2, 0.16],
      [DRIVEN, 0.5, -1],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.13 },
    sub: 0.95,
    type: "LB12",
    filter: [0.42, 40, 70],
    wobble: { rate: 1 / 4, curve: line([0, 0.9], [0.6, 0.2], [1, 0.9]), amount: 28, isFree: false },
    effects: [dirt("kTapeSat", 55, 80), squash(50), tone(4, 0)],
  }),
  neuro("Machine Gun Foghorn", ["Bass", "Foghorn", "Distorted", "Mono"], 0.59, {
    voices: [
      [SAW, 0.8, -1, 4, 0.08],
      [DRIVEN, 0.75, -1, 2, 0.05],
      [SAW, 0.6, -1],
    ],
    tune: [0, 0, 7],
    sub: 0.8,
    type: "LadderMg",
    filter: [0.5, 25, 80],
    gate: { curve: hits(1, 0.9, 0.8, 0.9), rate: 1 / 4 },
    effects: [dirt("kDiode1", 60, 85), squash(45), tone(4, -1)],
    modulations: [[modWheel, "LFO 5", "kParamRate", 10]],
  }),
  neuro("Shadow Stab", ["Chords", "Stab", "Dark"], 0.55, {
    voices: [
      [SAW, 0.75, 0, 5, 0.12],
      [SAW, 0.7, -1, 3, 0.08],
      [HOLLOW, 0.45, 0],
    ],
    tune: [0, 0, 7],
    isPoly: true,
    sub: 0.4,
    type: "LadderMg",
    filter: [0.45, 35, 50],
    pluck: [30, 0.12],
    shape: [0.0005, 0.25, 0.1, 0.04],
    effects: [dirt("kTube", 45, 70), squash(45), tone(4, 1), room(8, 25, "kPlate")],
  }),
  neuro("Two Headed Drill", ["Bass", "Sequence", "Technical"], 0.44, {
    voices: [
      [SAW, 0.8, -1, 3, 0.08],
      [TRIANGLE, 0.7, -1],
      [THIN_PULSE, 0.5, 0, 2, 0.06],
    ],
    warps: [
      ["kSync", 0.1],
      ["kFM_OSC", 0.25],
    ],
    sub: 0.9,
    type: "NN12",
    filter: [0.35, 45, 60],
    shape: [0.0005, 0.4, 0.7, 0.02],
    settings: { "LFO 1": { kParamRate: bars(1) } },
    curves: { 1: steps(0, 0.8, 0.3, 1, 0.1, 0.6, 0.9, 0.4) },
    effects: [dirt("kOverdrive", 50, 75), squash(55), tone(4, 0)],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 40],
      [lfo + 1, "WTOsc 0", "kParamWarp", 50],
    ],
    riffs: [
      "0! _ 0x4 . 0! _ 12x3 . 0! _ 7x6 _ 1! _ 0x2 .",
      "0!x2 . 0! 0 3!x4 . 0 . 0!x3 . 0! 0 6!x2 5x2 1 .",
    ],
  }),
];
