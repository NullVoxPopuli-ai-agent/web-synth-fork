import { SOURCES } from "#synth/patch.ts";

import {
  BALL_BOUNCE,
  BOING,
  BOING_BODY,
  CLEAN_BASS,
  COIL_SPRING,
  CRUNCH_BASS,
  DOORSTOP_SPRING,
  GROWL_BASS,
  MATTRESS_SPRING,
  placeOf,
  ROUND_BASS,
  RUBBER_BASS,
  RUBBER_BOX,
  RUBBER_FAT,
  RUBBER_SNAP,
  RUBBER_THIN,
  SLAP_BASS,
  SLIDE_BASS,
  SLINKY,
  SPRING_PILE,
  SWELL_BASS,
  WIRE_SPRING,
} from "./bounce-waves.ts";
import { dirt, type Effect, type Layer, MONO, moving, room, squash, wide } from "./moving.ts";
import { bars, keys, type Recipe, riff, stepsOf } from "./recipe.ts";
import { line } from "./speech.ts";
import { scene, type Take } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";

const { env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 80 };
/** A riff needs each note to start again */
const STACCATO = { ...MONO, kParamLegato: false, kParamPortamentoTime: 0 };

/** Which overtone is the loudest, at which time: measured in four cartoon springs */
const path = (seconds: number, ...points: [at: number, overtone: number][]) =>
  line(...points.map(([at, overtone]): [number, number] => [at / seconds, placeOf(overtone)]));

const RISING = path(1.2, [0, 9], [0.3, 14], [0.7, 12], [1.2, 9]);
const WOBBLY = path(
  1.2,
  [0, 8],
  [0.06, 11],
  [0.13, 15],
  [0.24, 9.5],
  [0.34, 13],
  [0.45, 10],
  [0.56, 12],
  [0.68, 10.4],
  [0.8, 11.5],
  [1.2, 11],
);
const JUMPY = path(
  1.2,
  [0, 10],
  [0.06, 11],
  [0.12, 17],
  [0.18, 13],
  [0.24, 15],
  [0.3, 14],
  [0.4, 15],
  [1.2, 13],
);
const CLIMBING = path(1.2, [0, 10], [0.6, 20], [1.2, 22]);

/** The part that moves, and the part under it that stays */
const spring = (curve: Layer["curve"], octave = 0, loud = 0.42): Layer[] => [
  { wave: BOING, seconds: 1.2, curve, octave, volume: 0 },
  { wave: BOING_BODY, seconds: 1.2, octave, volume: loud },
];
/** The part that moves is quiet sooner */
const FADING: Recipe["settings"] = {
  "Env 1": { kParamAttack: 0.0005, kParamDecay: 2.4, kParamSustain: 0, kParamRelease: 0.2 },
};
const FADE: [number, string, string, number] = [env + 1, "Oscillator 0", "kParamVolume", 95];

type More = Partial<Omit<Recipe, "name" | "tags">>;

const hit = (
  name: string,
  tags: string[],
  volume: number,
  takes: Take[],
  effects: Effect[] = [],
  more: More = {},
): Recipe =>
  scene({
    name,
    tags,
    volume,
    release: 1.2,
    size: -12,
    takes: takes.map((take) => ({ wild: 0.5, ...take })),
    effects: [...effects, room(8)],
    macros: ["Bigger", "Room"],
    ...more,
    modulations: [
      [macro + 1, `FXReverb ${effects.length}`, "kParamWet", 45],
      ...(more.modulations ?? []),
    ],
  });

/** Computed from recordings of springs, balls and basses. The rubber bands are a model of one. */
export const BOUNCE: Recipe[] = [
  // rubber bands
  moving({
    name: "Rubber Band Bass",
    tags: ["Bass", "Rubber", "Pluck", "Mono"],
    volume: 0.8,
    sub: 0.5,
    layers: [
      { wave: RUBBER_BASS, seconds: 0.9 },
      { wave: BOING, seconds: 0.5, curve: line([0, 0.55], [0.4, 0.2], [1, 0]), volume: 0.35 },
    ],
    decay: 1.6,
    drop: [2.5, 0.12],
    effects: [dirt("kSoftSat", 20, 50), squash(30), room(5, 20, "kPlate")],
    modulations: [
      [velocity, "Env 3", "kParamDecay", 4],
      [macro, "Env 3", "kParamDecay", 12],
      [macro + 1, "FXDistortion 0", "kParamDrive", 60],
      [modWheel, "Oscillator 1", "kParamVolume", 45],
    ],
    macros: ["Stretch", "Dirt"],
  }),
  moving({
    name: "Shoebox Guitar",
    tags: ["Rubber", "Pluck", "Keys"],
    volume: 0.62,
    global: { kParamPolyCount: 12 },
    layers: [
      { wave: RUBBER_BASS, seconds: 0.7, octave: 0 },
      { wave: RUBBER_BASS, seconds: 0.5, octave: 0, volume: 0.5, settings: { kParamFine: 9 } },
    ],
    decay: 1.2,
    release: 0.3,
    drop: [1.2, 0.09],
    effects: [
      ["FXEQ", { kParamFreq1: 210, kParamGain1: 5, kParamFreq2: 1900, kParamGain2: 5 }],
      room(14, 25, "kPlate"),
    ],
    modulations: [
      [random1, "Oscillator 0", "kParamFine", 5],
      [macro, "Env 3", "kParamDecay", 14],
      [macro + 1, "FXReverb 1", "kParamWet", 40],
    ],
    macros: ["Stretch", "Room"],
  }),
  hit("Rubber Band on a Box", ["Rubber", "Pluck", "Foley"], 0.97, [{ wave: RUBBER_BOX }]),
  hit("Thin Little Band", ["Rubber", "Pluck", "Foley"], 1, [{ wave: RUBBER_THIN }]),
  hit("Tractor Tire Band", ["Rubber", "Bass", "Foley"], 0.92, [
    { wave: RUBBER_FAT },
    { wave: RUBBER_SNAP, volume: 0.3, pitch: -7 },
  ]),
  hit("Ouch! Rubber Band Snap", ["Rubber", "Snap", "Foley", "Percussion"], 1, [
    { wave: RUBBER_SNAP },
  ]),
  // springs
  hit("Doorstop Doiiing", ["Spring", "Funny", "Foley"], 0.77, [{ wave: DOORSTOP_SPRING }]),
  hit("Fat Coil Spring", ["Spring", "Foley"], 0.7, [
    { wave: COIL_SPRING },
    { wave: RUBBER_FAT, volume: 0.35, pitch: 7 },
  ]),
  hit("Mousetrap Wire", ["Spring", "Foley"], 0.83, [{ wave: WIRE_SPRING }]),
  hit("Jumping on the Bed", ["Spring", "Funny", "Foley"], 0.9, [
    { wave: MATTRESS_SPRING },
    { wave: COIL_SPRING, volume: 0.3, pitch: -5 },
  ]),
  hit(
    "Slinky Laser",
    ["Spring", "Laser", "Sci-fi"],
    0.71,
    [{ wave: SLINKY }],
    [["FXDelay", { kParamWet: 16, kParamFeedback: 40 }]],
  ),
  hit("Drawer Full of Springs", ["Spring", "Funny", "Foley"], 0.8, [{ wave: SPRING_PILE }]),
  hit("Bouncing Ball", ["Bouncy", "Foley"], 0.78, [{ wave: BALL_BOUNCE }]),
  // springs that play notes
  moving({
    name: "Cartoon Boing",
    tags: ["Spring", "Funny", "Lead", "Mono"],
    volume: 0.78,
    layers: spring(WOBBLY),
    settings: FADING,
    decay: 1.6,
    release: 0.3,
    effects: [squash(25), room(10)],
    modulations: [
      FADE,
      [macro, "LFO 0", "kParamRate", 18],
      [macro + 1, "FXReverb 1", "kParamWet", 45],
    ],
    macros: ["Faster", "Room"],
  }),
  moving({
    name: "Jaw Harp Cowboy",
    tags: ["Spring", "Lead", "Funny", "Mono"],
    volume: 0.92,
    layers: spring(JUMPY, 0, 0.4),
    settings: {
      ...FADING,
      "LFO 5": { kParamRate: bars(1 / 4), kParamMode: "Free" },
    },
    decay: 2.4,
    release: 0.3,
    effects: [dirt("kSoftSat", 20, 40), room(12)],
    modulations: [
      FADE,
      // the mouth that opens and closes
      [modWheel, "WTOsc 0", "kParamTablePos", 45, lfo + 5],
      [macro, "WTOsc 0", "kParamTablePos", 30],
      [macro + 1, "FXReverb 1", "kParamWet", 45],
    ],
    macros: ["Mouth", "Canyon"],
  }),
  // bouncy basses
  moving({
    name: "Boing Boing Bass",
    tags: ["Bass", "Spring", "Bouncy", "Mono"],
    volume: 0.67,
    sub: 0.55,
    layers: spring(RISING, -1),
    settings: FADING,
    decay: 1.3,
    drop: [5, 0.06],
    effects: [dirt("kTube", 30, 60), squash(40)],
    modulations: [
      FADE,
      [macro, "WTOsc 0", "kParamTablePos", 35],
      [macro + 1, "FXDistortion 0", "kParamDrive", 60],
      [modWheel, "WTOsc 0", "kParamTablePos", 45],
    ],
    macros: ["Higher bounce", "Dirt"],
  }),
  moving({
    name: "Trampoline Bass",
    tags: ["Bass", "Bouncy", "Mono"],
    volume: 0.92,
    sub: 0.4,
    layers: [
      { wave: ROUND_BASS, seconds: 0.5, volume: 0.85 },
      { wave: BOING, seconds: 1.2, curve: CLIMBING, volume: 0.35 },
    ],
    settings: {
      "LFO 6": { kParamBeatSync: false, kParamRate: 1 / 1.1, kParamMode: "Envelope" },
    },
    // it lands, jumps lower, lands again
    curves: {
      6: line(
        [0, 0],
        [0.14, 1],
        [0.28, 0],
        [0.4, 0.55],
        [0.52, 0],
        [0.61, 0.28],
        [0.7, 0],
        [0.77, 0.12],
        [0.84, 0],
        [1, 0],
      ),
    },
    decay: 1.8,
    effects: [dirt("kSoftSat", 25, 60), squash(30), wide(8)],
    modulations: [
      [lfo + 6, "Oscillator 0", "kParamCoarsePit", 7 * SEMITONE],
      [lfo + 6, "Oscillator 1", "kParamCoarsePit", 7 * SEMITONE],
      [lfo + 6, "Oscillator 4", "kParamCoarsePit", 7 * SEMITONE],
      [macro, "LFO 6", "kParamRate", 14],
      [macro + 1, "FXDistortion 0", "kParamDrive", 60],
    ],
    macros: ["Smaller bounces", "Dirt"],
  }),
  moving({
    name: "Round Bouncer",
    tags: ["Bass", "Bouncy", "Mono"],
    volume: 0.91,
    layers: [{ wave: ROUND_BASS, seconds: 0.3 }],
    decay: 0.7,
    sustain: 0.25,
    drop: [12, 0.035],
    effects: [dirt("kSoftSat", 20, 50), squash(25)],
    modulations: [
      [macro, "Env 3", "kParamDecay", 10],
      [macro + 1, "LFO 0", "kParamRate", -14],
    ],
    macros: ["Bounce", "Slower"],
  }),
  moving({
    name: "Bubble Growler",
    tags: ["Bass", "Growl", "Bouncy", "Mono"],
    volume: 0.61,
    sub: 0.5,
    layers: [
      { wave: GROWL_BASS, seconds: 0.28, repeats: bars(1 / 8) },
      {
        wave: BOING,
        seconds: 0.5,
        repeats: bars(1 / 8),
        curve: line([0, 0.2], [0.5, 0.75], [1, 0.2]),
        volume: 0.4,
      },
    ],
    effects: [dirt("kTube", 35, 70), squash(50), wide(10)],
    modulations: [
      [macro, "LFO 0", "kParamRate", 8],
      [macro, "LFO 1", "kParamRate", 8],
      [macro + 1, "FXDistortion 0", "kParamDrive", 60],
      [modWheel, "WTOsc 1", "kParamTablePos", 40],
    ],
    macros: ["Faster", "Dirt"],
  }),
  moving({
    name: "Slide Whale Bass",
    tags: ["Bass", "Glide", "Mono"],
    volume: 0.67,
    sub: 0.45,
    layers: [
      { wave: SLIDE_BASS, seconds: 0.6 },
      { wave: SWELL_BASS, seconds: 1.4, volume: 0.6, settings: { kParamFine: 8 } },
    ],
    release: 0.2,
    drop: [-5, 0.22],
    effects: [
      dirt("kTapeSat", 30, 60),
      ["FXPhaser", { kParamWet: 25, kParamRate: 0.3 }],
      squash(30),
    ],
    modulations: [
      [macro, "Env 3", "kParamDecay", 12],
      [macro + 1, "FXPhaser 1", "kParamWet", 60],
    ],
    macros: ["Longer slide", "Under water"],
  }),
  moving({
    name: "Slap Happy",
    tags: ["Bass", "Funk", "Pluck", "Mono"],
    volume: 0.76,
    layers: [
      { wave: SLAP_BASS, seconds: 0.35 },
      { wave: RUBBER_BASS, seconds: 0.5, volume: 0.45 },
    ],
    decay: 1.1,
    release: 0.05,
    drop: [1.5, 0.03],
    effects: [
      ["FXEQ", { kParamFreq1: 90, kParamGain1: 3, kParamFreq2: 3200, kParamGain2: 5 }],
      squash(35),
      dirt("kSoftSat", 15, 40),
    ],
    modulations: [
      [velocity, "Oscillator 1", "kParamVolume", 30],
      [macro, "FXDistortion 2", "kParamDrive", 60],
    ],
    macros: ["Dirt"],
  }),
  moving({
    name: "Crunchy Pogo Bass",
    tags: ["Bass", "Distorted", "Bouncy", "Mono"],
    volume: 0.65,
    sub: 0.5,
    layers: [
      { wave: CRUNCH_BASS, seconds: 0.4 },
      { wave: BOING, seconds: 0.8, curve: JUMPY, volume: 0.5 },
      { wave: CLEAN_BASS, seconds: 0.5, volume: 0.5 },
    ],
    decay: 1,
    sustain: 0.3,
    drop: [7, 0.05],
    effects: [dirt("kDiode2", 40, 70), squash(45), wide(12)],
    modulations: [
      [macro, "WTOsc 1", "kParamTablePos", 40],
      [macro + 1, "FXDistortion 0", "kParamDrive", 50],
      [modWheel, "Oscillator 1", "kParamVolume", 35],
    ],
    macros: ["Higher pogo", "Dirt"],
  }),
  // riffs
  moving({
    name: "Rubber Funk Machine",
    tags: ["Arp", "Hold one key", "Bass", "Rubber", "Funk"],
    volume: 0.72,
    global: STACCATO,
    sub: 0.4,
    layers: [
      { wave: RUBBER_BASS, seconds: 0.5 },
      { wave: BOING, seconds: 0.4, curve: line([0, 0.6], [1, 0.1]), volume: 0.4 },
    ],
    settings: { "ArpClip 0": SIXTEENTHS },
    decay: 0.7,
    release: 0.04,
    drop: [3, 0.05],
    effects: [dirt("kTube", 25, 60), squash(35), room(5, 20, "kPlate")],
    modulations: [
      [macro, "WTOsc 1", "kParamTablePos", 40],
      [macro + 1, "FXDistortion 0", "kParamDrive", 55],
    ],
    macros: ["Higher bounce", "Dirt"],
    pattern: riff("0! . 12? 0 . 0! . 10 12! . 0 . 3! 0? 5 7"),
    variations: [
      riff("0! 0? 12 . 0! . 7? 10 . 12! 0? . 15! 12 10 7"),
      riff("0! _ . 0x2 . 12 . 0! 3 . 3x2 . 5! _ 7x3 ."),
      riff("0! 12? 0 12? 3! 15? 3 15? 5! 17? 5 17? 7! 19? 10x2 12x3"),
    ],
  }),
  moving({
    name: "Kangaroo Parade",
    tags: ["Arp", "Hold a chord", "Bouncy", "Spring"],
    volume: 0.65,
    global: { kParamPolyCount: 12 },
    layers: spring(WOBBLY, 0, 0.45),
    settings: { ...FADING, "ArpClip 0": { ...SIXTEENTHS, kParamGate: 90 } },
    decay: 0.8,
    release: 0.15,
    drop: [5, 0.04],
    effects: [squash(45), ["FXDelay", { kParamWet: 18, kParamFeedback: 35 }], room(14)],
    modulations: [
      FADE,
      [macro, "LFO 0", "kParamRate", 16],
      [macro + 1, "FXReverb 2", "kParamWet", 40],
    ],
    macros: ["Faster springs", "Room"],
    pattern: keys("0! . 2 . 1! . 3 . 0! . 2 3 1!x2 . 4 ."),
    variations: [
      keys("0! 2 . 1 3! . 2 . 0! 2 . 1 4! . 3x3 ."),
      keys("0+2! . . 1+3 . . 0+2! . . 1+3 . . 0+4! . 1+3 ."),
      keys("0! 1 2 3 4! 3 2 1 0!x2 1x2 2x2 3x2 4!x3 5x3 6x4 7x4"),
    ],
  }),
];
