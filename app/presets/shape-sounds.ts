import { SOURCES } from "#synth/patch.ts";

import {
  CHORUS,
  crush,
  DEEP_CHORUS,
  FLANGER,
  free,
  higher,
  louder,
  PHASER,
  warping,
} from "./kit.ts";
import { dirt, room, squash } from "./moving.ts";
import { DRIVEN, PULSE, type Recipe, SAW, SINE, SQUARE, steps, TRIANGLE } from "./recipe.ts";
import { kind, osc, uni } from "./sound.ts";
import { line } from "./speech.ts";

import type { Effect } from "./moving.ts";

const { alternate1, fixed, lfo, macro, modWheel, random1, random2 } = SOURCES;

const arcadia = kind("Arcadia", 150);
const bouncy = kind("Bouncy", 120);
const strings = kind("Strings");
const sitar = kind("Sitar");
const didgeridoo = kind("Didgeridoo", 120);
const engine = kind("Sci-fi engines");
const foley = kind("Foley");
const clock = kind("Clocks", 120);

const eq = (low: number, lowGain: number, high: number, highGain: number): Effect => [
  "FXEQ",
  { kParamFreq1: low, kParamGain1: lowGain, kParamFreq2: high, kParamGain2: highGain },
];
const once = (seconds: number) => ({
  kParamBeatSync: false,
  kParamRate: 1 / seconds,
  kParamMode: "Envelope",
});
const FILTERED = { kParamRoutingDest: "kRoutingDestFilter" };
const tube = (type: string, cutoff: number, resonance: number): Recipe["settings"] => ({
  "VoiceFilter 0": {
    kParamEnable: true,
    kParamType: type,
    kParamFreq: cutoff,
    kParamReso: resonance,
    kParamKeyTrack: true,
  },
  "RoutingSlot 0": FILTERED,
  "RoutingSlot 1": FILTERED,
  "RoutingSlot 2": FILTERED,
  "RoutingSlot 3": FILTERED,
});
const SPRING = line(
  [0, 1],
  [0.08, 0.12],
  [0.18, 0.78],
  [0.29, 0.3],
  [0.41, 0.63],
  [0.54, 0.42],
  [0.68, 0.55],
  [0.84, 0.48],
  [1, 0.5],
);
const FALL = line([0, 1], [0.12, 0.6], [0.35, 0.25], [1, 0]);
const HOPS = line(
  [0, 1],
  [0.2, 0.15],
  [0.24, 0],
  [0.25, 0.9],
  [0.4, 0.12],
  [0.43, 0],
  [0.44, 0.8],
  [0.56, 0.1],
  [0.58, 0],
  [0.59, 0.7],
  [0.68, 0.08],
  [0.69, 0],
  [0.7, 0.6],
  [0.77, 0],
  [0.78, 0.5],
  [0.84, 0],
  [0.85, 0.4],
  [0.89, 0],
  [0.9, 0.3],
  [0.94, 0],
  [0.95, 0.35],
  [1, 0.3],
);
const RISE = line([0, 0], [0.4, 0.55], [1, 1]);

export const SHAPE_SOUNDS: Record<string, Recipe[]> = {
  Arcadia: [
    arcadia("Sunrise Over Level Nine", ["Chords", "Fifths", "Bright", "Wide"], 0.58, {
      parts: [
        osc(SAW, 0.75, -1, { ...uni(10, 0.13), kParamUnisonStack: "kOctaveFifth2" }),
        osc(PULSE, 0.45, 0, uni(6, 0.16), ["kSync", 0.15]),
        osc(SQUARE, 0.4, -1),
      ],
      falls: [-12, 0.1],
      shape: [0.006, 1.6, 0.6, 0.12],
      gate: [1 / 6, line([0, 1], [0.6, 0.75], [0.62, 0.1], [1, 0.1])],
      fx: [dirt("kSoftSat", 30, 50), eq(260, 4, 3600, 3), squash(35)],
      set: { "LFO 7": free(0.35) },
      moves: [warping(lfo + 7, 1, 55)],
    }),
    arcadia("Cartridge Titan Bass", ["Bass", "Chiptune", "8-bit", "Trill"], 0.51, {
      parts: [
        osc(SQUARE, 0.85, -1),
        osc(PULSE, 0.55, 0, {}, ["kPWM", 0.2]),
        osc(SQUARE, 0.4, 0, { kParamFine: 5 }),
      ],
      play: "mono",
      sub: 0.8,
      shape: [0.0005, 1, 0.85, 0.04],
      fx: [crush(35, 60), dirt("kTube", 45, 70), eq(110, 3, 2500, 2), squash(30)],
      set: { "LFO 7": free(15), "LFO 8": free(0.8) },
      curves: { 7: steps(0, 0.5, 1, 0.5) },
      moves: [
        higher(lfo + 7, 1, 24),
        higher(lfo + 7, 2, 12),
        warping(lfo + 8, 1, 60),
        [modWheel, "LFO 7", "kParamRate", 20],
      ],
    }),
    arcadia("Floating Save Point", ["Pad", "Dreamy", "Glittering", "Slow"], 0.79, {
      parts: [
        osc(TRIANGLE, 0.75, -1, uni(5, 0.09)),
        osc(SAW, 0.4, 0, uni(6, 0.15)),
        osc(SINE, 0.7, 1, {}, ["kFM_OSC", 0.2]),
      ],
      filter: ["LBH12", 0.55, 25, 15],
      shape: [0.25, 1, 1, 0.6],
      fx: [CHORUS, room(20, 60), eq(240, 3, 3400, 4)],
      set: { "LFO 7": free(1.6), "LFO 8": free(6.4), "LFO 9": free(0.13) },
      curves: {
        7: steps(0, 0.292, 0.5, 0.792, 1, 0.5, 0.792, 0.292),
        8: line([0, 1], [0.3, 0.35], [1, 0]),
      },
      moves: [
        higher(lfo + 7, 2, 24),
        louder(lfo + 8, 2, 30),
        louder(fixed, 2, -40),
        [lfo + 9, "VoiceFilter 0", "kParamVar", 70],
      ],
    }),
  ],
  Bouncy: [
    bouncy("Moon Boot Bass", ["Bass", "Slow bounce", "FM", "Low gravity"], 0.62, {
      parts: [
        osc(SINE, 0.95, -1, {}, ["kFM_OSC", 0.12]),
        osc(SINE, 0, 0, { kParamPitch: 7 }),
        osc(DRIVEN, 0.4, -1, uni(4, 0.09, 80)),
      ],
      play: "mono",
      sub: 0.4,
      shape: [0.002, 1, 0.8, 0.09],
      fx: [PHASER, dirt("kSinFold", 22, 50), eq(120, 3, 1900, 3), squash(30)],
      set: { "LFO 7": once(1.7) },
      curves: { 7: SPRING },
      moves: [
        warping(lfo + 7, 0, 60),
        louder(lfo + 7, 2, 40),
        louder(fixed, 2, -20),
        ...[0, 2].flatMap((id) => [higher(lfo + 7, id, 24), higher(fixed, id, -12)]),
      ],
    }),
    bouncy("Inflatable Castle Chords", ["Chords", "Spring", "Squeaky", "Wide"], 0.58, {
      parts: [
        osc(PULSE, 0.7, 0, uni(6, 0.1), ["kPWM", 0.25]),
        osc(TRIANGLE, 0.7, -1, uni(3, 0.06)),
        osc(SINE, 0.45, 1, {}, ["kFM_OSC", 0.2]),
      ],
      sub: 0.45,
      filter: ["LadderMg", 0.5, 30, 30],
      shape: [0.002, 1.4, 0.4, 0.12],
      fx: [CHORUS, squash(35)],
      set: { "LFO 7": once(0.8) },
      curves: { 7: SPRING },
      moves: [
        [lfo + 7, "VoiceFilter 0", "kParamFreq", 38],
        warping(lfo + 7, 0, 55),
        ...[0, 1, 2].flatMap((id) => [higher(lfo + 7, id, 2.4), higher(fixed, id, -1.2)]),
      ],
    }),
    bouncy(
      "Pogo Stick Down the Stairs",
      ["Bass", "Repeating", "Faster and faster", "Funny"],
      0.62,
      {
        parts: [
          osc(SQUARE, 0.7, 0, {}, ["kFM_OSC", 0.25]),
          osc(TRIANGLE, 0.9, -1),
          osc(SAW, 0.45, 0, uni(3, 0.12)),
        ],
        play: "mono",
        filter: ["MgL12", 0.42, 40, 50],
        shape: [0.001, 1, 1, 0.06],
        fx: [dirt("kTube", 40, 65), eq(140, 5, 2700, 3), squash(30)],
        set: { "LFO 7": once(1.8) },
        curves: { 7: HOPS },
        moves: [
          ...[0, 1, 2].flatMap((id) => [
            louder(lfo + 7, id, 60),
            louder(fixed, id, -45),
            higher(lfo + 7, id, 7),
            higher(fixed, id, -2.1),
          ]),
          [lfo + 7, "VoiceFilter 0", "kParamFreq", 35],
          [macro + 2, "LFO 7", "kParamRate", 10],
        ],
        macros: ["More stairs"],
      },
    ),
  ],
  Strings: [
    strings("Velvet String Machine", ["Ensemble", "Analog", "Pad", "70s"], 0.52, {
      parts: [
        osc(SAW, 0.7, 0, uni(6, 0.11)),
        osc(SAW, 0.4, -1, uni(4, 0.08)),
        osc(SAW, 0.4, 1, uni(6, 0.13)),
      ],
      filter: ["L6", 0.82, 0, 10],
      shape: [0.12, 1, 1, 0.4],
      shakes: [5.6, 9],
      fx: [PHASER, DEEP_CHORUS, eq(220, 4, 5200, -3)],
    }),
    strings("Cello in a Velvet Jacket", ["Bowed", "Solo", "Expressive", "Low"], 0.63, {
      parts: [
        osc(SAW, 0.85, 0, { kParamFine: -3 }),
        osc(PULSE, 0.5, 0, { kParamFine: 4 }, ["kPWM", 0.2]),
        osc(TRIANGLE, 0.35, -1),
      ],
      play: "glide",
      glide: 0.05,
      filter: ["MgL12", 0.66, 8, 35],
      opens: [14, 0.25],
      shape: [0.07, 1, 0.95, 0.12],
      shakes: [5.1, 26],
      hiss: [7, "Pink", true],
      fx: [eq(210, 6, 1100, 4), eq(480, -4, 2900, 5), room(14, 40)],
      set: {
        "LFO 7": free(3.3),
        "LFO 4": { kParamBeatSync: false, kParamRate: 5.1, kParamRise: 0.7 },
      },
      moves: [
        warping(lfo + 7, 1, 18),
        [lfo + 4, "VoiceFilter 0", "kParamFreq", 5],
        [random1, "VoiceFilter 0", "kParamFreq", 5],
      ],
    }),
    strings("Forty Bows Down", ["Section", "Short", "Cinematic", "Marcato"], 0.57, {
      parts: [
        osc(SAW, 0.8, 0, { ...uni(12, 0.24), kParamDetuneMode: "kDetuneRandom" }),
        osc(SAW, 0.75, -1, { ...uni(8, 0.2), kParamDetuneMode: "kDetuneRandom" }),
        osc(SAW, 0.4, 1, uni(6, 0.2)),
      ],
      falls: [-0.7, 0.07],
      shape: [0.035, 0.5, 0.25, 0.22],
      hiss: [22, "Pink"],
      fx: [
        ["FXEQ", { kParamFreq1: 290, kParamGain1: 6, kParamFreq2: 1050, kParamGain2: 5 }],
        eq(520, -6, 5200, -4),
        room(20, 45),
      ],
      set: {
        "Env 3": { kParamAttack: 0.004, kParamDecay: 0.13, kParamSustain: 0.05 },
        "LFO 7": free(9),
      },
      curves: { 7: line([0, 0.6], [0.3, 1], [0.6, 0.55], [1, 0.6]) },
      moves: [louder(lfo + 7, 0, 14), louder(lfo + 7, 1, 12)],
    }),
  ],
  Sitar: [
    sitar("Circuit Board Sitar", ["Pluck", "Buzz", "Sync", "Analog"], 0.45, {
      parts: [
        osc(SAW, 0.8, 0, {}, ["kSync", 0.1]),
        osc(SAW, 0.5, 0, { kParamFine: 5 }),
        osc(PULSE, 0.5, -1, uni(3, 0.05)),
      ],
      sub: 0.35,
      filter: ["MgL12", 0.52, 28, 45],
      opens: [34, 0.5],
      shape: [0.0005, 2.4, 0, 0.35],
      falls: [0.6, 0.12],
      hiss: [40, "White"],
      fx: [dirt("kDiode1", 28, 55), eq(180, 4, 3100, 5)],
      set: {
        "LFO 7": once(1.6),
        "Env 3": { kParamAttack: 0, kParamDecay: 0.012, kParamSustain: 0 },
      },
      curves: { 7: FALL },
      moves: [warping(lfo + 7, 0, 70), ...[0, 1, 2].map((id) => higher(modWheel, id, 5))],
    }),
    sitar("Voltage Tanpura", ["Drone", "Fifth", "Hypnotic", "Deep"], 0.42, {
      parts: [
        osc(SAW, 0.7, -1, uni(3, 0.04), ["kSync", 0.05]),
        osc(DRIVEN, 0.5, -1, { ...uni(3, 0.05), kParamPitch: 7 }, ["kBendPos", 0.1]),
        osc(SAW, 0.45, 0, uni(4, 0.06), ["kSync", 0.05]),
      ],
      sub: 0.4,
      filter: ["L12", 0.78, 15, 30],
      shape: [0.02, 1, 1, 0.5],
      fx: [dirt("kSoftSat", 35, 60), FLANGER],
      set: { "LFO 7": free(0.42), "LFO 8": free(0.31), "LFO 9": free(0.53) },
      curves: { 7: FALL, 8: FALL, 9: FALL },
      moves: [
        warping(lfo + 7, 0, 60),
        warping(lfo + 8, 1, 65),
        warping(lfo + 9, 2, 50),
        louder(lfo + 7, 0, 18),
        louder(lfo + 8, 1, 22),
        louder(lfo + 9, 2, 20),
      ],
    }),
    sitar("Sitar the Size of a Bridge", ["Bass", "Pluck", "Resonating", "Huge"], 0.53, {
      parts: [osc(SAW, 0.75, -1), osc(TRIANGLE, 0.35, -1), osc(SQUARE, 0, 0, {}, ["kSync", 0.6])],
      play: "mono",
      sub: 0.2,
      shape: [0.0005, 3.2, 0, 0.12],
      hiss: [95, "White"],
      fx: [dirt("kDiode2", 35, 60), eq(120, 4, 2800, 5), squash(40)],
      set: {
        ...tube("CombP", 0.3525, 88),
        "LFO 7": { ...once(0.9) },
        "Env 3": { kParamAttack: 0, kParamDecay: 0.025, kParamSustain: 0 },
      },
      curves: { 7: FALL },
      moves: [
        warping(lfo + 7, 2, -45),
        louder(lfo + 7, 2, 50),
        louder(lfo + 7, 0, 25),
        louder(fixed, 0, -25),
      ],
    }),
  ],
  Didgeridoo: [
    didgeridoo("Didgeridoo Made of Voltage", ["Drone", "Vocal", "Breathing", "Analog"], 0.64, {
      parts: [
        osc(PULSE, 0.85, -1, { kParamFine: -4 }, ["kPWM", 0.25]),
        osc(SAW, 0.5, -1, { kParamFine: 5 }),
        osc(TRIANGLE, 0.6, -1),
      ],
      play: "mono",
      sub: 0.65,
      filter: ["FormantONE", 0.1, 45, 35],
      shape: [0.04, 1, 1, 0.12],
      hiss: [9, "Pink", true],
      fx: [dirt("kTube", 30, 60), eq(120, 5, 2200, 2), room(12, 40)],
      set: { "LFO 7": free(2.4), "LFO 8": free(0.6) },
      curves: { 7: line([0, 0], [0.3, 0.9], [0.45, 0.2], [0.7, 0.6], [1, 0]) },
      moves: [
        [lfo + 7, "VoiceFilter 0", "kParamFreq", 55],
        [lfo + 8, "VoiceFilter 0", "kParamReso", 25],
        warping(lfo + 7, 0, 25),
      ],
    }),
    didgeridoo("Termite Subwoofer", ["Bass", "Gnawing", "Hollow", "Pipe"], 0.58, {
      parts: [
        osc(PULSE, 0.6, -1, { kParamFine: 4 }),
        osc(SQUARE, 0.55, -1, {}, ["kFMP_OSC", 0.2]),
        osc(SINE, 0.6, -1),
      ],
      play: "mono",
      sub: 0.6,
      shape: [0.02, 1, 1, 0.08],
      hiss: [70, "Geiger", true],
      fx: [dirt("kDiode2", 40, 65), eq(130, 4, 1800, 4), squash(35)],
      set: {
        ...tube("CombL6N", 0.27, 88),
        "LFO 7": { ...free(17), kParamType: "RandomSH", kParamSmooth: 15 },
        "LFO 8": free(1.3),
      },
      moves: [
        louder(lfo + 7, 0, 35),
        louder(fixed, 0, -25),
        warping(lfo + 7, 1, 45),
        louder(lfo + 8, 2, -30),
        [modWheel, "LFO 7", "kParamRate", 15],
      ],
    }),
    didgeridoo("Eucalyptus Overtones", ["Drone", "Overtone singing", "Whistling", "Low"], 0.75, {
      parts: [
        osc(SAW, 0.8, -1),
        osc(PULSE, 0.5, -1, { kParamFine: 5 }),
        osc(TRIANGLE, 0.35, -1, {}, ["kAM_NOISE", 0.3]),
      ],
      play: "mono",
      sub: 0.2,
      filter: ["B24", 0.55, 82, 35],
      shape: [0.05, 1, 1, 0.12],
      hiss: [6, "Pink", true],
      fx: [dirt("kSoftSat", 45, 65), eq(260, 6, 1600, 7), squash(30), room(14, 30)],
      set: {
        "LFO 7": { ...free(4.4), kParamType: "RandomSH", kParamSmooth: 22 },
        "RoutingSlot 2": { kParamRoutingDest: "kRoutingDestMaster" },
      },
      moves: [
        [lfo + 7, "VoiceFilter 0", "kParamFreq", 22],
        [modWheel, "LFO 7", "kParamRate", 10],
      ],
    }),
  ],
  "Sci-fi engines": [
    engine("Dreadnought at Idle", ["Drone", "Huge", "Rumble", "Throttle"], 0.46, {
      parts: [
        osc(SAW, 0.8, -1, uni(7, 0.1, 70)),
        osc(SQUARE, 0.6, -2, uni(3, 0.08, 40)),
        osc(DRIVEN, 0.45, -1, { ...uni(4, 0.12), kParamPitch: 7 }),
      ],
      sub: 0.6,
      filter: ["LadderMg", 0.55, 18, 60],
      shape: [0.35, 1, 1, 0.6],
      hiss: [16, "Brown", true],
      fx: [PHASER, dirt("kTube", 40, 65), room(26, 40)],
      set: { "LFO 7": free(7.3), "LFO 8": free(0.13) },
      moves: [
        louder(lfo + 7, 1, 28),
        [lfo + 8, "VoiceFilter 0", "kParamFreq", 14],
        [modWheel, "LFO 7", "kParamRate", 22],
        ...[0, 1, 2].map((id) => higher(modWheel, id, 12)),
      ],
    }),
    engine("Ion Drive Cathedral", ["Pad", "Metallic", "Epic", "Chords"], 0.5, {
      parts: [
        osc(TRIANGLE, 0.8, -1, uni(6, 0.1), ["kRM_OSC2", 0.55]),
        osc(SAW, 0.5, 0, uni(7, 0.13)),
        osc(SINE, 0.5, -1, { kParamCoarsePit: 7.02 }, ["kFM_OSC", 0.18]),
      ],
      sub: 0.35,
      filter: ["MgL12", 0.68, 14, 25],
      shape: [0.5, 1, 1, 0.8],
      fx: [FLANGER, dirt("kSoftSat", 30, 50), room(34, 60)],
      set: { "LFO 7": free(0.11), "LFO 8": free(0.19) },
      moves: [
        warping(lfo + 7, 2, 30),
        [lfo + 8, "VoiceFilter 0", "kParamFreq", 18],
        warping(lfo + 8, 0, 35),
        [modWheel, "WTOsc 2", "kParamWarp", 30],
      ],
    }),
    engine("Antigravity Lift", ["Riser", "Hum", "FM", "Smooth"], 0.46, {
      parts: [
        osc(SINE, 0.85, -1, uni(3, 0.05), ["kFM_OSC", 0.3]),
        osc(SINE, 0.5, 0, { kParamCoarsePit: 0.12 }, ["kFM_OSC2", 0.25]),
        osc(SQUARE, 0.5, -2, uni(4, 0.09)),
      ],
      sub: 0.7,
      filter: ["L18", 0.52, 30, 45],
      shape: [0.25, 1, 1, 0.5],
      fx: [CHORUS, dirt("kTapeSat", 45, 65), squash(30)],
      set: { "LFO 7": once(4), "LFO 8": free(11) },
      curves: { 7: RISE },
      moves: [
        [lfo + 7, "VoiceFilter 0", "kParamFreq", 32],
        warping(lfo + 7, 0, 30),
        ...[0, 1, 2].map((id) => higher(lfo + 7, id, 12)),
        louder(lfo + 8, 2, 30),
        [lfo + 7, "LFO 8", "kParamRate", 15],
      ],
    }),
  ],
  Foley: [
    foley("Thunder Over the Barn", ["Weather", "Storm", "Rumble", "Long"], 0.43, {
      parts: [
        osc(SINE, 0.7, 0, { kParamPitchTrack: false, kParamCoarsePit: -19 }, ["kFM_NOISE", 0.6]),
        osc(TRIANGLE, 0.5, 0, { kParamPitchTrack: false, kParamCoarsePit: -26 }, [
          "kFM_NOISE",
          0.7,
        ]),
      ],
      filter: ["L12", 0.36, 5, 55],
      opens: [48, 0.35],
      shape: [0.004, 4.5, 0, 1.6],
      hiss: [85, "Brown", true],
      fx: [dirt("kTube", 45, 60), eq(90, 5, 1800, 2), room(40, 60)],
      set: {
        "LFO 7": { ...free(9), kParamType: "RandomSH", kParamSmooth: 35 },
        "LFO 8": { ...free(2.3), kParamType: "RandomSH", kParamSmooth: 60 },
      },
      moves: [
        louder(lfo + 7, 3, -45),
        louder(lfo + 8, 0, -45),
        [lfo + 8, "VoiceFilter 0", "kParamFreq", 16],
        [random1, "VoiceFilter 0", "kParamFreq", 10],
      ],
    }),
    foley("Bank Vault Slams Shut", ["Metal", "Door", "Impact", "Heavy"], 0.47, {
      parts: [
        osc(SINE, 0.7, 0, { kParamPitchTrack: false, kParamCoarsePit: -14.3, ...uni(5, 0.5) }, [
          "kFM_OSC",
          0.35,
        ]),
        osc(SINE, 0.45, 0, { kParamPitchTrack: false, kParamCoarsePit: 3.7, ...uni(7, 0.7) }, [
          "kFM_OSC",
          0.25,
        ]),
        osc(TRIANGLE, 0.95, 0, { kParamPitchTrack: false, kParamCoarsePit: -21 }),
      ],
      filter: ["L12", 0.5, 8, 50],
      opens: [40, 0.18],
      falls: [14, 0.05],
      shape: [0.0005, 2.2, 0, 1.2],
      hiss: [80, "Pink"],
      fx: [dirt("kDiode1", 40, 60), eq(95, 6, 2300, 3), squash(35), room(24, 55)],
      set: { "Env 3": { kParamAttack: 0, kParamDecay: 0.06, kParamSustain: 0 } },
      moves: [[random2, "VoiceFilter 0", "kParamFreq", 8]],
    }),
    foley("Stone Down the Well", ["Water", "Drop", "Deep", "Echoing"], 0.59, {
      parts: [
        osc(SINE, 0.95, 0),
        osc(SINE, 0.5, 1, { kParamCoarsePit: 3.4 }),
        osc(TRIANGLE, 0.7, -1),
      ],
      falls: [-17, 0.13],
      shape: [0.001, 0.32, 0, 0.3],
      hiss: [45, "Pink"],
      fx: [
        ["FXReverb", { kParamType: "kHall", kParamSize: 48, kParamWet: 42 }],
        eq(150, 4, 2600, 1),
        squash(20),
      ],
      set: {
        "LFO 7": once(0.22),
        "Env 3": { kParamAttack: 0.002, kParamDecay: 0.11, kParamSustain: 0 },
      },
      curves: { 7: line([0, 1], [0.35, 0.1], [0.45, 0.8], [0.7, 0], [1, 0.4]) },
      moves: [louder(lfo + 7, 1, -40), higher(random1, 1, 4)],
    }),
  ],
  Clocks: [
    clock("Big Ben's Bigger Brother", ["Bell", "Tower", "Tolling", "Huge"], 0.43, {
      parts: [
        osc(SINE, 0.8, 0, uni(2, 0.02), ["kFM_OSC", 0.22]),
        osc(SINE, 0.6, 1, { kParamCoarsePit: 3.1 }, ["kFM_OSC2", 0.3]),
        osc(SINE, 0.75, -1, uni(2, 0.03)),
      ],
      sub: 0.5,
      shape: [0.001, 7, 0, 2],
      hiss: [55, "Pink"],
      fx: [dirt("kSoftSat", 35, 55), eq(130, 3, 2400, 3), room(38, 45)],
      set: {
        "Env 3": { kParamAttack: 0, kParamDecay: 0.03, kParamSustain: 0 },
        "LFO 7": once(2.5),
        "LFO 8": free(1.7),
      },
      curves: { 7: FALL },
      moves: [
        warping(lfo + 7, 0, 38),
        warping(lfo + 7, 1, 40),
        louder(lfo + 7, 1, 30),
        louder(fixed, 1, -25),
        louder(lfo + 8, 2, -14),
      ],
    }),
    clock("Tock of the Titan", ["Tick", "Wood", "Deep", "Alternating"], 0.48, {
      parts: [
        osc(TRIANGLE, 0.9, 0, { kParamPitchTrack: false, kParamCoarsePit: -9 }),
        osc(SINE, 0.7, 0, { kParamPitchTrack: false, kParamCoarsePit: 9.6 }, ["kFM_OSC", 0.3]),
        osc(SQUARE, 0.35, 0, { kParamPitchTrack: false, kParamCoarsePit: 24.4 }),
      ],
      filter: ["L12", 0.46, 20, 45],
      opens: [42, 0.05],
      falls: [9, 0.018],
      shape: [0.0005, 0.26, 0, 0.2],
      hiss: [85, "White"],
      fx: [dirt("kTube", 40, 60), eq(170, 5, 2700, 4), squash(35), room(16, 45)],
      set: { "Env 3": { kParamAttack: 0, kParamDecay: 0.014, kParamSustain: 0 } },
      moves: [
        ...[0, 1, 2].map((id) => higher(alternate1, id, 4)),
        [alternate1, "VoiceFilter 0", "kParamFreq", 8],
      ],
    }),
    clock("Mainspring Bass", ["Bass", "Mechanical", "Ratchet", "Wound up"], 0.6, {
      parts: [
        osc(SAW, 0.5, -1),
        osc(SQUARE, 0.6, 2, { kParamCoarsePit: 4.3 }, ["kRM_OSC", 0.9]),
        osc(TRIANGLE, 0.45, -1),
      ],
      play: "mono",
      sub: 0.45,
      shape: [0.001, 1, 0.9, 0.06],
      hiss: [90, "White", true],
      fx: [dirt("kDiode2", 35, 60), eq(110, 3, 2900, 4), squash(35)],
      set: {
        ...tube("CombP", 0.3525, 75),
        "RoutingSlot 2": { kParamRoutingDest: "kRoutingDestMaster" },
        "LFO 7": free(6),
        "LFO 8": once(3),
      },
      curves: {
        7: line([0, 1], [0.06, 0.1], [0.12, 0], [0.5, 0], [0.501, 0.6], [0.56, 0.05], [1, 0]),
        8: RISE,
      },
      moves: [
        louder(lfo + 7, 0, 40),
        louder(fixed, 0, -30),
        louder(lfo + 7, 1, 85),
        louder(fixed, 1, -50),
        louder(lfo + 7, 3, 60),
        louder(fixed, 3, -90),
        [lfo + 8, "LFO 7", "kParamRate", 12],
        [modWheel, "LFO 7", "kParamRate", 20],
      ],
    }),
  ],
};
