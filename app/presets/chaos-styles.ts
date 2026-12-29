import { SOURCES } from "#synth/patch.ts";

import { ARCADE_BELL, CHIP } from "./arcadia-waves.ts";
import { GROWL_BASS, THICK_KICK } from "./bounce-waves.ts";
import { DROPPED, GLASS_HIT, GLASSES_MEET } from "./foley-waves.ts";
import { METAL_BASS, PIPE_DROP, PLATE_HIT, SQUEAK_WOO } from "./hyper-waves.ts";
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
import { SYLLABLES } from "./voice-waves.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, random2, velocity } = SOURCES;

const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 85 };
const LOUD: Effect[] = [squash(45), dirt("kSoftSat", 35, 70)];
const crush = (drive: number, wet: number): Effect => dirt("kDownsample", drive, wet);

const dariacore = style("Dariacore", 175);

export const DARIACORE: Recipe[] = [
  scene({
    name: "Channel Zapping",
    tags: ["Dariacore", "Vocals", "Chop", "Glitch", "Arp", "Hold one key", "175 BPM"],
    volume: 0.73,
    global: STACCATO,
    release: 0.02,
    size: 12,
    takes: [
      thin({ wave: SYLLABLES.pow, volume: 0, pitch: 12 }),
      thin({ wave: SYLLABLES.hey, volume: 0, pitch: 12 }),
      thin({ wave: SQUEAK_WOO, volume: 0.3, pitch: 7 }),
    ],
    settings: {
      ...NO_LOWS,
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.4, kParamOctave: -2 },
      "ArpClip 0": SIXTEENTHS,
    },
    effects: [crush(6, 40), ...LOUD, clear(5, 2)],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 85],
      [alternate2, "Oscillator 1", "kParamVolume", 85],
      [random1, "Oscillator 2", "kParamVolume", 30],
      [macro + 1, "FXDistortion 0", "kParamDrive", 30],
    ],
    macros: ["Smaller", "Crush"],
    pattern: riff("0!x3 0 7 . 12!x2 7 0 5x4 3 . 10! 7x3 0 12x6 ."),
    variations: [
      riff("0! 0x2 . 3 0! 0x2 . 5 0! 0x4 7x4 10x4 12! . 15x3 19x6"),
      riff("12! 7 3 0 10!x2 7 3 0 8!x3 7 3 0 7!x4 5x4 3x4 0x8"),
    ],
  }),
  dariacore("Mall Goth Mixtape", ["Chords", "Supersaw", "Chopped"], 0.5, {
    voices: [
      [SAW, 0.8, 0, 7, 0.17],
      [SAW, 0.65, -1, 5, 0.12],
      [SQUARE, 0.4, 1],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.65, 10, 35],
    gate: { curve: steps(1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0.5, 1), rate: 1 },
    effects: [dirt("kSoftSat", 40, 70), squash(55), tone(4, 2)],
    modulations: [[modWheel, "LFO 5", "kParamRate", 9]],
  }),
  moving({
    name: "Cartoon Marathon Bass",
    tags: ["Dariacore", "Bass", "Growl", "Bouncy", "Arp", "Hold one key", "175 BPM"],
    volume: 0.6,
    global: STACCATO,
    sub: 0.9,
    layers: [
      { wave: GROWL_BASS, seconds: 0.15, volume: 0.75 },
      { wave: CHIP, seconds: 0.5, octave: 0, volume: 0 },
      { wave: METAL_BASS, seconds: 0.2, volume: 0 },
    ],
    settings: { "ArpClip 0": SIXTEENTHS },
    decay: 0.25,
    sustain: 0.4,
    release: 0.02,
    drop: [17, 0.03],
    effects: [dirt("kOverdrive", 45, 70), squash(50), tone(4, 0), TIGHT],
    modulations: [
      [random1, "Oscillator 1", "kParamVolume", 60],
      [random2, "Oscillator 2", "kParamVolume", 70],
      [macro, "LFO 0", "kParamRate", 10],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Faster", "Dirt"],
    pattern: riff("0! . 0x3 12 0! 7 . 0x4 3! . 15x2 3 5! 17x3 7x6 ."),
    variations: [
      riff("0!x2 12 0x2 12 0!x2 10 0x2 7 8!x2 20 8x3 7! 19 7x4"),
      riff("0! _ 24x3 . 0! _ 19x3 . -4! _ 20x4 . -2! 22x2 10x4 22x8"),
    ],
  }),
  dariacore("Ringtone From Hell", ["Lead", "Chiptune", "Fast"], 0.6, {
    voices: [
      [SQUARE, 0.8, 0],
      [THIN_PULSE, 0.6, 1],
      [SQUARE, 0.55, -1],
    ],
    sub: 0.7,
    filter: [0.75, 5, 40],
    pluck: [20, 0.05],
    shape: [0.0005, 0.12, 0.4, 0.02],
    effects: [dirt("kDownsample", 8, 50), dirt("kSoftSat", 40, 70), squash(35), tone(5, -2)],
    step: 1 / 32,
    riffs: [
      "0! 12 7 12 0! 12 7 12 3! 15 10 15 3! 15 10 15 8! 20 15 20 8! 20 15 20 7! 19 14 19 7! 5 3 2",
      "0! 3 7 12 15 12 7 3 0! 3 8 12 15 12 8 3 -2! 2 5 10 14 10 5 2 -1! 2 7 11 14 19 23 26",
    ],
  }),
  dariacore("Sugar Rush Breakbeat", ["Drums", "Bass", "Sequence"], 0.61, {
    voices: [
      [SQUARE, 0.55, 0],
      [SAW, 0.6, -1, 3, 0.08],
      [SAW, 0.5, 1, 5, 0.18],
    ],
    sub: 1,
    kick: { duck: true, seconds: 0.03 },
    filter: [0.6, 15, 50],
    pluck: [30, 0.08],
    shape: [0.0005, 0.3, 0.7, 0.02],
    noise: { amount: 30 },
    effects: [dirt("kSoftSat", 45, 75), squash(45), tone(3, 1)],
    riffs: [
      "0! _ 0 _ 12! . 0x2 _ 0 0! _ . 12! _ 7x4 .",
      "0! 0 . 12! . 0 3! _ 0! . 5x3 _ 12!x2 _ 10x4 7x4",
    ],
  }),
  scene({
    name: "Remote Control Tantrum",
    tags: ["Dariacore", "Glitch", "Toy", "Percussion"],
    volume: 0.65,
    global: STACCATO,
    release: 0.05,
    size: 12,
    takes: [
      { wave: THICK_KICK, volume: 0.75, pitch: 5, follow: 0.35 },
      thin({ wave: SYLLABLES.yeah, volume: 0.65, pitch: 5, wild: 7, follow: 0.35 }),
      thin({ wave: PIPE_DROP, volume: 0.4, wild: 12, follow: 0.35 }),
    ],
    settings: NO_LOWS,
    effects: [crush(5, 35), ...LOUD, clear(5, 2)],
    modulations: [
      [velocity, "Oscillator 2", "kParamVolume", 25],
      [macro + 1, "FXDistortion 0", "kParamDrive", 35],
    ],
    macros: ["Smaller", "Crush"],
  }),
  dariacore("Nightcore Sleepover", ["Lead", "Supersaw", "Fast"], 0.5, {
    voices: [
      [SAW, 0.8, 1, 7, 0.15],
      [SAW, 0.7, 0, 5, 0.13],
      [SAW, 0.5, -1, 3, 0.08],
    ],
    global: { kParamPolyCount: 8 },
    sub: 0.5,
    filter: [0.6, 10, 35],
    pluck: [30, 0.1],
    shape: [0.0005, 0.25, 0.6, 0.03],
    effects: [dirt("kSoftSat", 40, 70), squash(50), tone(4, 1)],
    chords: [
      "0+2+4! . 0 2 4x2 . 1+3+5! . 3 5 1x2 . 2+4+6! 5x3 4x3 .",
      "0+1+2+3! 0+1+2+3 . 5 4 . 0+1+2+3! . 6x2 5x2 0+1+2+3! . 4 3 2 1",
    ],
  }),
  moving({
    name: "Sitcom Laser Bells",
    tags: ["Dariacore", "Bell", "Chiptune", "Bright"],
    volume: 0.61,
    global: { kParamPolyCount: 10 },
    layers: [
      { wave: ARCADE_BELL, seconds: 0.3, octave: 0, volume: 0.65 },
      { wave: CHIP, seconds: 0.5, octave: -1, volume: 0.55 },
    ],
    settings: {
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -1 },
      "WTOsc 2": { kParamTablePos: SAW },
    },
    sub: 0.5,
    decay: 0.35,
    sustain: 0.1,
    release: 0.05,
    drop: [24, 0.02],
    effects: [dirt("kSoftSat", 40, 70), crush(4, 40), squash(40), tone(4, -1)],
    modulations: [
      [macro, "Env 3", "kParamDecay", 15],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Laser", "Dirt"],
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

export const DECONSTRUCTED: Recipe[] = [
  scene({
    name: "Chandelier Collapse",
    tags: ["Deconstructed club", "Glass", "Metal", "Hit"],
    volume: 0.67,
    release: 0.12,
    size: -12,
    takes: [
      thin({ wave: GLASSES_MEET, volume: 0.7, wild: 3, follow: 0.35 }),
      thin({ wave: DROPPED, volume: 0.6, wild: 3, follow: 0.35 }),
      thin({ wave: PLATE_HIT, volume: 0.5, follow: 0.35 }),
    ],
    settings: { ...LOW_HIT, ...NO_LOWS },
    effects: [dirt("kTube", 40, 65), squash(25), clear(4, -3), room(0, 40, "kPlate")],
    modulations: [
      ...LOW_MOVES,
      [macro + 1, "FXReverb 3", "kParamWet", 40],
      [macro + 2, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Bigger", "Room", "Dirt"],
  }),
  scene({
    name: "Mirror Punch",
    tags: ["Deconstructed club", "Glass", "Kick", "Drums"],
    volume: 0.68,
    global: STACCATO,
    release: 0.05,
    size: -12,
    takes: [
      { wave: THICK_KICK, volume: 0.9, pitch: 5, follow: 0.35 },
      thin({ wave: GLASS_HIT, volume: 0.6, wild: 4, follow: 0.35 }),
      thin({ wave: PIPE_DROP, volume: 0.4, pitch: -5, follow: 0.35 }),
    ],
    settings: NO_LOWS,
    effects: [dirt("kHardClip", 40, 65), squash(25), clear(5, 1)],
    modulations: [
      [velocity, "Oscillator 1", "kParamVolume", 25],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Bigger", "Dirt"],
  }),
  club("Sudden Silence", ["Bass", "Gated", "Stab"], 0.5, {
    voices: [
      [DRIVEN, 0.8, -1, 2, 0.06],
      [SAW, 0.7, -1, 5, 0.14],
      [THIN_PULSE, 0.5, 0, 3, 0.1],
    ],
    global: { kParamMonoToggle: true },
    sub: 0.6,
    filter: [0.6, 15, 70],
    gate: { curve: steps(1, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 0, 0), rate: 1 },
    effects: [dirt("kHardClip", 45, 75), squash(50), tone(4, 0)],
    modulations: [[modWheel, "LFO 5", "kParamRate", 9]],
  }),
  moving({
    name: "Titanium Ballroom",
    tags: ["Deconstructed club", "Bass", "Metal", "Mono"],
    volume: 0.58,
    sub: 0.95,
    layers: [
      { wave: METAL_BASS, seconds: 0.25, volume: 0.75 },
      { wave: METAL_BASS, seconds: 0.4, octave: 0, volume: 0.5, settings: { kParamCoarsePit: 6 } },
      { wave: GROWL_BASS, seconds: 0.5, volume: 0.6 },
    ],
    decay: 0.45,
    sustain: 0.2,
    release: 0.04,
    drop: [24, 0.03],
    effects: [dirt("kDiode2", 50, 75), squash(50), tone(4, -1), TIGHT],
    modulations: [
      [macro, "Oscillator 1", "kParamCoarsePit", 10],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
      [velocity, "Oscillator 1", "kParamVolume", 25],
    ],
    macros: ["Bend", "Dirt"],
  }),
  scene({
    name: "Runway Gunfight",
    tags: ["Deconstructed club", "Percussion", "Metal", "Arp", "Hold one key", "135 BPM"],
    volume: 0.58,
    global: STACCATO,
    release: 0.03,
    size: -12,
    takes: [
      thin({ wave: PLATE_HIT, volume: 0, follow: 0.35 }),
      thin({ wave: GLASS_HIT, volume: 0, follow: 0.35 }),
      { wave: THICK_KICK, volume: 0.75, pitch: 5, follow: 0.35 },
    ],
    settings: { ...NO_LOWS, "ArpClip 0": SIXTEENTHS },
    effects: [dirt("kDiode1", 45, 70), squash(30), clear(5, 1)],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 80],
      [alternate2, "Oscillator 1", "kParamVolume", 65],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Bigger", "Dirt"],
    pattern: riff("0! . . 0x4 . . 0! . . . 7x3 . 0! . 3x6 ."),
    variations: [
      riff("0!x2 . . . . 12x8 0! . . 0!x3 . . . 5x4 0! ."),
      riff("0! . 0 . . 0! . 6x5 . . . . 0! 0x2 0x4 0x8"),
    ],
  }),
  club("Cathedral of Knives", ["Chords", "Choir", "Metallic", "Dark"], 0.48, {
    voices: [
      [VOCAL, 0.75, 0, 5, 0.13],
      [THIN_PULSE, 0.5, 0, 4, 0.12],
      [SAW, 0.6, -1, 4, 0.1],
    ],
    warps: [
      ["kOff", 0],
      ["kRM_OSC", 0.4],
    ],
    isPoly: true,
    sub: 0.55,
    type: "FlangeHL6P",
    filter: [0.5, 45, 40],
    wobble: { rate: 0.2, amount: 30, isFree: true },
    shape: [0.01, 0.8, 0.85, 0.12],
    effects: [dirt("kSoftSat", 35, 65), squash(45), tone(4, 0), room(8, 50)],
    modulations: [[macro + 2, "FXReverb 3", "kParamWet", 40]],
    macros: ["Open", "Dirt", "Room"],
  }),
  club("Alarm at the Gallery", ["Lead", "Siren", "Stab"], 0.5, {
    voices: [
      [SQUARE, 0.75, 0, 2, 0.05],
      [SAW, 0.7, 0, 5, 0.14],
      [SQUARE, 0.5, -1],
    ],
    tune: [0, 1, 0],
    sub: 0.7,
    filter: [0.6, 20, 55],
    pluck: [25, 0.08],
    shape: [0.0005, 0.2, 0.6, 0.02],
    effects: [dirt("kDiode2", 45, 70), squash(45), tone(4, 0)],
    riffs: [
      "0! _ . . . 6! _ . . . . 0!x3 . . 11! .",
      "0!x4 . . . . 6!x4 . . . 13! _ . . 0! .",
      "0! 6 . 0! 6 . . . . 0! . . 12x8 . . .",
    ],
  }),
  club("Hydraulic Gasp", ["Bass", "Breath", "Weird", "Mono"], 0.55, {
    voices: [
      [HOLLOW, 0.8, -1, 2, 0.06],
      [VOCAL, 0.65, -1],
      [SINE, 0.5, 0],
    ],
    warps: [["kFM_NOISE", 0.05]],
    sub: 0.95,
    type: "FormantTWO",
    filter: [0.25, 40, 50],
    pluck: [55, 0.25],
    shape: [0.0005, 0.6, 0.35, 0.05],
    drop: 17,
    noise: { amount: 35 },
    effects: [dirt("kTube", 45, 70), squash(55), tone(4, 0)],
    modulations: [[modWheel, "WTOsc 0", "kParamWarp", 35]],
  }),
];

const hexd = style("Hexd", 160);

export const HEXD: Recipe[] = [
  hexd("Corrupted Angel", ["Chords", "Bitcrushed", "Trance"], 0.5, {
    voices: [
      [SAW, 0.8, 0, 7, 0.17],
      [SAW, 0.6, -1, 4, 0.1],
      [VOCAL, 0.45, 0, 3, 0.08],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.55, 10, 30],
    effects: [crush(16, 75), dirt("kTapeSat", 40, 70), squash(35), tone(5, -3)],
  }),
  hexd("Dial Up Heaven", ["Pad", "Bitcrushed", "Haze"], 0.52, {
    voices: [
      [HOLLOW, 0.7, 0, 5, 0.14],
      [SAW, 0.6, -1, 5, 0.14],
      [VOCAL, 0.5, 0, 4, 0.12],
    ],
    isPoly: true,
    sub: 0.45,
    filter: [0.45, 10, 30],
    wobble: { rate: 0.18, amount: 22, isFree: true },
    shape: [0.08, 1, 0.9, 0.25],
    settings: { "LFO 1": { kParamBeatSync: false, kParamRate: 0.13 } },
    effects: [crush(14, 80), ["FXChorus", { kParamWet: 40 }], squash(30), tone(5, -3)],
    modulations: [[lfo + 1, "FXDistortion 0", "kParamDrive", 14]],
  }),
  hexd("Sixty Four Kilobits", ["Bass", "Bitcrushed", "808", "Mono"], 0.47, {
    voices: [
      [SINE, 1, -1],
      [SQUARE, 0.4, -1],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.08 },
    filter: [0.6, 10, 80],
    shape: [0.0005, 1, 0.45, 0.06],
    drop: 24,
    effects: [crush(18, 70), dirt("kHardClip", 45, 75), tone(4, -4)],
  }),
  hexd("Pixel Dust Lead", ["Lead", "Bitcrushed", "Sad", "Mono"], 0.65, {
    voices: [
      [SQUARE, 0.75, 0, 2, 0.05],
      [SAW, 0.6, 0, 5, 0.13],
      [TRIANGLE, 0.6, -1],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.05 },
    sub: 0.55,
    filter: [0.62, 10, 30],
    pluck: [20, 0.2],
    effects: [crush(13, 80), dirt("kSoftSat", 35, 65), squash(30), tone(5, -3)],
  }),
  hexd("Shareware Trance", ["Trance", "Bitcrushed", "Supersaw"], 0.6, {
    voices: [
      [SAW, 0.8, 0, 7, 0.15],
      [SAW, 0.6, 1, 5, 0.12],
      [PULSE, 0.55, -1],
    ],
    sub: 0.7,
    filter: [0.52, 12, 30],
    pluck: [32, 0.12],
    shape: [0.0005, 0.25, 0.5, 0.03],
    effects: [crush(12, 75), dirt("kSoftSat", 40, 70), squash(35), tone(4, -3)],
    riffs: [
      "0! 12 7 0 12! 7 0 12 3! 15 10 3 -2! 10 5 -2",
      "0! . 12 . 0 12! . 14 15! . 12 . 10 7! . 3",
    ],
  }),
  scene({
    name: "Autotune Ghost",
    tags: ["Hexd", "Vocals", "Chop", "Bitcrushed", "Arp", "Hold one key", "160 BPM"],
    volume: 0.75,
    global: STACCATO,
    release: 0.05,
    size: 7,
    takes: [
      thin({ wave: SYLLABLES.you, volume: 0, pitch: 12 }),
      thin({ wave: SYLLABLES.go, volume: 0, pitch: 12 }),
    ],
    settings: {
      ...NO_LOWS,
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.4,
        kParamOctave: -1,
        kParamUnison: 5,
        kParamDetune: 0.14,
      },
      "WTOsc 2": { kParamTablePos: SAW },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.4, kParamOctave: -2 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 95 },
    },
    effects: [crush(12, 80), dirt("kSoftSat", 35, 65), squash(25), clear(4, 0)],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 90],
      [alternate2, "Oscillator 1", "kParamVolume", 90],
      [macro + 1, "FXDistortion 0", "kParamDrive", 35],
    ],
    macros: ["Smaller", "Crush"],
    pattern: riff("0! _ _ 3 _ 7! _ _ 5 _ 3! _ 2x2 _ 0 _"),
    variations: [
      riff("7! _ 8 7 _ 3! _ _ 2 _ 3! _ 5x4 _ 7 _"),
      riff("0!x4 _ 0 _ 10! _ 8 _ 7!x4 _ 3 _ 2 0"),
    ],
  }),
  moving({
    name: "Broken Tamagotchi",
    tags: ["Hexd", "Arp", "Hold a chord", "Bitcrushed", "Chiptune", "160 BPM"],
    volume: 0.67,
    global: { kParamPolyCount: 10 },
    layers: [
      { wave: CHIP, seconds: 1, octave: 0, volume: 0.6 },
      { wave: ARCADE_BELL, seconds: 0.4, octave: 0, volume: 0.45 },
    ],
    settings: {
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.45, kParamOctave: -1 },
      "WTOsc 2": { kParamTablePos: SAW },
      "ArpClip 0": { ...SIXTEENTHS, kParamGate: 70 },
      "LFO 5": { kParamRate: bars(1) },
    },
    curves: { 5: steps(0.2, 0.2, 0.6, 0.2, 0.2, 1, 0.2, 0.4) },
    sub: 0.45,
    decay: 0.3,
    sustain: 0.1,
    release: 0.04,
    effects: [crush(6, 85), dirt("kSoftSat", 35, 65), squash(35), tone(4, -2)],
    modulations: [
      [lfo + 5, "FXDistortion 0", "kParamDrive", 18],
      [macro, "FXDistortion 0", "kParamDrive", 35],
      [macro + 1, "FXDistortion 1", "kParamDrive", 40],
    ],
    macros: ["Crush", "Dirt"],
    pattern: keys("0! 3 1 4 2! 5 3x2 6 0! 4 2 5 1! 3x3 6 4"),
    variations: [
      keys("5! 4 3 2 1 0 . 2x4 6! 5 4 3 2 1 . 3x4"),
      keys("0! . 0x3 . 3! . 2 4 . 4x3 . 5! . 1"),
    ],
  }),
  hexd("Melting Hard Drive", ["Bass", "Glitch", "Bitcrushed", "Mono"], 0.59, {
    voices: [
      [SAW, 0.75, -1, 4, 0.12],
      [DRIVEN, 0.65, -1],
      [HOLLOW, 0.45, 0, 2, 0.07],
    ],
    sub: 0.75,
    filter: [0.5, 25, 60],
    wobble: { rate: 1 / 2, curve: hits(1, 0.4, 0.8, 0.2, 1, 0.6), amount: 35, isFree: false },
    settings: { "LFO 1": { kParamRate: bars(1) } },
    curves: { 1: line([0, 0], [0.4, 0.2], [0.5, 1], [0.6, 0.1], [0.85, 0.7], [1, 0]) },
    effects: [crush(10, 80), dirt("kDiode1", 45, 70), squash(45), tone(4, -2)],
    modulations: [[lfo + 1, "FXDistortion 0", "kParamDrive", 30]],
  }),
];
