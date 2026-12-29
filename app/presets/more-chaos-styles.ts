import { SOURCES } from "#synth/patch.ts";

import { ARCADE_BELL, CHIP, GATED_ROBOT, SKY_KICK, SKY_SNARE } from "./arcadia-waves.ts";
import { BIG_KICK, SMALL_KICK } from "./bounce-waves.ts";
import { ORCHESTRA } from "./eighties-waves.ts";
import { FORK_HIT, OTHER_DRAWER } from "./foley-waves.ts";
import {
  BUBBLE_POP,
  LATEX_BASS,
  LATEX_CHIRP,
  METAL_BASS,
  PLATE_HIT,
  SQUEAK_AW,
  SQUEAK_HEY,
} from "./hyper-waves.ts";
import { clear, dirt, type Effect, moving, room, squash } from "./moving.ts";
import { STACCATO, TIGHT, tone } from "./phat.ts";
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
import { HELD_EE, HELD_OO, SYLLABLES } from "./voice-waves.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, random2, velocity } = SOURCES;

const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 85 };
const LOUD: Effect[] = [squash(45), dirt("kSoftSat", 35, 70)];
const crush = (drive: number, wet: number): Effect => dirt("kDownsample", drive, wet);
const slide = (seconds: number) => ({
  kParamMonoToggle: true,
  kParamLegato: true,
  kParamPortamentoTime: seconds,
});

const dariacore = style("Dariacore", 175);

export const MORE_DARIACORE: Recipe[] = [
  dariacore("Homework Eating Dog", ["Bass", "Growl", "Chaos"], 0.49, {
    voices: [
      [SAW, 0.8, -1, 3, 0.09],
      [VOCAL, 0.7, 0, 2, 0.05],
      [DRIVEN, 0.5, -1],
    ],
    sub: 0.95,
    type: "FormantTWO",
    filter: [0.2, 45, 55],
    pluck: [55, 0.08],
    shape: [0.0005, 0.2, 0.6, 0.02],
    effects: [dirt("kOverdrive", 50, 80), squash(55), tone(4, 0)],
    modulations: [[random1, "VoiceFilter 0", "kParamFreq", 25]],
    riffs: [
      "0!x3 . 12!x2 0 . 0x4 3! . 7!x3 5x3 . 0! 19x3",
      "0! 0x6 . 0! 10x6 . 5! 5x8 . 15!x2 14x2 12x2 10x2",
      "24!x2 0 0 22!x2 0 0 19!x3 0x3 17! 0x8 . 12! 0",
    ],
  }),
  dariacore("Cereal Mascot Uprising", ["Chords", "Supersaw", "Drop"], 0.47, {
    voices: [
      [SAW, 0.8, 0, 7, 0.18],
      [SAW, 0.65, -1, 5, 0.11],
      [SQUARE, 0.45, 1],
    ],
    global: { kParamPolyCount: 8 },
    sub: 0.55,
    filter: [0.58, 10, 35],
    pluck: [35, 0.08],
    shape: [0.0005, 0.2, 0.7, 0.02],
    effects: [dirt("kSoftSat", 45, 75), squash(55), tone(4, 2)],
    chords: [
      "0+1+2+3!x3 . 0+1+2+3x2 . 1+2+3+4!x3 . 4 5 0+1+2+3! 0+1+2+3! . 6x4 5x4 .",
      "0+1+2+3! . 0+1+2+3x4 . 5! 4 3 0+1+2+3x3 . 2+3+4! . 0+1+2+3x6 . 7x2",
    ],
  }),
  scene({
    name: "Saturday Morning Overdose",
    tags: ["Dariacore", "Chop", "Toy", "Chaos", "Arp", "Hold one key", "175 BPM"],
    volume: 0.69,
    global: STACCATO,
    release: 0.03,
    size: 12,
    takes: [
      thin({ wave: SQUEAK_HEY, volume: 0, pitch: 7 }),
      thin({ wave: ORCHESTRA, volume: 0, pitch: 12 }),
      { wave: SMALL_KICK, volume: 0.7, pitch: 5, follow: 0.35 },
    ],
    settings: {
      ...NO_LOWS,
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -2 },
      "ArpClip 0": SIXTEENTHS,
    },
    effects: [crush(4, 35), ...LOUD, clear(5, 2)],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 75],
      [alternate2, "Oscillator 1", "kParamVolume", 80],
      [macro + 1, "FXDistortion 0", "kParamDrive", 35],
    ],
    macros: ["Smaller", "Crush"],
    pattern: riff("0! 0 . 5x3 . 7! . 0x2 12! . 3x3 3 . 0! 10x4 ."),
    variations: [
      riff("12!x2 0 . 12x2 0 . 10!x2 0 . 7x4 0 . 5x3 3x3"),
      riff("0! . 0! . 0! 0! . 7x6 . 3! . 3! . 3! 5! 7x8"),
    ],
  }),
  dariacore("Vending Machine Solo", ["Lead", "Chiptune", "Glide", "Mono"], 0.57, {
    voices: [
      [THIN_PULSE, 0.8, 0, 2, 0.05],
      [SQUARE, 0.65, 0],
      [SAW, 0.6, -1, 3, 0.09],
    ],
    warps: [["kSync", 0.1]],
    global: slide(0.05),
    sub: 0.6,
    filter: [0.65, 10, 40],
    drop: 12,
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 7.5 } },
    effects: [crush(6, 45), dirt("kSoftSat", 45, 75), squash(40), tone(4, -1)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamFine", 35, modWheel],
      [modWheel, "WTOsc 0", "kParamWarp", 45],
    ],
  }),
  moving({
    name: "Balloon Animal Riot",
    tags: ["Dariacore", "Bass", "Rubber", "Squeaky", "Mono", "175 BPM"],
    volume: 0.57,
    sub: 0.95,
    layers: [
      { wave: LATEX_BASS, seconds: 0.2, volume: 0.8, repeats: bars(1 / 8) },
      { wave: METAL_BASS, seconds: 0.3, octave: 0, volume: 0.45, repeats: bars(1 / 4) },
      { wave: CHIP, seconds: 0.4, octave: 0, volume: 0.35 },
    ],
    release: 0.03,
    drop: [14, 0.05],
    effects: [dirt("kOverdrive", 45, 70), squash(50), tone(4, 1), TIGHT],
    modulations: [
      [macro, "LFO 0", "kParamRate", 12],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [modWheel, "Oscillator 1", "kParamCoarsePit", 7 * SEMITONE],
    ],
    macros: ["Faster", "Dirt"],
  }),
  dariacore("Fast Forward Childhood", ["Trance", "Pluck", "Fast"], 0.53, {
    voices: [
      [SAW, 0.8, 0, 5, 0.13],
      [SQUARE, 0.55, 1],
      [SAW, 0.55, -1, 3, 0.08],
    ],
    global: { kParamPolyCount: 8 },
    sub: 0.5,
    filter: [0.48, 20, 35],
    pluck: [40, 0.06],
    shape: [0.0005, 0.13, 0.25, 0.02],
    step: 1 / 32,
    effects: [dirt("kSoftSat", 40, 70), squash(50), tone(4, 1)],
    chords: [
      "0! 1 2 3 4 3 2 1 0! 1 2 3 5 4 3 2 6! 5 4 3 5 4 3 2 4! 3 2 1 3x2 2x2 1x2 0x2",
      "4! 2 0 4 2 0 5! 3 1 5 3 1 6! 4 2 6 4 2 7! 5 3 7 5 3 8! 6 4 2 0 2 4 6",
    ],
  }),
  scene({
    name: "Group Chat Argument",
    tags: ["Dariacore", "Vocals", "Chop", "Glitch"],
    volume: 0.7,
    global: STACCATO,
    release: 0.03,
    size: 12,
    takes: [
      thin({ wave: SYLLABLES.hey, volume: 0.7, pitch: 3, wild: 7, follow: 0.35 }),
      thin({ wave: SYLLABLES.yeah, volume: 0.6, wild: 9, follow: 0.35 }),
      thin({ wave: SQUEAK_AW, volume: 0.5, wild: 12, follow: 0.35 }),
    ],
    settings: {
      ...NO_LOWS,
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.4, kParamOctave: -2 },
    },
    effects: [crush(5, 40), ...LOUD, clear(5, 2)],
    modulations: [
      [velocity, "Oscillator 2", "kParamVolume", 25],
      [macro + 1, "FXDistortion 0", "kParamDrive", 35],
    ],
    macros: ["Smaller", "Crush"],
  }),
  dariacore("Trampoline Lawsuit", ["Drums", "Bass", "Gated"], 0.56, {
    voices: [
      [SQUARE, 0.75, -1],
      [SAW, 0.65, 0, 5, 0.14],
      [SINE, 0.7, -1],
    ],
    global: { kParamMonoToggle: true },
    sub: 0.95,
    filter: [0.5, 15, 60],
    gate: { curve: hits(1, 0.5, 1, 1, 0, 1, 0.6, 1), rate: 1 / 2 },
    settings: { "LFO 1": { kParamRate: bars(1 / 4) } },
    curves: { 1: line([0, 1], [0.35, 0], [1, 0]) },
    effects: [dirt("kSoftSat", 50, 80), squash(50), tone(4, 0)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 12 * SEMITONE],
      [lfo + 1, "Oscillator 2", "kParamCoarsePit", 12 * SEMITONE],
      [modWheel, "LFO 5", "kParamRate", 9],
    ],
  }),
];

const club = style("Deconstructed club", 135);
const LOW_HIT: Recipe["settings"] = {
  "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: -2 },
  "Env 2": { kParamAttack: 0.0005, kParamDecay: 0.35, kParamSustain: 0, kParamRelease: 0.08 },
};
const LOW_MOVES: NonNullable<Recipe["modulations"]> = [
  [env + 2, "Oscillator 4", "kParamVolume", 95],
  [env + 2, "Oscillator 4", "kParamCoarsePit", 18],
];

export const MORE_DECONSTRUCTED: Recipe[] = [
  scene({
    name: "Marble Statue Falls",
    tags: ["Deconstructed club", "Impact", "Metal", "Hit"],
    volume: 0.64,
    release: 0.12,
    size: -12,
    takes: [
      { wave: BIG_KICK, volume: 0.85, pitch: 5, follow: 0.35 },
      thin({ wave: OTHER_DRAWER, volume: 0.6, pitch: -3, wild: 3, follow: 0.35 }),
      thin({ wave: PLATE_HIT, volume: 0.5, pitch: -5, wild: 2, follow: 0.35 }),
    ],
    settings: { ...LOW_HIT, ...NO_LOWS },
    effects: [dirt("kHardClip", 45, 70), squash(30), clear(5, -3), room(0, 40, "kPlate")],
    modulations: [
      ...LOW_MOVES,
      [macro + 1, "FXReverb 3", "kParamWet", 40],
      [macro + 2, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Bigger", "Room", "Dirt"],
  }),
  club("Swan Lake in Latex", ["Strings", "Gated", "Dramatic"], 0.48, {
    voices: [
      [SAW, 0.8, 0, 7, 0.14],
      [SAW, 0.6, 1, 5, 0.12],
      [SAW, 0.6, -1, 4, 0.1],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.58, 10, 40],
    gate: { curve: steps(1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0), rate: 2 },
    shape: [0.004, 0.5, 0.9, 0.03],
    effects: [dirt("kTube", 40, 70), squash(55), tone(4, 1)],
    modulations: [[modWheel, "LFO 5", "kParamRate", 9]],
  }),
  club("Hydra of Mirrors", ["Bass", "Metallic", "Glitch", "Mono"], 0.48, {
    voices: [
      [HOLLOW, 0.8, -1, 2, 0.05],
      [SAW, 0.65, -1, 4, 0.14],
      [THIN_PULSE, 0.5, 0, 2, 0.08],
    ],
    warps: [["kFM_OSC2", 0.25]],
    tune: [0, 0, 6],
    sub: 0.95,
    type: "Combs",
    filter: [0.5, 60, 50],
    wobble: {
      rate: 1,
      curve: steps(0.9, 0.2, 0.6, 0.6, 0.1, 0.8, 0.3, 1),
      amount: 45,
      isFree: false,
    },
    effects: [dirt("kDiode2", 50, 80), squash(55), tone(4, 0)],
    modulations: [
      [lfo, "WTOsc 0", "kParamWarp", 30],
      [modWheel, "LFO 0", "kParamRate", 9],
    ],
  }),
  scene({
    name: "Cutlery Vogue",
    tags: ["Deconstructed club", "Percussion", "Metal", "Arp", "Hold one key", "135 BPM"],
    volume: 0.59,
    global: STACCATO,
    release: 0.04,
    size: -12,
    takes: [
      thin({ wave: FORK_HIT, volume: 0, wild: 5, follow: 0.35 }),
      thin({ wave: SKY_SNARE, volume: 0, pitch: 3, follow: 0.35 }),
      { wave: SKY_KICK, volume: 0.75, pitch: 5, follow: 0.35 },
    ],
    settings: { ...NO_LOWS, "ArpClip 0": SIXTEENTHS },
    effects: [dirt("kTube", 45, 70), squash(30), clear(5, 1)],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 75],
      [alternate2, "Oscillator 1", "kParamVolume", 65],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Bigger", "Dirt"],
    pattern: riff("0! . 0 . . 0!x3 . . 0! . 0x2 . 0! . . 5"),
    variations: [
      riff("0! . . . 0!x6 . . . 0! . 0 7!x3 . . 0! 0"),
      riff("0!x2 . 0 . 0! . . 12!x3 . 0! . . 0x8 . ."),
    ],
  }),
  club("Perfume and Gasoline", ["Pad", "Vocal", "Cold"], 0.48, {
    voices: [
      [VOCAL, 0.75, 0, 5, 0.12],
      [SINE, 0.7, 0, 3, 0.05],
      [THIN_PULSE, 0.35, -1, 4, 0.1],
    ],
    warps: [
      ["kOff", 0],
      ["kFM_OSC", 0.06],
    ],
    isPoly: true,
    sub: 0.5,
    type: "FormantONE",
    filter: [0.4, 20, 30],
    wobble: { rate: 0.2, amount: 30, isFree: true },
    shape: [0.03, 1, 0.9, 0.12],
    effects: [
      dirt("kTapeSat", 35, 65),
      ["FXFlanger", { kParamRate: 0.12, kParamWet: 40, kParamFeedback: 55 }],
      squash(35),
      tone(4, 0),
    ],
  }),
  club("Emergency Exit Horn", ["Brass", "Stab", "Alarm"], 0.43, {
    voices: [
      [SAW, 0.8, -1, 4, 0.12],
      [SAW, 0.7, 0, 5, 0.16],
      [DRIVEN, 0.5, 0],
    ],
    tune: [0, 1, 6],
    global: { kParamMonoToggle: true },
    sub: 0.75,
    filter: [0.5, 15, 65],
    pluck: [30, 0.2],
    shape: [0.0005, 0.5, 0.75, 0.03],
    drop: -5,
    effects: [dirt("kHardClip", 50, 75), squash(55), tone(4, 0)],
  }),
  scene({
    name: "Latex Glove Percussion",
    tags: ["Deconstructed club", "Percussion", "Rubber", "Weird"],
    volume: 0.69,
    global: STACCATO,
    release: 0.05,
    size: -12,
    takes: [
      thin({ wave: LATEX_CHIRP, volume: 0.7, wild: 9, follow: 0.35 }),
      { wave: BIG_KICK, volume: 0.75, pitch: 5, follow: 0.35 },
      thin({ wave: BUBBLE_POP, volume: 0.6, wild: 7, follow: 0.35 }),
    ],
    settings: NO_LOWS,
    effects: [dirt("kSoftSat", 50, 75), squash(25), clear(5, 2)],
    modulations: [
      [velocity, "Oscillator 0", "kParamVolume", 25],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Bigger", "Dirt"],
  }),
  club("Half Loaded Texture", ["Lead", "Broken", "Glitch"], 0.48, {
    voices: [
      [SQUARE, 0.75, 0, 2, 0.05],
      [SAW, 0.65, 0, 5, 0.15],
      [SAW, 0.6, -1, 2, 0.07],
    ],
    sub: 0.75,
    filter: [0.5, 20, 60],
    pluck: [32, 0.07],
    shape: [0.0005, 0.2, 0.5, 0.02],
    effects: [crush(7, 45), dirt("kDiode1", 45, 75), squash(50), tone(4, -1)],
    modulations: [[random2, "FXDistortion 0", "kParamDrive", 25]],
    riffs: [
      "0! . . 0x5 . . . 6! . 0 . . 11!x7 . . .",
      "0! 1 . . . . 0!x3 . 13! . . 0x9 . . 6! 5",
      "12!x2 . . 0! . . . 7!x5 . 0! . . . -1x3 .",
    ],
  }),
];

const hexd = style("Hexd", 160);

export const MORE_HEXD: Recipe[] = [
  hexd("Lost Desktop Wallpaper", ["Pad", "Bitcrushed", "Dreamy"], 0.48, {
    voices: [
      [TRIANGLE, 0.8, 0, 3, 0.06],
      [SAW, 0.6, 0, 6, 0.16],
      [SAW, 0.55, -1, 4, 0.1],
    ],
    isPoly: true,
    sub: 0.45,
    type: "MgL24",
    filter: [0.5, 15, 25],
    wobble: { rate: 0.12, amount: 20, isFree: true },
    shape: [0.06, 1, 0.9, 0.2],
    effects: [
      crush(13, 75),
      ["FXPhaser", { kParamRate: 0.18, kParamWet: 45 }],
      squash(30),
      tone(5, -2),
    ],
  }),
  hexd("Corrupted Save File", ["Arp", "Glitch", "Chiptune"], 0.53, {
    voices: [
      [SQUARE, 0.75, 0],
      [THIN_PULSE, 0.55, 1],
      [SAW, 0.6, -1, 3, 0.09],
    ],
    global: { kParamPolyCount: 8 },
    sub: 0.5,
    filter: [0.52, 15, 35],
    pluck: [32, 0.08],
    shape: [0.0005, 0.18, 0.3, 0.03],
    effects: [crush(15, 80), dirt("kSoftSat", 40, 70), squash(35), tone(5, -3)],
    modulations: [[random1, "FXDistortion 0", "kParamDrive", 14]],
    chords: ["0! 2 4 1 3 5! 2 4 0x2 3 5 2x3 4 6! 1", "5! 3 1 5 3 1 4! 2 0 4 2 0 6!x4 5x4 3 1"],
  }),
  hexd("Emo Ringtone", ["Lead", "Sad", "Supersaw", "Mono"], 0.62, {
    voices: [
      [SAW, 0.8, 0, 7, 0.16],
      [SQUARE, 0.55, 0],
      [SAW, 0.6, -1, 3, 0.08],
    ],
    global: slide(0.04),
    sub: 0.6,
    filter: [0.58, 10, 35],
    pluck: [25, 0.2],
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 5.6, kParamDelay: 0.15 } },
    effects: [crush(11, 75), dirt("kTapeSat", 40, 70), squash(40), tone(5, -3)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamFine", 20],
      [lfo + 1, "Oscillator 1", "kParamFine", 20],
    ],
  }),
  hexd("Torrent at Ninety Nine Percent", ["Chords", "Gated", "Trance"], 0.51, {
    voices: [
      [SAW, 0.8, 0, 7, 0.18],
      [SAW, 0.6, -1, 5, 0.12],
      [PULSE, 0.45, 1, 3, 0.09],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.55, 12, 35],
    gate: { curve: steps(1, 0.2, 1, 0, 1, 1, 0, 1, 0, 1, 0.2, 1, 1, 0, 1, 0), rate: 1 },
    effects: [crush(14, 75), dirt("kSoftSat", 45, 70), squash(45), tone(5, -3)],
    modulations: [
      [lfo + 5, "FXDistortion 0", "kParamDrive", 10],
      [modWheel, "LFO 5", "kParamRate", 9],
    ],
  }),
  hexd("Pixelated Heartbreak", ["Keys", "Bitcrushed", "Soft"], 0.46, {
    voices: [
      [SINE, 0.9, 0, 2, 0.03],
      [SINE, 0, 1],
      [SQUARE, 0.35, -1],
    ],
    warps: [["kFM_OSC", 0.05]],
    isPoly: true,
    sub: 0.35,
    filter: [0.6, 5, 30],
    shape: [0.0005, 1, 0.15, 0.15],
    effects: [crush(10, 75), dirt("kSoftSat", 30, 60), squash(25), tone(5, -2)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 20],
      [velocity, "WTOsc 0", "kParamWarp", 12],
    ],
  }),
  scene({
    name: "Voicemail From Space",
    tags: ["Hexd", "Vocals", "Bitcrushed", "Hazy", "Glide", "Mono"],
    volume: 0.67,
    global: slide(0.05),
    release: 0.08,
    size: 7,
    takes: [
      { wave: HELD_OO, volume: 0.75, pitch: 0 },
      { wave: HELD_EE, volume: 0, pitch: 0 },
    ],
    settings: {
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.45,
        kParamOctave: -1,
        kParamUnison: 5,
        kParamDetune: 0.13,
      },
      "WTOsc 2": { kParamTablePos: SAW },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.45, kParamOctave: -2 },
    },
    effects: [crush(13, 80), dirt("kSoftSat", 35, 65), squash(40), tone(4, -3)],
    modulations: [
      [modWheel, "Oscillator 1", "kParamVolume", 85],
      [modWheel, "Oscillator 0", "kParamVolume", -60],
      [macro + 1, "FXDistortion 0", "kParamDrive", 30],
    ],
    macros: ["Smaller", "Crush"],
  }),
  hexd("Blue Screen Bass", ["Bass", "Growl", "Bitcrushed", "Mono"], 0.55, {
    voices: [
      [SAW, 0.8, -1, 3, 0.1],
      [SQUARE, 0.65, -1],
      [VOCAL, 0.5, 0, 2, 0.05],
    ],
    sub: 0.95,
    type: "FormantTWO",
    filter: [0.2, 35, 55],
    wobble: {
      rate: 1 / 4,
      curve: steps(0.1, 0.9, 0.4, 0.7, 0.2, 1, 0.5, 0.3),
      amount: 50,
      isFree: false,
    },
    effects: [crush(16, 70), dirt("kHardClip", 45, 75), squash(45), tone(4, -3)],
    modulations: [[modWheel, "LFO 0", "kParamRate", 9]],
  }),
  moving({
    name: "Haunted Flip Phone",
    tags: ["Hexd", "Bell", "Bitcrushed", "Arp", "Hold a chord", "160 BPM"],
    volume: 0.62,
    global: { kParamPolyCount: 10 },
    layers: [
      { wave: ARCADE_BELL, seconds: 0.5, octave: 0, volume: 0.7 },
      { wave: GATED_ROBOT, seconds: 0.6, octave: -1, volume: 0.5, repeats: bars(1 / 4) },
    ],
    settings: {
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.4, kParamOctave: -1 },
      "WTOsc 2": { kParamTablePos: SAW },
      "ArpClip 0": { ...SIXTEENTHS, kParamGate: 70 },
    },
    sub: 0.4,
    decay: 0.35,
    release: 0.05,
    effects: [crush(12, 80), dirt("kSoftSat", 35, 65), squash(35), tone(5, -3)],
    modulations: [
      [random1, "Oscillator 0", "kParamVolume", 20],
      [macro, "Oscillator 1", "kParamVolume", 40],
      [macro + 1, "FXDistortion 0", "kParamDrive", 30],
    ],
    macros: ["Robot", "Crush"],
    pattern: keys("0! . 2 . 4! 3 . 1 . 5! . 3 2 . 4x2 ."),
    variations: [
      keys("4! 4 . 3 . 2 0! . 5 5 . 4 . 3 1! ."),
      keys("0!x3 . 2 . 3!x3 . 1 . 5! 4 2x2 0"),
    ],
  }),
];
