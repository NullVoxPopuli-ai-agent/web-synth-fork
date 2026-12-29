import { SOURCES } from "#synth/patch.ts";

import { CHIP, GLASS_KEYS, PLUSH_KEYS, SKY_LEAD } from "./arcadia-waves.ts";
import { RUBBER_BASS } from "./bounce-waves.ts";
import { BUBBLE_POP, GLITTER, MOUTH_POP, SQUEAK_EE, SUGAR } from "./hyper-waves.ts";
import {
  clear,
  dirt,
  type Effect,
  type Modulations,
  moving,
  room,
  squash,
  wide,
} from "./moving.ts";
import { STACCATO, TIGHT, tone } from "./phat.ts";
import {
  bars,
  HOLLOW,
  keys,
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
import { NO_LOWS, scene, thin } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, random2, velocity } = SOURCES;

const POLY = { kParamPolyCount: 10 };
const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 75 };
const AIRY = ["Open", "Dirt", "Room"];
const HALL: Effect = room(0, 45);
const CHORUS: Effect = ["FXChorus", { kParamWet: 35 }];
const air = (slot: number): Modulations[number] => [macro + 2, `FXReverb ${slot}`, "kParamWet", 40];
const slide = (seconds: number) => ({
  kParamMonoToggle: true,
  kParamLegato: true,
  kParamPortamentoTime: seconds,
});
const vibrato = (rate: number) => ({
  "LFO 1": { kParamBeatSync: false, kParamRate: rate, kParamDelay: 0.2, kParamRise: 0.3 },
});

const kawaii = style("Kawaii future bass", 150);

export const MORE_KAWAII: Recipe[] = [
  kawaii("Pudding Jiggle", ["Chords", "Wobble", "Bouncy"], 0.54, {
    voices: [
      [SAW, 0.8, 0, 7, 0.17],
      [SQUARE, 0.5, -1, 2, 0.04],
      [SAW, 0.45, 1, 5, 0.14],
    ],
    isPoly: true,
    sub: 0.45,
    filter: [0.38, 20, 25],
    wobble: {
      rate: 1 / 2,
      curve: line([0, 0], [0.12, 1], [0.25, 0.1], [0.4, 0.9], [0.55, 0.2], [0.7, 0.7], [1, 0]),
      amount: 45,
      isFree: false,
    },
    effects: [dirt("kSoftSat", 30, 60), squash(45), tone(3, 3), HALL],
    modulations: [
      [lfo, "Oscillator 0", "kParamFine", 12],
      [modWheel, "LFO 0", "kParamRate", 9],
      air(3),
    ],
    macros: AIRY,
  }),
  kawaii("Cloud Hamster", ["Chords", "Soft", "Swell"], 0.53, {
    voices: [
      [SAW, 0.75, 0, 7, 0.14],
      [TRIANGLE, 0.7, 0, 2, 0.03],
      [SAW, 0.55, -1, 4, 0.09],
    ],
    isPoly: true,
    sub: 0.45,
    type: "MgL24",
    filter: [0.4, 10, 20],
    pluck: [28, 0.6],
    shape: [0.05, 0.6, 0.85, 0.12],
    effects: [dirt("kSoftSat", 20, 50), CHORUS, squash(45), tone(3, 2), room(6, 50)],
    modulations: [air(4)],
    macros: AIRY,
  }),
  kawaii("Magical Girl Transformation", ["Lead", "Supersaw", "Sparkly"], 0.56, {
    voices: [
      [SAW, 0.8, 0, 7, 0.15],
      [SAW, 0.6, 1, 5, 0.13],
      [SQUARE, 0.5, -1],
    ],
    sub: 0.6,
    filter: [0.58, 12, 25],
    pluck: [32, 0.15],
    shape: [0.0005, 0.3, 0.65, 0.04],
    step: 1 / 16,
    effects: [dirt("kSoftSat", 30, 60), squash(45), tone(3, 3), HALL],
    modulations: [air(3)],
    macros: AIRY,
    riffs: [
      "0! 4 7 11 12! 16 19 23 24! _ 23 19 21! _ 19 16",
      "12! _ 11 7 . 9! _ 7 4! _ 7 9 11! 12 14 16",
      "7! . 9 11 . 12! . 14 16! 14 12 11 9x2 11x2 12x2 14x2",
    ],
  }),
  kawaii("Bubble Tea Bassline", ["Bass", "Bouncy"], 0.56, {
    voices: [
      [SQUARE, 0.8, -1],
      [SINE, 0.7, 0],
      [SAW, 0.4, 0, 3, 0.09],
    ],
    sub: 0.95,
    filter: [0.42, 25, 45],
    pluck: [42, 0.08],
    shape: [0.0005, 0.2, 0.3, 0.03],
    drop: 7,
    effects: [dirt("kTube", 30, 65), squash(35), tone(3, 2)],
    riffs: [
      "0! . 12 0 . 0 12! . 9! . 21 9 . 7 19! 7",
      "0! 0 . 12! . 0 . 7! -3! -3 . 9! . -5 7! .",
      "0! . 12x2 . 4! . 16x2 . 5! . 17x2 . 7! 19 7 9",
    ],
  }),
  moving({
    name: "Plushie Music Box",
    tags: ["Kawaii future bass", "Keys", "Toy", "Cute"],
    volume: 0.68,
    global: POLY,
    layers: [
      { wave: PLUSH_KEYS, seconds: 0.5, octave: 0, volume: 0.8 },
      { wave: GLITTER, seconds: 0.4, octave: 1, volume: 0.25 },
      { wave: CHIP, seconds: 0.6, octave: -1, volume: 0.35 },
    ],
    decay: 0.6,
    release: 0.12,
    drop: [12, 0.015],
    sub: 0.35,
    effects: [dirt("kSoftSat", 20, 50), squash(20), tone(3, 1), HALL],
    modulations: [
      [velocity, "Oscillator 1", "kParamVolume", 20],
      [macro, "Oscillator 1", "kParamVolume", 40],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Glitter", "Room"],
  }),
  moving({
    name: "Jelly Slide Whistle",
    tags: ["Kawaii future bass", "Lead", "Glide", "Cute", "Mono"],
    volume: 0.73,
    global: slide(0.14),
    layers: [
      { wave: SKY_LEAD, seconds: 0.6, octave: 0, volume: 0.7 },
      { wave: SUGAR, seconds: 0.5, octave: 0, volume: 0.45 },
      { wave: RUBBER_BASS, seconds: 0.4, octave: -1, volume: 0.55 },
    ],
    settings: { "LFO 4": { kParamBeatSync: false, kParamRate: 6.2 } },
    sub: 0.45,
    release: 0.05,
    drop: [-7, 0.05],
    effects: [dirt("kSoftSat", 30, 60), squash(35), tone(3, 1), HALL],
    modulations: [
      [lfo + 4, "Oscillator 0", "kParamCoarsePit", 0.7 * SEMITONE, modWheel],
      [lfo + 4, "Oscillator 1", "kParamCoarsePit", 0.7 * SEMITONE, modWheel],
      [macro, "Oscillator 1", "kParamVolume", 35],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Sugar", "Room"],
  }),
  scene({
    name: "Catnip Percussion",
    tags: ["Kawaii future bass", "Percussion", "Toy", "Cute", "Arp", "Hold one key", "150 BPM"],
    volume: 0.71,
    global: STACCATO,
    release: 0.04,
    size: 7,
    takes: [
      thin({ wave: MOUTH_POP, volume: 0, pitch: 7 }),
      thin({ wave: BUBBLE_POP, volume: 0, pitch: 5 }),
      thin({ wave: SQUEAK_EE, volume: 0, pitch: 7 }),
    ],
    settings: {
      ...NO_LOWS,
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.45, kParamOctave: -1 },
      "ArpClip 0": SIXTEENTHS,
    },
    effects: [squash(25), dirt("kSoftSat", 30, 65), clear(4, 2), HALL],
    modulations: [
      [alternate1, "Oscillator 0", "kParamVolume", 90],
      [alternate2, "Oscillator 1", "kParamVolume", 90],
      [random2, "Oscillator 2", "kParamVolume", 45],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Smaller", "Room"],
    pattern: riff("0! . 7 0 . 12!x2 . 0 . 5!x3 0 7 . 12x2 ."),
    variations: [
      riff("0!x2 . 4 . 7! . 9x3 . 0! 12 . 7x2 5 4 0x4"),
      riff("12! 0 . 12 7! . 0x3 . 4! 0 . 16!x2 . 9 7 0"),
    ],
  }),
  kawaii("Festival of Paper Lanterns", ["Chords", "Pluck", "Warm"], 0.56, {
    voices: [
      [TRIANGLE, 0.8, 0, 2, 0.03],
      [SAW, 0.55, 0, 5, 0.12],
      [SQUARE, 0.45, -1],
    ],
    isPoly: true,
    sub: 0.4,
    filter: [0.42, 15, 25],
    pluck: [38, 0.12],
    shape: [0.0005, 0.4, 0.2, 0.08],
    effects: [dirt("kSoftSat", 25, 55), squash(35), tone(3, 2), HALL],
    modulations: [air(3)],
    macros: AIRY,
    chords: [
      "0! 2 3 . 0+2+4! . 1 3 0! 2 4 . 1+3+5! . 4 2",
      "0+1! . 2+3 . 4! 3 2x2 . 0+2! . 1+3 . 5! 4 3x2 1",
    ],
  }),
];

const hardwave = style("Hardwave", 145);
const ICE = tone(3, 2);

export const MORE_HARDWAVE: Recipe[] = [
  hardwave("Avalanche Warning", ["Lead", "Huge", "Trance", "Mono"], 0.54, {
    voices: [
      [SAW, 0.8, 0, 9, 0.2],
      [SAW, 0.6, 1, 7, 0.16],
      [SAW, 0.6, -1, 3, 0.08],
    ],
    global: slide(0.07),
    sub: 0.6,
    filter: [0.6, 10, 30],
    pluck: [28, 0.5],
    settings: vibrato(5.5),
    effects: [dirt("kSoftSat", 35, 65), squash(50), ICE, wide(15), room(6, 55)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamFine", 18, modWheel],
      [lfo + 1, "Oscillator 1", "kParamFine", 18, modWheel],
      air(4),
    ],
    macros: AIRY,
  }),
  hardwave("Frostbite Growl", ["Bass", "Growl", "Cold", "Mono"], 0.6, {
    voices: [
      [SAW, 0.8, -1, 4, 0.13],
      [HOLLOW, 0.65, -1, 2, 0.06],
      [THIN_PULSE, 0.4, 0, 3, 0.1],
    ],
    warps: [["kFM_OSC", 0.08]],
    sub: 0.95,
    type: "FormantONE",
    filter: [0.2, 35, 55],
    wobble: {
      rate: 1 / 2,
      curve: line([0, 0], [0.25, 1], [0.6, 0.35], [1, 0]),
      amount: 50,
      isFree: false,
    },
    effects: [dirt("kTapeSat", 50, 75), squash(45), tone(4, 1)],
    modulations: [
      [lfo, "WTOsc 0", "kParamWarp", 15],
      [modWheel, "LFO 0", "kParamRate", 9],
    ],
  }),
  hardwave("Drone Over the Tundra", ["Pad", "Dark", "Wide"], 0.53, {
    voices: [
      [SAW, 0.75, -1, 6, 0.16],
      [VOCAL, 0.6, 0, 4, 0.1],
      [SAW, 0.4, 0, 5, 0.2],
    ],
    isPoly: true,
    sub: 0.5,
    type: "MgL24",
    filter: [0.42, 15, 35],
    wobble: { rate: 0.1, amount: 25, isFree: true },
    shape: [0.15, 1, 0.9, 0.3],
    effects: [dirt("kTapeSat", 35, 65), CHORUS, squash(30), tone(4, 0), room(10, 60)],
    modulations: [air(4)],
    macros: AIRY,
  }),
  hardwave("Ice Rink at Three AM", ["Pluck", "Trance", "Icy"], 0.6, {
    voices: [
      [SAW, 0.8, 0, 5, 0.12],
      [THIN_PULSE, 0.55, 1, 3, 0.08],
      [SQUARE, 0.5, -1],
    ],
    sub: 0.45,
    filter: [0.4, 25, 25],
    pluck: [42, 0.13],
    shape: [0.0005, 0.25, 0.25, 0.05],
    effects: [dirt("kSoftSat", 30, 60), squash(40), ICE, HALL],
    modulations: [air(3)],
    macros: AIRY,
    chords: [
      "0! 1 2 0 3! 1 2 0 4! 1 3 0 2! 1 3x2 4",
      "4! 3 2 . 3! 2 1 . 5! 4 3 . 2! 3 4 5",
      "0! . 2 . 0 3! . 2 0 . 4! . 0 3 5! 4",
    ],
  }),
  hardwave("Black Ice Skid", ["Bass", "Sequence", "Distorted"], 0.51, {
    voices: [
      [SAW, 0.8, -1, 3, 0.1],
      [PULSE, 0.6, -1],
      [SAW, 0.4, 0, 5, 0.16],
    ],
    sub: 0.95,
    kick: { duck: true },
    filter: [0.42, 20, 60],
    pluck: [32, 0.16],
    shape: [0.0005, 0.4, 0.6, 0.03],
    effects: [dirt("kDiode1", 45, 75), squash(40), tone(4, 0)],
    riffs: [
      "0! _ _ 0 _ 0 -4! _ _ -4 _ -4 3! _ 2 _",
      "0! _ 0x2 _ _ 7! _ 0! _ 0x2 _ _ 8! 7 3",
      "0! _ _ _ -2! _ _ _ -4! _ _ -4x3 -5! _ 2 _",
    ],
  }),
  moving({
    name: "Glass Wolf Howl",
    tags: ["Hardwave", "Lead", "Glide", "Vocal", "Lonely", "Mono"],
    volume: 0.74,
    global: slide(0.22),
    layers: [
      { wave: SKY_LEAD, seconds: 1, octave: 0, volume: 0.7 },
      { wave: GLASS_KEYS, seconds: 1.2, octave: 1, volume: 0.35 },
    ],
    settings: {
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.5,
        kParamOctave: -1,
        kParamUnison: 5,
        kParamDetune: 0.14,
      },
      "WTOsc 2": { kParamTablePos: SAW },
      "LFO 4": { kParamBeatSync: false, kParamRate: 5 },
    },
    sub: 0.4,
    release: 0.12,
    drop: [-12, 0.12],
    effects: [dirt("kSoftSat", 30, 60), squash(35), ICE, room(8, 55)],
    modulations: [
      [lfo + 4, "Oscillator 0", "kParamCoarsePit", 0.6 * SEMITONE, modWheel],
      [macro, "Oscillator 1", "kParamVolume", 40],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Glass", "Room"],
  }),
  hardwave("Snowmobile Chase", ["Trance", "Supersaw", "Rolling"], 0.62, {
    voices: [
      [SAW, 0.8, 0, 7, 0.15],
      [SAW, 0.6, -1, 4, 0.1],
      [SQUARE, 0.4, 1],
    ],
    sub: 0.6,
    filter: [0.46, 15, 30],
    pluck: [32, 0.09],
    shape: [0.0005, 0.16, 0.5, 0.02],
    settings: { "LFO 1": { kParamRate: bars(8) } },
    effects: [dirt("kSoftSat", 35, 65), squash(45), ICE, HALL],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 22], air(3)],
    macros: AIRY,
    riffs: [
      "0! 0 12 0 7! 0 12 0 8! 0 12 0 7! 0 10 12",
      "0! 3 7 0 3 7 0! 3 8 0 3 8 -2! 2 5 7",
      "0!x2 0 12 0!x2 0 14 0!x2 0 15 0!x2 14 12x4",
    ],
  }),
  hardwave("Frozen Cathedral Brass", ["Brass", "Stab", "Epic"], 0.51, {
    voices: [
      [SAW, 0.8, -1, 4, 0.1],
      [SAW, 0.7, 0, 5, 0.13],
      [PULSE, 0.5, -1, 2, 0.05],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.38, 12, 40],
    pluck: [42, 0.35],
    shape: [0.012, 0.6, 0.6, 0.1],
    drop: -2,
    effects: [dirt("kTube", 35, 65), squash(45), ICE, room(8, 60)],
    modulations: [air(3)],
    macros: AIRY,
  }),
];

const jungle = style("Atmospheric drum and bass", 170);
const HAZE: Effect = ["FXChorus", { kParamWet: 40, kParamRate: 0.4 }];
const FM = (amount: number): Modulations[number] => [env + 1, "WTOsc 0", "kParamWarp", amount];

export const MORE_ATMOSPHERIC: Recipe[] = [
  jungle("Jungle Weather Report", ["Pad", "Moving", "Warm"], 0.54, {
    voices: [
      [HOLLOW, 0.7, 0, 4, 0.1],
      [SAW, 0.6, -1, 4, 0.12],
      [TRIANGLE, 0.6, 1, 2, 0.05],
    ],
    isPoly: true,
    sub: 0.35,
    type: "MgL24",
    filter: [0.4, 25, 20],
    wobble: { rate: 0.17, amount: 24, isFree: true },
    shape: [0.2, 1, 0.9, 0.4],
    effects: [
      dirt("kTapeSat", 25, 55),
      ["FXPhaser", { kParamRate: 0.15, kParamWet: 40 }],
      HAZE,
      tone(3, 0),
      room(12, 60),
    ],
    modulations: [air(4)],
    macros: AIRY,
  }),
  jungle("Fishing Mini Game", ["Keys", "Electric piano", "Soft"], 0.5, {
    voices: [
      [SINE, 0.9, 0, 2, 0.03],
      [SINE, 0, 1],
      [TRIANGLE, 0.45, -1],
    ],
    warps: [["kFM_OSC", 0.04]],
    isPoly: true,
    filter: [0.6, 5, 30],
    shape: [0.001, 1.6, 0.2, 0.22],
    effects: [dirt("kTube", 25, 55), HAZE, tone(3, 0), room(10, 50)],
    modulations: [FM(16), [velocity, "WTOsc 0", "kParamWarp", 12], air(3)],
    macros: AIRY,
  }),
  jungle("Rooftop Garden Sub", ["Bass", "Sub", "Rolling"], 0.51, {
    voices: [
      [SINE, 0.95, -1],
      [TRIANGLE, 0.5, -1],
      [SAW, 0.2, -1, 2, 0.08],
    ],
    global: slide(0.05),
    filter: [0.42, 10, 50],
    pluck: [18, 0.12],
    shape: [0.001, 0.4, 0.8, 0.04],
    hold: 95,
    effects: [dirt("kTube", 35, 60), tone(3, 0)],
    riffs: [
      "0! _ _ . 0 _ . 3! _ _ . 5 _ 3 _ .",
      "0! _ . 0 _ . 7! _ . 5 _ . 3! _ -2 _",
      "0! _ _ _ . -5! _ _ . -4 _ _ . -2! _ _",
    ],
  }),
  jungle("Spaceport Announcement", ["Pad", "Choir", "Airy"], 0.54, {
    voices: [
      [VOCAL, 0.8, 0, 5, 0.1],
      [SINE, 0.6, 1, 2, 0.04],
      [SAW, 0.5, -1, 4, 0.1],
    ],
    isPoly: true,
    sub: 0.35,
    type: "FormantTWO",
    filter: [0.32, 15, 20],
    wobble: { rate: 0.13, amount: 28, isFree: true },
    shape: [0.12, 1, 0.9, 0.35],
    effects: [dirt("kDownsample", 3, 25), HAZE, squash(20), tone(4, 0), room(14, 60)],
    modulations: [air(4)],
    macros: AIRY,
  }),
  jungle("Amber Traffic Light", ["Lead", "Glide", "Mellow", "Mono"], 0.63, {
    voices: [
      [SQUARE, 0.7, 0, 2, 0.04],
      [SAW, 0.55, 0, 2, 0.07],
      [SINE, 0.7, -1],
    ],
    global: slide(0.11),
    type: "MgL24",
    filter: [0.44, 20, 35],
    pluck: [16, 0.3],
    shape: [0.01, 0.6, 0.8, 0.15],
    settings: vibrato(5),
    effects: [dirt("kTapeSat", 30, 60), HAZE, tone(3, 0), room(10, 50)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamFine", 20],
      [lfo + 1, "Oscillator 1", "kParamFine", 20],
      air(3),
    ],
    macros: AIRY,
  }),
  jungle("Hovercar Reese", ["Bass", "Reese", "Phasing", "Mono"], 0.46, {
    voices: [
      [SAW, 0.8, -1, 3, 0.16],
      [SAW, 0.65, -1, 3, 0.24],
      [TRIANGLE, 0.5, -1],
    ],
    sub: 1,
    type: "MgL24",
    filter: [0.4, 15, 45],
    wobble: { rate: 0.3, amount: 16, isFree: true },
    effects: [
      dirt("kTube", 40, 70),
      ["FXPhaser", { kParamRate: 0.22, kParamWet: 45, kParamDepth: 75 }],
      tone(4, 0),
    ],
    modulations: [[modWheel, "FXPhaser 1", "kParamRate", 35]],
  }),
  moving({
    name: "Memory Leak Marimba",
    tags: ["Atmospheric drum and bass", "Keys", "Mallet", "Arp", "Hold a chord", "170 BPM"],
    volume: 0.95,
    global: POLY,
    layers: [
      { wave: RUBBER_BASS, seconds: 0.25, octave: 0, volume: 0.75 },
      { wave: PLUSH_KEYS, seconds: 0.4, octave: 0, volume: 0.6 },
      { wave: GLASS_KEYS, seconds: 0.3, octave: 1, volume: 0.25 },
    ],
    settings: { "ArpClip 0": { ...SIXTEENTHS, kParamGate: 70 } },
    sub: 0.3,
    decay: 0.35,
    release: 0.12,
    effects: [dirt("kSoftSat", 20, 50), HAZE, tone(3, 0), room(10, 50), TIGHT],
    modulations: [
      [random1, "Oscillator 2", "kParamVolume", 25],
      [macro, "Oscillator 2", "kParamVolume", 35],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Glass", "Room"],
    pattern: keys("0! . 1 2 . 0 3 . 1! . 2 4 . 2? 3 ."),
    variations: [
      keys("0! 2 . 1 3 . 2 4 . 3! 5 . 4? 2 1 ."),
      keys("3! . 2 . 1 . 0! 0 . 4! . 3 . 2 1? ."),
    ],
  }),
  jungle("Wind Tunnel Strings", ["Strings", "Swell", "Cinematic"], 0.59, {
    voices: [
      [SAW, 0.75, 0, 7, 0.17],
      [SAW, 0.6, 1, 5, 0.14],
      [SAW, 0.6, -1, 5, 0.12],
    ],
    isPoly: true,
    sub: 0.3,
    filter: [0.36, 10, 20],
    gate: { curve: line([0, 0.25], [0.7, 1], [1, 0.25]), rate: 1 },
    noise: { amount: 10, isHeld: true },
    shape: [0.08, 1, 0.9, 0.3],
    settings: { "LFO 1": { kParamRate: bars(2) } },
    effects: [dirt("kTapeSat", 25, 55), HAZE, tone(4, 0), room(10, 60)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 28], air(3)],
    macros: AIRY,
  }),
];
