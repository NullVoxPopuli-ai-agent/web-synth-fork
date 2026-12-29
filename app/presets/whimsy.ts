import { SOURCES } from "#synth/patch.ts";

import { ARCADE_BELL, CHIP, PLUSH_KEYS } from "./arcadia-waves.ts";
import { BALL_BOUNCE, BOING, COIL_SPRING, SLAP_BASS, SMALL_KICK } from "./bounce-waves.ts";
import { CUCKOO, TICK, TOCK } from "./clock-waves.ts";
import { GLASS_DROPLET, WATER_NOTE } from "./foley-waves.ts";
import {
  BUBBLE_POP,
  GLITTER,
  LATEX_CHIRP,
  MOUTH_POP,
  SQUEAK_AH,
  SQUEAK_AW,
  SQUEAK_EE,
  SQUEAK_WOO,
  TINY_BUBBLE,
} from "./hyper-waves.ts";
import { clear, dirt, moving, room, squash } from "./moving.ts";
import { STACCATO, tone } from "./phat.ts";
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
  steps,
  THIN_PULSE,
  TRIANGLE,
  VOCAL,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { arp, join, scenes, style } from "./styles.ts";
import { NO_LOWS, thin } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";
import { HELD_OH, HELD_OO } from "./voice-waves.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, random2, velocity } = SOURCES;

const POLY = { kParamPolyCount: 10 };
const wobbly = style("Whimsy", 110);
const toy = scenes("Whimsy", "Smaller", 12);
const free = (rate: number) => ({ kParamBeatSync: false, kParamRate: rate });

export const WHIMSY: Recipe[] = [
  wobbly("Goose on a Unicycle", ["Lead", "Honk", "Funny", "Mono"], 0.61, {
    voices: [
      [THIN_PULSE, 0.8, 0, 2, 0.04],
      [SAW, 0.6, 0],
      [SQUARE, 0.5, -1],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.09 },
    type: "FormantONE",
    filter: [0.3, 45, 40],
    pluck: [40, 0.12],
    shape: [0.008, 0.3, 0.7, 0.05],
    drop: -5,
    settings: { "LFO 1": { ...free(5.5), kParamRise: 0.25 } },
    effects: [dirt("kTube", 30, 60), squash(35), tone(4, 0)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 0.8 * SEMITONE],
      [lfo + 1, "Oscillator 1", "kParamCoarsePit", 0.8 * SEMITONE],
      [lfo + 1, "Oscillator 2", "kParamCoarsePit", 0.8 * SEMITONE],
    ],
  }),
  toy(
    "Rubber Duck Opera",
    ["Squeaky", "Choir", "Funny"],
    0.69,
    [
      thin({ wave: SQUEAK_AH, volume: 0.8, wild: 0.5 }),
      thin({ wave: SQUEAK_AW, volume: 0.55, wild: 0.5 }),
    ],
    [squash(25), clear(4, 2), room(12, 60)],
    {
      global: POLY,
      release: 0.25,
      settings: {
        ...NO_LOWS,
        "Oscillator 2": {
          kParamEnable: true,
          kParamVolume: 0.35,
          kParamOctave: -1,
          kParamUnison: 4,
          kParamDetune: 0.1,
        },
        "WTOsc 2": { kParamTablePos: VOCAL },
      },
    },
  ),
  wobbly("Toadstool Tuba", ["Bass", "Brass", "Round", "Mono"], 0.72, {
    voices: [
      [SAW, 0.75, -1],
      [TRIANGLE, 0.7, -1],
      [HOLLOW, 0.3, 0],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.05 },
    sub: 0.7,
    type: "MgL24",
    filter: [0.36, 25, 50],
    pluck: [30, 0.14],
    shape: [0.012, 0.25, 0.65, 0.06],
    drop: -4,
    effects: [dirt("kSoftSat", 30, 60), squash(25), tone(3, 0)],
  }),
  toy(
    "Jellybean Rain",
    ["Pop", "Bubbles", "Arp", "Hold a chord"],
    0.85,
    [
      thin({ wave: BUBBLE_POP, volume: 0, pitch: 12 }),
      thin({ wave: MOUTH_POP, volume: 0, pitch: 7 }),
      { wave: WATER_NOTE, volume: 0.5, pitch: 12 },
    ],
    [squash(25), clear(4, 2)],
    {
      global: { kParamPolyCount: 12 },
      release: 0.2,
      settings: join(arp(1 / 16, 90), NO_LOWS),
      modulations: [
        [alternate1, "Oscillator 0", "kParamVolume", 85],
        [alternate2, "Oscillator 1", "kParamVolume", 75],
      ],
      pattern: keys("0! . 2 4%60 3 . 1x2 5 0! 3%50 . 4 2x3 . 6 5%40"),
      variations: [
        keys("4! 3 2 1 0 . 5x4 . 4! 3 2x2 1 0 . 6%50 7"),
        keys("0! 0 3 . 1! 1 4 . 2! 2 5 . 3x3 6x3 . 7"),
      ],
    },
  ),
  wobbly("Kazoo Parade", ["Lead", "Kazoo", "Buzzy", "Funny"], 0.5, {
    voices: [
      [THIN_PULSE, 0.7, 0, 3, 0.09],
      [VOCAL, 0.7, 0, 2, 0.06],
      [SAW, 0.45, -1, 2, 0.05],
    ],
    warps: [["kFM_NOISE", 0.03]],
    isPoly: true,
    sub: 0.3,
    type: "FormantONE",
    filter: [0.45, 25, 45],
    shape: [0.02, 0.3, 0.85, 0.06],
    settings: { "LFO 1": free(6.2) },
    effects: [dirt("kRectify", 25, 40), squash(35), tone(5, 0)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 0.4 * SEMITONE],
      [random1, "Oscillator 0", "kParamFine", 12],
    ],
  }),
  wobbly("Moon Cheese Theremin", ["Lead", "Theremin", "Glide", "Mono"], 0.55, {
    voices: [
      [SINE, 0.9, 0],
      [TRIANGLE, 0.45, 0],
      [SINE, 0.35, -1],
    ],
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.32 },
    filter: [0.7, 5, 30],
    shape: [0.05, 0.5, 0.95, 0.15],
    settings: { "LFO 1": free(6) },
    effects: [dirt("kTube", 25, 50), tone(3, 0), room(10, 55)],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 0.7 * SEMITONE],
      [lfo + 1, "Oscillator 1", "kParamCoarsePit", 0.7 * SEMITONE],
      [macro + 2, "FXReverb 2", "kParamWet", 40],
    ],
    macros: ["Open", "Dirt", "Space"],
  }),
  moving({
    name: "Fairy Bus Stop",
    tags: ["Whimsy", "Bell", "Sparkle", "Keys"],
    volume: 0.69,
    global: POLY,
    layers: [
      { wave: PLUSH_KEYS, seconds: 0.7, octave: 0, volume: 0.75 },
      { wave: ARCADE_BELL, seconds: 0.6, octave: 0, volume: 0.35 },
      { wave: PLUSH_KEYS, seconds: 0.8, octave: -1, volume: 0.6 },
    ],
    decay: 0.9,
    release: 0.2,
    settings: { "LFO 4": { kParamRate: bars(1 / 16), kParamMode: "Retrig" } },
    curves: { 4: line([0, 0], [0.5, 1], [1, 0]) },
    effects: [dirt("kSoftSat", 15, 40), ["FXChorus", { kParamWet: 25 }], tone(3, 0), room(8, 55)],
    modulations: [
      [lfo + 4, "Oscillator 1", "kParamVolume", 40],
      [macro, "Oscillator 1", "kParamVolume", 35],
      [macro + 1, "FXReverb 3", "kParamWet", 45],
    ],
    macros: ["Fairy dust", "Hall"],
  }),
  wobbly("Hiccuping Accordion", ["Chords", "Accordion", "Gated"], 0.51, {
    voices: [
      [PULSE, 0.75, 0, 3, 0.11],
      [SAW, 0.55, 0, 2, 0.09],
      [SQUARE, 0.5, -1],
    ],
    isPoly: true,
    sub: 0.3,
    filter: [0.58, 10, 30],
    gate: { curve: steps(1, 0.9, 1, 0, 1, 0, 1, 1, 0.9, 1, 0, 0, 1, 0, 1, 0), rate: 1 },
    drop: 1.5,
    effects: [dirt("kTube", 25, 50), squash(30), tone(4, 0)],
  }),
  moving({
    name: "Snail Grand Prix",
    tags: ["Whimsy", "Bass", "Slide", "Wobble", "Mono"],
    volume: 0.72,
    global: { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.4 },
    layers: [
      { wave: SLAP_BASS, seconds: 0.8 },
      { wave: BOING, seconds: 1, octave: 0, curve: line([0, 0], [0.5, 0.6], [1, 0]), volume: 0.4 },
    ],
    sub: 0.75,
    settings: { "LFO 4": free(3) },
    decay: 1.4,
    sustain: 0.5,
    release: 0.08,
    drop: [-7, 0.15],
    effects: [dirt("kTube", 30, 60), squash(30), tone(3, 1)],
    modulations: [
      [lfo + 4, "Oscillator 0", "kParamCoarsePit", 0.6 * SEMITONE],
      [macro, "LFO 4", "kParamRate", 20],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Hurry", "Dirt"],
  }),
  toy(
    "Penguin Marching Band",
    ["Beat", "Toy", "Arp", "Hold one key"],
    0.62,
    [
      { wave: SMALL_KICK, volume: 0, pitch: 12 },
      { wave: LATEX_CHIRP, volume: 0, pitch: 0 },
      { wave: TICK, volume: 0.35 },
    ],
    [dirt("kTube", 25, 50), squash(35), tone(4, 0)],
    {
      global: STACCATO,
      release: 0.06,
      settings: join(arp(1 / 16, 90), {
        "Oscillator 4": { kParamEnable: true, kParamVolume: 0.65, kParamOctave: -1 },
      }),
      modulations: [
        [velocity, "Oscillator 0", "kParamVolume", 95, velocity],
        [alternate2, "Oscillator 1", "kParamVolume", 65],
      ],
      pattern: riff("0! . 7? . -5! . 7? 7? 0! . 7? . -5! 0? 4? 7x3"),
      variations: [
        riff("0! 4? 7? 4? -5! 2? 7? 2? 0! 4? 7? 12? -5! 7x3 5 2"),
        riff("0! . 0x3 . 5! . 5x3 . 7! . 7x3 . 12! 11 9 7"),
      ],
    },
  ),
  toy(
    "Sock Puppet Choir",
    ["Vocals", "Choir", "Funny"],
    0.66,
    [
      { wave: HELD_OH, volume: 0.7, pitch: 0, wild: 0.3 },
      { wave: HELD_OO, volume: 0.6, pitch: -12, wild: 0.3 },
      { wave: SQUEAK_WOO, volume: 0.25, pitch: 0, wild: 1 },
    ],
    [squash(35), tone(4, -1), room(8, 50)],
    { global: POLY, release: 0.12 },
  ),
  wobbly("Jelly Castle", ["Chords", "Wobble", "Bouncy"], 0.54, {
    voices: [
      [TRIANGLE, 0.8, 0, 3, 0.07],
      [SAW, 0.5, 0, 5, 0.13],
      [SINE, 0.7, -1],
    ],
    isPoly: true,
    filter: [0.45, 25, 25],
    pluck: [30, 0.25],
    drop: -3,
    settings: {
      "LFO 1": { ...free(4.2), kParamMode: "Retrig" },
      "Env 3": { kParamAttack: 0, kParamDecay: 1.1, kParamSustain: 0 },
    },
    effects: [dirt("kSoftSat", 25, 55), squash(35), tone(3, 0)],
    modulations: [0, 1, 2].map((id) => [
      lfo + 1,
      `Oscillator ${id}`,
      "kParamCoarsePit",
      1.6 * SEMITONE,
      env + 3,
    ]),
  }),
  toy(
    "Invisible Ice Cream Truck",
    ["Music box", "Melody", "Arp", "Hold one key"],
    0.61,
    [
      { wave: GLASS_DROPLET, volume: 0.45, pitch: 0 },
      { wave: TOCK, volume: 0.15, pitch: 12 },
    ],
    [squash(20), tone(4, 0)],
    {
      global: { kParamPolyCount: 8 },
      release: 0.15,
      settings: join(arp(1 / 8, 85), {
        "Oscillator 2": {
          kParamEnable: true,
          kParamVolume: 0.6,
          kParamOctave: 0,
          kParamUnison: 2,
          kParamDetune: 0.12,
          kParamUnisonStereo: 45,
        },
        "WTOsc 2": { kParamTablePos: PULSE },
        "LFO 5": free(1.3),
      }),
      modulations: [[lfo + 5, "Oscillator 2", "kParamFine", 25]],
      pattern: riff("0! 4 7 12 11 7 9! _ 5! 9 12 14 7! _ 4 2"),
      variations: [
        riff("12! 7 4 7 9! 5 0 5 11! 7 2 7 12! _ . 0x3"),
        riff("0! . 4x2 7 5! . 9x2 12 7! . 11x2 14 12! 7 4 0"),
      ],
    },
  ),
  toy(
    "Pinball Unicorn",
    ["Spring", "Sparkle", "Effect"],
    0.89,
    [
      thin({ wave: COIL_SPRING, volume: 0.6, pitch: 5, wild: 4, follow: 0.35 }),
      thin({ wave: GLITTER, volume: 0.65, wild: 4, follow: 0.35 }),
      { wave: BALL_BOUNCE, volume: 0.45, pitch: 3, wild: 3, follow: 0.35 },
    ],
    [squash(15), clear(5, 3)],
    {
      release: 0.2,
      settings: {
        ...NO_LOWS,
        "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
        "Env 2": { kParamAttack: 0.0005, kParamDecay: 0.22, kParamSustain: 0 },
      },
      modulations: [
        [env + 2, "Oscillator 4", "kParamVolume", 80],
        [env + 2, "Oscillator 4", "kParamCoarsePit", 7 * SEMITONE],
      ],
    },
  ),
  toy(
    "Teapot Argument",
    ["Whistle", "Glitch", "Arp", "Hold one key"],
    0.88,
    [
      thin({ wave: SQUEAK_EE, volume: 0 }),
      thin({ wave: CUCKOO, volume: 0, pitch: 12 }),
      thin({ wave: TINY_BUBBLE, volume: 0.45, wild: 9 }),
    ],
    [dirt("kSoftSat", 25, 50), squash(20), clear(4, 2)],
    {
      global: STACCATO,
      release: 0.04,
      settings: join(arp(1 / 16, 90), NO_LOWS, {
        "Oscillator 4": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -1 },
      }),
      modulations: [
        [random1, "Oscillator 0", "kParamVolume", 80],
        [random2, "Oscillator 1", "kParamVolume", 80],
      ],
      pattern: riff("0! . 5x3 . 7! _ 12x4 . 3! . 0x6 _ . 10! 7x2 ."),
      variations: [
        riff("0!x4 _ . 12!x4 _ . 5! 6 7 8x3 9x4 . 0! ."),
        riff("12! _ _ 0! _ _ 7x2 7x4 7x8 . 5! . 3 2 1 0"),
      ],
    },
  ),
  moving({
    name: "Tiny Wizard Lead",
    tags: ["Whimsy", "Lead", "Chiptune", "Sparkle", "Mono"],
    volume: 0.75,
    layers: [
      { wave: CHIP, seconds: 0.7, octave: 0, volume: 0.6 },
      { wave: ARCADE_BELL, seconds: 0.3, octave: 0, volume: 0.4 },
    ],
    sub: 0.5,
    settings: {
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 },
      "WTOsc 2": { kParamTablePos: SQUARE },
      "LFO 4": { kParamRate: bars(1 / 32), kParamMode: "Retrig" },
      "Env 2": { kParamAttack: 0, kParamDecay: 0.22, kParamSustain: 0 },
    },
    curves: { 4: steps(0, 0.58, 1) },
    decay: 0.5,
    sustain: 0.6,
    release: 0.06,
    effects: [dirt("kSoftSat", 30, 60), squash(30), tone(4, 0), room(0)],
    modulations: [
      [lfo + 4, "Oscillator 0", "kParamCoarsePit", 12 * SEMITONE, env + 2],
      [modWheel, "Env 2", "kParamDecay", 25],
      [macro, "Env 2", "kParamDecay", 25],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Spell", "Hall"],
  }),
];
