import { SOURCES } from "#synth/patch.ts";

import { BIG_KICK } from "./bounce-waves.ts";
import { DARK_HALL_LOOP } from "./engine-waves.ts";
import { dirt, room, squash } from "./moving.ts";
import { tone } from "./phat.ts";
import {
  bars,
  DRIVEN,
  hits,
  HOLLOW,
  PULSE,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  stepsOf,
  THIN_PULSE,
  TRIANGLE,
  VOCAL,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { style } from "./styles.ts";
import { scene } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";
import { SYLLABLES } from "./voice-waves.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const HIT = { kParamMonoToggle: true, kParamLegato: false, kParamPortamentoTime: 0 };
const SLIDE = { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.12 };

const phonk = style("Drift phonk", 130);

export const DRIFT_PHONK: Recipe[] = [
  phonk("Tokyo Cowbell", ["Cowbell", "Lead", "Pluck", "Mono"], 0.62, {
    voices: [
      [SQUARE, 0.8, 0],
      [SQUARE, 0.75, 0],
      [TRIANGLE, 0.5, -1],
    ],
    tune: [0, 6.8, 0],
    global: HIT,
    filter: [0.62, 20, 45],
    pluck: [22, 0.08],
    shape: [0.0005, 0.54, 0, 0.15],
    noise: { amount: 15 },
    effects: [dirt("kDiode1", 45, 70), squash(40), tone(4, 0)],
  }),
  phonk("Parking Garage Melody", ["Cowbell", "Lead"], 0.57, {
    voices: [
      [SQUARE, 0.8, 0],
      [SQUARE, 0.75, 0],
      [TRIANGLE, 0.6, -1],
    ],
    tune: [0, 6.8, 0],
    sub: 0.6,
    filter: [0.6, 20, 45],
    pluck: [25, 0.08],
    shape: [0.0005, 0.4, 0, 0.08],
    effects: [dirt("kDiode2", 45, 75), squash(40), tone(4, 0)],
    riffs: [
      "0! . 0 . 1 . 0! . 8 . 7! . 5 . 1 .",
      "12! . 12 8 . 7! . 8 12! . 13 12 . 8! 7 5",
      "0! . . 1 . . 0! . 5 . . 7 . 8! 7 1",
    ],
  }),
  phonk("Exhaust Pipe 808", ["Bass", "808", "Distorted", "Mono"], 0.55, {
    voices: [
      [SINE, 1, -1],
      [TRIANGLE, 0.6, -1],
    ],
    global: SLIDE,
    filter: [0.62, 5, 95],
    pluck: [20, 0.1],
    shape: [0.0005, 1.4, 0.35, 0.06],
    drop: 24,
    effects: [dirt("kHardClip", 65, 90), tone(4, -3), squash(30)],
  }),
  phonk("Handbrake Slide", ["Bass", "808", "Slide"], 0.54, {
    voices: [
      [SINE, 1, -1],
      [SQUARE, 0.35, -1],
    ],
    filter: [0.6, 5, 90],
    pluck: [25, 0.1],
    shape: [0.0005, 0.9, 0.5, 0.04],
    drop: 19,
    hold: 100,
    global: { ...SLIDE, kParamPortamentoTime: 0.09 },
    effects: [dirt("kDiode1", 65, 90), tone(4, -3), squash(30)],
    riffs: [
      "0! _ _ 0 _ _ 12! _ 0! _ _ 1 _ 0! _ .",
      "0! _ 0 _ _ . 0! _ 8 _ _ 7! _ _ 12 _",
      "0! _ _ _ 12 _ 0! _ _ _ -4! _ _ 1! _ _",
    ],
  }),
  phonk("Redline Kick", ["Kick", "Drums", "Distorted", "Mono"], 0.51, {
    voices: [
      [SINE, 1, -1],
      [TRIANGLE, 0.5, -1],
    ],
    global: HIT,
    filter: [0.7, 5, 100],
    shape: [0.0005, 0.5, 0, 0.1],
    drop: 40,
    noise: { amount: 25 },
    settings: { "Env 1": { kParamAttack: 0.0005, kParamDecay: 0.03, kParamSustain: 0 } },
    effects: [dirt("kHardClip", 70, 90), tone(3, -2)],
  }),
  phonk("Rusty Bell Choir", ["Cowbell", "Chords", "Dark"], 0.51, {
    voices: [
      [SQUARE, 0.75, 0, 3, 0.07],
      [SQUARE, 0.7, 0, 3, 0.07],
      [SQUARE, 0.55, -1],
    ],
    tune: [0, 6.8, 0],
    isPoly: true,
    sub: 0.4,
    filter: [0.5, 25, 45],
    pluck: [30, 0.15],
    shape: [0.0005, 0.7, 0.1, 0.12],
    effects: [dirt("kTapeSat", 50, 75), squash(35), tone(4, 0)],
  }),
  phonk("Mountain Pass Drone", ["Pad", "Dark", "Choir"], 0.49, {
    voices: [
      [VOCAL, 0.75, 0, 5, 0.12],
      [SAW, 0.6, -1, 4, 0.12],
      [HOLLOW, 0.5, -1],
    ],
    isPoly: true,
    sub: 0.5,
    type: "FormantONE",
    filter: [0.35, 15, 40],
    wobble: { rate: 0.15, amount: 25, isFree: true },
    shape: [0.05, 1, 0.9, 0.2],
    effects: [dirt("kTapeSat", 45, 75), dirt("kDownsample", 6, 35), squash(35), tone(4, -1)],
  }),
  scene({
    name: "Memphis Tape Shout",
    tags: ["Drift phonk", "Vocals", "Chop", "Lo-fi", "Arp", "Hold one key", "130 BPM"],
    volume: 0.66,
    global: HIT,
    release: 0.04,
    size: -7,
    takes: [
      { wave: SYLLABLES.yeah, volume: 0, pitch: -5 },
      { wave: SYLLABLES.ayy, volume: 0, pitch: -5 },
    ],
    settings: {
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -2 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 95 },
    },
    effects: [dirt("kTapeSat", 55, 80), dirt("kDownsample", 8, 45), squash(35), tone(4, -2)],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 85],
      [alternate2, "Oscillator 1", "kParamVolume", 85],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
    ],
    macros: ["Lower", "Dirt"],
    pattern: riff("0! _ . 0 . . 0!x2 . 1! _ . 0 . 0x4 _ ."),
    variations: [
      riff("0!x3 _ . . 0! _ . 0 -4! _ . -4 . 1!x2 0x2 ."),
      riff("0! . . 0 . . 1! . . 0!x4 _ . 8! 7 0x3 ."),
    ],
  }),
];

const gqom = style("Gqom", 126);

export const GQOM: Recipe[] = [
  gqom("Durban Thunder", ["Kick", "Drums", "Sequence", "Dark"], 0.59, {
    voices: [
      [SINE, 0.9, -1],
      [DRIVEN, 0.35, -1],
    ],
    filter: [0.45, 10, 80],
    pluck: [35, 0.05],
    shape: [0.0005, 0.35, 0, 0.06],
    drop: 30,
    effects: [dirt("kTube", 55, 80), squash(35), tone(4, 0)],
    riffs: [
      "0! . . 0! . . 0 . . 0! . . 0! . 0 .",
      "0! . . 0! . . 0! . . 0 . 0! . . 0x2 .",
      "0! . 0x3 0! . . 0! . 0 . . 0! . 3x3 0! .",
    ],
  }),
  gqom("Broken Tom Roll", ["Drums", "Tom", "Roll"], 0.6, {
    voices: [
      [SINE, 0.9, 0],
      [TRIANGLE, 0.6, 0],
      [HOLLOW, 0.3, 0],
    ],
    filter: [0.5, 15, 60],
    pluck: [25, 0.06],
    shape: [0.0005, 0.22, 0, 0.05],
    drop: 14,
    sub: 0.6,
    noise: { amount: 12, type: "Pink" },
    effects: [dirt("kTapeSat", 45, 70), squash(35), tone(4, 0)],
    riffs: [
      "0! . . 5x3 3 0 . 0! . . 7x3 5 3 0 -2x2 -5",
      "0!x3 3x3 5x3 . 0! . 7x4 5x4 3x3 . 0! . -5!x3 .",
      "7! 5 3 0 . . 7!x2 5x2 3 0 . . 0x6 . -5! .",
    ],
  }),
  gqom("Warehouse Sweep", ["Sweep", "Dark", "Hypnotic"], 0.48, {
    voices: [
      [SAW, 0.7, -1, 4, 0.12],
      [PULSE, 0.6, 0, 2, 0.06],
      [SAW, 0.4, 0, 4, 0.18],
    ],
    isPoly: true,
    sub: 0.6,
    type: "MgL24",
    filter: [0.25, 50, 50],
    wobble: { rate: 2, curve: line([0, 0], [0.75, 1], [1, 0]), amount: 50, isFree: false },
    noise: { amount: 25, isHeld: true },
    effects: [dirt("kDiode1", 40, 65), squash(35), tone(4, 0)],
    modulations: [[modWheel, "LFO 0", "kParamRate", 8]],
  }),
  gqom("Taxi Rank Bass", ["Bass", "Raw", "Mono"], 0.54, {
    voices: [
      [SQUARE, 0.8, -1],
      [SINE, 0.7, -1],
      [SQUARE, 0.35, 0],
    ],
    sub: 0.8,
    filter: [0.36, 25, 70],
    pluck: [30, 0.1],
    shape: [0.0005, 0.35, 0.3, 0.04],
    drop: 12,
    effects: [dirt("kDiode2", 50, 80), squash(30), tone(4, 0)],
  }),
  gqom("Night Whistle", ["Lead", "Whistle", "Glide", "Mono"], 0.61, {
    voices: [
      [SINE, 0.85, 1],
      [TRIANGLE, 0.6, 0],
      [SQUARE, 0.3, -1],
    ],
    global: SLIDE,
    sub: 0.5,
    filter: [0.7, 10, 30],
    noise: { amount: 8, isHeld: true },
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 6.5 } },
    drop: -9,
    effects: [dirt("kSoftSat", 30, 60), tone(5, -2), room(8, 50)],
    modulations: [[lfo + 1, "Oscillator 0", "kParamCoarsePit", 0.5 * SEMITONE]],
  }),
  gqom("Concrete Chant", ["Vocal", "Stab", "Dark"], 0.59, {
    voices: [
      [VOCAL, 0.85, 0, 4, 0.12],
      [VOCAL, 0.65, -1, 3, 0.1],
      [SAW, 0.4, -1, 2, 0.1],
    ],
    global: HIT,
    sub: 0.75,
    type: "FormantTWO",
    filter: [0.3, 35, 45],
    pluck: [45, 0.14],
    shape: [0.004, 0.3, 0.2, 0.05],
    effects: [dirt("kTapeSat", 40, 70), squash(45), tone(4, 0)],
    riffs: ["0! . . 0 . . 3! . . 0 . 0! . . -2 .", "0! . 0x2 . . 0! . . 5! . 3 . . 0! . 0"],
  }),
  scene({
    name: "Generator Hum",
    tags: ["Gqom", "Drone", "Industrial", "Dark"],
    volume: 0.58,
    global: HIT,
    release: 0.12,
    size: -12,
    takes: [{ wave: DARK_HALL_LOOP, volume: 0.7, pitch: 12 }],
    settings: {
      "Oscillator 1": {
        kParamEnable: true,
        kParamVolume: 0.5,
        kParamOctave: -1,
        kParamUnison: 3,
        kParamDetune: 0.08,
      },
      "WTOsc 1": { kParamTablePos: DRIVEN },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.7, kParamOctave: -1 },
    },
    effects: [dirt("kTube", 45, 75), squash(45), tone(5, -1)],
    modulations: [
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [modWheel, "Oscillator 1", "kParamVolume", 40],
    ],
    macros: ["Lower", "Dirt"],
  }),
  gqom("Three Step Demon", ["Bass", "Sequence", "Heavy"], 0.51, {
    voices: [
      [DRIVEN, 0.75, -1, 2, 0.05],
      [SQUARE, 0.6, -1],
      [HOLLOW, 0.4, 0],
    ],
    sub: 0.95,
    kick: { duck: true },
    filter: [0.4, 30, 70],
    pluck: [25, 0.2],
    shape: [0.0005, 0.6, 0.7, 0.03],
    effects: [dirt("kTube", 50, 75), squash(35), tone(4, 0)],
    riffs: ["0! _ _ _ _ 0! _ _ _ _ 0! _ _ _ 1 _", "0! _ _ _ _ 0! _ _ _ _ -2! _ _ 0 _ 3x2"],
  }),
];

const amapiano = style("Amapiano", 112);

export const AMAPIANO: Recipe[] = [
  amapiano("Log Drum", ["Bass", "Log drum", "Woody", "Mono"], 0.57, {
    voices: [
      [SINE, 1, -1],
      [SINE, 0, 0],
    ],
    warps: [["kFM_OSC", 0.03]],
    global: { ...HIT, kParamPortamentoTime: 0.05 },
    filter: [0.62, 5, 45],
    pluck: [25, 0.06],
    shape: [0.0005, 0.55, 0.12, 0.09],
    drop: 10,
    settings: { "Env 2": { kParamAttack: 0, kParamDecay: 0.07, kParamSustain: 0 } },
    effects: [dirt("kTube", 40, 65), tone(3, 2), squash(20)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 38],
      [macro + 2, "WTOsc 0", "kParamWarp", 25],
    ],
    macros: ["Open", "Dirt", "Wood"],
  }),
  amapiano("Log Drum Sunday", ["Bass", "Log drum"], 0.56, {
    voices: [
      [SINE, 1, -1],
      [SINE, 0, 0],
    ],
    warps: [["kFM_OSC", 0.03]],
    filter: [0.62, 5, 50],
    pluck: [25, 0.06],
    shape: [0.0005, 0.4, 0.15, 0.06],
    drop: 10,
    hold: 95,
    global: { ...HIT, kParamPortamentoTime: 0.05 },
    effects: [dirt("kTube", 40, 65), tone(3, 2), squash(20)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 38],
      [macro + 2, "WTOsc 0", "kParamWarp", 25],
    ],
    macros: ["Open", "Dirt", "Wood"],
    riffs: [
      ". . 0! _ . 0 . 3! . 0 . . 7! _ 5x2 3",
      "0! . . 0 . . 10! _ . 7 . 0x3 . -2! . 0",
      ". 0! . 0 3! _ . 5 . . 0!x2 . 7 5 3! .",
    ],
  }),
  amapiano("Knuckle Log", ["Bass", "Log drum", "Distorted", "Mono"], 0.57, {
    voices: [
      [SINE, 1, -1],
      [TRIANGLE, 0.3, 1],
      [SQUARE, 0.3, -1],
    ],
    warps: [["kFM_OSC", 0.06]],
    global: { ...HIT, kParamPortamentoTime: 0.05 },
    filter: [0.6, 10, 85],
    pluck: [30, 0.06],
    shape: [0.0005, 0.45, 0.15, 0.07],
    drop: 14,
    effects: [dirt("kDiode1", 55, 80), tone(4, 1), squash(35)],
    modulations: [[env + 1, "WTOsc 0", "kParamWarp", 45]],
  }),
  amapiano("Giant Hollow Tree", ["Bass", "Log drum", "Deep", "Mono"], 0.47, {
    voices: [
      [SINE, 1, -1],
      [SINE, 0.5, 1],
      [HOLLOW, 0.3, 0],
    ],
    warps: [["kFM_OSC", 0.02]],
    global: { ...HIT, kParamPortamentoTime: 0.08 },
    sub: 0.5,
    type: "CombL6P",
    filter: [0.62, 25, 55],
    pluck: [15, 0.08],
    shape: [0.0005, 0.9, 0.1, 0.12],
    drop: 7,
    effects: [dirt("kTapeSat", 35, 60), tone(3, 2), room(5, 25, "kPlate")],
    modulations: [[env + 1, "WTOsc 0", "kParamWarp", 42]],
  }),
  amapiano("Sunset Rhodes", ["Keys", "Electric piano", "Warm"], 0.51, {
    voices: [
      [SINE, 0.9, 0, 2, 0.03],
      [SINE, 0, 2],
      [TRIANGLE, 0.45, -1],
    ],
    warps: [["kFM_OSC", 0.05]],
    isPoly: true,
    filter: [0.62, 5, 35],
    shape: [0.001, 1.4, 0.25, 0.18],
    effects: [dirt("kTube", 25, 55), ["FXChorus", { kParamWet: 35 }], tone(3, 1), room(8, 45)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 14],
      [velocity, "WTOsc 0", "kParamWarp", 10],
      [macro + 2, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Open", "Dirt", "Room"],
  }),
  amapiano("Rooftop Organ Stab", ["Organ", "Chords", "Stab"], 0.49, {
    voices: [
      [SINE, 0.8, 0],
      [SINE, 0.65, 1],
      [SINE, 0.7, 0],
    ],
    tune: [0, 0, 7],
    isPoly: true,
    sub: 0.5,
    filter: [0.65, 5, 45],
    pluck: [20, 0.05],
    shape: [0.0005, 0.25, 0.5, 0.05],
    noise: { amount: 10 },
    effects: [dirt("kTube", 40, 70), ["FXChorus", { kParamWet: 30 }], tone(3, 2)],
  }),
  amapiano("Smooth Flute Whisper", ["Lead", "Flute", "Glide", "Mono"], 0.61, {
    voices: [
      [TRIANGLE, 0.85, 0, 2, 0.03],
      [SINE, 0.6, 0],
      [HOLLOW, 0.3, -1],
    ],
    global: SLIDE,
    filter: [0.66, 10, 35],
    pluck: [12, 0.1],
    shape: [0.03, 0.5, 0.85, 0.1],
    noise: { amount: 24, type: "Pink", isHeld: true },
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 5, kParamRise: 0.5 } },
    effects: [dirt("kSoftSat", 20, 50), tone(4, 0), room(8, 45)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 0.35 * SEMITONE],
      [macro + 2, "FXReverb 2", "kParamWet", 40],
    ],
    macros: ["Open", "Dirt", "Room"],
  }),
  amapiano("Shaker Bus to Soweto", ["Drums", "Shaker", "Bass"], 0.62, {
    voices: [
      [SINE, 0.9, -1],
      [SQUARE, 0.2, 1],
    ],
    type: "H12",
    filter: [0.1, 5, 30],
    pluck: [0, 0.05],
    shape: [0.0005, 0.3, 0, 0.04],
    drop: 10,
    noise: { amount: 45 },
    settings: { "Env 1": { kParamAttack: 0.006, kParamDecay: 0.045, kParamSustain: 0 } },
    effects: [dirt("kTube", 35, 60), squash(30), tone(4, 0)],
    riffs: [
      "0! 12? 12 0 12! 12? 0! 12 12? 0 12! 12? 3! 12 5x2 12",
      "0! 12? 12 12x2 0! 12? 12 7! 12? 5 12! 12? 0! 12x3 12 -2",
    ],
  }),
];

const hard = style("Hard techno", 150);

export const HARD_TECHNO: Recipe[] = [
  hard("Rumble Bunker", ["Kick", "Rumble", "Sequence"], 0.47, {
    voices: [
      [SINE, 0.85, -1],
      [DRIVEN, 0.35, -1, 2, 0.05],
      [SAW, 0.25, -1, 2, 0.1],
    ],
    sub: 1,
    kick: { fall: 40, seconds: 0.05, duck: true },
    type: "MgL24",
    filter: [0.26, 15, 80],
    pluck: [15, 0.1],
    shape: [0.0005, 0.6, 0.8, 0.02],
    hold: 100,
    effects: [dirt("kDiode1", 55, 80), squash(35), tone(3, -1)],
    riffs: [
      "0! _ _ _ 0! _ _ _ 0! _ _ _ 0! _ _ _",
      "0! _ _ _ 0! _ _ _ 0! _ _ _ 0! _ 0! 0",
      "0! _ _ 0 0! _ _ _ 0! _ _ 0 0! _ 1x2 0x2",
    ],
  }),
  scene({
    name: "Rumble Kick",
    tags: ["Hard techno", "Kick", "Drums", "Rumble"],
    volume: 0.59,
    global: HIT,
    release: 0.15,
    size: -12,
    takes: [
      { wave: BIG_KICK, volume: 0.9, pitch: 12 },
      { wave: DARK_HALL_LOOP, volume: 0, pitch: 0 },
    ],
    settings: { "LFO 6": { kParamBeatSync: false, kParamRate: 2, kParamMode: "Envelope" } },
    curves: { 6: line([0, 0], [0.2, 0.1], [0.45, 1], [1, 0]) },
    effects: [dirt("kHardClip", 45, 75), squash(35), tone(4, -3)],
    modulations: [
      [lfo + 6, "Oscillator 1", "kParamVolume", 90],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Bigger", "Dirt"],
  }),
  hard("Screeching Banshee", ["Lead", "Screech", "Acid", "Mono"], 0.55, {
    voices: [
      [SAW, 0.8, 0, 2, 0.06],
      [SQUARE, 0.65, 0],
      [SAW, 0.5, -1],
    ],
    warps: [["kSync", 0.2]],
    global: SLIDE,
    sub: 0.5,
    type: "LadderAcid",
    filter: [0.5, 60, 80],
    pluck: [25, 0.2],
    wobble: { rate: 1 / 8, curve: line([0, 0.3], [0.5, 1], [1, 0.3]), amount: 18, isFree: false },
    effects: [dirt("kOverdrive", 50, 75), squash(35), tone(5, -2)],
    modulations: [[modWheel, "WTOsc 0", "kParamWarp", 50]],
  }),
  hard("Nineties Nosebleed", ["Hoover", "Rave", "Glide", "Mono"], 0.57, {
    voices: [
      [SAW, 0.8, 0, 6, 0.18],
      [PULSE, 0.7, -1, 4, 0.14],
      [SAW, 0.5, 1, 3, 0.15],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.09 },
    sub: 0.7,
    filter: [0.62, 10, 45],
    drop: 8,
    settings: { "Env 2": { kParamAttack: 0.02, kParamDecay: 0.12, kParamSustain: 0 } },
    effects: [dirt("kSoftSat", 45, 70), ["FXChorus", { kParamWet: 40 }], squash(40), tone(3, 1)],
  }),
  hard("Rave Siren Assault", ["Lead", "Rave", "Stab"], 0.57, {
    voices: [
      [SAW, 0.8, 0, 5, 0.14],
      [SQUARE, 0.6, -1, 2, 0.05],
      [SAW, 0.6, 0, 4, 0.14],
    ],
    tune: [0, 0, 7],
    sub: 0.6,
    filter: [0.5, 20, 60],
    pluck: [32, 0.12],
    shape: [0.0005, 0.25, 0.4, 0.03],
    effects: [dirt("kDiode2", 45, 70), squash(45), tone(4, 0)],
    riffs: ["0! . 0 3 . 0! . 5 . 3! . 0 . 6! 5 3", "0!x2 0 0x2 0 3! 0 0!x2 0 0x2 0 7! 6x3 5"],
  }),
  hard("Acid Rust Bath", ["Acid", "Bass", "Sequence"], 0.55, {
    voices: [
      [SAW, 0.85, -1],
      [SQUARE, 0.5, -1],
    ],
    sub: 0.6,
    type: "LadderAcid",
    filter: [0.28, 70, 85],
    pluck: [35, 0.12],
    shape: [0.0005, 0.3, 0.5, 0.02],
    settings: { "LFO 1": { kParamRate: bars(4) } },
    effects: [dirt("kDiode1", 55, 80), squash(30), tone(4, -1)],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 25],
      [random1, "VoiceFilter 0", "kParamFreq", 12],
    ],
    riffs: [
      "0! 0 12 0 3! 0 0 12x2 0! 1 0 12 0 3! 13 0x2",
      "0! . 0 12! . 0 10 0 0!x3 . 12 0 7! 6 3 1",
    ],
  }),
  hard("Factory Gate Stab", ["Chords", "Stab", "Industrial"], 0.53, {
    voices: [
      [SAW, 0.75, -1, 4, 0.12],
      [THIN_PULSE, 0.6, 0, 3, 0.1],
      [HOLLOW, 0.5, 0],
    ],
    warps: [
      ["kOff", 0],
      ["kFM_OSC", 0.2],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.4, 25, 70],
    pluck: [35, 0.12],
    shape: [0.0005, 0.35, 0.1, 0.05],
    noise: { amount: 15 },
    effects: [dirt("kOverdrive", 45, 75), squash(45), tone(5, 0), room(6, 30, "kPlate")],
  }),
  hard("Schranz Conveyor", ["Percussion", "Loop", "Metallic", "Gated"], 0.66, {
    voices: [
      [HOLLOW, 0.75, -1, 2, 0.06],
      [THIN_PULSE, 0.6, 0, 2, 0.08],
      [DRIVEN, 0.6, -1],
    ],
    warps: [["kRM_OSC", 0.6]],
    tune: [0, 6, 0],
    global: HIT,
    sub: 0.85,
    type: "BP12",
    filter: [0.45, 25, 70],
    gate: { curve: hits(0.3, 0.6, 1, 0.6, 0.3, 0.7, 1, 0.8), rate: 1 / 2 },
    noise: { amount: 20, isHeld: true },
    effects: [dirt("kDiode2", 60, 85), squash(50), tone(5, -1)],
  }),
];
