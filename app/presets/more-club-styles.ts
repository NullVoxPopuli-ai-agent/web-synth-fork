import { SOURCES } from "#synth/patch.ts";

import { LONG_KICK, THICK_KICK } from "./bounce-waves.ts";
import { CLAP } from "./eighties-waves.ts";
import { LOW_MACHINE_LOOP } from "./engine-waves.ts";
import { clear, dirt, type Effect, type Modulations, room, squash } from "./moving.ts";
import { STACCATO, tone } from "./phat.ts";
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

const HIT = STACCATO;
const slide = (seconds: number) => ({
  kParamMonoToggle: true,
  kParamLegato: true,
  kParamPortamentoTime: seconds,
});
const CHORUS: Effect = ["FXChorus", { kParamWet: 35 }];
const COWBELL: Pick<Parameters<ReturnType<typeof style>>[3], "voices" | "tune"> = {
  voices: [
    [SQUARE, 0.8, 0],
    [SQUARE, 0.75, 0],
    [TRIANGLE, 0.55, -1],
  ],
  tune: [0, 6.8, 0],
};

const phonk = style("Drift phonk", 130);

export const MORE_DRIFT_PHONK: Recipe[] = [
  phonk("Touge Descent", ["Cowbell", "Lead", "Fast"], 0.55, {
    ...COWBELL,
    sub: 0.6,
    filter: [0.58, 20, 50],
    pluck: [28, 0.06],
    shape: [0.0005, 0.25, 0, 0.05],
    effects: [dirt("kDiode1", 50, 80), squash(45), tone(4, 0)],
    riffs: [
      "12! 12 . 11 12! . 7 . 8! 8 . 7 8! . 3 .",
      "0! 1 0 . 5! . 3 1 0! 1 0 . 8! 7 5 3",
      "12!x2 . 12 15! . 14 12 . 8! . 7x3 . 5! 3 1",
    ],
  }),
  phonk("Blown Subwoofer", ["Bass", "808", "Destroyed", "Mono"], 0.52, {
    voices: [
      [SINE, 1, -1],
      [DRIVEN, 0.45, -1],
      [SQUARE, 0.3, 0],
    ],
    global: slide(0.1),
    filter: [0.5, 10, 100],
    pluck: [30, 0.2],
    shape: [0.0005, 1.8, 0.4, 0.06],
    drop: 30,
    effects: [dirt("kHardClip", 75, 95), dirt("kDownsample", 7, 35), squash(30), tone(5, -4)],
  }),
  phonk("Cowbell Swarm", ["Cowbell", "Chaos", "Fast"], 0.52, {
    voices: [
      [SQUARE, 0.75, 0, 3, 0.12],
      [SQUARE, 0.7, 0, 3, 0.12],
      [SQUARE, 0.6, -1],
    ],
    tune: [0, 6.8, 0],
    sub: 0.6,
    filter: [0.55, 25, 50],
    pluck: [30, 0.05],
    shape: [0.0005, 0.18, 0.05, 0.03],
    effects: [dirt("kDiode2", 50, 80), squash(45), tone(4, 0)],
    modulations: [[random1, "VoiceFilter 0", "kParamFreq", 20]],
    riffs: [
      "0!x3 1x3 0x2 . 5!x3 3x3 1x2 . 0!x6 . 8!x3 7x3",
      "12!x4 11x4 12x2 . 7!x4 8x4 7x2 . 3!x3 1x3 0x6 .",
    ],
  }),
  phonk("Midnight Drift Pad", ["Pad", "Dark", "Lo-fi"], 0.5, {
    voices: [
      [SAW, 0.75, 0, 5, 0.12],
      [SAW, 0.6, -1, 4, 0.1],
      [TRIANGLE, 0.5, 0],
    ],
    isPoly: true,
    sub: 0.5,
    type: "MgL24",
    filter: [0.4, 15, 35],
    shape: [0.03, 1, 0.9, 0.15],
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 0.7, kParamMode: "Free" } },
    effects: [
      dirt("kTapeSat", 45, 75),
      dirt("kDownsample", 5, 35),
      CHORUS,
      squash(35),
      tone(4, -1),
    ],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamFine", 14],
      [lfo + 1, "Oscillator 1", "kParamFine", 14],
    ],
  }),
  phonk("Tire Smoke Reese", ["Bass", "Reese", "Dirty", "Mono"], 0.5, {
    voices: [
      [SAW, 0.8, -1, 4, 0.17],
      [SQUARE, 0.6, -1, 2, 0.08],
    ],
    global: slide(0.09),
    sub: 0.95,
    filter: [0.44, 15, 70],
    wobble: { rate: 0.5, amount: 15, isFree: true },
    noise: { amount: 12, type: "Pink", isHeld: true },
    effects: [dirt("kDiode2", 55, 85), squash(40), tone(5, -2)],
  }),
  phonk("License Plate Stolen", ["Lead", "Flute", "Lo-fi", "Mono"], 0.6, {
    voices: [
      [TRIANGLE, 0.85, 0],
      [SINE, 0.6, 1],
      [SQUARE, 0.35, -1],
    ],
    global: slide(0.05),
    sub: 0.5,
    filter: [0.55, 10, 45],
    noise: { amount: 9, type: "Pink", isHeld: true },
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 5.2 } },
    drop: -3,
    effects: [dirt("kTapeSat", 45, 75), dirt("kDownsample", 5, 40), squash(30), tone(4, 0)],
    modulations: [[lfo + 1, "Oscillator 0", "kParamFine", 22]],
  }),
  scene({
    name: "Memphis Hallway",
    tags: ["Drift phonk", "Vocals", "Lo-fi", "Dark", "Arp", "Hold one key", "130 BPM"],
    volume: 0.58,
    global: HIT,
    release: 0.04,
    size: -9,
    takes: [
      { wave: SYLLABLES.hey, volume: 0, pitch: -7 },
      { wave: SYLLABLES.go, volume: 0, pitch: -7 },
    ],
    settings: {
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.35, kParamCoarsePit: 0 },
      "WTOsc 2": { kParamTablePos: SQUARE },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -2 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 90 },
    },
    effects: [dirt("kTapeSat", 60, 85), dirt("kDownsample", 9, 50), squash(40), tone(4, -2)],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 90],
      [alternate2, "Oscillator 1", "kParamVolume", 90],
      [macro + 1, "FXDistortion 0", "kParamDrive", 35],
    ],
    macros: ["Lower", "Dirt"],
    pattern: riff("0! _ 0x2 _ 1! _ . 0 _ -4! _ 0x3 _ 1x4 ."),
    variations: [
      riff("0!x4 _ . 0 _ 5! _ 3x2 _ 1!x3 _ 0 _ ."),
      riff("0! _ . . 0! _ . . 1!x2 . 0x2 . -2!x6 _ . ."),
    ],
  }),
  phonk("Neon Underglow", ["Chords", "Stab", "Cowbell"], 0.49, {
    voices: [
      [SAW, 0.7, 0, 5, 0.12],
      [SQUARE, 0.6, 0],
      [SQUARE, 0.55, 0],
    ],
    tune: [0, 0, 6.8],
    isPoly: true,
    sub: 0.5,
    filter: [0.42, 25, 50],
    pluck: [36, 0.12],
    shape: [0.0005, 0.35, 0.15, 0.06],
    effects: [dirt("kDiode1", 45, 75), squash(45), tone(4, 0)],
    chords: [
      "0+1+2! . 0 . . 0+1+2! . 1 . 0+1+2! . . 2 . 3 .",
      "0+1+2! . . 0+1+2! . . 0+1+2! . 3 2 . 0+1+2x3 . 1 .",
    ],
  }),
];

const gqom = style("Gqom", 126);

export const MORE_GQOM: Recipe[] = [
  gqom("Load Shedding", ["Bass", "Drums", "Dark"], 0.59, {
    voices: [
      [SINE, 0.95, -1],
      [SQUARE, 0.4, -1],
      [HOLLOW, 0.35, 0],
    ],
    sub: 0.6,
    filter: [0.38, 20, 80],
    pluck: [42, 0.07],
    shape: [0.0005, 0.3, 0.1, 0.05],
    drop: 19,
    noise: { amount: 14, type: "Pink" },
    effects: [dirt("kTube", 55, 80), squash(35), tone(5, 0)],
    riffs: [
      "0! . . 0 . . 0! . . . 5! . 0 . . 3",
      "0! . 0 . . 0! . . 7! . . 0 . 0! . 0",
      ". 0! . . 0! . . 0x3 . . 0! . -2! . 0 .",
    ],
  }),
  gqom("Zulu Voltage", ["Lead", "Stab", "Raw"], 0.53, {
    voices: [
      [SQUARE, 0.8, 0],
      [SAW, 0.6, 0, 3, 0.1],
      [SQUARE, 0.6, -1],
    ],
    tune: [0, 1, 0],
    sub: 0.6,
    filter: [0.45, 30, 65],
    pluck: [38, 0.07],
    shape: [0.0005, 0.2, 0.2, 0.03],
    effects: [dirt("kDiode1", 50, 80), squash(40), tone(4, 0)],
    riffs: ["0! . . 0! . . 1! . . 0! . . 1! . 0 .", "0! 0 . 1! . 0 . 0! . . 3! . 1 . 0x3 ."],
  }),
  gqom("Smoke Machine Choir", ["Pad", "Vocal", "Dark"], 0.53, {
    voices: [
      [VOCAL, 0.8, 0, 5, 0.13],
      [VOCAL, 0.7, -1, 4, 0.1],
      [SAW, 0.4, -1, 4, 0.14],
    ],
    isPoly: true,
    sub: 0.6,
    type: "FormantTWO",
    filter: [0.15, 30, 40],
    wobble: {
      rate: 1,
      curve: line([0, 0], [0.3, 0.8], [0.6, 0.2], [1, 0]),
      amount: 45,
      isFree: false,
    },
    shape: [0.02, 1, 0.9, 0.12],
    effects: [dirt("kTapeSat", 45, 75), squash(45), tone(5, 0)],
    modulations: [[modWheel, "LFO 0", "kParamRate", 8]],
  }),
  gqom("Broken Elevator Tom", ["Drums", "Tom", "Falling", "Mono"], 0.6, {
    voices: [
      [SINE, 0.95, 0],
      [TRIANGLE, 0.6, -1],
      [HOLLOW, 0.35, 0],
    ],
    global: HIT,
    sub: 0.6,
    filter: [0.55, 15, 70],
    pluck: [20, 0.1],
    shape: [0.0005, 0.55, 0, 0.08],
    drop: 24,
    settings: { "Env 2": { kParamAttack: 0, kParamDecay: 0.3, kParamSustain: 0 } },
    effects: [dirt("kTapeSat", 50, 75), squash(35), tone(4, 0)],
  }),
  scene({
    name: "Corrugated Roof",
    tags: ["Gqom", "Drums", "Clap", "Metal", "Arp", "Hold one key", "126 BPM"],
    volume: 0.66,
    global: HIT,
    release: 0.04,
    size: -12,
    takes: [
      { wave: THICK_KICK, volume: 0, pitch: 5, follow: 0.35 },
      thin({ wave: CLAP, volume: 0, follow: 0.35 }),
    ],
    settings: {
      ...NO_LOWS,
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.35 },
      "WTOsc 2": { kParamTablePos: HOLLOW, kParamWarpMenu: "kFM_OSC", kParamWarp: 0.3 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 60 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 },
    },
    effects: [dirt("kTube", 50, 80), squash(30), clear(4, 1)],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 95],
      [alternate2, "Oscillator 1", "kParamVolume", 80],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
    ],
    macros: ["Bigger", "Dirt"],
    pattern: riff("0! . . 0 . . 0! . . 0 . . 0! . 0x2 ."),
    variations: [
      riff("0! . 0 0! . . 0 . 0! . . 0x3 . 0! . 0"),
      riff("0!x2 . . 0 . 0! . . 0 0! . 0x4 . 0! ."),
    ],
  }),
  gqom("Night Bus Hypnosis", ["Sequence", "Hypnotic", "Hollow"], 0.57, {
    voices: [
      [HOLLOW, 0.8, 0],
      [SINE, 0.8, -1],
      [PULSE, 0.4, 0, 2, 0.05],
    ],
    sub: 0.7,
    type: "MgL24",
    filter: [0.32, 45, 50],
    pluck: [32, 0.09],
    shape: [0.0005, 0.22, 0.15, 0.04],
    settings: { "LFO 1": { kParamRate: bars(4) } },
    effects: [dirt("kDiode1", 45, 70), squash(35), tone(4, 0)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 30]],
    riffs: ["0! . 3 . . 0! . 3 . . 0! . 5 3 . .", "0! . . 7 . . 5! . . 3 . . 1! . 0 ."],
  }),
  gqom("Bassline From Below", ["Bass", "Growl", "Slow", "Mono"], 0.57, {
    voices: [
      [DRIVEN, 0.8, -1, 2, 0.06],
      [SINE, 0.8, -1],
      [SAW, 0.4, 0, 3, 0.12],
    ],
    global: slide(0.16),
    sub: 0.9,
    type: "FormantONE",
    filter: [0.12, 35, 65],
    wobble: { rate: 1 / 4, curve: line([0, 0], [0.5, 1], [1, 0]), amount: 35, isFree: false },
    effects: [dirt("kTube", 55, 80), squash(45), tone(5, 0)],
    modulations: [[modWheel, "LFO 0", "kParamRate", 9]],
  }),
  gqom("Vuvuzela Warfare", ["Lead", "Brass", "Buzz"], 0.47, {
    voices: [
      [SAW, 0.8, 0, 3, 0.09],
      [DRIVEN, 0.6, 0, 2, 0.05],
      [SQUARE, 0.5, -1],
    ],
    isPoly: true,
    sub: 0.5,
    type: "BP12",
    filter: [0.42, 20, 60],
    pluck: [18, 0.1],
    shape: [0.03, 0.4, 0.9, 0.05],
    drop: -4,
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 9, kParamMode: "Free" } },
    effects: [dirt("kOverdrive", 45, 75), squash(45), tone(5, 0)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamFine", 25],
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 6],
    ],
  }),
];

const amapiano = style("Amapiano", 112);
const LOG: Recipe["settings"] = {
  "Env 2": { kParamAttack: 0, kParamDecay: 0.07, kParamSustain: 0 },
};
const wood = (amount: number): Modulations[number] => [env + 1, "WTOsc 0", "kParamWarp", amount];
const WOODY = ["Open", "Dirt", "Wood"];
const MORE_WOOD: Modulations[number] = [macro + 2, "WTOsc 0", "kParamWarp", 25];

export const MORE_AMAPIANO: Recipe[] = [
  amapiano("Log Drum Avalanche", ["Bass", "Log drum", "Roll"], 0.58, {
    voices: [
      [SINE, 1, -1],
      [SINE, 0, 0],
      [TRIANGLE, 0.35, -1],
    ],
    warps: [["kFM_OSC", 0.04]],
    global: HIT,
    filter: [0.62, 5, 60],
    pluck: [28, 0.05],
    shape: [0.0005, 0.3, 0.1, 0.05],
    drop: 12,
    settings: LOG,
    effects: [dirt("kTube", 45, 70), tone(3, 2), squash(25)],
    modulations: [wood(42), MORE_WOOD],
    macros: WOODY,
    riffs: [
      "0!x3 0 . 12! 10x3 7 . 5!x3 3 . 0! 0x4 -2",
      ". . 7!x4 5x4 3 . 0! . . 10!x3 7x3 5 3x6 .",
      "0! . 0x3 . 3! . 3x3 . 5! . 5x3 7x3 10x3 12x6",
    ],
  }),
  amapiano("Tuned Oil Barrel", ["Bass", "Log drum", "Metallic", "Mono"], 0.59, {
    voices: [
      [SINE, 1, -1],
      [SINE, 0, 1],
      [HOLLOW, 0.4, 0],
    ],
    warps: [["kFM_OSC", 0.05]],
    tune: [0, 5, 0],
    global: HIT,
    sub: 0.4,
    filter: [0.6, 15, 60],
    pluck: [28, 0.08],
    shape: [0.0005, 0.7, 0.08, 0.1],
    drop: 9,
    settings: LOG,
    effects: [dirt("kTapeSat", 45, 70), tone(3, 2), squash(25)],
    modulations: [wood(48), MORE_WOOD],
    macros: WOODY,
  }),
  amapiano("Sliding Log Drum", ["Bass", "Log drum", "Glide", "Mono"], 0.56, {
    voices: [
      [SINE, 1, -1],
      [SINE, 0, 0],
      [SQUARE, 0.2, -1],
    ],
    warps: [["kFM_OSC", 0.03]],
    global: slide(0.13),
    filter: [0.58, 5, 60],
    pluck: [28, 0.07],
    shape: [0.0005, 0.9, 0.4, 0.09],
    drop: 10,
    settings: LOG,
    effects: [dirt("kTube", 45, 70), tone(3, 1), squash(20)],
    modulations: [wood(36), MORE_WOOD],
    macros: WOODY,
  }),
  amapiano("Backyard Shaker Keys", ["Chords", "Keys", "Warm"], 0.49, {
    voices: [
      [SINE, 0.9, 0, 2, 0.03],
      [SINE, 0, 1],
      [SAW, 0.3, 0, 3, 0.08],
    ],
    warps: [["kFM_OSC", 0.05]],
    isPoly: true,
    sub: 0.35,
    filter: [0.5, 10, 35],
    pluck: [25, 0.15],
    shape: [0.0005, 0.5, 0.2, 0.1],
    noise: { amount: 12 },
    effects: [dirt("kTube", 30, 60), CHORUS, tone(3, 1)],
    modulations: [wood(18)],
    chords: [
      ". . 0+1+2! . . 3 . 0+1+2! . . 1+2 . 0+1+2+3! . . 4",
      "0+1+2! _ . . 1+2+3! . . 4 . 0+1+2! . . 3 . 2 1",
    ],
  }),
  amapiano("Braai Smoke Pad", ["Pad", "Soulful", "Warm"], 0.54, {
    voices: [
      [SAW, 0.7, 0, 5, 0.11],
      [TRIANGLE, 0.7, -1, 2, 0.04],
      [VOCAL, 0.45, 0, 4, 0.1],
    ],
    isPoly: true,
    sub: 0.35,
    type: "MgL24",
    filter: [0.42, 10, 25],
    pluck: [8, 0.6],
    shape: [0.05, 1, 0.9, 0.2],
    wobble: { rate: 0.2, amount: 12, isFree: true },
    effects: [dirt("kTube", 25, 55), CHORUS, squash(20), tone(3, 0), room(8, 50)],
    modulations: [[macro + 2, "FXReverb 4", "kParamWet", 40]],
    macros: ["Open", "Dirt", "Room"],
  }),
  amapiano("Taxi Saxophone", ["Lead", "Reed", "Glide", "Mono"], 0.6, {
    voices: [
      [SAW, 0.75, 0],
      [PULSE, 0.6, 0, 2, 0.04],
      [SQUARE, 0.35, -1],
    ],
    global: slide(0.06),
    sub: 0.4,
    type: "FormantONE",
    filter: [0.35, 15, 45],
    pluck: [15, 0.15],
    shape: [0.02, 0.5, 0.85, 0.08],
    noise: { amount: 7, type: "Pink", isHeld: true },
    drop: -2,
    settings: {
      "LFO 1": { kParamBeatSync: false, kParamRate: 5.3, kParamDelay: 0.3, kParamRise: 0.4 },
    },
    effects: [dirt("kTube", 40, 65), squash(30), tone(4, 0), room(6, 45)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamFine", 24],
      [lfo + 1, "Oscillator 1", "kParamFine", 24],
      [macro + 2, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Open", "Dirt", "Room"],
  }),
  amapiano("Porcelain Kalimba", ["Keys", "Pluck", "Kalimba"], 0.49, {
    voices: [
      [SINE, 0.95, 0],
      [SINE, 0, 2],
      [TRIANGLE, 0.5, -1],
    ],
    warps: [["kFM_OSC", 0.02]],
    tune: [0, 5, 0],
    isPoly: true,
    filter: [0.65, 5, 30],
    shape: [0.0005, 0.6, 0, 0.15],
    noise: { amount: 8 },
    effects: [dirt("kTube", 25, 55), tone(3, 0), room(6, 40)],
    modulations: [wood(22), [velocity, "WTOsc 0", "kParamWarp", 10]],
  }),
  amapiano("Sunday Bass Guitar", ["Bass", "Slap", "Groove"], 0.59, {
    voices: [
      [SAW, 0.75, -1],
      [TRIANGLE, 0.8, -1],
      [SINE, 0.4, 0],
    ],
    global: HIT,
    sub: 0.5,
    filter: [0.38, 15, 50],
    pluck: [45, 0.07],
    shape: [0.0005, 0.5, 0.35, 0.04],
    noise: { amount: 10 },
    effects: [dirt("kTube", 35, 65), squash(35), tone(3, 1)],
    riffs: ["0! . . 0 12! . 10 . . 7! . 5 . 3 0! .", "0! _ . 7 . 0! . 10 12! . . 0 . 3! 5 7"],
  }),
];

const hard = style("Hard techno", 150);

export const MORE_HARD_TECHNO: Recipe[] = [
  hard("Boiler Explosion", ["Bass", "Kick", "Sequence"], 0.51, {
    voices: [
      [SINE, 0.9, -1],
      [DRIVEN, 0.5, -1, 2, 0.05],
      [SAW, 0.35, -1, 3, 0.12],
    ],
    sub: 1,
    kick: { fall: 44, seconds: 0.045, duck: true },
    filter: [0.34, 20, 90],
    pluck: [22, 0.12],
    shape: [0.0005, 0.5, 0.8, 0.02],
    hold: 100,
    effects: [dirt("kHardClip", 60, 85), squash(40), tone(3, -2)],
    riffs: ["0! _ 0 0 0! _ 0 0 0! _ 0 0 0! _ 1 0", "0! _ _ 0x2 0! _ _ 0x2 0! _ _ 0x2 0! 0! 0! 0!"],
  }),
  hard("Forklift Ballet", ["Percussion", "Metallic", "Sequence"], 0.56, {
    voices: [
      [HOLLOW, 0.8, 0],
      [THIN_PULSE, 0.5, 0],
      [SINE, 0.7, -1],
    ],
    warps: [["kRM_OSC", 0.7]],
    tune: [0, 8.3, 0],
    sub: 0.7,
    type: "BP12",
    filter: [0.45, 35, 70],
    pluck: [32, 0.05],
    shape: [0.0005, 0.16, 0.05, 0.03],
    effects: [dirt("kDiode2", 55, 85), squash(45), tone(5, 0)],
    modulations: [[random1, "Oscillator 1", "kParamCoarsePit", 7 * SEMITONE]],
    riffs: ["0! . 0x2 . 7! . 0 . 0! . 0x4 . 6! . 0 0", ". 0! . 0 . 0! . 0x3 . 0! . 0 . 12! 11x2 7"],
  }),
  hard("Strobe Induced Vision", ["Chords", "Trance", "Rave"], 0.54, {
    voices: [
      [SAW, 0.8, 0, 7, 0.17],
      [SAW, 0.6, -1, 5, 0.11],
      [SAW, 0.5, 1, 5, 0.15],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.45, 20, 45],
    gate: { curve: steps(0, 0.4, 1, 0.7, 0, 0.4, 1, 0.7, 0, 0.4, 1, 0.7, 0, 1, 0.6, 1), rate: 1 },
    settings: { "LFO 1": { kParamRate: bars(8) } },
    effects: [dirt("kDiode1", 45, 70), squash(55), tone(4, 0)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 30]],
  }),
  hard("Police Helicopter Lead", ["Lead", "Siren", "Rave", "Mono"], 0.58, {
    voices: [
      [SAW, 0.8, 0, 4, 0.12],
      [SQUARE, 0.65, 0],
      [SAW, 0.6, -1, 3, 0.1],
    ],
    global: slide(0.06),
    sub: 0.6,
    filter: [0.6, 20, 60],
    settings: { "LFO 1": { kParamRate: bars(1 / 2) } },
    curves: { 1: line([0, 0], [0.5, 1], [1, 0]) },
    effects: [dirt("kOverdrive", 50, 75), squash(45), tone(5, -1)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 5 * SEMITONE],
      [lfo + 1, "Oscillator 1", "kParamCoarsePit", 5 * SEMITONE],
      [modWheel, "LFO 1", "kParamRate", 14],
    ],
  }),
  hard("Turbine Acid", ["Acid", "Lead", "Screaming"], 0.52, {
    voices: [
      [SQUARE, 0.85, -1],
      [SAW, 0.6, -1],
      [SAW, 0.4, 0],
    ],
    sub: 0.6,
    type: "LadderAcid",
    filter: [0.38, 75, 90],
    pluck: [40, 0.08],
    shape: [0.0005, 0.25, 0.5, 0.02],
    settings: { "LFO 1": { kParamRate: bars(8) } },
    effects: [dirt("kHardClip", 50, 80), squash(35), tone(5, -2)],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 22],
      [alternate1, "VoiceFilter 0", "kParamFreq", 14],
    ],
    riffs: [
      "0! 0 . 12 0! 1 0 . 0! 12x2 0 . 10! 0 13 0",
      "0!x2 0 12! 0 0 15! 0 0!x2 0 12! 0 6 5! 1",
    ],
  }),
  scene({
    name: "Kick Drum Funeral",
    tags: ["Hard techno", "Kick", "Drums", "Long", "Distorted"],
    volume: 0.55,
    global: HIT,
    release: 0.12,
    size: -12,
    takes: [
      { wave: LONG_KICK, volume: 0.9, pitch: 12 },
      { wave: LOW_MACHINE_LOOP, volume: 0.3, pitch: 5 },
    ],
    effects: [dirt("kHardClip", 65, 90), squash(40), tone(4, -3)],
    modulations: [
      [macro + 1, "FXDistortion 0", "kParamDrive", 35],
      [modWheel, "Oscillator 1", "kParamVolume", 50],
    ],
    macros: ["Bigger", "Dirt"],
  }),
  hard("Concrete Mixer Reese", ["Bass", "Reese", "Industrial", "Mono"], 0.64, {
    voices: [
      [SAW, 0.8, -1, 5, 0.2],
      [DRIVEN, 0.6, -1, 2, 0.08],
      [HOLLOW, 0.4, 0, 2, 0.1],
    ],
    sub: 1,
    type: "DirtyMg",
    filter: [0.38, 30, 80],
    gate: { curve: hits(0.4, 0.8, 1, 0.8), rate: 1 / 4 },
    wobble: { rate: 0.3, amount: 20, isFree: true },
    effects: [dirt("kDiode2", 60, 85), squash(45), tone(4, -1)],
  }),
  hard("Gas Mask Choir", ["Vocal", "Stab", "Dark"], 0.53, {
    voices: [
      [VOCAL, 0.85, 0, 4, 0.12],
      [VOCAL, 0.7, -1, 3, 0.09],
      [DRIVEN, 0.4, -1],
    ],
    sub: 0.75,
    type: "FormantTWB",
    filter: [0.2, 35, 60],
    pluck: [42, 0.1],
    shape: [0.0005, 0.25, 0.35, 0.03],
    effects: [dirt("kOverdrive", 50, 80), squash(50), tone(5, -1)],
    riffs: [". . 0! 0 . . 0! 0 . . 0! 0 . 3! 1 0", ". . 0! . . . 0! 0x2 . . 5! . . 3x3 1! 0"],
  }),
];
