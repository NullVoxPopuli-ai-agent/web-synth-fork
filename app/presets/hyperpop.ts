import { SOURCES } from "#synth/patch.ts";

import { BOING, CRUNCH_BASS, RUBBER_BASS, SMALL_KICK, THICK_KICK } from "./bounce-waves.ts";
import {
  BUBBLE_POP,
  GLITTER,
  GUM_BUBBLE,
  LATEX_BASS,
  LATEX_CHIRP,
  LATEX_RUB,
  METAL_BASS,
  MOUTH_POP,
  PIPE_DROP,
  PLATE_HIT,
  SODA,
  SQUEAK_AH,
  SQUEAK_AW,
  SQUEAK_EE,
  SQUEAK_HEY,
  SQUEAK_WOO,
  SUGAR,
  TINY_BUBBLE,
} from "./hyper-waves.ts";
import { dirt, type Effect, GLIDE, MONO, moving, plain, room, squash, wide } from "./moving.ts";
import {
  bars,
  hits,
  keys,
  PUMP,
  type Recipe,
  riff,
  SAW,
  SQUARE,
  steps,
  stepsOf,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { scene, type Take } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";
import { BUBBLEGUM_HOOK, CUTIE_CRASH, SUGAR_RUSH, SYLLABLES } from "./voice-waves.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 85 };
const STACCATO = { ...MONO, kParamLegato: false, kParamPortamentoTime: 0 };
/** The last thing on everything: too loud, on purpose */
const LOUD: Effect[] = [squash(40), dirt("kSoftSat", 30, 70)];
/** More chest, and less of the top that makes small sounds tinny */
const body = (low = 5, high = -3): Effect => [
  "FXEQ",
  { kParamFreq1: 170, kParamGain1: low, kParamFreq2: 4200, kParamGain2: high },
];
/** Wide on top, but the lows stay in the middle */
const TIGHT: Effect = ["FXUtils", { kParamLFMono: true }];

/** A short low knock on the note under a toy. Without it, a toy sounds like it is on a phone. */
const thump = (seconds: number): Recipe["settings"] => ({
  "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
  "Env 2": { kParamAttack: 0.0005, kParamDecay: seconds, kParamSustain: 0, kParamRelease: 0.05 },
});

type More = Partial<Omit<Recipe, "name" | "tags">> & {
  global?: Recipe["settings"][string];
  release?: number;
};

/** The room is off, and there is no echo: both come back with the second macro */
const toy = (
  name: string,
  tags: string[],
  volume: number,
  takes: Take[],
  effects: Effect[] = [],
  { knock = 0.8, seconds = 0.14, ...more }: More & { knock?: number; seconds?: number } = {},
): Recipe =>
  scene({
    name,
    tags: ["Hyperpop", ...tags],
    volume,
    release: 0.12,
    size: 12,
    takes,
    effects: [...effects, body(), room(0, 25, "kPlate")],
    macros: ["Smaller", "Room"],
    ...more,
    settings: { ...thump(seconds), ...more.settings },
    modulations: [
      [env + 2, "Oscillator 4", "kParamVolume", 100 * knock],
      [env + 2, "Oscillator 4", "kParamCoarsePit", 7 * SEMITONE],
      [macro + 1, `FXReverb ${effects.length + 1}`, "kParamWet", 35],
      ...(more.modulations ?? []),
    ],
  });

/**
 * Bubblegum: pops, bubbles, squeaks, latex, metal and tiny voices. The sounds are computed from
 * recordings where there were any: see hyper-waves.ts
 */
export const HYPERPOP: Recipe[] = [
  // basses
  moving({
    name: "Latex Bass",
    tags: ["Hyperpop", "Bass", "Squeaky", "Mono"],
    volume: 0.61,
    sub: 0.85,
    layers: [
      {
        wave: LATEX_BASS,
        seconds: 0.35,
        curve: line([0, 0.1], [0.3, 0.75], [1, 0.1]),
        volume: 0.6,
      },
    ],
    settings: plain(1, SAW, 0.5, { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.07 }),
    decay: 0.5,
    sustain: 0.4,
    release: 0.04,
    drop: [12, 0.05],
    effects: [dirt("kTube", 40, 70), ...LOUD, body(4, -2), TIGHT],
    modulations: [
      [velocity, "WTOsc 0", "kParamTablePos", 20],
      [macro, "WTOsc 0", "kParamTablePos", 50],
      [macro + 1, "Env 3", "kParamDecay", 15],
      [modWheel, "WTOsc 0", "kParamTablePos", 60],
    ],
    macros: ["Squeeze", "Stretch"],
  }),
  moving({
    name: "Metal Bubblegum Bass",
    tags: ["Hyperpop", "Bass", "Metal", "Mono"],
    volume: 0.66,
    sub: 0.85,
    layers: [
      { wave: METAL_BASS, seconds: 0.6, volume: 0.65 },
      { wave: LATEX_BASS, seconds: 0.2, volume: 0.45, curve: line([0, 0.8], [1, 0]) },
    ],
    settings: plain(2, SAW, 0.55, { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.06 }),
    decay: 0.45,
    sustain: 0.3,
    release: 0.04,
    drop: [24, 0.03],
    effects: [
      dirt("kDiode2", 45, 70),
      ["FXFlanger", { kParamWet: 10, kParamRate: 0.2, kParamFeedback: 40 }],
      ...LOUD,
    ],
    modulations: [
      [macro, "FXDistortion 0", "kParamDrive", 50],
      [macro + 1, "FXFlanger 1", "kParamWet", 60],
      [modWheel, "WTOsc 1", "kParamTablePos", 60],
    ],
    macros: ["Crush", "Pipe"],
  }),
  moving({
    name: "Balloon Animal Bass",
    tags: ["Hyperpop", "Bass", "Squeaky", "Bouncy", "Mono"],
    volume: 0.63,
    sub: 0.85,
    release: 0.04,
    settings: plain(2, SAW, 0.45, { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.08 }),
    layers: [
      {
        volume: 0.65,
        wave: LATEX_BASS,
        seconds: 1,
        repeats: bars(1 / 8),
        curve: line([0, 0], [0.35, 1], [1, 0]),
      },
      {
        wave: BOING,
        seconds: 1,
        repeats: bars(3 / 16),
        curve: line([0, 0.9], [0.5, 0.2], [1, 0.9]),
        volume: 0.3,
      },
    ],
    effects: [dirt("kSineShaper", 30, 50), ...LOUD, wide(12)],
    modulations: [
      [macro, "LFO 0", "kParamRate", 8],
      [macro, "LFO 1", "kParamRate", 8],
      [macro + 1, "FXDistortion 0", "kParamDrive", 50],
    ],
    macros: ["Twist faster", "Dirt"],
  }),
  moving({
    name: "Blown Out 808",
    tags: ["Hyperpop", "Bass", "808", "Distorted", "Mono"],
    volume: 0.58,
    global: { ...GLIDE, kParamPortamentoTime: 0.1 },
    layers: [{ wave: CRUNCH_BASS, seconds: 1.2, volume: 0.9 }],
    decay: 1.1,
    release: 0.05,
    drop: [24, 0.06],
    effects: [
      dirt("kOverdrive", 60),
      ["FXEQ", { kParamFreq1: 80, kParamGain1: 5, kParamFreq2: 2600, kParamGain2: 2 }],
      dirt("kHardClip", 50),
    ],
    modulations: [
      [macro, "FXDistortion 0", "kParamDrive", 40],
      [macro + 1, "Env 0", "kParamDecay", 20],
    ],
    macros: ["More broken", "Longer"],
  }),
  // leads and chords
  moving({
    name: "Gigasaw Candy",
    tags: ["Hyperpop", "Supersaw", "Chords", "Bright"],
    volume: 0.51,
    global: {},
    release: 0.06,
    layers: [{ wave: SUGAR, seconds: 0.5, octave: 0, volume: 0.35 }],
    settings: {
      ...plain(1, SAW, 0.75, { kParamUnison: 7, kParamDetune: 0.2, kParamUnisonStereo: 100 }),
      // the lower octave is what makes it big
      ...plain(2, SAW, 0.7, { kParamOctave: -1, kParamUnison: 5, kParamDetune: 0.13 }),
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 },
      "LFO 5": { kParamRate: bars(1 / 4), kParamMode: "Free" },
    },
    curves: { 5: PUMP },
    effects: [body(3, 0), ...LOUD, room(0, 40)],
    modulations: [
      // the compressor that ducks under a kick, like in the recording
      [macro, "Oscillator 1", "kParamVolume", -70],
      [macro, "Oscillator 1", "kParamVolume", 70, lfo + 5],
      [macro, "Oscillator 2", "kParamVolume", -50],
      [macro, "Oscillator 2", "kParamVolume", 50, lfo + 5],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
      [modWheel, "Oscillator 1", "kParamDetune", 25],
    ],
    macros: ["Pump", "Heaven"],
  }),
  moving({
    name: "Trance Riff Princess",
    tags: ["Hyperpop", "Supersaw", "Lead", "Glide", "Mono"],
    volume: 0.6,
    global: { ...GLIDE, kParamPortamentoTime: 0.08 },
    layers: [{ wave: SUGAR, seconds: 0.4, octave: 0, volume: 0.4 }],
    settings: {
      ...plain(1, SAW, 0.7, { kParamUnison: 7, kParamDetune: 0.18, kParamUnisonStereo: 90 }),
      ...plain(2, SQUARE, 0.6, { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.08 }),
    },
    release: 0.06,
    sub: 0.55,
    drop: [12, 0.03],
    effects: [...LOUD, body(4, 0), room(0, 35), TIGHT],
    modulations: [
      [macro, "FXDistortion 1", "kParamDrive", 50],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
      [modWheel, "Oscillator 1", "kParamDetune", 30],
    ],
    macros: ["Too loud", "Heaven"],
  }),
  moving({
    name: "Sugar Blip",
    tags: ["Hyperpop", "Pluck", "Cute"],
    volume: 0.61,
    global: { kParamPolyCount: 12 },
    layers: [
      { wave: SUGAR, seconds: 0.3, octave: 0, volume: 0.8 },
      { wave: RUBBER_BASS, seconds: 0.3, octave: -1, volume: 0.8 },
    ],
    sub: 0.5,
    decay: 0.26,
    release: 0.05,
    drop: [12, 0.012],
    effects: [dirt("kTube", 25, 60), squash(30), body(), room(0)],
    modulations: [
      [macro, "Env 0", "kParamDecay", 20],
      [macro + 1, "FXReverb 3", "kParamWet", 35],
    ],
    macros: ["Longer", "Room"],
  }),
  moving({
    name: "Phone Charm",
    tags: ["Hyperpop", "Bell", "Cute", "Metal"],
    volume: 0.64,
    global: { kParamPolyCount: 12 },
    layers: [
      { wave: METAL_BASS, seconds: 0.5, octave: -1, volume: 0.8 },
      { wave: SUGAR, seconds: 0.6, octave: 0, volume: 0.6 },
    ],
    sub: 0.45,
    decay: 0.55,
    release: 0.08,
    effects: [["FXChorus", { kParamWet: 25, kParamRate: 0.5 }], squash(30), body(), room(0, 40)],
    modulations: [
      [random1, "Oscillator 1", "kParamPan", 30],
      [macro, "WTOsc 0", "kParamTablePos", 50],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Duller", "Heaven"],
  }),
  // pops and squeaks
  toy("Pop!", ["Pop", "Percussion"], 0.64, [{ wave: MOUTH_POP, wild: 1 }]),
  toy(
    "Bubble Bath",
    ["Bubble", "Percussion"],
    0.58,
    [
      { wave: BUBBLE_POP, wild: 2 },
      { wave: TINY_BUBBLE, volume: 0.35, wild: 5 },
    ],
    [],
    { knock: 0.9, seconds: 0.2 },
  ),
  toy(
    "Bubblegum Bubble",
    ["Bubble", "Funny", "One shot"],
    0.57,
    [{ wave: GUM_BUBBLE }],
    [squash(40)],
    { knock: 0.9, seconds: 0.6 },
  ),
  toy(
    "Soda Explosion",
    ["Pop", "Bubble", "One shot"],
    0.6,
    [{ wave: SODA }, { wave: MOUTH_POP, volume: 0.6 }],
    [],
    { knock: 0.95, seconds: 0.4 },
  ),
  toy("Squeeze the Balloon", ["Squeaky", "Funny"], 0.62, [{ wave: LATEX_RUB, wild: 1.5 }], [], {
    knock: 0.9,
    seconds: 0.45,
  }),
  toy(
    "Glitter Bomb",
    ["Sparkle", "One shot"],
    0.52,
    [
      { wave: GLITTER },
      { wave: MOUTH_POP, volume: 0.7, pitch: -9 },
      { wave: PLATE_HIT, volume: 0.25, pitch: 12 },
    ],
    [squash(30), wide(15)],
    { knock: 1, seconds: 0.7 },
  ),
  toy(
    "Metal Pipe Princess",
    ["Metal", "Percussion", "Loud"],
    0.56,
    [
      { wave: PIPE_DROP },
      { wave: PLATE_HIT, volume: 0.45 },
      { wave: THICK_KICK, volume: 0.6, pitch: 12 },
    ],
    LOUD,
  ),
  toy(
    "Tiny Creature Choir",
    ["Cute", "Squeaky", "Vocal"],
    0.58,
    [
      { wave: SQUEAK_EE, volume: 0 },
      { wave: SQUEAK_WOO, volume: 0 },
      { wave: SQUEAK_AH, volume: 0.45, pitch: -5 },
    ],
    [squash(30)],
    {
      knock: 0.95,
      seconds: 0.45,
      // they take turns
      modulations: [
        [alternate1, "Oscillator 0", "kParamVolume", 80],
        [alternate2, "Oscillator 1", "kParamVolume", 80],
      ],
    },
  ),
  // riffs
  toy(
    "Squeaky Toy Riot",
    ["Arp", "Hold one key", "Squeaky", "Cute", "Funny"],
    0.77,
    [
      { wave: SQUEAK_HEY, volume: 0 },
      { wave: SQUEAK_AW, volume: 0 },
      { wave: LATEX_CHIRP, volume: 0.5 },
    ],
    [squash(35)],
    {
      global: STACCATO,
      settings: { "ArpClip 0": SIXTEENTHS },
      modulations: [
        [alternate1, "Oscillator 0", "kParamVolume", 80],
        [alternate2, "Oscillator 1", "kParamVolume", 80],
      ],
      pattern: riff("0! . 0 7? . 12! . 0 5! . 5 12? . 3x2 7x2 ."),
      variations: [
        riff("0! 0 . 12! . 7 7x2 . 3! 3 . 15! . 10 10x3 ."),
        riff("0!x3 . 12 . 0!x3 . 7 . 5!x3 . 17 . 12x4 7x4"),
        riff("0! . . 12? . . 7! . . 19? . . 5! . 12x6 0x6"),
      ],
    },
  ),
  toy(
    "Pop Pop Pop Machine",
    ["Arp", "Hold one key", "Pop", "Drums"],
    0.7,
    [
      { wave: MOUTH_POP, volume: 0 },
      { wave: BUBBLE_POP, volume: 0 },
      { wave: TINY_BUBBLE, volume: 0.4, wild: 7 },
    ],
    [squash(30)],
    {
      global: STACCATO,
      settings: { "ArpClip 0": SIXTEENTHS },
      modulations: [
        [alternate1, "Oscillator 0", "kParamVolume", 85],
        [alternate2, "Oscillator 1", "kParamVolume", 85],
      ],
      pattern: riff("0! . 7 . 12! 0? . 7 0! . 7x2 . 12! . 19x3 ."),
      variations: [
        riff("0! 7 12 . 0! 7 14 . 0! 7 16 . 0! 7 19x2 24x3"),
        riff("0!x3 . . 12x2 . 7 0!x3 . . 14x2 . 7 . 24x4"),
        riff("0! . . 0 . . 0! . 12 . 0! . 7x4 12x4 19x5 24x6"),
      ],
    },
  ),
  moving({
    name: "Sugar Crash Arp",
    tags: ["Hyperpop", "Arp", "Hold a chord", "Bright", "Glitch"],
    volume: 0.56,
    global: { kParamPolyCount: 12 },
    layers: [
      { wave: SUGAR, seconds: 0.25, octave: 0 },
      { wave: METAL_BASS, seconds: 0.3, octave: -1, volume: 0.6 },
    ],
    settings: {
      "ArpClip 0": { ...SIXTEENTHS, kParamGate: 70 },
      ...plain(2, SAW, 0.5, { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.1 }),
      "LFO 5": { kParamRate: bars(1) },
    },
    curves: { 5: steps(0, 0, 0.3, 0, 0, 0, 0.5, 0.5, 0, 0.3, 0, 0, 0, 0.6, 0.3, 0.6) },
    sub: 0.45,
    decay: 0.22,
    release: 0.03,
    drop: [12, 0.012],
    effects: [dirt("kDownsample", 5, 60), squash(35), body(), room(0)],
    modulations: [
      [lfo + 5, "FXDistortion 0", "kParamDrive", 35],
      [macro, "FXDistortion 0", "kParamDrive", 40],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
    ],
    macros: ["Crash", "Heaven"],
    pattern: keys("0! 2 4 1 3 5? 2x2 4 0! 3 1 4x3 2 5 3x2 6"),
    variations: [
      keys("0!x2 1x2 2x2 3x2 4! 3 2 1 0!x3 2x3 4x3 6x3 5 3 1 ."),
      keys("4! 0 5 0 6! 0 5 0 4! 0 3 0 2!x4 3x4 4x6 7x6"),
      keys("0+2+4! . . 0+2+4 . . 1+3+5! . . 1+3+5 . . 2+4+6!x3 . 7x4 8x4"),
    ],
  }),
  moving({
    name: "PC Bass Drop",
    tags: ["Hyperpop", "Arp", "Hold one key", "Bass", "Squeaky", "Metal"],
    volume: 0.6,
    global: STACCATO,
    sub: 0.85,
    layers: [
      { wave: LATEX_BASS, seconds: 0.18, curve: line([0, 0.2], [0.4, 1], [1, 0.1]), volume: 0.6 },
      { wave: METAL_BASS, seconds: 0.3, volume: 0.45 },
      { wave: RUBBER_BASS, seconds: 0.4, volume: 0.75 },
    ],
    settings: { "ArpClip 0": SIXTEENTHS, "LFO 5": { kParamRate: bars(1) } },
    curves: { 5: hits(0.2, 1, 0, 0.6, 0.9, 0, 0.4, 1) },
    decay: 0.32,
    release: 0.03,
    drop: [19, 0.035],
    effects: [dirt("kTube", 45, 70), ...LOUD, body(4, -2), TIGHT],
    modulations: [
      [lfo + 5, "WTOsc 0", "kParamTablePos", 30],
      [macro, "WTOsc 0", "kParamTablePos", 50],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
    ],
    macros: ["Squeeze", "Crush"],
    pattern: riff("0! . . 12x2 . 0! . 0 . 24! . 0! 3x3 . 10 12"),
    variations: [
      riff("0! _ . 0x3 . 12! . . 0! _ 24x2 . 7! . 5x4 ."),
      riff("0!x4 . 0! . 19x3 . 0! . -5! . . 12x2 24x4 0!"),
      riff("0! . 0 . 0! . 12x6 . 3! . 3 . 5!x2 7x3 12x4 24x6"),
    ],
  }),
  // voices
  ...(
    [
      ["Bubblegum Hook", BUBBLEGUM_HOOK, "Lead"],
      ["Sugar Rush", SUGAR_RUSH, "Stutter"],
      ["Cutie Crash", CUTIE_CRASH, "Glitch"],
    ] as const
  ).map(([name, wave, tag]) =>
    toy(name, ["Vocal", "Chops", "Hold one key", tag], 0.65, [{ wave }], [...LOUD], {
      global: MONO,
      release: 0.03,
      // a chunky chord in the rhythm of the voice, one octave under it
      settings: {
        ...plain(1, SAW, 0, {
          kParamOctave: -1,
          kParamUnison: 6,
          kParamDetune: 0.12,
          kParamUnisonStack: "kOctaveFifth2",
        }),
        "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
        "LFO 5": { kParamRate: bars(1), kParamMode: "Retrig" },
      },
      curves: { 5: hits(1, 0, 0, 0.9, 0, 0, 0.9, 0.5) },
      modulations: [
        [lfo + 5, "Oscillator 1", "kParamVolume", 55],
        [lfo + 5, "Oscillator 4", "kParamVolume", 75],
      ],
    }),
  ),
  toy(
    "Chipmunk Cheerleaders",
    ["Vocal", "Chops", "Arp", "Hold one key"],
    0.62,
    [
      { wave: SYLLABLES.yeah, volume: 0, pitch: 12 },
      { wave: SYLLABLES.hey, volume: 0, pitch: 12 },
      { wave: SMALL_KICK, volume: 0.6, pitch: 5 },
    ],
    [...LOUD],
    {
      global: STACCATO,
      release: 0.03,
      knock: 0.95,
      seconds: 0.2,
      settings: { "ArpClip 0": SIXTEENTHS },
      modulations: [
        [alternate2, "Oscillator 0", "kParamVolume", 85],
        [alternate1, "Oscillator 1", "kParamVolume", 85],
      ],
      pattern: riff("0! . 0 4 . 7! . 4 0! . 0x2 4 7! _ 12x3 ."),
      variations: [
        riff("0! . 7 . 5! . 4x2 . 0! . 7 . 9! 7 5 4"),
        riff("12!x3 . 7 . 4x3 . 0! . 12!x3 . 7x4 . 16x4 12x4"),
        riff("0! _ _ . 7!x2 5x2 4! _ _ . 12!x2 9x2 7! _ 0x6 12x6"),
      ],
    },
  ),
];
