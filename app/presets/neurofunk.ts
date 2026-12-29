import { SOURCES } from "#synth/patch.ts";

import { GROWL_BASS } from "./bounce-waves.ts";
import { METAL_BASS } from "./hyper-waves.ts";
import { dirt, type Effect, type Modulations, moving, room, squash } from "./moving.ts";
import { STACCATO, TIGHT, tone } from "./phat.ts";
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
  VOCAL,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { style } from "./styles.ts";
import { SEMITONE } from "./vocals.ts";

const { alternate1, env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const neuro = style("Neurofunk", 174);
const free = (rate: number) => ({ kParamBeatSync: false, kParamRate: rate, kParamMode: "Free" });
const synced = (length: number) => ({ kParamRate: bars(length), kParamSmooth: 4 });
const notches = (cutoff = 0.4, type = "NN12", resonance = 40): Effect => [
  "FXFilter",
  { kParamType: type, kParamFreq: cutoff, kParamReso: resonance },
];
const moves = (id: number, slot: number, amount: number): Modulations[number] => [
  lfo + id,
  `FXFilter ${slot}`,
  "kParamFreq",
  amount,
];
const warps = (id: number, voice: number, amount: number): Modulations[number] => [
  lfo + id,
  `WTOsc ${voice}`,
  "kParamWarp",
  amount,
];
const faster = (id: number): Modulations[number] => [modWheel, `LFO ${id}`, "kParamRate", 9];

const YOI = line([0, 0], [0.12, 0.35], [0.32, 1], [0.55, 0.75], [0.72, 0.15], [1, 0]);
const LURCH = line(
  [0, 0.9],
  [0.18, 0.2],
  [0.3, 0.75],
  [0.46, 0.05],
  [0.7, 1],
  [0.85, 0.4],
  [1, 0.9],
);

export const MORE_NEUROFUNK: Recipe[] = [
  neuro("Hydraulic Spine", ["Bass", "Reese", "Moving", "Mono"], 0.53, {
    voices: [
      [SAW, 0.8, -1, 5, 0.15],
      [SAW, 0.7, -1, 3, 0.24],
      [DRIVEN, 0.45, 0],
    ],
    sub: 0.95,
    filter: [0.62, 15, 55],
    wobble: { rate: 0.21, amount: 18, isFree: true },
    settings: { "LFO 1": free(0.33), "LFO 2": free(0.57) },
    effects: [
      dirt("kDiode1", 50, 80),
      notches(0.32),
      squash(60),
      dirt("kTube", 45, 70),
      notches(0.45, "N24", 30),
      tone(5, 0),
    ],
    modulations: [moves(1, 1, 38), moves(2, 4, -30)],
  }),
  neuro("Plasma Cutter", ["Bass", "Sync", "Tearing", "Mono"], 0.51, {
    voices: [
      [SAW, 0.85, -1, 2, 0.05],
      [SAW, 0.65, -1, 3, 0.16],
      [THIN_PULSE, 0.4, 0, 2, 0.08],
    ],
    warps: [["kSyncHalfWindow", 0.15]],
    sub: 0.95,
    type: "DirtyMg",
    filter: [0.5, 30, 75],
    settings: { "LFO 1": synced(1 / 2) },
    curves: { 1: line([0, 1], [0.25, 0.3], [0.4, 0.85], [0.62, 0.1], [1, 0]) },
    effects: [dirt("kDiode2", 55, 85), notches(0.5, "BandReject", 45), squash(60), tone(4, 0)],
    modulations: [warps(1, 0, 70), moves(1, 1, -35), faster(1)],
  }),
  neuro("Insectoid Senate", ["Bass", "Chattering", "Weird", "Mono"], 0.51, {
    voices: [
      [PULSE, 0.75, -1, 2, 0.07],
      [SAW, 0.7, 0, 3, 0.12],
      [SINE, 0.5, -1],
    ],
    warps: [
      ["kFM_OSC2", 0.3],
      ["kBendPosNeg", 0.5],
    ],
    sub: 0.9,
    type: "Phase48HL6P",
    filter: [0.4, 70, 50],
    settings: { "LFO 1": synced(1 / 16), "LFO 2": synced(1) },
    curves: { 2: steps(0.1, 0.9, 0.35, 0.7, 0, 1, 0.5, 0.25) },
    effects: [dirt("kDiode1", 50, 80), squash(65), tone(5, 0)],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 26],
      [lfo + 2, "VoiceFilter 0", "kParamFreq", 34],
      warps(2, 1, 45),
      faster(1),
    ],
  }),
  neuro("Tectonic Drift", ["Bass", "Reese", "Slow", "Wide"], 0.48, {
    voices: [
      [SAW, 0.8, -1, 7, 0.2],
      [SQUARE, 0.5, -1, 3, 0.12],
      [SAW, 0.45, 0, 5, 0.18],
    ],
    sub: 0.6,
    type: "MgL24",
    filter: [0.56, 20, 65],
    wobble: { rate: 0.12, amount: 26, isFree: true },
    settings: { "LFO 1": free(0.19) },
    effects: [
      dirt("kTube", 45, 75),
      ["FXPhaser", { kParamWet: 55, kParamRate: 0.13, kParamFeedback: 65, kParamNumPoles: 12 }],
      squash(55),
      notches(0.4),
      tone(2, 4),
    ],
    modulations: [moves(1, 3, 35)],
  }),
  neuro("Vantablack Growl", ["Bass", "Growl", "Dark", "Heavy", "Mono"], 0.49, {
    voices: [
      [SAW, 0.8, -1, 3, 0.09],
      [DRIVEN, 0.75, -2],
      [SAW, 0.5, -1, 4, 0.19],
    ],
    warps: [["kFM_OSC", 0.25]],
    sub: 0.6,
    type: "LadderEMS",
    filter: [0.44, 40, 85],
    wobble: {
      rate: 1 / 4,
      curve: line([0, 1], [0.4, 0.25], [0.55, 0.6], [1, 0]),
      amount: 42,
      isFree: false,
    },
    settings: { "LFO 1": free(0.4) },
    effects: [dirt("kDiode2", 60, 85), notches(0.3), squash(60), tone(2, 4)],
    modulations: [moves(1, 1, 30), faster(0)],
  }),
  moving({
    name: "Titanium Larynx",
    tags: ["Neurofunk", "Bass", "Talking", "Metallic", "Mono"],
    volume: 0.59,
    sub: 0.6,
    layers: [
      { wave: GROWL_BASS, seconds: 0.55, volume: 0.8, repeats: bars(1 / 4) },
      { wave: METAL_BASS, seconds: 0.4, volume: 0.6, repeats: bars(1 / 2) },
    ],
    settings: { "LFO 3": free(0.45), "LFO 4": synced(1 / 2) },
    curves: { 4: LURCH },
    release: 0.05,
    effects: [
      dirt("kDiode1", 50, 80),
      notches(0.35),
      squash(60),
      notches(0.35, "BandReject", 50),
      dirt("kSoftSat", 35, 60),
      tone(2, 4),
      TIGHT,
    ],
    modulations: [
      moves(3, 1, 38),
      moves(4, 3, 40),
      [macro, "Oscillator 1", "kParamVolume", 30],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      faster(0),
    ],
    macros: ["Metal", "Dirt"],
  }),
  neuro("Ghost in the Gearbox", ["Bass", "Mechanical", "Gated", "Mono"], 0.42, {
    voices: [
      [SAW, 0.8, -1, 3, 0.1],
      [SQUARE, 0.65, -1],
      [DRIVEN, 0.5, 0, 2, 0.07],
    ],
    warps: [["kPWM", 0.3]],
    sub: 0.6,
    type: "FlangePhase12HL6P",
    filter: [0.45, 60, 55],
    wobble: {
      rate: 1,
      curve: steps(0, 0.6, 0.2, 1, 0.4, 0.1, 0.8, 0.5),
      amount: 50,
      isFree: false,
    },
    gate: { curve: steps(1, 0.2, 1, 1, 0.1, 1, 0.6, 1, 0, 1, 1, 0.3, 1, 0, 1, 1), rate: 1 },
    effects: [dirt("kDiode2", 50, 80), squash(60), tone(2, 4)],
  }),
  neuro("Subterranean Convoy", ["Bass", "Rolling", "Dark"], 0.48, {
    voices: [
      [SAW, 0.8, -1, 4, 0.13],
      [DRIVEN, 0.6, -1],
      [SAW, 0.45, 0, 3, 0.15],
    ],
    sub: 0.6,
    type: "LN12",
    filter: [0.5, 30, 65],
    pluck: [22, 0.12],
    shape: [0.0005, 0.3, 0.7, 0.02],
    settings: { "LFO 1": free(0.41), "LFO 2": synced(2) },
    effects: [dirt("kDiode1", 50, 80), notches(0.36), squash(55), tone(2, 4)],
    modulations: [moves(1, 1, 36), [lfo + 2, "VoiceFilter 0", "kParamFreq", 24]],
    riffs: [
      "0! _ 0 0 . 0! _ 0 0 . 3! _ 0! 0 . -2",
      "0! 0 . 0! 0 . 0! _ -2! -2 . -2! 1 . 0! .",
      "0! . 12! 0 . 0! 0 . 5! . 3! 3 . 1! 0 _",
    ],
  }),
  neuro("Quantum Woodpecker", ["Bass", "Technical", "Fill"], 0.49, {
    voices: [
      [SAW, 0.8, -1, 2, 0.07],
      [THIN_PULSE, 0.6, 0, 2, 0.05],
      [SINE, 0.6, -1],
    ],
    warps: [
      ["kFM_OSC2", 0.3],
      ["kSync", 0.2],
    ],
    sub: 0.85,
    type: "BP12",
    filter: [0.45, 45, 65],
    pluck: [38, 0.05],
    shape: [0.0005, 0.2, 0.4, 0.015],
    settings: { "LFO 1": synced(1) },
    curves: { 1: steps(0.1, 0.7, 0.3, 1, 0, 0.5, 0.9, 0.2) },
    effects: [dirt("kOverdrive", 55, 80), squash(60), tone(5, 0)],
    modulations: [warps(1, 0, 45), warps(1, 1, 60)],
    riffs: [
      "0!x4 . 0! 12x2 . 0!x3 _ 7! 0x4 . 1! 0x2 . 13! 0x8",
      "0! 0x2 0x4 . 12!x3 0 . 6! 0!x6 _ 0 . 3!x4 1 0x2 .",
    ],
  }),
  neuro("Orbital Bombardment", ["Bass", "Kick", "Sequence", "Huge"], 0.53, {
    voices: [
      [SAW, 0.8, -1, 4, 0.13],
      [SQUARE, 0.6, -1],
      [DRIVEN, 0.45, 0, 2, 0.08],
    ],
    sub: 0.8,
    kick: { duck: true, fall: 44, seconds: 0.04 },
    filter: [0.5, 25, 70],
    shape: [0.0005, 0.4, 0.8, 0.02],
    settings: { "LFO 1": synced(1 / 2) },
    curves: { 1: LURCH },
    effects: [dirt("kDiode1", 50, 80), notches(0.38), squash(55), tone(2, 4)],
    modulations: [moves(1, 1, 40)],
    riffs: ["0! _ _ 0 . _ 0 _ . _ 0! _ 1! _ 0 .", "0! _ 0 _ . 3! _ 0 _ . 0! _ 6! 5 3 1"],
  }),
  neuro("Airlock Failure", ["Chords", "Stab", "Dark", "Wide"], 0.49, {
    voices: [
      [SAW, 0.75, 0, 7, 0.17],
      [PULSE, 0.6, -1, 3, 0.1],
      [HOLLOW, 0.5, 0, 2, 0.08],
    ],
    tune: [0, 0, 3],
    isPoly: true,
    sub: 0.45,
    type: "LadderMg",
    filter: [0.38, 40, 60],
    pluck: [42, 0.16],
    shape: [0.0005, 0.35, 0.12, 0.05],
    drop: 1,
    effects: [dirt("kTube", 50, 75), squash(55), tone(4, 1), room(8, 30, "kPlate")],
  }),
  neuro("Surveillance Drone", ["Pad", "Dark", "Atmosphere", "Moving"], 0.54, {
    voices: [
      [HOLLOW, 0.75, -1, 5, 0.18],
      [SAW, 0.55, 0, 5, 0.2],
      [VOCAL, 0.4, 0, 3, 0.13],
    ],
    isPoly: true,
    sub: 0.5,
    type: "MgL24",
    filter: [0.42, 35, 50],
    wobble: { rate: 0.11, curve: LURCH, amount: 28, isFree: true },
    shape: [0.15, 1, 0.9, 0.3],
    settings: { "LFO 1": free(0.17) },
    effects: [
      dirt("kTapeSat", 45, 75),
      notches(0.35),
      ["FXBode", { kParamShift: 0.01, kParamWet: 25 }],
      squash(45),
      tone(4, 0),
      room(10, 60),
    ],
    modulations: [moves(1, 1, 45), [macro + 2, "FXReverb 5", "kParamWet", 40]],
    macros: ["Open", "Dirt", "Room"],
  }),
  neuro("Call and Response Unit", ["Bass", "Alternating", "Talking", "Mono"], 0.56, {
    voices: [
      [SAW, 0.8, -1, 3, 0.1],
      [VOCAL, 0.7, -1, 2, 0.05],
      [DRIVEN, 0.5, 0],
    ],
    warps: [["kFM_OSC2", 0.05]],
    global: STACCATO,
    sub: 0.9,
    type: "BN12",
    filter: [0.3, 50, 65],
    wobble: { rate: 1 / 4, curve: YOI, amount: 35, isFree: false },
    effects: [dirt("kDiode1", 55, 80), squash(60), tone(5, 0)],
    modulations: [
      [alternate1, "VoiceFilter 0", "kParamFreq", 26],
      [alternate1, "WTOsc 0", "kParamWarp", 45],
      [alternate1, "LFO 0", "kParamRate", 7],
      [random1, "WTOsc 0", "kParamWarp", 12],
      [velocity, "VoiceFilter 0", "kParamFreq", 10],
      faster(0),
    ],
  }),
  neuro("Reactor Meltdown Riser", ["Riser", "Effect", "Tearing", "Mono"], 0.4, {
    voices: [
      [SAW, 0.8, -1, 7, 0.22],
      [SAW, 0.7, 0, 5, 0.18],
      [DRIVEN, 0.5, -1, 2, 0.1],
    ],
    sub: 0.5,
    type: "NN12",
    filter: [0.25, 40, 60],
    noise: { amount: 18, isHeld: true },
    settings: {
      "Env 2": { kParamAttack: 5.5, kParamDecay: 0.5, kParamSustain: 1, kParamCurve1: 65 },
      "LFO 1": synced(1 / 4),
      "LFO 5": synced(1 / 8),
    },
    curves: { 5: hits(1, 0.7) },
    effects: [
      dirt("kDiode2", 55, 85),
      squash(60),
      tone(3, 1),
      ["FXUtils", { kParamLevelOut: 0.4 }],
    ],
    modulations: [
      [env + 2, "VoiceFilter 0", "kParamFreq", 65],
      ...[0, 1, 2].map((id): Modulations[number] => [
        env + 2,
        `Oscillator ${id}`,
        "kParamCoarsePit",
        12 * SEMITONE,
      ]),
      [env + 2, "LFO 1", "kParamRate", 12],
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 18],
      [lfo + 5, "FXUtils 3", "kParamLevelOut", 25],
      [env + 2, "LFO 5", "kParamRate", 8],
    ],
  }),
  moving({
    name: "Impact Driver",
    tags: ["Neurofunk", "Bass", "Kick", "Hit", "Mono"],
    volume: 0.48,
    global: STACCATO,
    sub: 0.6,
    drop: [30, 0.05],
    decay: 0.6,
    release: 0.04,
    layers: [
      { wave: GROWL_BASS, seconds: 0.35, volume: 0.75 },
      { wave: METAL_BASS, seconds: 0.25, volume: 0.6 },
    ],
    settings: { "LFO 3": synced(1 / 4) },
    curves: { 3: YOI },
    effects: [dirt("kOverdrive", 55, 80), notches(0.35), squash(60), tone(2, 4), TIGHT],
    modulations: [
      moves(3, 1, 45),
      [macro, "FXFilter 1", "kParamFreq", 35],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Twist", "Dirt"],
  }),
  neuro("One Man Drum and Bass", ["Bass", "Kick", "Reese", "Rolling"], 0.52, {
    voices: [
      [SAW, 0.8, -1, 5, 0.17],
      [SAW, 0.6, 0, 3, 0.12],
      [SQUARE, 0.5, -1],
    ],
    warps: [["kSync", 0.05]],
    sub: 0.8,
    kick: { duck: true, fall: 40, seconds: 0.045 },
    noise: { amount: 30 },
    filter: [0.48, 28, 65],
    pluck: [22, 0.09],
    shape: [0.0005, 0.35, 0.75, 0.02],
    settings: { "LFO 1": synced(1), "LFO 2": free(0.37) },
    curves: { 1: steps(0.1, 0.5, 0.9, 0.3, 0.7, 0, 1, 0.4) },
    effects: [dirt("kDiode1", 50, 80), notches(0.4), squash(55), tone(2, 4)],
    modulations: [warps(1, 0, 40), moves(2, 1, 36)],
    riffs: ["0! _ 0 . 0! 0 _ 0 . 0 0! _ 0! _ 3x2 1", "0! _ . 0 0! _ 12 . 0 . 0! _ 0! 6 5x2 3"],
  }),
];
