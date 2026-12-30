import { SOURCES } from "#synth/patch.ts";

import { CHORUS, crush, FLANGER, free, higher, louder, synced, warping } from "./kit.ts";
import { dirt, room, squash } from "./moving.ts";
import {
  DRIVEN,
  PULSE,
  type Recipe,
  SAW,
  SINE,
  SQUARE,
  THIN_PULSE,
  TO_MAIN,
  TRIANGLE,
} from "./recipe.ts";
import { type Design, kind, osc, uni } from "./sound.ts";
import { line } from "./speech.ts";

import type { Effect } from "./moving.ts";

const { env, fixed, lfo, macro, modWheel } = SOURCES;

const slap = kind("Slap house", 125);

type Point = [x: number, y: number];
type Snap = [start: number, end: number, height?: number];

interface Bounce extends Omit<Design, "parts"> {
  parts: ReturnType<typeof osc>[];
  snaps?: Snap[];
  length?: number;
  snap?: number;
  bend?: number;
  kick?: number;
  drop?: number;
  clap?: number;
}

const eq = (low: number, lowGain: number, high: number, highGain: number): Effect => [
  "FXEQ",
  { kParamFreq1: low, kParamGain1: lowGain, kParamFreq2: high, kParamGain2: highGain },
];
const trace = (snaps: Snap[], shape: (width: number, height: number) => Point[]) =>
  line(
    [0, 0],
    ...snaps.flatMap(([start, end, height = 1]) => [
      [start, 0] as Point,
      ...shape(end - start, height).map(([x, y]): Point => [start + x * (end - start), y]),
      [end, 0] as Point,
    ]),
    [1, 0],
  );
const levels = (snaps: Snap[]) =>
  trace(snaps, (width, height) => [
    [0.006 / width, height],
    [0.6, height * 0.9],
    [0.86, height * 0.7],
  ]);
const plucks = (snaps: Snap[]) =>
  trace(snaps, (width, height) => [
    [0.006 / width, height],
    [0.045 / width, height * 0.55],
    [0.12 / width, height * 0.2],
    [0.9, 0.05],
  ]);
const bends = (snaps: Snap[]) =>
  trace(snaps, (width, height) => [
    [0.002 / width, height],
    [0.05 / width, height * 0.4],
    [0.13 / width, 0],
  ]);
const KICK = line([0, 0], [0.005, 1], [0.3, 0.85], [0.42, 0.45], [0.47, 0], [1, 0]);
const DROP = line([0, 1], [0.03, 0.48], [0.07, 0.24], [0.13, 0.08], [0.21, 0], [1, 0]);
const CLAP = line([0, 0], [0.5, 0], [0.503, 1], [0.54, 0.45], [0.62, 0.12], [0.72, 0], [1, 0]);
const PUMP = line([0, 0], [0.12, 0.04], [0.42, 0.6], [0.6, 0.95], [0.96, 1], [1, 0]);
const OFFBEAT: Snap[] = [[0.5, 0.95]];

const bounce = (
  name: string,
  tags: string[],
  volume: number,
  {
    parts,
    snaps = OFFBEAT,
    length = 1 / 4,
    snap = 40,
    bend = 7,
    kick = 0,
    drop = 26,
    clap = 0,
    sub = 0,
    set = {},
    curves,
    moves = [],
    ...design
  }: Bounce,
): Recipe => {
  const drum = parts.length;
  const voices = parts.map((_, id) => id);
  const shapes: NonNullable<Design["curves"]> = {
    0: plucks(snaps),
    1: bends(snaps),
    2: levels(snaps),
  };

  if (clap > 0) shapes[3] = CLAP;
  if (kick > 0) Object.assign(shapes, { 7: KICK, 8: DROP });

  return slap(
    name,
    [...(kick > 0 ? ["Hold one key", "Kick and bass"] : ["Offbeat"]), ...tags, "125 BPM"],
    volume,
    {
      play: "mono",
      shape: [0.0005, 1, 1, 0.05],
      ...design,
      parts: [
        ...parts.map((part) => ({ ...part, volume: 0 })),
        ...(kick > 0 ? [osc(SINE, 0, -1)] : []),
      ],
      sub: sub > 0 ? 0.001 : 0,
      set: {
        "LFO 0": { kParamRate: synced(length).kParamRate, kParamSmooth: 0 },
        "LFO 1": { kParamRate: synced(length).kParamRate, kParamSmooth: 0 },
        "LFO 2": { kParamRate: synced(length).kParamRate, kParamSmooth: 2 },
        ...(kick > 0
          ? {
              "LFO 7": synced(1 / 4),
              "LFO 8": { ...synced(1 / 4), kParamSmooth: 0 },
              [`RoutingSlot ${drum}`]: { kParamRoutingDest: TO_MAIN },
            }
          : {}),
        ...(clap > 0
          ? {
              "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
              "NoiseOsc 3": { kParamNoiseType: "White" },
              "RoutingSlot 3": { kParamRoutingDest: TO_MAIN },
              "LFO 3": { ...synced(1 / 2), kParamSmooth: 0 },
            }
          : {}),
        ...set,
      },
      curves: { ...shapes, ...curves },
      moves: [
        ...parts.map((part, id) => louder(lfo + 2, id, part.volume * 100)),
        ...(bend === 0 ? [] : voices.map((id) => higher(lfo + 1, id, bend))),
        ...(design.filter && snap !== 0
          ? [[lfo, "VoiceFilter 0", "kParamFreq", snap] satisfies [number, string, string, number]]
          : []),
        ...(sub > 0 ? [louder(lfo + 2, 4, sub * 100)] : []),
        ...(kick > 0 ? [louder(lfo + 7, drum, kick * 100), higher(lfo + 8, drum, drop)] : []),
        ...(clap > 0 ? [louder(lfo + 3, 3, clap * 100)] : []),
        ...moves,
      ],
    },
  );
};

export const SLAP_HOUSE: Recipe[] = [
  bounce("Rubber Band Theory", ["Bass", "Rubbery", "Punchy"], 0.59, {
    parts: [osc(SAW, 0.8, -1), osc(SQUARE, 0.6, -1, { kParamFine: 5 })],
    sub: 0.39,
    kick: 0.95,
    clap: 0.4,
    filter: ["MgL24", 0.25, 14, 40],
    snap: 60,
    bend: 15,
    fx: [dirt("kTube", 35, 55), eq(75, 2, 520, 4), squash(30)],
  }),
  bounce("Bungee Cord Instructor", ["Bass", "Spring", "Boing"], 0.62, {
    parts: [osc(SINE, 0.95, 0, {}, ["kFM_OSC", 0.5]), osc(SINE, 0.5, 1, { kParamPitch: 7 })],
    sub: 0.28,
    kick: 0.9,
    filter: ["CombN", 0.55, 60, 30],
    snap: 20,
    bend: 0,
    fx: [dirt("kSoftSat", 45, 60), eq(180, 3, 1500, 3), squash(30)],
    set: { "LFO 5": synced(1 / 4) },
    curves: {
      5: line(
        [0, 0.5],
        [0.5, 0.5],
        [0.505, 1],
        [0.55, 0.1],
        [0.6, 0.85],
        [0.66, 0.24],
        [0.72, 0.7],
        [0.79, 0.38],
        [0.87, 0.56],
        [1, 0.5],
      ),
    },
    moves: [0, 1].flatMap((id) => [higher(lfo + 5, id, 24), higher(fixed, id, -12)]),
  }),
  bounce("Slingshot Basement", ["Bass", "Galloping", "Dark"], 0.63, {
    parts: [
      osc(SQUARE, 0.8, -1, {}, ["kFMP_OSC", 0.3]),
      osc(PULSE, 0.5, -1, { kParamFine: -6 }, ["kPWM", 0.2]),
    ],
    snaps: [
      [0.5, 0.7, 0.8],
      [0.75, 0.96, 1],
    ],
    sub: 0.36,
    kick: 0.95,
    filter: ["B24", 0.4, 55, 60],
    snap: 46,
    bend: 5,
    fx: [dirt("kDiode1", 40, 60), eq(90, 3, 900, 3), squash(35)],
  }),
  bounce("Elastic Waistband", ["Bass", "Octaves", "Funny"], 0.67, {
    parts: [osc(THIN_PULSE, 0.8, 0, uni(5, 0.14), ["kBendNeg", 0.3]), osc(TRIANGLE, 0.7, -1)],
    snaps: [
      [0.125, 0.23, 0.7],
      [0.375, 0.48, 0.8],
      [0.75, 0.98, 1],
    ],
    length: 1 / 2,
    sub: 0.22,
    kick: 0.9,
    filter: ["HB12", 0.36, 45, 40],
    snap: 40,
    bend: -9,
    fx: [CHORUS, dirt("kTube", 30, 50), eq(180, 3, 1600, 8), squash(25)],
    set: { "LFO 5": synced(1 / 2) },
    curves: { 5: line([0, 0], [0.6, 0], [0.601, 1], [1, 1]) },
    moves: [0, 1].map((id) => higher(lfo + 5, id, 12)),
  }),
  bounce("Weightlifter on a Trampoline", ["Bass", "Distorted", "Heavy"], 0.55, {
    parts: [
      osc(SAW, 0.9, -1, uni(3, 0.1, 40), ["kFM_OSC", 0.12]),
      osc(SQUARE, 0.7, -1, { kParamFine: 7 }),
    ],
    sub: 0.39,
    kick: 1,
    drop: 34,
    clap: 0.55,
    filter: ["Scream3LP", 0.4, 40, 60],
    snap: 42,
    bend: 12,
    fx: [dirt("kHardClip", 40, 60), eq(85, 3, 1800, 3), squash(50)],
  }),
  bounce("Kangaroo Night Shift", ["Bass", "Swing", "Ghost notes"], 0.69, {
    parts: [
      osc(SINE, 0.95, -1, {}, ["kFM_OSC", 0.3]),
      osc(TRIANGLE, 0.6, 1, {}, ["kFMP_NOISE", 0.05]),
    ],
    snaps: [
      [0.29, 0.38, 0.3],
      [0.5, 0.74, 1],
      [0.79, 0.93, 0.55],
    ],
    sub: 0.28,
    kick: 0.9,
    filter: ["LadderMg", 0.52, 25, 30],
    snap: 38,
    bend: 4,
    fx: [dirt("kSoftSat", 35, 55), eq(180, 3, 1800, 9), squash(25), room(8, 25)],
    moves: [warping(lfo, 0, 40)],
  }),
  bounce("Duck, Kick, Repeat", ["Bass", "Clean", "Round"], 0.62, {
    parts: [osc(TRIANGLE, 1, -1), osc(SAW, 0.45, 0, uni(4, 0.1))],
    sub: 0.39,
    filter: ["L24", 0.4, 10, 25],
    snap: 44,
    bend: 12,
    fx: [dirt("kSoftSat", 30, 50), eq(200, 3, 1000, 9), squash(30)],
  }),
  bounce("Taffy Puller", ["Bass", "Vowel", "Talking"], 0.67, {
    parts: [osc(SAW, 0.9, -1), osc(THIN_PULSE, 0.6, -1, uni(3, 0.07, 40))],
    snaps: [[0.5, 0.99]],
    sub: 0.33,
    filter: ["FormantTWO", 0.15, 55, 50],
    snap: 0,
    bend: -5,
    fx: [dirt("kTube", 40, 60), eq(120, 5, 2400, 3), squash(35)],
    set: { "LFO 5": synced(1 / 4) },
    curves: { 5: line([0, 0], [0.5, 0], [0.7, 0.8], [0.85, 0.35], [1, 0.9]) },
    moves: [[lfo + 5, "VoiceFilter 0", "kParamFreq", 70]],
  }),
  bounce("Yo-Yo Repair Shop", ["Bass", "Slide", "Wobbly"], 0.53, {
    parts: [
      osc(SQUARE, 0.8, -1, {}, ["kBendPos", 0.3]),
      osc(SAW, 0.5, -1, { ...uni(4, 0.12), kParamPitch: 7 }),
    ],
    snaps: [[0.02, 0.97]],
    sub: 0.33,
    filter: ["MgL12", 0.46, 30, 40],
    snap: 0,
    bend: 0,
    fx: [dirt("kDiode2", 25, 50), eq(200, 3, 1500, 9)],
    set: { "LFO 5": synced(1 / 4) },
    curves: { 5: line([0, 1], [0.2, 0.35], [0.5, 0], [0.8, 0.3], [1, 1]) },
    moves: [
      higher(lfo + 5, 0, -12),
      higher(lfo + 5, 1, -12),
      higher(lfo + 5, 4, -5),
      [lfo + 5, "VoiceFilter 0", "kParamFreq", -28],
      warping(lfo + 5, 0, 40),
    ],
  }),
  bounce("Metal Ruler Off the Desk", ["Bass", "Metallic", "Slap"], 0.58, {
    parts: [
      osc(SINE, 0.9, -1, {}, ["kFM_OSC", 0.2]),
      osc(SINE, 0.45, 1, { kParamCoarsePit: 4.4 }, ["kFMP_OSC", 0.3]),
    ],
    sub: 0.39,
    bend: 3,
    filter: ["LPH12", 0.59, 20, 45],
    snap: 33,
    fx: [dirt("kDiode1", 20, 40), eq(110, 4, 3200, 4), squash(30)],
    moves: [warping(lfo, 0, 65), warping(lfo, 1, 40)],
  }),
  slap("Everything Ducks for the Kick", ["Pad", "Chords", "Pumping", "Wide"], 0.57, {
    parts: [
      osc(SAW, 0.75, -1, uni(9, 0.16)),
      osc(SAW, 0.6, 0, uni(9, 0.2)),
      osc(SQUARE, 0.35, -1, uni(3, 0.08)),
    ],
    sub: 0.19,
    filter: ["L12", 0.56, 10, 20],
    shape: [0.002, 1, 1, 0.12],
    gate: [1 / 4, PUMP],
    fx: [CHORUS, eq(180, 3, 3800, 3), squash(35)],
    set: { "RoutingSlot 4": { kParamRoutingDest: TO_MAIN }, "LFO 5": synced(1 / 4) },
    curves: { 5: PUMP },
    moves: [[lfo + 5, "VoiceFilter 0", "kParamFreq", 18]],
  }),
  slap("Inflatable Pool Organ", ["Organ", "Chords", "Offbeat", "Warm"], 0.48, {
    parts: [osc(SINE, 0.9, -1), osc(SINE, 0.65, 0, { kParamPitch: 7 }), osc(SINE, 0.5, 1)],
    sub: 0.25,
    shape: [0.001, 1, 1, 0.05],
    gate: [1 / 4, line([0, 0], [0.5, 0], [0.507, 1], [0.8, 0.8], [0.93, 0], [1, 0])],
    fx: [
      ["FXChorus", { kParamWet: 35, kParamRate: 5.5, kParamDepth: 6 }],
      dirt("kTube", 45, 70),
      eq(300, 3, 1800, 9),
    ],
    set: {
      "RoutingSlot 4": { kParamRoutingDest: TO_MAIN },
      "LFO 5": { ...synced(1 / 4), kParamSmooth: 0 },
    },
    curves: { 5: bends(OFFBEAT) },
    moves: [0, 1, 2].map((id) => higher(lfo + 5, id, 5)),
  }),
  slap("Suspension Bridge Reese", ["Bass", "Reese", "Pumping", "Rolling"], 0.57, {
    parts: [
      osc(SAW, 0.85, -1, uni(2, 0.24, 60)),
      osc(DRIVEN, 0.6, -1, uni(3, 0.19, 60)),
      osc(SAW, 0.4, 0, uni(4, 0.2)),
    ],
    play: "glide",
    glide: 0.09,
    sub: 0.33,
    filter: ["LN12", 0.59, 30, 50],
    shape: [0.002, 1, 1, 0.06],
    gate: [1 / 4, line([0, 0], [0.2, 0.15], [0.35, 0.9], [0.5, 1], [0.97, 1], [1, 0])],
    fx: [dirt("kTube", 45, 60), FLANGER, eq(95, 3, 1500, 3), squash(40)],
    set: { "RoutingSlot 4": { kParamRoutingDest: TO_MAIN }, "LFO 5": synced(1 / 2) },
    curves: { 5: line([0, 0], [0.5, 1], [1, 0]) },
    moves: [[lfo + 5, "VoiceFilter 0", "kParamFreq", 26]],
  }),
  slap("Slap of the Day", ["Bass", "Pluck", "Single hit", "Punchy"], 0.47, {
    parts: [
      osc(SAW, 0.75, -1, {}, ["kEvenOdd", 0.8]),
      osc(PULSE, 0.6, -1, { kParamFine: 4 }),
      osc(SQUARE, 0.5, 1, { kParamFine: -5 }),
    ],
    play: "mono",
    sub: 0.39,
    filter: ["LP12", 0.42, 35, 50],
    opens: [58, 0.16],
    shape: [0.0005, 0.7, 0.25, 0.06],
    falls: [12, 0.05],
    hiss: [30],
    fx: [dirt("kDiode1", 35, 55), eq(90, 3, 1500, 7), squash(35)],
  }),
  slap("Silicone Wallet", ["Bass", "Pluck", "Hollow", "Single hit"], 0.67, {
    parts: [osc(SQUARE, 0.9, -1), osc(SQUARE, 0.5, 0, { kParamPitch: 7 })],
    play: "mono",
    sub: 0.3,
    filter: ["B12", 0.3, 45, 55],
    opens: [38, 0.22],
    shape: [0.0005, 0.6, 0.15, 0.06],
    falls: [-7, 0.09],
    fx: [dirt("kSoftSat", 55, 80), eq(160, 4, 1300, 9), squash(25)],
  }),
  slap("Rubber Glove Snap", ["Bass", "Slap", "Snappy", "Single hit"], 0.54, {
    parts: [
      osc(TRIANGLE, 0.9, -1, {}, ["kFM_NOISE", 0.05]),
      osc(THIN_PULSE, 0.5, 0, {}, ["kSync", 0.1]),
    ],
    play: "mono",
    sub: 0.39,
    shape: [0.0005, 0.45, 0, 0.05],
    falls: [24, 0.028],
    hiss: [90, "White"],
    filter: ["HP12", 0.15, 20, 30],
    fx: [dirt("kHardClip", 25, 45), eq(100, 4, 2900, 5), squash(45)],
    set: {
      "LFO 5": free(1.4),
      "Env 3": { kParamAttack: 0.012, kParamDecay: 0.018, kParamSustain: 0 },
    },
    moves: [warping(env + 1, 1, 60)],
  }),
  slap("Bubble Wrap Subwoofer", ["Bass", "Sub", "Single hit", "Round"], 0.49, {
    parts: [osc(SINE, 1, -1, {}, ["kBendPos", 0.12]), osc(SQUARE, 0.4, 0, {}, ["kFMP_OSC", 0.2])],
    play: "mono",
    sub: 0.28,
    shape: [0.0005, 0.9, 0.3, 0.07],
    falls: [19, 0.11],
    fx: [crush(12, 45), dirt("kTube", 45, 65), eq(200, 5, 1300, 5)],
  }),
  slap("Nasal Slap Therapy", ["Bass", "Nasal", "Sync", "Single hit"], 0.59, {
    parts: [osc(SAW, 0.85, -1, {}, ["kSync", 0.45]), osc(SAW, 0.5, -1, uni(4, 0.12))],
    play: "mono",
    sub: 0.85,
    filter: ["LB12", 0.54, 40, 45],
    opens: [22, 0.3],
    shape: [0.0005, 0.9, 0.4, 0.06],
    fx: [dirt("kTube", 35, 50), crush(20, 35), eq(100, 4, 1900, 4)],
    moves: [warping(env + 1, 0, 35), warping(modWheel, 0, 30)],
  }),
  slap("Donk on Vacation", ["Bass", "Donk", "Pipe", "Single hit"], 0.61, {
    parts: [
      osc(SINE, 1, 0, {}, ["kFM_OSC", 0.16]),
      osc(SINE, 0.5, 1, { kParamPitch: 5 }),
      osc(TRIANGLE, 0.7, -1),
    ],
    play: "mono",
    sub: 0.19,
    shape: [0.0005, 0.38, 0, 0.08],
    falls: [9, 0.035],
    fx: [dirt("kSoftSat", 40, 60), eq(300, 4, 1500, 9), room(9, 20)],
    set: { "Env 1": { kParamAttack: 0, kParamDecay: 0.06, kParamSustain: 0 } },
    moves: [warping(env + 1, 0, 60), warping(macro + 2, 0, 35)],
    macros: ["Clang"],
  }),
  slap("Pinball Rubber Bass", ["Bass", "Resonating", "Pluck", "Glide"], 0.53, {
    parts: [osc(SQUARE, 0.8, -1), osc(TRIANGLE, 0.6, 1, {}, ["kRM_OSC", 0.6])],
    play: "glide",
    glide: 0.05,
    sub: 0.33,
    filter: ["Phase24P", 0.4, 70, 45],
    opens: [45, 0.3],
    shape: [0.0005, 0.8, 0.35, 0.06],
    fx: [dirt("kDiode2", 30, 50), eq(95, 3, 1400, 3), squash(35)],
    moves: [warping(env + 1, 1, -50), [modWheel, "VoiceFilter 0", "kParamReso", 20]],
  }),
];
