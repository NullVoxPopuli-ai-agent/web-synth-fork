import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  hits,
  HOLLOW,
  keys,
  PULSE,
  PUMP,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  steps,
  stepsOf,
  THIN_PULSE,
  TO_DIRECT,
  TO_FILTER,
  TO_MAIN,
  type Values,
  VOCAL,
} from "./recipe.ts";
import { DEEP, HIGH, line, SHORT, speech } from "./speech.ts";
import { MOUTH, OCTAVE, SEMITONE, throat, VIBRATO } from "./vocals.ts";

const { alternate1, env, lfo, macro, modWheel, note, random1, random2, velocity } = SOURCES;

type Settings = Recipe["settings"];
type Modulations = NonNullable<Recipe["modulations"]>;

const MONO = { kParamMonoToggle: true };
const TWICE_AS_FAST = 5.8;

/** Where a comb filter that follows the keys is in tune with them */
const IN_TUNE = 0.4402;
const OCTAVE_UP = 0.0875;

/**
 * One syllable that a sampler cut out of a song: it starts at once, slides up into its note, and
 * the mouth moves while it ends. The first LFO is the mouth.
 */
const chop = (type: string, length: number, filter: Values = {}): Settings => ({
  ...throat(type, filter),
  "Oscillator 0": { kParamVolume: 0.7, kParamUnison: 3, kParamDetune: 0.08 },
  "Env 0": { kParamAttack: 0.004, kParamDecay: 0.45, kParamSustain: 0.6, kParamRelease: 0.07 },
  "Env 1": { kParamDecay: 0.06, kParamSustain: 0, kParamRelease: 0.05 },
  "LFO 0": { kParamRate: bars(length), kParamMode: "Envelope" },
});

const SCOOP: Modulations[number] = [env + 1, "Oscillator 0", "kParamCoarsePit", -3 * SEMITONE];
/** The "t" or "k" before the syllable */
const CONSONANT: Modulations[number] = [env + 1, "Oscillator 3", "kParamVolume", 32];

/** A body of glass or metal that rings on the note, after the mouth */
export const resonator = (resonance: number, octaves = 0): Settings => ({
  "RoutingSlot 5": { kParamRoutingDest: TO_FILTER },
  "VoiceFilter 1": {
    kParamEnable: true,
    kParamType: "CombHL6P",
    kParamFreq: IN_TUNE + octaves * OCTAVE_UP,
    kParamReso: resonance,
    kParamVar: 78,
    kParamKeyTrack: true,
  },
});

/** Big detuned saws that stay under the voice */
const saws = (volume: number, octave = 0): Settings => ({
  "Oscillator 1": {
    kParamEnable: true,
    kParamVolume: volume,
    kParamOctave: octave,
    kParamUnison: 7,
    kParamDetune: 0.2,
  },
  "WTOsc 1": { kParamTablePos: SAW },
  "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
});

const WIDE_HALL: NonNullable<Recipe["effects"]> = [
  ["FXHyperD", { kParamWet: 15, kParamDimEWet: 40 }],
  ["FXDelay", { kParamWet: 18, kParamOffsetL: 0.75 }],
  ["FXReverb", { kParamType: "kHall", kParamWet: 30, kParamSize: 75 }],
];

/** Cute, sliced and shiny voices for melodic dubstep, color bass and kawaii future bass */
export const VOCAL_CHOPS: Recipe[] = [
  {
    name: "Kawaii Chops",
    tags: ["Vocal", "Chops", "Cute", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 0.71 },
      ...chop("FormantTWB", 1 / 8, { kParamVar: 62 }),
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 78 },
    },
    curves: { 0: line([0, 0.5], [0.3, 0.3], [0.6, 0], [1, 0.1]) },
    pattern: riff(`
      17! . 17 21 _ 24! . 21 19! . 19 23 _ 26! 24x2 23
      16! . 16 19 _ 23! . 19 21! _ 24 . 28! 26 24x3 .
    `),
    variations: [
      riff("12! 16 19 . 24! . 23 19 12! 16 19x2 . 28! _ 26 24"),
      riff("24! . 24x2 . 19! . 21 . 24! . 26 28! _ 31x2 28 ."),
      riff("12!%80^ 16 19%60 24 14!%80^ 17 21%60 26x2 16! 19%70^ 23 28%50 24! _ 19x3%60 ."),
    ],
    effects: WIDE_HALL,
    modulations: [
      MOUTH,
      SCOOP,
      CONSONANT,
      [random1, "VoiceFilter 0", "kParamFreq", 25],
      [macro, "VoiceFilter 0", "kParamVar", 30],
      [macro + 1, "Oscillator 0", "kParamCoarsePit", -OCTAVE],
      [macro + 2, "Arp 0", "kParamRate", TWICE_AS_FAST],
    ],
    macros: ["Smaller", "Older sister", "Sugar"],
  },
  {
    // the voice only hits the bars, and the bars make the sound
    name: "Crystal Throat",
    tags: ["Vocal", "Chops", "Resonator", "Pluck"],
    settings: {
      Global: { kParamMasterVolume: 0.79 },
      ...chop("FormantTWB", 1 / 4),
      ...resonator(93, 1),
      "Env 0": { kParamAttack: 0.002, kParamDecay: 1.2, kParamSustain: 0, kParamRelease: 0.7 },
      "Env 2": { kParamDecay: 0.14, kParamSustain: 0, kParamRelease: 0.1 },
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 2, kParamDetune: 0.05 },
    },
    curves: { 0: line([0, 0.25], [0.2, 0.5], [0.5, 0], [1, 0.75]) },
    effects: WIDE_HALL,
    modulations: [
      MOUTH,
      [env + 2, "Oscillator 0", "kParamVolume", 85],
      [env + 1, "Oscillator 3", "kParamVolume", 45],
      [random1, "VoiceFilter 0", "kParamFreq", 40],
      [velocity, "VoiceFilter 1", "kParamVar", 20],
      [macro, "VoiceFilter 1", "kParamReso", 6],
      [macro + 1, "Env 2", "kParamDecay", 12],
    ],
    macros: ["Ring", "Sing"],
  },
  {
    // play it like a sampler: low keys say "oo", high keys say "ah" and "ay"
    name: "A Vowel on Every Key",
    tags: ["Vocal", "Chops", "Playable"],
    settings: {
      ...chop("FormantTWB", 1 / 8, { kParamFreq: 1 }),
      Global: { kParamMasterVolume: 0.65, kParamPolyCount: 8 },
    },
    curves: { 0: line([0, 1], [0.35, 0.2], [1, 0]) },
    effects: WIDE_HALL,
    modulations: [
      // hit harder, and the mouth opens more
      [velocity, "VoiceFilter 0", "kParamFreq", -55],
      [note, "VoiceFilter 0", "kParamFreq", -60],
      [lfo, "VoiceFilter 0", "kParamFreq", 30],
      SCOOP,
      CONSONANT,
      VIBRATO,
      [modWheel, "VoiceFilter 0", "kParamVar", 35],
      [macro, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [macro + 1, "FXReverb 2", "kParamWet", 40],
    ],
    macros: ["Up an octave", "Dream"],
  },
  {
    // each chord is a different vowel, and the kick pushes it all down
    name: "Skybreaker Drop",
    tags: ["Vocal", "Melodic dubstep", "Supersaw", "Chords"],
    settings: {
      Global: { kParamMasterVolume: 0.51 },
      ...throat("FormantTWB", { kParamReso: 55 }),
      ...saws(0),
      "Oscillator 0": { kParamVolume: 0, kParamOctave: 1, kParamUnison: 5, kParamDetune: 0.14 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "Env 0": { kParamAttack: 0.005, kParamRelease: 0.25 },
      "LFO 0": { kParamRate: bars(1), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(1 / 4), kParamMode: "Free" },
      "LFO 2": { kParamRate: bars(1), kParamMode: "Free" },
    },
    curves: {
      0: speech(HIGH, "ah:3 ay:2 ah:3 oh:3 ee:1 ay:2 ah:2")[0],
      1: PUMP,
      2: steps(1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 1),
    },
    effects: [
      ["FXHyperD", { kParamWet: 25, kParamDimEWet: 40 }],
      ["FXComp", { kParamMultiband: true, kParamWet: 35 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 26, kParamSize: 70 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 1", "kParamVolume", 62],
      [lfo + 2, "Oscillator 0", "kParamVolume", 72],
      [macro, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [macro + 1, "Oscillator 1", "kParamDetune", 25],
      [macro + 2, "LFO 2", "kParamRate", 11],
    ],
    macros: ["Hands up", "Wider", "Chop faster"],
  },
  {
    // a growl that is forced to be a chord: the combs only let the fifth and the octave through
    name: "Rainbow Throat",
    tags: ["Vocal", "Color bass", "Growl", "Resonator"],
    settings: {
      ...throat("FormantONE", { kParamReso: 60, kParamDrive: 45 }),
      ...resonator(90, 1),
      Global: { kParamMasterVolume: 0.63, ...MONO, kParamPortamentoTime: 0.05 },
      "Oscillator 0": { kParamVolume: 0.75, kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.1 },
      "Oscillator 1": {
        kParamEnable: true,
        kParamVolume: 0.35,
        kParamPitch: 7,
        kParamUnison: 3,
        kParamDetune: 0.1,
      },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.2 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "LFO 0": { kParamRate: bars(1) },
      "LFO 1": { kParamRate: bars(1) },
    },
    curves: {
      0: speech(DEEP, "w ah:3 oo:1 y ah:2 w eh:2 y aw:3 ee:2")[0],
      1: steps(0, 0, 0.42, 0, 0, 0.58, 0.42, 1),
    },
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 30, kParamWet: 50 }],
      ["FXComp", { kParamMultiband: true, kParamWet: 60 }],
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 45 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 16, kParamSize: 45 }],
    ],
    modulations: [
      MOUTH,
      // the rainbow jumps to another note of the chord
      [lfo + 1, "VoiceFilter 1", "kParamFreq", 100 * OCTAVE_UP],
      [macro, "VoiceFilter 1", "kParamReso", 8],
      [macro + 1, "Oscillator 3", "kParamVolume", 40],
      [macro + 2, "LFO 0", "kParamRate", 12],
    ],
    macros: ["More color", "Air", "Double time"],
  },
  {
    name: "Nya Bass",
    tags: ["Vocal", "Cat", "Bass", "Growl", "Cute"],
    settings: {
      ...throat("FormantTWB", { kParamReso: 66, kParamDrive: 40, kParamVar: 42 }),
      Global: { kParamMasterVolume: 0.64, ...MONO, kParamPortamentoTime: 0.04 },
      "Oscillator 0": { kParamVolume: 0, kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.12 },
      "WTOsc 0": { kParamTablePos: PULSE, kParamWarpMenu: "kFM_SUB", kParamWarp: 0.12 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.45, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "LFO 0": { kParamRate: bars(1) },
      "LFO 1": { kParamRate: bars(1) },
      "LFO 2": { kParamRate: bars(1) },
    },
    curves: {
      // nya, nya, nya-nya, nyaaa-ow
      0: speech(HIGH, "ee:1 ah:3 ee:1 ah:3 ee:1 ah:1 ee:1 ah:1 ee:1 ah:2 oh:1")[0],
      1: line(
        ...[0, 4, 8, 10, 12].flatMap((start, i, all): [number, number][] => {
          const end = (all[i + 1] ?? 16) / 16;

          return [
            [start / 16, 0.45],
            [start / 16 + 0.04, 1],
            [end - 0.02, 0.85],
            [end - 0.001, 0],
          ];
        }),
        [1, 0],
      ),
      2: line([0, 0], [0.75, 0], [0.8, 1], [1, 0.2]),
    },
    effects: [
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 30, kParamWet: 55 }],
      ["FXComp", { kParamMultiband: true, kParamWet: 55 }],
      ["FXReverb", { kParamWet: 10, kParamSize: 30 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 80],
      [lfo + 2, "Oscillator 0", "kParamCoarsePit", 5 * SEMITONE],
      [macro, "VoiceFilter 0", "kParamVar", 45],
      [macro, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [macro + 1, "WTOsc 0", "kParamWarp", 40],
    ],
    macros: ["Kitten", "Tiger"],
  },
  {
    // long slides, a minor key, and rain on the window
    name: "Heartbreak Chops",
    tags: ["Vocal", "Chops", "Sad", "Arp", "Hold one key"],
    settings: {
      ...chop("FormantTWB", 1 / 4, { kParamReso: 68 }),
      Global: { kParamMasterVolume: 0.77, ...MONO, kParamLegato: true, kParamPortamentoTime: 0.09 },
      "Env 0": { kParamAttack: 0.02, kParamDecay: 0.8, kParamSustain: 0.65, kParamRelease: 0.3 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 100 },
    },
    curves: { 0: line([0, 0.75], [0.35, 0.1], [0.7, 0], [1, 1]) },
    pattern: riff(`
      20! _ _ 19 _ _ 15! _ _ _ . 12 15! _ 19 _
      22! _ _ 20 _ 19 _ _ 15! _ _ _ _ . 14x2 15
    `),
    variations: [
      riff("12! _ _ 15 _ _ 19 _ 20! _ 19 _ 15 _ . ."),
      riff("24! _ _ _ 22 _ 19 _ 20! _ _ _ _ _ . 19x2"),
      riff("12! 15 19 . 20! . 19x2 . 15! 14 12 . 10! _ 12x3 ."),
    ],
    effects: [
      ["FXChorus", { kParamWet: 20 }],
      ["FXDelay", { kParamWet: 26, kParamFeedback: 50, kParamOffsetL: 0.75 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 42, kParamSize: 90 }],
    ],
    modulations: [
      MOUTH,
      VIBRATO,
      [velocity, "Oscillator 3", "kParamVolume", 12],
      [macro, "Oscillator 0", "kParamCoarsePit", -OCTAVE],
      [macro + 1, "Oscillator 3", "kParamVolume", 25],
    ],
    macros: ["Him instead", "Out of breath"],
  },
  {
    name: "Idol in the Arcade",
    tags: ["Vocal", "Chops", "8-bit", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 0.7 },
      ...chop("FormantTWB", 1 / 16, { kParamVar: 60 }),
      "Oscillator 0": { kParamVolume: 0.7 },
      "WTOsc 0": { kParamTablePos: PULSE, kParamRandomPhase: 0 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.2, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: SQUARE },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 65 },
    },
    curves: { 0: line([0, 0.5], [0.5, 0], [1, 0.25]) },
    pattern: riff(`
      12! 24 19 24 16! 24 19x4 . 17! 24 21 24 19! 26 23x4 .
      21! 24 28 24 19! 24 28x4 . 17! 21 24x2 26x2 28! 31 36x4 .
    `),
    variations: [
      riff("12!x4 . 12x2 16 19!x4 . 19x2 24 28! 24 19 16"),
      riff("24! 23 24 26 28!x3 . 24! 23 21 19 16!x3 ."),
      riff("0! 12 24 36! . 36 24 12 5! 17 29 41! . 41 29 17"),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 14, kParamWet: 65 }],
      ["FXDelay", { kParamWet: 20 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 14, kParamSize: 40 }],
    ],
    modulations: [
      MOUTH,
      CONSONANT,
      [random1, "Oscillator 0", "kParamPan", 35],
      [macro, "FXDistortion 0", "kParamDrive", 30],
      [macro + 1, "Arp 0", "kParamRate", TWICE_AS_FAST],
    ],
    macros: ["Older console", "Boss level"],
  },
  {
    // a Japanese scale, on its way down
    name: "Falling Petals",
    tags: ["Vocal", "Chops", "Resonator", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 0.54 },
      ...chop("FormantTWB", 1 / 8),
      ...resonator(86),
      "Env 0": { kParamAttack: 0.003, kParamDecay: 0.6, kParamSustain: 0.2, kParamRelease: 0.4 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: HOLLOW, kParamRandomPhase: 0 },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "Env 2": { kParamDecay: 0.25, kParamSustain: 0, kParamRelease: 0.2 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 90 },
    },
    curves: { 0: line([0, 0], [0.4, 0.25], [1, 0.75]) },
    pattern: riff(`
      31! . 29 . 25! 24 . 19 _ . 17! . 13 12 . .
      12! 13 17 . 19! . 24 25x3 24! _ . 19 17! _ 12 .
    `),
    variations: [
      riff("24! 25 24 19 17! 19 17 13 12! 13 12 7 5! _ . ."),
      riff("12! . . 19 . . 25! . 24 . . 17 . . 19x3 ."),
      riff("36!%60 31%60 29%60 25%60 24!%70 19%60 17%60 13%60 12! _ 24%40 . 17%50 . 19x3%50 ."),
    ],
    effects: WIDE_HALL,
    modulations: [
      MOUTH,
      [env + 1, "Oscillator 0", "kParamCoarsePit", SEMITONE],
      [env + 2, "Oscillator 1", "kParamVolume", 45],
      [random2, "Oscillator 1", "kParamPan", 60],
      [macro, "VoiceFilter 1", "kParamReso", 10],
      [macro + 1, "Oscillator 1", "kParamVolume", 35, env + 2],
    ],
    macros: ["Wind", "Koto"],
  },
  {
    // the two of them take turns, on the left and on the right
    name: "Two Idols, One Microphone",
    tags: ["Vocal", "Chops", "Duet", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 0.77 },
      ...chop("FormantTWB", 1 / 8),
      "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 82 },
    },
    curves: { 0: line([0, 0.6], [0.3, 0], [0.7, 0], [1, 0.3]) },
    pattern: riff("12! 24 16 28 19! 31 16x2 28x3 17! 29 21 33 23! 35 19x2 31x4"),
    variations: [
      riff("12! 19 . . 14! 21 . . 16! 23 16x2 23x2 17! 24 19x3 26x3"),
      riff("12+16! 24+28 . 19+24x2 14+17! 26+29 . 23+26x2"),
      riff("24! 12 24 12 23! 11 23 11 21! 9 21 9 19!x2 7x2 19x4 7x4"),
    ],
    effects: WIDE_HALL,
    modulations: [
      MOUTH,
      SCOOP,
      CONSONANT,
      [alternate1, "Oscillator 0", "kParamPan", 90],
      [SOURCES.fixed, "Oscillator 0", "kParamPan", -45],
      // the second one has a smaller head
      [alternate1, "VoiceFilter 0", "kParamVar", 25],
      [alternate1, "VoiceFilter 0", "kParamFreq", 25],
      [macro, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [macro + 1, "Oscillator 0", "kParamDetune", 30],
    ],
    macros: ["Argue", "Fan club"],
  },
  {
    // everybody in the front row
    name: "Hey! Hey! Hey!",
    tags: ["Vocal", "Crowd", "Stab"],
    settings: {
      Global: { kParamMasterVolume: 0.53 },
      ...throat("FormantONE", { kParamReso: 52, kParamDrive: 30 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 6, kParamDetune: 0.35 },
      "Oscillator 1": {
        kParamEnable: true,
        kParamVolume: 0,
        kParamOctave: -1,
        kParamUnison: 4,
        kParamDetune: 0.4,
      },
      "WTOsc 1": { kParamTablePos: THIN_PULSE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 1": { kParamEnable: true, kParamType: "FormantTWO", kParamReso: 50 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "Env 1": { kParamDecay: 0.1, kParamSustain: 0 },
      "LFO 0": { kParamRate: bars(1 / 4), kParamMode: "Envelope" },
      "LFO 1": { kParamRate: bars(1 / 4), kParamMode: "Envelope" },
      "LFO 2": { kParamRate: bars(1 / 4), kParamMode: "Envelope" },
    },
    curves: speech(DEEP, "h:0.8 eh:3 ee:2 .:2"),
    effects: [
      ["FXDistortion", { kParamMode: "kSoftSat", kParamDrive: 25, kParamWet: 50 }],
      ["FXDelay", { kParamWet: 10 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 30, kParamSize: 80 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 78],
      [lfo + 1, "Oscillator 1", "kParamVolume", 60],
      [lfo + 2, "Oscillator 3", "kParamVolume", 50],
      [env + 1, "Oscillator 0", "kParamCoarsePit", 4 * SEMITONE],
      [env + 1, "Oscillator 1", "kParamCoarsePit", 3 * SEMITONE],
      [macro, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [macro + 1, "FXReverb 2", "kParamWet", 40],
    ],
    macros: ["Girls only", "Stadium"],
  },
  {
    // wo-oh-oh-oh: the part that the whole festival knows
    name: "Festival Wo-oh-oh",
    tags: ["Vocal", "Choir", "Anthem", "Arp", "Hold one key"],
    settings: {
      ...chop("FormantTWB", 1 / 4, { kParamReso: 54 }),
      Global: { kParamMasterVolume: 0.71, ...MONO, kParamLegato: true, kParamPortamentoTime: 0.05 },
      "Oscillator 0": { kParamVolume: 0.65, kParamUnison: 7, kParamDetune: 0.2 },
      "Oscillator 1": {
        kParamEnable: true,
        kParamVolume: 0.45,
        kParamOctave: -1,
        kParamUnison: 5,
        kParamDetune: 0.24,
      },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 1": {
        kParamEnable: true,
        kParamType: "FormantONE",
        kParamFreq: 0.8,
        kParamReso: 52,
      },
      "Env 0": { kParamAttack: 0.03, kParamRelease: 0.3 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 100 },
    },
    curves: { 0: line([0, 1], [0.25, 0.78], [1, 0.75]) },
    pattern: riff(
      "12! _ 16 19 _ 21! _ 19 16! _ 14 12 _ 14! _ _ 17! _ 16 14 _ 16! _ 12 7! _ _ _ 9 11 12! _",
    ),
    variations: [
      riff("12! 12 _ 12 14! _ 16 _ 19! 19 _ 21 19! _ _ ."),
      riff("24! _ _ 23 _ 21 19! _ 21! _ _ 19 _ 16 14! _"),
      riff("12! . 12 . 16! 14 12 . 14! . 14 . 19! 16 14 ."),
    ],
    effects: [
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 40 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 40, kParamSize: 90 }],
    ],
    modulations: [
      MOUTH,
      [macro, "VoiceFilter 0", "kParamFreq", -75],
      [macro + 1, "Oscillator 0", "kParamDetune", 30],
      [macro + 1, "Oscillator 1", "kParamDetune", 30],
    ],
    macros: ["Ah instead", "Bigger crowd"],
  },
  {
    // the mod wheel is the tube in your mouth
    name: "Talkbox Hero",
    tags: ["Vocal", "Lead", "Talkbox", "Mono"],
    settings: {
      ...throat("FormantONE", { kParamReso: 72, kParamDrive: 35 }),
      Global: { kParamMasterVolume: 0.68, ...MONO, kParamLegato: true, kParamPortamentoTime: 0.06 },
      "Oscillator 0": { kParamVolume: 0.75, kParamUnison: 2, kParamDetune: 0.05 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: PULSE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Env 0": { kParamAttack: 0.01, kParamRelease: 0.15 },
      "LFO 0": { kParamRate: bars(1 / 4), kParamMode: "Envelope" },
    },
    curves: { 0: line([0, 1], [0.4, 0.1], [1, 0]) },
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 30, kParamWet: 60 }],
      ["FXDelay", { kParamWet: 20 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 20, kParamSize: 55 }],
    ],
    modulations: [
      MOUTH,
      VIBRATO,
      [modWheel, "VoiceFilter 0", "kParamFreq", 100],
      [macro, "FXDistortion 0", "kParamDrive", 50],
      [macro + 1, "LFO 4", "kParamRate", 10],
    ],
    macros: ["Amp", "Nervous"],
  },
  {
    name: "Angel with a Chainsaw",
    tags: ["Vocal", "Lead", "Screech", "Mono"],
    settings: {
      ...throat("FormantTWB", { kParamReso: 68, kParamDrive: 55 }),
      ...saws(0.35, -1),
      Global: { kParamMasterVolume: 0.6, ...MONO, kParamPortamentoTime: 0.05 },
      "Oscillator 0": { kParamVolume: 0.75, kParamUnison: 5, kParamDetune: 0.16 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kFM_NOISE", kParamWarp: 0.04 },
      "Env 1": { kParamDecay: 0.12, kParamSustain: 0 },
      "LFO 0": { kParamRate: bars(1) },
      "LFO 1": { kParamRate: bars(1 / 16) },
      "LFO 2": { kParamRate: bars(1) },
    },
    curves: {
      0: speech(HIGH, "ee:2 ah:4 ay:2 ee:2 ah:3 oh:3")[0],
      1: hits(1),
      // where the chainsaw is on
      2: steps(0, 0, 0, 1, 0, 1, 0, 1),
    },
    effects: [
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 40, kParamWet: 60 }],
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 30 }],
      ["FXDelay", { kParamWet: 16 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 24, kParamSize: 70 }],
    ],
    modulations: [
      MOUTH,
      [env + 1, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [lfo + 1, "Oscillator 0", "kParamVolume", -60, lfo + 2],
      [lfo + 1, "WTOsc 0", "kParamWarp", 25, lfo + 2],
      [macro, "LFO 1", "kParamRate", 10],
      [macro + 1, "WTOsc 0", "kParamWarp", 35],
    ],
    macros: ["Throttle", "Fallen"],
  },
  {
    // the same singer, an octave down, at two in the morning
    name: "Pitched Down Confession",
    tags: ["Vocal", "Chops", "Dark", "Arp", "Hold one key"],
    settings: {
      ...chop("FormantONE", 1 / 2, { kParamVar: 32, kParamReso: 64 }),
      Global: { kParamMasterVolume: 0.66, ...MONO, kParamPortamentoTime: 0.08 },
      "Oscillator 0": { kParamVolume: 0.75, kParamUnison: 2, kParamDetune: 0.07 },
      "Env 0": { kParamAttack: 0.02, kParamRelease: 0.25 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 92 },
    },
    curves: { 0: speech(DEEP, "y eh:2 ah:3 w aw:2 oo:3")[0] },
    pattern: riff("0! _ _ 3 _ . 5! _ 3 _ _ 0 -2! _ . ."),
    variations: [
      riff("0! . 0x2 _ 7! _ 5 3 0! _ _ _ . -5 -2 ."),
      riff("0! _ 0x3 . 3! _ 3x3 . -2! _ -2x4 . 0! ."),
      riff("12! _ _ 10 _ 7 _ _ 8! _ _ 7 _ 3 _ ."),
    ],
    effects: [
      ["FXChorus", { kParamWet: 25 }],
      ["FXFilter", { kParamType: "L12", kParamFreq: 0.72, kParamReso: 5 }],
      ["FXDelay", { kParamWet: 20, kParamOffsetL: 0.75 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 34, kParamSize: 85 }],
    ],
    modulations: [
      MOUTH,
      VIBRATO,
      [macro, "FXFilter 1", "kParamFreq", 28],
      [macro + 1, "Oscillator 0", "kParamCoarsePit", -5 * SEMITONE],
    ],
    macros: ["Come closer", "Slower tape"],
  },
  {
    // triplets, because the bass player said so
    name: "Yoi Yoi Triplets",
    tags: ["Vocal", "Bass", "Dubstep", "Arp", "Hold one key"],
    settings: {
      ...throat("FormantTWO", { kParamReso: 62, kParamDrive: 45 }),
      Global: { ...MONO, kParamMasterVolume: 0.6 },
      "Oscillator 0": { kParamVolume: 0.75, kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.12 },
      "WTOsc 0": { kParamTablePos: THIN_PULSE, kParamWarpMenu: "kFM_SUB", kParamWarp: 0.18 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "Env 0": { kParamAttack: 0.003, kParamDecay: 0.3, kParamSustain: 0.7, kParamRelease: 0.03 },
      "LFO 0": { kParamRate: bars(1 / 8), kParamMode: "Envelope" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 80 },
    },
    curves: { 0: line([0, 1], [0.25, 0], [0.55, 0.75], [1, 1]) },
    pattern: riff("0!x3 0x3 12! 0x3 0!x3 . 3!x3 5x3"),
    variations: [
      riff("0! 0x3 . 0x3 0! . 12!x3 0x6"),
      riff("0!x3 _ 0!x3 _ 7!x3 _ 5!x3 3x3"),
      riff("0!x6 . 0!x3 . 12!x6 . 0!x2 0x4"),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 35, kParamWet: 60 }],
      ["FXComp", { kParamMultiband: true, kParamWet: 60 }],
      ["FXReverb", { kParamWet: 8, kParamSize: 25 }],
    ],
    modulations: [
      MOUTH,
      [random1, "VoiceFilter 0", "kParamVar", 20],
      [macro, "WTOsc 0", "kParamWarp", 45],
      [macro + 1, "VoiceFilter 0", "kParamVar", 35],
    ],
    macros: ["Angry", "Yip yip"],
  },
  {
    // the chorus of an old song, on a tape that somebody loved too much
    name: "Memory Card Choir",
    tags: ["Vocal", "Pad", "Lo-fi", "Chords"],
    settings: {
      Global: { kParamMasterVolume: 0.62 },
      ...throat("FormantTWB", { kParamReso: 48 }),
      "Oscillator 0": { kParamVolume: 0.6, kParamUnison: 5, kParamDetune: 0.14 },
      "WTOsc 0": { kParamTablePos: VOCAL },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.3, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Env 0": { kParamAttack: 0.25, kParamRelease: 1 },
      "LFO 0": { kParamRate: bars(4), kParamMode: "Free" },
      "LFO 1": { kParamType: "Lorenz", kParamBeatSync: false, kParamRate: 0.8, kParamMode: "Free" },
    },
    curves: { 0: speech(HIGH, "ah:5 oh:3 oo:3 oh:2 ay:3")[0] },
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 8, kParamWet: 40 }],
      ["FXFilter", { kParamType: "L12", kParamFreq: 0.74, kParamReso: 5 }],
      ["FXChorus", { kParamWet: 30 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 38, kParamSize: 85 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamFine", 22],
      [lfo + 1, "Oscillator 1", "kParamFine", 18],
      [macro, "FXDistortion 0", "kParamDrive", 30],
      [macro + 1, "FXFilter 1", "kParamFreq", 25],
    ],
    macros: ["Older save", "Remastered"],
  },
  {
    // breathed in, and then sung: every chop has a small rewind before it
    name: "Rewind the Chorus",
    tags: ["Vocal", "Chops", "Reverse", "Chords"],
    settings: {
      Global: { kParamMasterVolume: 0.63 },
      ...throat("FormantTWB", { kParamReso: 58 }),
      ...saws(0),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 5, kParamDetune: 0.13 },
      "Env 0": { kParamAttack: 0.005, kParamRelease: 0.3 },
      "LFO 0": { kParamRate: bars(1), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(1), kParamMode: "Free" },
      "LFO 2": { kParamRate: bars(1), kParamMode: "Free" },
    },
    curves: {
      0: line(
        [0, 0],
        [0.12, 0.25],
        [0.25, 0.75],
        [0.49, 0],
        [0.5, 0],
        [0.7, 0.75],
        [0.87, 0],
        [1, 0.5],
      ),
      1: {
        xs: [0, 0.12, 0.2, 0.48, 0.5, 0.62, 0.7, 0.86, 0.875, 0.98, 1],
        ys: [1, 0.7, 0, 1, 1, 0.7, 0, 1, 0.9, 0.6, 0],
        bends: [0.5, 0.6, 0.25, 0.5, 0.5, 0.6, 0.25, 0.5, 0.5, 0.5],
      },
      2: line([0, 0], [0.25, 0], [0.48, 1], [0.5, 0], [0.7, 0], [0.86, 1], [0.875, 0], [1, 0]),
    },
    effects: WIDE_HALL,
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 76],
      [lfo + 1, "Oscillator 1", "kParamVolume", 40],
      // the tape spins up
      [lfo + 2, "Oscillator 0", "kParamCoarsePit", -5 * SEMITONE],
      [macro, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [macro + 1, "Oscillator 1", "kParamVolume", 40, lfo + 1],
    ],
    macros: ["Younger", "Louder band"],
  },
  {
    // hold it for four bars, and let go on the drop
    name: "Supernova Idol",
    tags: ["Vocal", "Riser", "Stutter"],
    settings: {
      Global: { kParamMasterVolume: 0.6 },
      ...throat("FormantTWB", { kParamReso: 60 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 6, kParamDetune: 0.12 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.02 },
      "Env 0": { kParamAttack: 0.01, kParamRelease: 0.4 },
      "LFO 0": { kParamRate: bars(4), kParamMode: "Envelope" },
      "LFO 1": { kParamRate: bars(4), kParamMode: "Envelope" },
      "LFO 2": { kParamRate: bars(4), kParamMode: "Envelope" },
    },
    curves: {
      0: line([0, 0], [0.5, 0.2], [1, 1]),
      // quarters, eighths, sixteenths, and then thirty-seconds
      1: hits(
        ...[4, 8, 16, 32].flatMap((count) =>
          Array.from({ length: 32 }, (_, i) => (i % (32 / count) < 32 / count / 2 ? 1 : 0)),
        ),
      ),
      2: steps(...Array.from({ length: 16 }, (_, i) => (i % 4 === 3 ? 0.5 : (i % 2) * 0.25))),
    },
    effects: [
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 40 }],
      ["FXFilter", { kParamType: "H12", kParamFreq: 0.2, kParamReso: 5 }],
      ["FXDelay", { kParamWet: 16 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 32, kParamSize: 85 }],
    ],
    modulations: [
      [lfo + 1, "Oscillator 0", "kParamVolume", 76],
      [lfo, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [lfo, "VoiceFilter 0", "kParamVar", 25],
      [lfo + 2, "VoiceFilter 0", "kParamFreq", 100],
      [lfo, "FXFilter 1", "kParamFreq", 32],
      [lfo, "Oscillator 3", "kParamVolume", 40],
      [macro, "Oscillator 0", "kParamCoarsePit", OCTAVE, lfo],
    ],
    macros: ["One more octave"],
  },
  {
    // hold a chord, and it bubbles up
    name: "Fountain of Oohs",
    tags: ["Vocal", "Chops", "Arp", "Hold a chord"],
    settings: {
      Global: { kParamMasterVolume: 0.75 },
      ...chop("FormantTWB", 1 / 16),
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.25 },
      "WTOsc 1": { kParamTablePos: SINE },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "LFO 1": { kParamRate: bars(2), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 70, kParamWrapRange: 1 },
    },
    curves: { 0: line([0, 1], [0.6, 0.75], [1, 0.75]), 1: line([0, 0], [0.8, 1], [1, 0]) },
    pattern: keys(`
      0! 1 2 3 4! 5 6x2 7x2 0! 2 4 6x3 1! 3 5 7x3
      0! 1 2 3 4! 5 6x2 7x2 8! 7 6 5 4x4 3x4 2x4 .
    `),
    variations: [
      keys("0! 2 1 3 2! 4 3 5 4! 6 5 7 6!x4 . 7!x4 ."),
      keys("0+1+2! . . 0+1+2 . . 3x2 4x2 0+1+2! . 5x3 . 6x3 . 7x4 ."),
      { kParamShape: "RandNoDup", kParamTransposeRange: 2, kParamChance: 75 },
    ],
    effects: WIDE_HALL,
    modulations: [
      MOUTH,
      SCOOP,
      // over two bars, the oohs become ahs
      [lfo + 1, "VoiceFilter 0", "kParamFreq", -70],
      [random1, "Oscillator 0", "kParamPan", 50],
      [macro, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [macro + 1, "Oscillator 1", "kParamVolume", 40],
    ],
    macros: ["Rapids", "Bubbles"],
  },
  {
    // the drop: a supersaw chord from one key, and the voice on top
    name: "Cherry Blossom Overload",
    tags: ["Vocal", "Chops", "Melodic dubstep", "Arp", "Hold one key"],
    settings: {
      ...chop("FormantTWB", 1 / 8, { kParamReso: 57 }),
      ...saws(0),
      Global: { kParamMasterVolume: 0.58, kParamPolyCount: 10 },
      "Oscillator 0": { kParamVolume: 0.65, kParamOctave: 1, kParamUnison: 3, kParamDetune: 0.1 },
      "Env 0": { kParamAttack: 0.004, kParamDecay: 0.7, kParamSustain: 0.7, kParamRelease: 0.12 },
      "LFO 1": { kParamRate: bars(1 / 4), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 88 },
    },
    curves: { 0: line([0, 0.4], [0.4, 0], [1, 0.25]), 1: PUMP },
    // four, five, three, six
    pattern: riff(`
      -7+0+5+9+16! _ _ . -7+0+5+9+12! _ 12x2 16 -5+2+7+11+19! _ _ . -5+2+7+11+14! _ 14x2 19
      -8+4+7+11+23! _ _ . -8+4+7+11+19! _ 19x2 16 -3+0+4+9+24! _ _ 23x2 -3+0+4+9+21! _ 19x4 .
    `),
    variations: [
      riff("-7+5+9+12! . 12x2 . -5+7+11+14! . 14x2 . -3+4+9+12! . 12x2 . 0+4+7+16! _ 19x4 ."),
      riff("0+4+7+12! _ _ _ 0x3 4x3 7x3 12x3 -4+3+8+12! _ _ _ -2+2+5+10! _ _ ."),
      riff("0+7+12+16!x3 . . 0+7+12+16!x3 . . -3+4+9+12!x3 . . -7+5+9+12! . -5+7+11+14!x4 ."),
    ],
    effects: [
      ["FXComp", { kParamMultiband: true, kParamWet: 40 }],
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 40 }],
      ["FXDelay", { kParamWet: 10 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 24, kParamSize: 70 }],
    ],
    modulations: [
      MOUTH,
      SCOOP,
      [lfo + 1, "Oscillator 1", "kParamVolume", 48],
      [random1, "VoiceFilter 0", "kParamFreq", 20],
      [macro, "Oscillator 1", "kParamDetune", 30],
      [macro + 1, "VoiceFilter 0", "kParamVar", 30],
    ],
    macros: ["Overload", "Smaller"],
  },
  {
    // a pluck, a chop and a bell, all on one key
    name: "Lullaby for a Hologram",
    tags: ["Vocal", "Pluck", "Resonator", "Keys"],
    settings: {
      Global: { kParamMasterVolume: 0.9 },
      ...chop("FormantTWB", 1 / 2),
      ...resonator(80, 1),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 3, kParamDetune: 0.09 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: SINE, kParamRandomPhase: 0, kParamWarpMenu: "kPD_OSC" },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "Env 0": { kParamAttack: 0.003, kParamDecay: 2, kParamSustain: 0.4, kParamRelease: 0.8 },
      "Env 2": { kParamDecay: 0.6, kParamSustain: 0, kParamRelease: 0.5 },
      // the voice comes in after the bell
      "Env 3": { kParamAttack: 0.18, kParamDecay: 1.5, kParamSustain: 0.6, kParamRelease: 0.6 },
    },
    curves: { 0: line([0, 1], [0.4, 0.8], [0.7, 0], [1, 0]) },
    effects: WIDE_HALL,
    modulations: [
      MOUTH,
      VIBRATO,
      [env + 3, "Oscillator 0", "kParamVolume", 65],
      [env + 2, "Oscillator 1", "kParamVolume", 62],
      [env + 2, "WTOsc 1", "kParamWarp", 12, velocity],
      [random2, "Oscillator 1", "kParamPan", 40],
      [macro, "Oscillator 0", "kParamVolume", 35, env + 3],
      [macro + 1, "VoiceFilter 1", "kParamReso", 14],
    ],
    macros: ["Closer", "Glass body"],
  },
  {
    // a melody that is cut so small that only the vowels are left
    name: "Syllable Shredder",
    tags: ["Vocal", "Chops", "Glitch", "Arp", "Hold one key"],
    settings: {
      ...chop("FormantTWO", 1 / 16, { kParamReso: 66, kParamDrive: 25 }),
      Global: { ...MONO, kParamMasterVolume: 0.83 },
      "LFO 1": { kParamType: "RandomSH", kParamRate: bars(1 / 16), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 72 },
    },
    curves: { 0: speech(SHORT, "a:2 uh:2 ih:1")[0] },
    pattern: riff(`
      12! 12x4 . 19! 12x2 . 24!x3 22 . 19!x6 . 15! 17x2
      12! 24x4 . 10! 10x2 . 22!x3 19 . 17!x8 . 7! 10x4
    `),
    variations: [
      riff("12!x8 . 12 . 24!x4 . 12x2 . 19!x8 . 19 . 7!x4 . 10x2 ."),
      riff("0! 24 0 24x3 . 3! 27 3 27x3 . 5! 29x4"),
      riff(
        "12!x4%80^ 15x2%60 19%70 . 22!x3%80 12%60^ . 17x6%60 10!%80^ . 24x4%50 19x2%60 12! 7x3%60 . .",
      ),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 5, kParamWet: 30 }],
      ["FXDelay", { kParamWet: 14 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 16, kParamSize: 40 }],
    ],
    modulations: [
      MOUTH,
      SCOOP,
      CONSONANT,
      [lfo + 1, "VoiceFilter 0", "kParamVar", 25],
      [lfo + 1, "Oscillator 0", "kParamPan", 50],
      [macro, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
    ],
    macros: ["Finer", "Crunchy"],
  },
];
