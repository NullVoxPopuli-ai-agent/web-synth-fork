import { SOURCES } from "#synth/patch.ts";

import { dirt, type Effect, type Modulations, room, squash } from "./moving.ts";
import { STACCATO, tone } from "./phat.ts";
import {
  bars,
  DRIVEN,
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

const { env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const retro = style("Synthwave", 100);
const free = (rate: number) => ({ kParamBeatSync: false, kParamRate: rate });
const LEAD = { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.08 };
const CHORUS: Effect = ["FXChorus", { kParamWet: 38 }];
const ROOMY = ["Open", "Dirt", "Room"];
const more = (slot: number): Modulations[number] => [
  macro + 2,
  `FXReverb ${slot}`,
  "kParamWet",
  40,
];
const SINGING = { ...free(5.4), kParamDelay: 0.3, kParamRise: 0.4 };
const sings = (depth: number, voices = 3): Modulations =>
  Array.from({ length: voices }, (_, id) => [
    lfo + 1,
    `Oscillator ${id}`,
    "kParamCoarsePit",
    depth * SEMITONE,
  ]);
const breathing = (amount: number, ...ids: number[]): Modulations =>
  ids.map((id) => [lfo + 2, `WTOsc ${id}`, "kParamTablePos", amount]);

export const MORE_SYNTHWAVE: Recipe[] = [
  retro("Coastal Road, 3 AM", ["Bass", "Off-beat", "Analog"], 0.57, {
    voices: [
      [SAW, 0.8, -1, 2, 0.05],
      [PULSE, 0.65, -1],
      [SQUARE, 0.4, 0],
    ],
    sub: 0.75,
    type: "MgL24",
    filter: [0.4, 22, 50],
    pluck: [34, 0.16],
    shape: [0.0005, 0.3, 0.45, 0.035],
    hold: 85,
    effects: [dirt("kTapeSat", 40, 70), squash(30), tone(4, 0)],
    riffs: [
      "_ 0! 0 12 _ 0! 0 12 _ -4! -4 8 _ -2! -2 10",
      "_ 0! 0 0 _ 3! 3 3 _ -4! -4 -4 _ -5! -5 7",
      "0! _ 12 0 _ 0! 12 _ -4! _ 8 -4 _ -2! 10 5",
    ],
  }),
  retro("Chrome Stallion", ["Lead", "Hollow", "Glide", "Mono"], 0.6, {
    voices: [
      [PULSE, 0.8, 0, 3, 0.08],
      [SQUARE, 0.6, -1],
      [SAW, 0.4, 1, 2, 0.07],
    ],
    global: LEAD,
    sub: 0.3,
    filter: [0.6, 18, 45],
    pluck: [18, 0.5],
    settings: { "LFO 1": SINGING, "LFO 2": free(0.45) },
    effects: [dirt("kTube", 40, 65), CHORUS, squash(35), tone(4, 0), room(8, 45)],
    modulations: [...sings(0.4), ...breathing(9, 0), more(4)],
    macros: ROOMY,
  }),
  retro("Red Coupe at Dusk", ["Pad", "Warm", "Analog", "Moving"], 0.52, {
    voices: [
      [SAW, 0.7, 0, 5, 0.12],
      [PULSE, 0.65, -1, 3, 0.09],
      [SAW, 0.35, 1, 3, 0.1],
    ],
    isPoly: true,
    sub: 0.4,
    type: "MgL24",
    filter: [0.44, 14, 30],
    wobble: { rate: 0.13, amount: 18, isFree: true },
    shape: [0.2, 1, 0.9, 0.4],
    settings: { "LFO 2": free(0.31) },
    effects: [dirt("kSoftSat", 30, 60), CHORUS, squash(25), tone(3, 0), room(10, 55)],
    modulations: [...breathing(10, 1), more(4)],
    macros: ROOMY,
  }),
  retro("Heatwave Brass Stabs", ["Brass", "Stab", "Chords"], 0.45, {
    voices: [
      [SAW, 0.8, 0, 4, 0.1],
      [SAW, 0.75, -1, 3, 0.07],
      [DRIVEN, 0.35, 0],
    ],
    isPoly: true,
    sub: 0.5,
    type: "MgL24",
    filter: [0.32, 18, 50],
    pluck: [52, 0.2],
    shape: [0.002, 0.32, 0.25, 0.08],
    drop: 0.6,
    effects: [dirt("kTube", 35, 60), CHORUS, squash(45), tone(4, 2), room(6, 40)],
    modulations: [[velocity, "VoiceFilter 0", "kParamFreq", 14], more(4)],
    macros: ROOMY,
  }),
  retro("Neon Grid Runner", ["Arpeggio", "Pluck", "Analog"], 0.59, {
    voices: [
      [SAW, 0.8, 0, 2, 0.06],
      [SQUARE, 0.55, -1],
      [THIN_PULSE, 0.45, 1],
    ],
    global: { kParamPolyCount: 8 },
    sub: 0.4,
    type: "MgL24",
    filter: [0.4, 32, 40],
    pluck: [38, 0.1],
    shape: [0.0005, 0.18, 0.2, 0.05],
    settings: { "LFO 1": { kParamRate: bars(8) } },
    effects: [dirt("kSoftSat", 35, 60), CHORUS, squash(35), tone(4, 1), room(6, 40)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 28], more(4)],
    macros: ROOMY,
    chords: [
      "0! 3 1 4 2 5 3 6 0! 3 1 4 2 5 6 4",
      "0! 1 0 2 0 3 0 4 1! 2 1 3 1 4 1 5",
      "0! _ 2 4 _ 1 3 _ 5! _ 3 1 _ 4 2 6",
    ],
  }),
  retro("Final Boss Credits", ["Chords", "Supersaw", "Huge"], 0.5, {
    voices: [
      [SAW, 0.8, 0, 7, 0.15],
      [SAW, 0.7, -1, 5, 0.1],
      [VOCAL, 0.35, 0, 3, 0.09],
    ],
    isPoly: true,
    sub: 0.6,
    filter: [0.62, 8, 35],
    pluck: [16, 0.5],
    shape: [0.004, 0.8, 0.85, 0.12],
    effects: [dirt("kSoftSat", 40, 65), CHORUS, squash(50), tone(4, 1), room(8, 55)],
    modulations: [more(4)],
    macros: ROOMY,
  }),
  retro("Slow Motion Hero", ["Pad", "Swell", "Brass", "Cinematic"], 0.5, {
    voices: [
      [SAW, 0.8, 0, 5, 0.1],
      [SAW, 0.7, -1, 3, 0.08],
      [PULSE, 0.45, -1, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.5,
    type: "MgL24",
    filter: [0.26, 15, 45],
    pluck: [55, 4],
    shape: [0.25, 2, 0.9, 0.35],
    settings: { "Env 1": { kParamAttack: 1.8, kParamDecay: 3, kParamSustain: 0.55 } },
    effects: [dirt("kTube", 35, 60), CHORUS, squash(35), tone(4, 1), room(10, 60)],
    modulations: [more(4)],
    macros: ROOMY,
  }),
  retro("Turbo Button", ["Bass", "Sync", "Aggressive", "Mono"], 0.6, {
    voices: [
      [SAW, 0.8, -1],
      [SQUARE, 0.65, -1, 2, 0.05],
      [SAW, 0.4, 0, 3, 0.09],
    ],
    warps: [["kSync", 0.08]],
    global: STACCATO,
    sub: 0.85,
    filter: [0.46, 25, 60],
    pluck: [28, 0.18],
    shape: [0.0005, 0.5, 0.65, 0.04],
    effects: [dirt("kDiode1", 45, 70), squash(45), tone(4, 1)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 42],
      [modWheel, "WTOsc 0", "kParamWarp", 35],
      [macro + 2, "WTOsc 0", "kParamWarp", 45],
    ],
    macros: ["Open", "Dirt", "Turbo"],
  }),
  retro("Moonlit Marina", ["Pluck", "Soft", "Glassy"], 0.57, {
    voices: [
      [TRIANGLE, 0.85, 0, 2, 0.05],
      [PULSE, 0.5, 0, 3, 0.09],
      [SAW, 0.45, -1, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.35,
    type: "MgL24",
    filter: [0.42, 20, 25],
    pluck: [36, 0.22],
    shape: [0.0005, 0.6, 0.12, 0.2],
    effects: [dirt("kSoftSat", 25, 50), CHORUS, squash(25), tone(3, 1), room(12, 50)],
    modulations: [more(4)],
    macros: ROOMY,
  }),
  retro("Sweatband Sprint", ["Bass", "Kick", "Gallop"], 0.54, {
    voices: [
      [SAW, 0.8, -1, 2, 0.05],
      [SQUARE, 0.6, -1],
      [PULSE, 0.45, 0, 3, 0.1],
    ],
    sub: 1,
    kick: { duck: true, fall: 40 },
    filter: [0.42, 20, 55],
    pluck: [34, 0.09],
    shape: [0.0005, 0.25, 0.55, 0.03],
    effects: [dirt("kTube", 45, 70), squash(45), tone(3, 1)],
    riffs: ["0! _ 0 0 0! _ 0 0 3! _ 3 3 -2! _ -2 -2", "0! _ 12 0 0! _ 12 0 -4! _ 8 -4 -5! _ 7 -5"],
  }),
  retro("Hologram Heartbreak", ["Lead", "Vocal", "Glide", "Mono"], 0.64, {
    voices: [
      [VOCAL, 0.75, 0, 3, 0.07],
      [SAW, 0.6, 0, 3, 0.09],
      [SQUARE, 0.5, -1],
    ],
    global: { ...LEAD, kParamPortamentoTime: 0.14 },
    sub: 0.3,
    filter: [0.58, 20, 40],
    pluck: [16, 0.6],
    shape: [0.006, 0.8, 0.85, 0.12],
    settings: { "LFO 1": { ...SINGING, kParamRate: 5 } },
    effects: [dirt("kSoftSat", 35, 60), CHORUS, squash(35), tone(4, 0), room(10, 50)],
    modulations: [...sings(0.5), more(4)],
    macros: ROOMY,
  }),
  retro("Dashboard Glow", ["Chords", "Soft", "Analog", "Poly"], 0.54, {
    voices: [
      [HOLLOW, 0.75, 0, 3, 0.08],
      [SAW, 0.6, -1, 3, 0.07],
      [TRIANGLE, 0.5, 1],
    ],
    isPoly: true,
    sub: 0.4,
    type: "MgL24",
    filter: [0.44, 10, 25],
    pluck: [20, 0.7],
    shape: [0.01, 1.2, 0.7, 0.2],
    effects: [dirt("kTapeSat", 30, 60), CHORUS, squash(25), tone(3, 0), room(8, 45)],
    modulations: [[random1, "VoiceFilter 0", "kParamFreq", 5], more(4)],
    macros: ROOMY,
  }),
  retro("Fist in the Air", ["Lead", "Power chord", "Guitar", "Mono"], 0.61, {
    voices: [
      [SAW, 0.8, -1, 2, 0.05],
      [SAW, 0.75, -1, 2, 0.05],
      [SQUARE, 0.4, 0],
    ],
    tune: [0, 7, 0],
    global: { ...LEAD, kParamPortamentoTime: 0.05 },
    sub: 0.5,
    filter: [0.6, 12, 90],
    pluck: [12, 0.2],
    settings: { "LFO 1": { ...SINGING, kParamDelay: 0.5 } },
    effects: [dirt("kOverdrive", 60, 85), CHORUS, squash(45), tone(4, -3), room(6, 40)],
    modulations: [...sings(0.35), more(4)],
    macros: ROOMY,
  }),
  retro("Skyline Pulse Machine", ["Chords", "Gated", "Rhythm"], 0.51, {
    voices: [
      [SAW, 0.8, 0, 5, 0.12],
      [PULSE, 0.65, -1, 3, 0.08],
      [SQUARE, 0.35, 1, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.5, 18, 40],
    settings: { "LFO 1": { kParamRate: bars(2) } },
    gate: { curve: steps(1, 0, 0.7, 1, 0, 0.8, 1, 0, 1, 0, 0.7, 1, 0, 1, 0.6, 0.9) },
    effects: [dirt("kSoftSat", 40, 65), CHORUS, squash(40), tone(4, 1), room(5, 40)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 24], more(4)],
    macros: ROOMY,
  }),
  retro("Helicopter Extraction", ["Bass", "Pulsing", "Dark", "Mono"], 0.52, {
    voices: [
      [SAW, 0.8, -1, 4, 0.13],
      [DRIVEN, 0.5, -1],
      [SINE, 0.5, 0],
    ],
    sub: 0.9,
    type: "DirtyMg",
    filter: [0.32, 28, 60],
    wobble: { rate: 1 / 8, curve: line([0, 1], [0.35, 0.3], [1, 0]), amount: 38, isFree: false },
    effects: [dirt("kTube", 50, 75), squash(45), tone(4, 0)],
    modulations: [[macro + 2, "LFO 0", "kParamRate", 12]],
    macros: ["Open", "Dirt", "Rotor speed"],
  }),
  retro("Last Train to Neo City", ["Bass", "Melody", "Sequence"], 0.6, {
    voices: [
      [SQUARE, 0.75, -1, 2, 0.04],
      [SAW, 0.65, 0, 3, 0.1],
      [PULSE, 0.5, -1],
    ],
    sub: 0.7,
    type: "MgL24",
    filter: [0.42, 28, 45],
    pluck: [34, 0.12],
    shape: [0.0005, 0.25, 0.35, 0.04],
    effects: [dirt("kTapeSat", 45, 70), CHORUS, squash(35), tone(4, 1)],
    riffs: [
      "0! 7 12 7 15! 12 7 12 -4! 3 8 3 12! 8 3 7",
      "0! 0 12 0 15! 0 14 0 -4! -4 8 -4 12! -4 10 -4",
      "0! 12 7 15 12! 7 19 12 -2! 10 5 14 10! 5 17 10",
    ],
  }),
];
