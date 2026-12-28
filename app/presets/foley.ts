import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  hits,
  type Recipe,
  riff,
  SAW,
  SINE,
  steps,
  stepsOf,
  THIN_PULSE,
  TO_DIRECT,
  TO_FILTER,
  TO_MAIN,
  type Values,
} from "./recipe.ts";
import { DEEP, line, speech } from "./speech.ts";
import { OCTAVE, SEMITONE } from "./vocals.ts";

const { env, lfo, macro, modWheel, random1, random2, velocity } = SOURCES;

type Settings = Recipe["settings"];
type Modulations = NonNullable<Recipe["modulations"]>;

const MONO = { kParamMonoToggle: true };

/** How far above the key a partial is, for the coarse pitch */
const partial = (ratio: number, octaves = 0) => 12 * (Math.log2(ratio) + octaves);

/**
 * Loose skin that air pushes through: a low buzz that never keeps its pitch. The first LFO is the
 * mouth, the second one the loudness, and the third one the bubbles.
 */
const gullet = (type: string, length: number, filter: Values = {}): Settings => ({
  "Oscillator 0": { kParamVolume: 0, kParamOctave: -2 },
  "WTOsc 0": { kParamTablePos: THIN_PULSE, kParamWarpMenu: "kFM_NOISE", kParamWarp: 0.12 },
  "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1, kParamFine: -30 },
  "WTOsc 1": { kParamTablePos: SAW },
  "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
  "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
  "NoiseOsc 3": { kParamNoiseType: "Brown" },
  "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
  "VoiceFilter 0": {
    kParamEnable: true,
    kParamType: type,
    kParamReso: 50,
    kParamDrive: 35,
    ...filter,
  },
  "Env 0": { kParamAttack: 0.004, kParamRelease: 0.06 },
  "LFO 0": { kParamRate: bars(length), kParamMode: "Envelope" },
  "LFO 1": { kParamRate: bars(length), kParamMode: "Envelope" },
  "LFO 2": { kParamType: "RandomSH", kParamBeatSync: false, kParamRate: 26, kParamSmooth: 4 },
  "LFO 3": { kParamType: "RandomSH", kParamBeatSync: false, kParamRate: 9, kParamSmooth: 15 },
});

const BELCH: Modulations = [
  [lfo, "VoiceFilter 0", "kParamFreq", 100],
  [lfo + 1, "Oscillator 0", "kParamVolume", 88],
  [lfo + 1, "Oscillator 1", "kParamVolume", 45],
  [lfo + 1, "Oscillator 3", "kParamVolume", 30],
  // the bubbles stop the sound, and let it go again
  [lfo + 2, "Oscillator 0", "kParamVolume", -48, lfo + 1],
  [lfo + 2, "Oscillator 0", "kParamCoarsePit", 6 * SEMITONE],
  [lfo + 2, "Oscillator 1", "kParamCoarsePit", 5 * SEMITONE],
  [lfo + 3, "Oscillator 0", "kParamCoarsePit", 5 * SEMITONE],
  [lfo + 3, "VoiceFilter 0", "kParamVar", 10],
];

/** A bar of metal: its partials are not in tune with each other, and the high ones end first */
const metal = (ratios: [number, number, number], octaves: number, ring: number): Settings => ({
  "Oscillator 0": { kParamVolume: 0.5, kParamCoarsePit: partial(ratios[0], octaves) },
  "WTOsc 0": {
    kParamTablePos: SINE,
    kParamRandomPhase: 0,
    kParamWarpMenu: "kPD_OSC",
    kParamWarp: 0.05,
  },
  "RoutingSlot 0": { kParamRoutingDest: TO_MAIN },
  "Oscillator 1": {
    kParamEnable: true,
    kParamVolume: 0,
    kParamCoarsePit: partial(ratios[1], octaves),
  },
  "WTOsc 1": { kParamTablePos: SINE, kParamRandomPhase: 0 },
  "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
  "Oscillator 2": {
    kParamEnable: true,
    kParamVolume: 0,
    kParamCoarsePit: partial(ratios[2], octaves),
  },
  "WTOsc 2": { kParamTablePos: SINE, kParamRandomPhase: 0 },
  "RoutingSlot 2": { kParamRoutingDest: TO_MAIN },
  "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
  "NoiseOsc 3": { kParamNoiseType: "White" },
  "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
  "VoiceFilter 0": { kParamEnable: true, kParamType: "H12", kParamFreq: 0.78, kParamReso: 25 },
  "Env 0": { kParamDecay: ring, kParamSustain: 0, kParamRelease: ring * 0.8 },
  "Env 1": { kParamDecay: ring * 0.45, kParamSustain: 0, kParamRelease: ring * 0.4 },
  "Env 2": { kParamDecay: 0.012, kParamSustain: 0, kParamRelease: 0.01 },
});

const STRIKE: Modulations = [
  [env + 1, "Oscillator 1", "kParamVolume", 48],
  [env + 1, "Oscillator 2", "kParamVolume", 40, velocity],
  [env + 2, "Oscillator 3", "kParamVolume", 60],
  [velocity, "WTOsc 0", "kParamWarp", 25, env + 1],
];

/** A bubble under water: its pitch goes up while it ends */
const droplet = (octaves: number, length: number): Settings => ({
  "Oscillator 0": { kParamVolume: 0.8, kParamCoarsePit: 12 * octaves },
  "WTOsc 0": { kParamTablePos: SINE, kParamRandomPhase: 0 },
  "RoutingSlot 0": { kParamRoutingDest: TO_MAIN },
  "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamCoarsePit: 12 * octaves + 19 },
  "WTOsc 1": { kParamTablePos: SINE, kParamRandomPhase: 0 },
  "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
  "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
  "NoiseOsc 3": { kParamNoiseType: "White" },
  "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
  "VoiceFilter 0": { kParamEnable: true, kParamType: "B12", kParamFreq: 0.75, kParamReso: 40 },
  "Env 0": { kParamAttack: 0.002, kParamDecay: length, kParamSustain: 0, kParamRelease: length },
  // straight, so that the pitch rises until the end
  "Env 1": { kParamDecay: length, kParamSustain: 0, kParamCurve2: 50, kParamRelease: length },
  "Env 2": { kParamDecay: 0.01, kParamSustain: 0, kParamRelease: 0.01 },
});

const PLOP: Modulations = [
  [env + 1, "Oscillator 0", "kParamCoarsePit", -11 * SEMITONE],
  [env + 1, "Oscillator 1", "kParamCoarsePit", -7 * SEMITONE],
  [env + 2, "Oscillator 1", "kParamVolume", 45],
  [env + 2, "Oscillator 3", "kParamVolume", 28],
];

/** No two drops, forks or glasses are the same */
const uneven = (semitones: number): Modulations =>
  [0, 1].map((id) => [random1, `Oscillator ${id}`, "kParamCoarsePit", semitones * SEMITONE]);

/** Sounds from the dinner table */
export const FOLEY: Recipe[] = [
  {
    name: "The Polite Burp",
    tags: ["Foley", "Burp", "Short"],
    settings: { ...gullet("FormantTWO", 1 / 8), Global: { ...MONO, kParamMasterVolume: 0.98 } },
    curves: {
      0: line([0, 0.5], [0.3, 0.3], [0.7, 0.4], [1, 0.55]),
      1: line([0, 0], [0.08, 1], [0.6, 0.8], [0.9, 0], [1, 0]),
    },
    effects: [["FXReverb", { kParamWet: 10, kParamSize: 25 }]],
    modulations: [
      ...BELCH,
      [lfo, "Oscillator 0", "kParamCoarsePit", 6 * SEMITONE],
      [macro, "LFO 0", "kParamRate", -10],
      [macro, "LFO 1", "kParamRate", -10],
      [macro + 1, "FXReverb 0", "kParamWet", 40],
    ],
    macros: ["Less polite", "In church"],
  },
  {
    // two bars of it
    name: "The Big One",
    tags: ["Foley", "Burp", "Long"],
    settings: {
      ...gullet("FormantONE", 1, { kParamReso: 58, kParamDrive: 45 }),
      Global: { ...MONO, kParamMasterVolume: 0.7 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "LFO 5": { kParamRate: bars(1), kParamMode: "Envelope" },
    },
    curves: {
      // bw-aaah-uuh-aaaw, and then the last bit of air
      0: line(
        [0, 1],
        [0.05, 0.75],
        [0.14, 0.05],
        [0.4, 0],
        [0.5, 0.2],
        [0.62, 0.05],
        [0.8, 0.75],
        [1, 1],
      ),
      1: line(
        [0, 0],
        [0.03, 1],
        [0.45, 0.95],
        [0.5, 0.6],
        [0.55, 1],
        [0.78, 0.8],
        [0.82, 0.1],
        [0.85, 0.7],
        [0.88, 0.1],
        [0.91, 0.5],
        [0.95, 0],
        [1, 0],
      ),
      5: line([0, 0.3], [0.12, 0.9], [0.4, 1], [0.5, 0.6], [0.6, 0.8], [1, 0]),
    },
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 30, kParamWet: 50 }],
      ["FXReverb", { kParamWet: 16, kParamSize: 40 }],
    ],
    modulations: [
      ...BELCH,
      [lfo + 5, "Oscillator 0", "kParamCoarsePit", 8 * SEMITONE],
      [lfo + 5, "Oscillator 1", "kParamCoarsePit", 6 * SEMITONE],
      [lfo + 1, "Oscillator 4", "kParamVolume", 35],
      [macro, "LFO 2", "kParamRate", -8],
      [macro + 1, "VoiceFilter 0", "kParamVar", -35],
    ],
    macros: ["Wetter", "Bigger person"],
  },
  {
    name: "Baby Burp",
    tags: ["Foley", "Burp", "Cute"],
    settings: {
      ...gullet("FormantTWB", 1 / 8, { kParamVar: 72, kParamDrive: 15 }),
      Global: { ...MONO, kParamMasterVolume: 1.0 },
      "Oscillator 0": { kParamVolume: 0, kParamOctave: -1 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0 },
    },
    curves: {
      0: line([0, 0.75], [0.25, 0.05], [0.6, 0.1], [1, 0.75]),
      1: line([0, 0], [0.06, 1], [0.35, 0.8], [0.4, 0.1], [0.46, 0.9], [0.65, 0], [1, 0]),
    },
    effects: [["FXReverb", { kParamWet: 12, kParamSize: 25 }]],
    modulations: [
      ...BELCH,
      [lfo, "Oscillator 0", "kParamCoarsePit", -4 * SEMITONE],
      [macro, "VoiceFilter 0", "kParamVar", -45],
      [macro, "Oscillator 0", "kParamCoarsePit", -OCTAVE],
    ],
    macros: ["Grows up"],
  },
  {
    // the bubbles come from the can
    name: "Soda Burp",
    tags: ["Foley", "Burp", "Fizz"],
    settings: {
      ...gullet("FormantTWO", 1 / 2),
      Global: { ...MONO, kParamMasterVolume: 0.91 },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0, kParamOctave: 4 },
      "WTOsc 2": { kParamTablePos: SINE, kParamWarpMenu: "kFM_NOISE", kParamWarp: 0.5 },
      "RoutingSlot 2": { kParamRoutingDest: TO_MAIN },
      "LFO 5": { kParamType: "RandomSH", kParamBeatSync: false, kParamRate: 45 },
      "LFO 6": { kParamRate: bars(1 / 2), kParamMode: "Envelope" },
    },
    curves: {
      0: line([0, 0.5], [0.3, 0.5], [0.4, 0.7], [0.6, 0], [0.85, 0.25], [1, 0.5]),
      1: line([0, 0], [0.3, 0], [0.33, 1], [0.7, 0.9], [0.78, 0.2], [0.82, 0.8], [0.92, 0], [1, 0]),
      6: line([0, 1], [0.02, 1], [0.25, 0.35], [1, 0]),
    },
    effects: [["FXReverb", { kParamWet: 10, kParamSize: 25 }]],
    modulations: [
      ...BELCH,
      [lfo + 6, "Oscillator 2", "kParamVolume", 40, lfo + 5],
      [lfo + 5, "Oscillator 2", "kParamCoarsePit", 1.5 * OCTAVE],
      [macro, "Oscillator 2", "kParamVolume", 45, lfo + 6],
    ],
    macros: ["Shake the can"],
  },
  {
    // a melody, for people with good manners
    name: "Burp Concerto",
    tags: ["Foley", "Burp", "Arp", "Hold one key"],
    settings: {
      ...gullet("FormantONE", 1 / 8),
      Global: { ...MONO, kParamMasterVolume: 0.88 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 90 },
    },
    curves: {
      0: line([0, 1], [0.2, 0.75], [0.35, 0], [0.7, 0.05], [1, 0.75]),
      1: line([0, 0], [0.05, 1], [0.75, 0.85], [0.95, 0], [1, 0]),
    },
    pattern: riff("0! 0 7 7 9 9 7! . 5! 5 4 4 2 2 0! ."),
    variations: [
      riff("0! 4 7 12! 7 4 0! . -5! 2 5 11! 5 2 0!x2 0!x4"),
      riff("0! . 0x2 0 3! . 0 . 5!x3 . 3 0 -2! . 0!x4 ."),
      riff("12! 11 12 11 12! 7 10 8 5! _ . 0! 5 7! _ ."),
    ],
    effects: [["FXReverb", { kParamType: "kHall", kParamWet: 24, kParamSize: 70 }]],
    modulations: [
      ...BELCH,
      [macro, "Arp 0", "kParamRate", 5.8],
      [macro + 1, "FXReverb 0", "kParamWet", 35],
    ],
    macros: ["Allegro", "Opera house"],
  },
  {
    // hold a chord, and do not invite them again
    name: "Choir After Lunch",
    tags: ["Foley", "Burp", "Choir"],
    settings: {
      Global: { kParamMasterVolume: 0.6 },
      ...gullet("FormantONE", 1, { kParamReso: 55 }),
      "Oscillator 0": { kParamVolume: 0, kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.2 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1, kParamUnison: 3 },
      "Env 0": { kParamAttack: 0.02, kParamRelease: 0.3 },
    },
    curves: {
      0: speech(DEEP, "w aw:2 ah:5 eh:2 ah:3 aw:3")[0],
      1: line([0, 0], [0.06, 1], [0.7, 0.9], [0.75, 0.3], [0.8, 0.8], [0.95, 0], [1, 0]),
    },
    effects: [
      ["FXChorus", { kParamWet: 25 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 38, kParamSize: 85 }],
    ],
    modulations: [
      ...BELCH,
      // everybody starts when they are ready
      [random1, "LFO 0", "kParamRate", -5],
      [random1, "LFO 1", "kParamRate", -5],
      [random2, "Oscillator 0", "kParamPan", 50],
      [macro, "VoiceFilter 0", "kParamVar", 25],
    ],
    macros: ["Kids' table"],
  },
  {
    // the partials of a steel bar
    name: "Fork on a Plate",
    tags: ["Foley", "Silverware", "Clank"],
    settings: {
      Global: { kParamMasterVolume: 0.87 },
      ...metal([1, 2.76, 5.4], 3, 0.5),
      // the plate is short and dull
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: 3 },
      "RoutingSlot 4": { kParamRoutingDest: TO_MAIN },
    },
    effects: [["FXReverb", { kParamWet: 14, kParamSize: 25 }]],
    modulations: [
      ...STRIKE,
      ...uneven(3),
      [env + 1, "Oscillator 4", "kParamVolume", 40],
      [random2, "Oscillator 2", "kParamCoarsePit", 4 * SEMITONE],
      [macro, "Env 0", "kParamDecay", 15],
      [macro + 1, "FXReverb 0", "kParamWet", 35],
    ],
    macros: ["Longer", "Empty room"],
  },
  {
    name: "Spoon on a Glass",
    tags: ["Foley", "Glass", "Bell"],
    settings: { Global: { kParamMasterVolume: 0.78 }, ...metal([1, 2.32, 4.25], 3, 1.6) },
    effects: [
      ["FXChorus", { kParamWet: 12 }],
      ["FXReverb", { kParamWet: 20, kParamSize: 40 }],
    ],
    modulations: [
      ...STRIKE,
      ...uneven(0.4),
      // a glass with less wine sounds higher
      [macro, "Oscillator 0", "kParamCoarsePit", 7 * SEMITONE],
      [macro, "Oscillator 1", "kParamCoarsePit", 7 * SEMITONE],
      [macro, "Oscillator 2", "kParamCoarsePit", 7 * SEMITONE],
    ],
    macros: ["Drink"],
  },
  {
    // ding ding ding, and then somebody has to say something
    name: "Speech, Speech!",
    tags: ["Foley", "Glass", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 0.76 },
      ...metal([1, 2.32, 4.25], 3, 1.1),
      "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 60 },
    },
    pattern: riff("0! 0 0! 0 0! 0x2 0! . . . 0! 0x2 0!x3 0! . ."),
    variations: [
      riff("0! 0 0 0 0!x2 0x2 0!x3 0!x4 . . . ."),
      riff("0! 5%70 0 3%60 0!x2 7%50 0! 12%40 0 5%60 0!x3 ."),
      riff("0! 4 7 12! 7 4 0!x2 0!x4"),
    ],
    effects: [["FXReverb", { kParamType: "kPlate", kParamWet: 20, kParamSize: 45 }]],
    modulations: [
      ...STRIKE,
      ...uneven(0.5),
      [macro, "Arp 0", "kParamRate", 5.8],
      [macro + 1, "FXReverb 0", "kParamWet", 35],
    ],
    macros: ["Impatient", "Ballroom"],
  },
  {
    // it all lands at once, and then the last fork spins for a while
    name: "Dropped the Cutlery",
    tags: ["Foley", "Silverware", "Arp", "Tap a key"],
    settings: {
      ...metal([1, 2.76, 5.4], 3, 0.32),
      Global: { kParamMasterVolume: 0.77, kParamPolyCount: 12 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 32), kParamGate: 80, kParamPlaybackMode: "OneShot" },
    },
    pattern: riff(`
      0+7+13! 5+18! 2!x3 9+15x2 0!x4 11! 4+19x3 7x2 14! 1 . 8!x2 . 3+16 . 10x2 . . 6!
      . . 12 . . 5 . . . 12? . . 12? . 12? . 12? 12? 12?x2 12?x2 12?x3 12?x3 12?x4 12?x4 . . .
    `),
    variations: [
      riff("0+7! . . . 0+7 . . 0+7? . 0+7? 0?x2 0?x3 0?x4 . . . . . . . . . . ."),
      riff("0+5+11+17!x3 2+9+14!x2 6+13+19!x3 1+8!x4 4+15x2 10x3 . 7x2 . . 3 . . . . . . ."),
      riff("0! . 12 . 0 . 12 . 0 12 0 12 0x2 12x2 0x3 12x3 0?x4 12?x4 0?x8 . . . . ."),
    ],
    effects: [["FXReverb", { kParamWet: 20, kParamSize: 35 }]],
    modulations: [
      ...STRIKE,
      ...uneven(9),
      [random2, "Oscillator 2", "kParamCoarsePit", 9 * SEMITONE],
      [random2, "Oscillator 0", "kParamPan", 60],
      [random1, "Oscillator 1", "kParamPan", -60],
      [macro, "Env 0", "kParamDecay", 15],
    ],
    macros: ["Marble floor"],
  },
  {
    // everybody is looking for the one good knife
    name: "Rummaging in the Drawer",
    tags: ["Foley", "Silverware", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 1.0 },
      ...metal([1, 2.76, 5.4], 3, 0.18),
      // the wood of the drawer
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: 1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_MAIN },
      "LFO 0": { kParamRate: bars(1), kParamMode: "Free" },
      "ArpClip 0": {
        kParamRate: stepsOf(1 / 16),
        kParamGate: 70,
        kParamPlaybackMode: "RandomStart",
        kParamPlaybackModeTime: 0.5,
      },
    },
    curves: { 0: steps(0, 1, 0.3, 0.8, 0.1, 0.5, 1, 0) },
    pattern: riff(`
      0!x3%70 7x2%60 12%50 3!x4%60 . 15x2%50 5!%70 9x3%50 1!x2%60 . 18%40 6x4%60 11!%60 . 2x2%60 14%50
    `),
    variations: [
      riff("0!x4 9x4 4!x4 14x4 2!x3 11x3 7!x4 16x2"),
      riff("0!%50 . 12%40 . 5x2%50 . . 9!%60 . 3x3%40 . . 14%50 . 7!x2%40 ."),
      {
        kParamShape: "Rand",
        kParamTransposeRange: 3,
        kParamTransposeShift: 5,
        kParamTransposeShape: "Rand",
      },
    ],
    effects: [
      ["FXFilter", { kParamType: "H12", kParamFreq: 0.5, kParamReso: 5 }],
      ["FXReverb", { kParamWet: 12, kParamSize: 15 }],
    ],
    modulations: [
      ...STRIKE,
      ...uneven(10),
      [env + 2, "Oscillator 4", "kParamVolume", 55],
      [lfo, "Arp 0", "kParamChance", -12],
      [random2, "Oscillator 0", "kParamPan", 50],
      [macro, "Arp 0", "kParamRate", 5.8],
    ],
    macros: ["Hurry"],
  },
  {
    // two glasses, a moment apart
    name: "Cheers",
    tags: ["Foley", "Glass", "Clink"],
    settings: {
      Global: { kParamMasterVolume: 0.78 },
      ...metal([1, 2.32, 4.25], 3, 1.2),
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamCoarsePit: partial(1.19, 3) },
      "WTOsc 1": { kParamTablePos: SINE, kParamWarpMenu: "kPD_OSC", kParamWarp: 0.12 },
      "Env 1": { kParamDecay: 0.7, kParamSustain: 0, kParamRelease: 0.6 },
      "LFO 0": { kParamRate: bars(1), kParamMode: "Envelope" },
      "LFO 1": { kParamRate: bars(1), kParamMode: "Envelope" },
    },
    curves: {
      // the second glass, and the little bounce after both
      0: {
        xs: [0, 0.018, 0.02, 0.075, 0.077, 0.5, 1],
        ys: [0, 0, 1, 0.6, 0.85, 0, 0],
        bends: [0.5, 0.5, 0.6, 0.5, 0.65, 0.5],
      },
      1: {
        xs: [0, 0.018, 0.02, 0.03, 0.075, 0.077, 0.088, 1],
        ys: [0, 0, 1, 0, 0, 0.6, 0, 0],
        bends: [0.5, 0.5, 0.7, 0.5, 0.5, 0.7, 0.5],
      },
    },
    effects: [
      ["FXChorus", { kParamWet: 12 }],
      ["FXReverb", { kParamWet: 22, kParamSize: 40 }],
    ],
    modulations: [
      [env + 2, "Oscillator 3", "kParamVolume", 55],
      [lfo + 1, "Oscillator 3", "kParamVolume", 50],
      [lfo, "Oscillator 1", "kParamVolume", 58],
      [env + 1, "Oscillator 2", "kParamVolume", 38],
      ...uneven(1),
      [random2, "Oscillator 1", "kParamCoarsePit", 3 * SEMITONE],
      [macro, "Oscillator 0", "kParamCoarsePit", 6 * SEMITONE],
      [macro, "Oscillator 1", "kParamCoarsePit", 6 * SEMITONE],
    ],
    macros: ["Small glasses"],
  },
  {
    // a wet finger, going around the rim
    name: "Singing Wine Glasses",
    tags: ["Foley", "Glass", "Pad"],
    settings: {
      Global: { kParamMasterVolume: 0.5 },
      "Oscillator 0": { kParamVolume: 0.6, kParamOctave: 1, kParamUnison: 2, kParamDetune: 0.03 },
      "WTOsc 0": { kParamTablePos: SINE },
      "RoutingSlot 0": { kParamRoutingDest: TO_MAIN },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.12, kParamCoarsePit: partial(2.32, 1) },
      "WTOsc 1": { kParamTablePos: SINE },
      // the skin on the glass
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.08 },
      "NoiseOsc 3": { kParamNoiseType: "Pink" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "B24",
        kParamFreq: 0.6,
        kParamReso: 80,
        kParamKeyTrack: true,
      },
      "Env 0": { kParamAttack: 0.9, kParamRelease: 1.8 },
      "LFO 0": { kParamBeatSync: false, kParamRate: 1.3 },
      "LFO 1": { kParamType: "Lorenz", kParamBeatSync: false, kParamRate: 0.7, kParamMode: "Free" },
    },
    effects: [
      ["FXChorus", { kParamWet: 18 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 40, kParamSize: 80 }],
    ],
    modulations: [
      [lfo, "Oscillator 0", "kParamVolume", 16],
      [lfo, "Oscillator 3", "kParamVolume", 10],
      [lfo + 1, "Oscillator 0", "kParamFine", 4],
      [lfo + 1, "Oscillator 1", "kParamVolume", 14],
      [macro, "Oscillator 3", "kParamVolume", 30],
      [macro + 1, "LFO 0", "kParamRate", 12],
    ],
    macros: ["Wet finger", "Faster"],
  },
  {
    name: "Teaspoon in the Tea",
    tags: ["Foley", "Glass", "Arp", "Hold one key"],
    settings: {
      ...metal([1, 2.32, 4.25], 3, 0.35),
      Global: { kParamMasterVolume: 1.0, kParamSwing: 58 },
      "LFO 0": { kParamRate: bars(1 / 2), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(8), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 70 },
    },
    // around and around, and then two taps on the edge
    pattern: riff(`
      0! 3? 5? 3? 0 3? 5? 3? 0! 3? 5? 3? 0 3? 5? 3?
      0! 3? 5? 3? 0 3? 5? 3? 0! 3? 5? . . 12! 12! .
    `),
    variations: [
      riff("0! 3?x2 5? 3?x2 0! 3?x2 5? 3?x2 0! 5? 0! 5?"),
      riff("0! . 5? . 3? . 5? . 0! . 5? . 12! 12! . ."),
      riff("0! 3? 5?%60 3? 0%70 3? 5? 3?%50 0! 7?%40 5? 3?%60 0 3?x2%50 5? 3?"),
    ],
    effects: [["FXReverb", { kParamWet: 14, kParamSize: 20 }]],
    modulations: [
      ...STRIKE,
      ...uneven(1),
      [lfo, "Oscillator 0", "kParamPan", 40],
      // the sugar dissolves, and the pitch goes up
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 3 * SEMITONE],
      [lfo + 1, "Oscillator 1", "kParamCoarsePit", 3 * SEMITONE],
      [macro, "Arp 0", "kParamRate", 5.8],
    ],
    macros: ["Too much coffee"],
  },
  {
    name: "Droplet in a Glass",
    tags: ["Foley", "Water", "Pluck"],
    settings: { Global: { kParamMasterVolume: 0.83 }, ...droplet(2, 0.09) },
    effects: [
      ["FXDelay", { kParamWet: 10, kParamFeedback: 25 }],
      ["FXReverb", { kParamWet: 22, kParamSize: 30 }],
    ],
    modulations: [
      ...PLOP,
      ...uneven(2),
      [macro, "Env 0", "kParamDecay", 9],
      [macro, "Env 1", "kParamDecay", 9],
      [macro + 1, "FXReverb 1", "kParamWet", 45],
    ],
    macros: ["Bigger drop", "Cave"],
  },
  {
    // it is three in the morning
    name: "Leaky Tap",
    tags: ["Foley", "Water", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 0.99 },
      ...droplet(2, 0.08),
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 80 },
    },
    // each drop throws up a smaller one
    pattern: riff(`
      0! . 9? . . . . . -2! . 10? . . . . .
      1! . 8? 14?%50 . . . . 0! . . 12?%60 . . 3?%40 .
    `),
    variations: [
      riff("0! 9? . 2 . 11? 0! . 5? . 1! 12? . 3 . 14?"),
      riff("0! . . . . . . . . . . . . . . . 0! . . . . . . . 0! . . . 0! . 0! 0!"),
      riff(
        "0!%70^ 5?%40 9%50 2%60^ 0!%60 12?%50 7%40 3%50^ 1!%70 10?%40 4%50 14?%30 0!x2%50 6%40^ 2%50 9?x3%40",
      ),
    ],
    effects: [
      ["FXDelay", { kParamWet: 12 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 28, kParamSize: 40 }],
    ],
    modulations: [
      ...PLOP,
      ...uneven(4),
      [random2, "Oscillator 0", "kParamPan", 30],
      [macro, "Arp 0", "kParamRate", 5.8],
      [macro + 1, "FXReverb 1", "kParamWet", 45],
    ],
    macros: ["Call the plumber", "Basement"],
  },
  {
    // the pitch goes up as the glass gets full, over four bars
    name: "Filling a Glass",
    tags: ["Foley", "Water", "Riser"],
    settings: {
      Global: { ...MONO, kParamMasterVolume: 0.95 },
      "Oscillator 0": { kParamVolume: 0, kParamCoarsePit: 12 },
      "WTOsc 0": { kParamTablePos: SINE },
      "RoutingSlot 0": { kParamRoutingDest: TO_MAIN },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamCoarsePit: 19 },
      "WTOsc 1": { kParamTablePos: SINE },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.6 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamEnable: true, kParamType: "B24", kParamFreq: 0.52, kParamReso: 72 },
      "RoutingSlot 5": { kParamRoutingDest: TO_MAIN },
      "Env 0": { kParamAttack: 0.12, kParamRelease: 0.25 },
      "LFO 0": { kParamRate: bars(4), kParamMode: "Envelope" },
      "LFO 1": { kParamType: "RandomSH", kParamBeatSync: false, kParamRate: 17 },
      "LFO 2": { kParamBeatSync: false, kParamRate: 17 },
      "LFO 3": { kParamType: "RandomSH", kParamBeatSync: false, kParamRate: 11.3 },
      "LFO 5": { kParamBeatSync: false, kParamRate: 11.3 },
    },
    curves: { 0: line([0, 0], [0.7, 0.55], [1, 1]), 2: hits(1), 5: hits(1) },
    effects: [["FXReverb", { kParamWet: 16, kParamSize: 25 }]],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 20],
      [lfo, "VoiceFilter 0", "kParamReso", 15],
      [lfo, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [lfo, "Oscillator 1", "kParamCoarsePit", OCTAVE],
      // the bubbles, in two sizes: each one goes up while it ends
      [lfo + 2, "Oscillator 0", "kParamVolume", 85, lfo + 1],
      [lfo + 2, "Oscillator 0", "kParamCoarsePit", -8 * SEMITONE],
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 14 * SEMITONE],
      [lfo + 5, "Oscillator 1", "kParamVolume", 75, lfo + 3],
      [lfo + 5, "Oscillator 1", "kParamCoarsePit", -7 * SEMITONE],
      [lfo + 3, "Oscillator 1", "kParamCoarsePit", 12 * SEMITONE],
      [lfo + 1, "Oscillator 3", "kParamVolume", 10],
      [macro, "LFO 0", "kParamRate", 10],
      [macro + 1, "Oscillator 3", "kParamVolume", 30],
    ],
    macros: ["Thirsty", "Fizzy"],
  },
  {
    name: "Water Marimba",
    tags: ["Foley", "Water", "Keys"],
    settings: {
      Global: { kParamMasterVolume: 0.76 },
      ...droplet(1, 0.35),
      "Env 0": { kParamAttack: 0.002, kParamDecay: 0.45, kParamSustain: 0, kParamRelease: 0.35 },
      // the drop finds its note quickly, and stays there
      "Env 1": { kParamDecay: 0.045, kParamSustain: 0, kParamRelease: 0.04 },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.35 },
      "WTOsc 2": { kParamTablePos: SINE, kParamRandomPhase: 0 },
      "RoutingSlot 2": { kParamRoutingDest: TO_MAIN },
    },
    effects: [
      ["FXDelay", { kParamWet: 18, kParamFeedback: 40 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 26, kParamSize: 60 }],
    ],
    modulations: [
      ...PLOP,
      [velocity, "Oscillator 1", "kParamVolume", 30, env + 2],
      [random1, "Oscillator 0", "kParamPan", 35],
      [macro, "Oscillator 0", "kParamCoarsePit", -OCTAVE, env + 1],
      [macro + 1, "FXReverb 1", "kParamWet", 40],
    ],
    macros: ["Splash", "Cave"],
  },
  {
    // hold a chord: drops from the ceiling, far apart
    name: "Cave of a Thousand Drips",
    tags: ["Foley", "Water", "Arp", "Hold a chord"],
    settings: {
      Global: { kParamMasterVolume: 0.89 },
      ...droplet(1, 0.14),
      "RoutingSlot 0": { kParamRoutingDest: TO_MAIN, kParamFXBus1Level: 35 },
      "ArpClip 0": {
        kParamShape: "RandNoDup",
        kParamRate: stepsOf(1 / 16),
        kParamTransposeRange: 3,
        kParamTransposeShape: "Rand",
        kParamChance: 45,
      },
      "Arp 0": { kParamEnabled: true },
    },
    variations: [
      { kParamChance: 85, kParamRate: stepsOf(1 / 32) },
      { kParamShape: "RandDrift", kParamRate: stepsOf(1 / 8), kParamChance: 60 },
      { kParamShape: "RandOnce", kParamChance: 70 },
    ],
    effects: [["FXReverb", { kParamType: "kHall", kParamWet: 38, kParamSize: 90 }]],
    bus: [
      ["FXDelay", { kParamWet: 100, kParamFeedback: 60, kParamOffsetR: 1.25 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 60, kParamSize: 95 }],
    ],
    modulations: [
      ...PLOP,
      [random2, "Oscillator 0", "kParamPan", 80],
      [velocity, "Oscillator 1", "kParamVolume", 20, env + 2],
      [macro, "Arp 0", "kParamChance", 25],
      [macro + 1, "RoutingSlot 0", "kParamFXBus1Level", 55],
    ],
    macros: ["Rain season", "Deeper"],
  },
  {
    // ice in a glass: a clink, and the water that moves around it
    name: "Ice Cubes",
    tags: ["Foley", "Glass", "Water"],
    settings: {
      Global: { kParamMasterVolume: 0.88 },
      ...metal([1, 2.32, 3.6], 3, 0.16),
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0, kParamCoarsePit: 22 },
      "WTOsc 2": { kParamTablePos: SINE, kParamRandomPhase: 0 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 32), kParamGate: 90, kParamPlaybackMode: "OneShot" },
      "Env 3": { kParamAttack: 0.01, kParamDecay: 0.11, kParamSustain: 0, kParamRelease: 0.1 },
    },
    pattern: riff("0! . 5 . . 9! 3? . . . 7 . 2? . . . 11? . . . . . . ."),
    variations: [
      riff("0! 7x2 3 . 10! . 5x2 . 1! 8 . 4? . . 12? . . . . . . ."),
      riff("0! . . . . . . 6? . . . . . . 3? . . . . . . . . ."),
      riff("0!x2 5x2 9x3 2x2 12x3 7x2 4 . 10x2 . 1 . . 8? . . . . . . . ."),
    ],
    effects: [["FXReverb", { kParamWet: 16, kParamSize: 20 }]],
    modulations: [
      [env + 1, "Oscillator 1", "kParamVolume", 45],
      [env + 2, "Oscillator 3", "kParamVolume", 45],
      [velocity, "WTOsc 0", "kParamWarp", 20, env + 1],
      ...uneven(5),
      [env + 3, "Oscillator 2", "kParamVolume", 60],
      [env + 3, "Oscillator 2", "kParamCoarsePit", -10 * SEMITONE],
      [random2, "Oscillator 2", "kParamCoarsePit", 12 * SEMITONE],
      [modWheel, "FXReverb 0", "kParamWet", 40],
      [macro, "Env 0", "kParamDecay", 14],
    ],
    macros: ["Crystal glass"],
  },
];
