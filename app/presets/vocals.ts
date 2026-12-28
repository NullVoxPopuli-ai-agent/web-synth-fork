import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  BUS,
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

const { env, lfo, macro, modWheel, random1, random2, velocity } = SOURCES;

type Settings = Recipe["settings"];
type Modulations = NonNullable<Recipe["modulations"]>;

const MONO = { kParamMonoToggle: true };

/** An octave, in percent of the knob for the coarse pitch */
export const OCTAVE = 9.375;
export const SEMITONE = OCTAVE / 12;

/**
 * A throat: a buzz and some breath, into a filter with the vowels. The first LFO moves the mouth,
 * and the fifth one is the vibrato.
 */
export const throat = (type: string, filter: Values = {}): Settings => ({
  "Oscillator 0": { kParamVolume: 0.75 },
  "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 0 },
  "Oscillator 3": { kParamEnable: true, kParamVolume: 0.03 },
  "NoiseOsc 3": { kParamNoiseType: "Pink" },
  "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
  "VoiceFilter 0": {
    kParamEnable: true,
    kParamType: type,
    kParamFreq: 0,
    kParamReso: 62,
    ...filter,
  },
  "Env 0": { kParamAttack: 0.03, kParamRelease: 0.18 },
  "LFO 4": { kParamBeatSync: false, kParamRate: 5.4, kParamDelay: 0.25, kParamRise: 0.5 },
});

/** For words: the voice, and the breath through the second filter, follow LFO 2 and 3 */
export const talker = (type: string, length: number, mode: string, filter?: Values): Settings => ({
  ...throat(type, filter),
  "Oscillator 0": { kParamVolume: 0 },
  "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
  "NoiseOsc 3": { kParamNoiseType: "White" },
  "RoutingSlot 3": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
  "VoiceFilter 1": { kParamEnable: true, kParamType: "H12", kParamFreq: 0.76, kParamReso: 20 },
  "Env 0": { kParamAttack: 0.004, kParamRelease: 0.12 },
  "LFO 0": { kParamRate: bars(length), kParamMode: mode },
  "LFO 1": { kParamRate: bars(length), kParamMode: mode },
  "LFO 2": { kParamRate: bars(length), kParamMode: mode },
});

export const MOUTH: Modulations[number] = [lfo, "VoiceFilter 0", "kParamFreq", 100];
export const VIBRATO: Modulations[number] = [lfo + 4, "Oscillator 0", "kParamFine", 14];
export const TALK: Modulations = [
  MOUTH,
  [lfo + 1, "Oscillator 0", "kParamVolume", 78],
  [lfo + 2, "Oscillator 3", "kParamVolume", 38],
];

/** Singers, choirs, and machines that learned to talk */
export const VOCALS: Recipe[] = [
  {
    name: "Soprano in the Hall",
    tags: ["Vocal", "Singer", "Lead"],
    settings: {
      ...throat("FormantTWB", { kParamReso: 70 }),
      Global: { kParamMasterVolume: 0.94, ...MONO, kParamLegato: true, kParamPortamentoTime: 0.07 },
      "Env 0": { kParamAttack: 0.09, kParamRelease: 0.35 },
      "Env 1": { kParamAttack: 0.12, kParamDecay: 0.6, kParamSustain: 0.4 },
      "LFO 0": {
        kParamType: "Rossler",
        kParamBeatSync: false,
        kParamRate: 0.35,
        kParamMode: "Free",
      },
    },
    effects: [
      ["FXEQ", { kParamFreq2: 3200, kParamGain2: 5 }],
      ["FXDelay", { kParamWet: 12 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 38, kParamSize: 85 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 18],
      [lfo + 4, "Oscillator 0", "kParamFine", 24],
      [lfo + 4, "Oscillator 0", "kParamVolume", 7],
      [env + 1, "Oscillator 3", "kParamVolume", 8],
      [modWheel, "VoiceFilter 0", "kParamFreq", 75],
      [macro, "VoiceFilter 0", "kParamFreq", 75],
      [macro + 1, "Oscillator 3", "kParamVolume", 25],
    ],
    macros: ["Ah to oh", "Breath"],
  },
  {
    // oh, and then ah
    name: "Deep Monk",
    tags: ["Vocal", "Choir", "Drone"],
    settings: {
      Global: { kParamMasterVolume: 0.55 },
      ...throat("FormantONE", { kParamReso: 68, kParamVar: 42 }),
      "Oscillator 0": { kParamOctave: -1, kParamVolume: 0.7, kParamUnison: 3, kParamDetune: 0.06 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.3, kParamOctave: -1, kParamPitch: 7 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      // the overtone that whistles above the others
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.45 },
      "WTOsc 2": { kParamTablePos: THIN_PULSE },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 1": { kParamEnable: true, kParamType: "B24", kParamFreq: 0.62, kParamReso: 88 },
      "Env 0": { kParamAttack: 0.5, kParamRelease: 1.2 },
      "LFO 0": { kParamRate: bars(4), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(2), kParamSmooth: 18, kParamMode: "Free" },
    },
    curves: {
      0: line([0, 0.75], [0.35, 0.8], [0.5, 1], [0.8, 0.85], [1, 0.75]),
      1: steps(0.2, 0.45, 0.6, 0.3, 0.8, 0.5, 1, 0.1),
    },
    effects: [
      ["FXChorus", { kParamWet: 20 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 40, kParamSize: 95 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "VoiceFilter 1", "kParamFreq", 13],
      [macro, "Oscillator 2", "kParamVolume", 45],
      [macro + 1, "VoiceFilter 0", "kParamFreq", -75],
    ],
    macros: ["Whistle", "Open mouth"],
  },
  {
    name: "Angel Choir, All of Them",
    tags: ["Vocal", "Choir", "Pad"],
    settings: {
      Global: { kParamMasterVolume: 0.71 },
      ...throat("FormantTWB", { kParamReso: 55 }),
      "Oscillator 0": { kParamVolume: 0.6, kParamUnison: 7, kParamDetune: 0.17 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": {
        kParamEnable: true,
        kParamVolume: 0.4,
        kParamOctave: 1,
        kParamUnison: 4,
        kParamDetune: 0.14,
      },
      "WTOsc 1": { kParamTablePos: VOCAL },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 1": {
        kParamEnable: true,
        kParamType: "FormantONE",
        kParamFreq: 0.1,
        kParamReso: 45,
        kParamVar: 60,
      },
      "Env 0": { kParamAttack: 0.45, kParamRelease: 1.4 },
      "LFO 0": { kParamRate: bars(8), kParamMode: "Free" },
      "LFO 1": { kParamType: "Lorenz", kParamBeatSync: false, kParamRate: 0.4, kParamMode: "Free" },
    },
    curves: { 0: line([0, 0], [0.4, 0.05], [0.55, 0.25], [0.7, 0.25], [1, 0]) },
    effects: [
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 45 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 42, kParamSize: 90 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "VoiceFilter 1", "kParamFreq", 25],
      [lfo + 1, "Oscillator 0", "kParamPan", 18],
      [lfo + 4, "Oscillator 0", "kParamFine", 8],
      [macro, "Oscillator 1", "kParamVolume", 40],
      [modWheel, "VoiceFilter 0", "kParamFreq", 75],
    ],
    macros: ["Children"],
  },
  {
    name: "Hello?",
    tags: ["Vocal", "Talking", "Mono"],
    settings: {
      ...talker("FormantONE", 1 / 2, "Envelope"),
      Global: { ...MONO, kParamMasterVolume: 0.86 },
      "LFO 3": { kParamRate: bars(1 / 2), kParamMode: "Envelope" },
    },
    // the pitch goes up at the end, because nobody answers
    curves: {
      ...speech(DEEP, "h eh:2 l:1 aw:3 oo:3"),
      3: line([0, 0.3], [0.25, 0.4], [0.45, 0], [1, 1]),
    },
    effects: [
      ["FXEQ", { kParamFreq1: 260, kParamGain1: -4, kParamFreq2: 2600, kParamGain2: 4 }],
      ["FXDelay", { kParamWet: 20, kParamFeedback: 45 }],
      ["FXReverb", { kParamWet: 16, kParamSize: 45 }],
    ],
    modulations: [
      ...TALK,
      [lfo + 3, "Oscillator 0", "kParamCoarsePit", 6 * SEMITONE],
      [macro, "LFO 0", "kParamRate", -10],
      [macro, "LFO 1", "kParamRate", -10],
      [macro, "LFO 2", "kParamRate", -10],
      [macro, "LFO 3", "kParamRate", -10],
      [macro + 1, "VoiceFilter 0", "kParamVar", 40],
    ],
    macros: ["Sleepy", "Smaller"],
  },
  {
    name: "Yeah!",
    tags: ["Vocal", "Talking", "Stab"],
    settings: {
      Global: { kParamMasterVolume: 0.5 },
      ...talker("FormantONE", 1 / 2, "Envelope", { kParamDrive: 25 }),
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamUnison: 5, kParamDetune: 0.18 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Env 1": { kParamDecay: 0.25, kParamSustain: 0 },
    },
    curves: { ...speech(DEEP, "y:1 eh:3 ah:4 .:1") },
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 25, kParamWet: 50 }],
      ["FXDelay", { kParamWet: 16 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 24, kParamSize: 55 }],
    ],
    modulations: [
      ...TALK,
      // the whole crowd
      [lfo + 1, "Oscillator 1", "kParamVolume", 50],
      [env + 1, "Oscillator 0", "kParamCoarsePit", 4 * SEMITONE],
      [env + 1, "Oscillator 1", "kParamCoarsePit", 3 * SEMITONE],
      [macro, "Oscillator 1", "kParamDetune", 30],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Crowd", "Megaphone"],
  },
  {
    name: "Oh No, Oh No",
    tags: ["Vocal", "Talking", "Funny"],
    settings: {
      ...talker("FormantTWB", 1, "Retrig"),
      Global: { ...MONO, kParamMasterVolume: 0.9 },
      "LFO 3": { kParamRate: bars(1) },
    },
    curves: {
      ...speech(HIGH, "oh:3 .:1 n:1 oh:3 .:2 oh:2 .:1 n:1 oh:4 oo:2"),
      3: line(
        [0, 0.7],
        [0.2, 0.8],
        [0.25, 0.4],
        [0.45, 0.1],
        [0.5, 1],
        [0.6, 1],
        [0.7, 0.5],
        [1, 0],
      ),
    },
    effects: [
      ["FXChorus", { kParamWet: 15 }],
      ["FXReverb", { kParamWet: 18, kParamSize: 40 }],
    ],
    modulations: [
      ...TALK,
      [lfo + 3, "Oscillator 0", "kParamCoarsePit", 7 * SEMITONE],
      [macro, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [macro + 1, "LFO 0", "kParamRate", 12],
      [macro + 1, "LFO 1", "kParamRate", 12],
      [macro + 1, "LFO 2", "kParamRate", 12],
      [macro + 1, "LFO 3", "kParamRate", 12],
    ],
    macros: ["Chipmunk", "Panic"],
  },
  {
    // each key of the pattern is one "la"
    name: "La La Land",
    tags: ["Vocal", "Arp", "Hold a chord"],
    settings: {
      Global: { kParamMasterVolume: 0.85 },
      ...throat("FormantTWB"),
      "Oscillator 0": { kParamVolume: 0 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.2, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: SINE },
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "Env 0": { kParamAttack: 0.01, kParamDecay: 0.5, kParamSustain: 0.7, kParamRelease: 0.12 },
      "LFO 0": { kParamRate: bars(1 / 8), kParamMode: "Envelope" },
      "LFO 1": { kParamRate: bars(1 / 8), kParamMode: "Envelope" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 88, kParamWrapRange: 1 },
    },
    curves: {
      0: line([0, 0.5], [0.3, 0.45], [0.5, 0], [1, 0]),
      1: line([0, 0.3], [0.3, 0.45], [0.45, 1], [1, 0.85]),
    },
    pattern: keys("0! 1 2 1 3! _ 2 1 0! 2 1 3 2! _ _ ."),
    variations: [
      keys("0! 0 1 2! _ 1 0 2! 3 2 1 0"),
      keys("0+2! . 0+2 1+3! _ . 2+4! _ 1+3 0+2! _ ."),
      { kParamShape: "RandNoDup", kParamTransposeRange: 1, kParamChance: 80 },
    ],
    effects: [
      ["FXChorus", { kParamWet: 22 }],
      ["FXDelay", { kParamWet: 18 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 28, kParamSize: 65 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 75],
      VIBRATO,
      [macro, "VoiceFilter 0", "kParamFreq", 75],
      [macro + 1, "Oscillator 1", "kParamVolume", 35],
    ],
    macros: ["Lo lo lo", "Music box"],
  },
  {
    // two people, who disagree about everything
    name: "Argument in the Next Room",
    tags: ["Vocal", "Talking", "Funny"],
    settings: {
      Global: { kParamMasterVolume: 0.58 },
      "Oscillator 0": { kParamVolume: 0, kParamOctave: -1 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0 },
      "WTOsc 1": { kParamTablePos: THIN_PULSE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "FormantONE",
        kParamFreq: 0,
        kParamReso: 60,
      },
      "VoiceFilter 1": {
        kParamEnable: true,
        kParamType: "FormantTWB",
        kParamFreq: 0,
        kParamReso: 60,
      },
      "Env 0": { kParamAttack: 0.02, kParamRelease: 0.2 },
      "LFO 0": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 2": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 3": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 5": {
        kParamType: "RandomSH",
        kParamRate: bars(1 / 8),
        kParamSmooth: 30,
        kParamMode: "Free",
      },
    },
    curves: (() => {
      const he = speech(
        DEEP,
        "b ah l ah b aw .:2 n aw n aw:3 .:9 w ah .:1 y ee ah .:7 b ah b ah l aw:3 .:3",
      );
      const she = speech(
        HIGH,
        ".:11 y ay l ee w ay b oh .:1 n ay:3 .:4 n oh n oh n oh:4 .:2 w ah y ah:3 .:2",
      );

      return { 0: he[0], 1: he[1], 2: she[0], 3: she[1] };
    })(),
    effects: [
      // the wall
      ["FXFilter", { kParamType: "L12", kParamFreq: 0.68, kParamReso: 10 }],
      ["FXReverb", { kParamWet: 28, kParamSize: 30 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 80],
      [lfo + 2, "VoiceFilter 1", "kParamFreq", 100],
      [lfo + 3, "Oscillator 1", "kParamVolume", 70],
      [lfo + 5, "Oscillator 0", "kParamCoarsePit", 6 * SEMITONE],
      [lfo + 5, "Oscillator 1", "kParamCoarsePit", 9 * SEMITONE],
      [macro, "FXFilter 0", "kParamFreq", 30],
      [macro + 1, "Oscillator 0", "kParamCoarsePit", 6 * SEMITONE, lfo + 5],
      [macro + 1, "Oscillator 1", "kParamCoarsePit", 12 * SEMITONE, lfo + 5],
    ],
    macros: ["Open the door", "Angrier"],
  },
  {
    name: "Vocoder Prophet",
    tags: ["Vocal", "Robot", "Chords"],
    settings: {
      Global: { kParamMasterVolume: 0.44 },
      ...talker("FormantONE", 2, "Free", { kParamReso: 75 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 3, kParamDetune: 0.08 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
      "WTOsc 1": { kParamTablePos: PULSE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Env 0": { kParamAttack: 0.02, kParamRelease: 0.3 },
    },
    // "we are here, you are all alive"
    curves: {
      ...speech(DEEP, "w ee:3 ah:3 r h ee:4 r:2 .:3 y oo:3 ah:2 r aw:3 l:2 ah l ah:3 ee:3 f .:3"),
    },
    effects: [
      ["FXPhaser", { kParamWet: 20 }],
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 30 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 24, kParamSize: 70 }],
    ],
    modulations: [
      ...TALK,
      [lfo + 1, "Oscillator 1", "kParamVolume", 45],
      [macro, "VoiceFilter 0", "kParamVar", 35],
      [macro + 1, "FXPhaser 0", "kParamWet", 50],
    ],
    macros: ["Alien", "Space"],
  },
  {
    // breath, with only a little voice in it
    name: "Whispering Walls",
    tags: ["Vocal", "Whisper", "Texture"],
    settings: {
      Global: { kParamMasterVolume: 1.0 },
      ...talker("FormantTWB", 2, "Free", { kParamReso: 80 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 3 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "RoutingSlot 3": {
        kParamRoutingDest: TO_FILTER,
        kParamFilterBalance: -20,
        kParamFXBus1Level: 0,
      },
      "VoiceFilter 1": {
        kParamEnable: true,
        kParamType: "FormantTWO",
        kParamFreq: 0.5,
        kParamReso: 80,
      },
      "RoutingSlot 5": { kParamFXBus1Level: 50 },
      "Env 0": { kParamAttack: 0.4, kParamRelease: 1.2 },
      "LFO 3": { kParamRate: bars(1), kParamDotted: true, kParamMode: "Free" },
      "LFO 5": {
        kParamType: "RandomSH",
        kParamRate: bars(1 / 4),
        kParamSmooth: 40,
        kParamMode: "Free",
      },
    },
    curves: {
      ...speech(HIGH, "s:2 ee:2 k .:2 m ee:3 .:3 h ay l oh:2 .:4 k ah m .:1 h oh m:2 .:4"),
      3: hits(0.3, 1, 0, 0.7, 0.9, 0),
    },
    effects: [
      ["FXHyperD", { kParamWet: 30, kParamDimEWet: 50 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 36, kParamSize: 85 }],
    ],
    bus: [
      ["FXDelay", { kParamWet: 100, kParamFeedback: 62, kParamOffsetR: 1.25 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 60, kParamSize: 90 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 3", "kParamVolume", 100],
      [lfo + 2, "Oscillator 3", "kParamVolume", 80],
      [lfo + 3, "VoiceFilter 1", "kParamFreq", 50],
      [lfo + 1, "Oscillator 0", "kParamVolume", 14],
      [lfo + 5, "Oscillator 3", "kParamPan", 70],
      [macro, "Oscillator 0", "kParamVolume", 45, lfo + 1],
      [macro + 1, "RoutingSlot 5", "kParamFXBus1Level", 45],
    ],
    macros: ["Voice", "Closer"],
  },
  {
    // boots and cats
    name: "Beatboxer",
    tags: ["Vocal", "Drums", "Arp", "Hold one key"],
    settings: {
      Global: { ...MONO, kParamMasterVolume: 0.96 },
      // the "b": a drop through the lips
      "Oscillator 0": { kParamVolume: 0, kParamOctave: -1 },
      "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 0 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "FormantTWO",
        kParamFreq: 0.6,
        kParamReso: 50,
      },
      "VoiceFilter 1": { kParamEnable: true, kParamType: "B12", kParamFreq: 0.84, kParamReso: 35 },
      "Env 1": { kParamDecay: 0.16, kParamSustain: 0 },
      "Env 2": { kParamAttack: 0.002, kParamDecay: 0.06, kParamSustain: 0 },
      "LFO 0": { kParamRate: bars(1), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 90 },
    },
    // high notes are the lips and teeth, and low notes are the chest
    pattern: riff("0! . 48? . 14! . 48? 48? 0! 0 48? . 14! . 48?x2 48?"),
    variations: [
      riff("0! . 48? 48? 14! . 48? 0! . 0! 48? . 14! 48? 48?x3 48?"),
      riff("0! . . 48? . 48? 14! . 48? 0! . 0 14! . 48?x4 48?x4"),
      riff("0!x2 48? 14! 0 48? 0!x2 48? 14!x3 0! 48? 14! 0! 14!x4 14!x4"),
    ],
    effects: [
      ["FXComp", { kParamThresh: 0.2, kParamWet: 60, kParamAttack: 10 }],
      ["FXReverb", { kParamWet: 12, kParamSize: 25 }],
    ],
    modulations: [
      [env + 1, "Oscillator 0", "kParamVolume", 95],
      [env + 1, "Oscillator 0", "kParamCoarsePit", 14 * SEMITONE],
      [env + 1, "Oscillator 4", "kParamCoarsePit", 14 * SEMITONE],
      // the higher the note, the less chest, and the more breath
      [env + 1, "Oscillator 4", "kParamVolume", 100],
      [env + 1, "Oscillator 4", "kParamVolume", 80],
      [SOURCES.note, "Oscillator 0", "kParamVolume", -100, env + 1],
      [SOURCES.note, "Oscillator 4", "kParamVolume", -100, env + 1],
      [SOURCES.note, "Oscillator 4", "kParamVolume", -100, env + 1],
      [SOURCES.note, "Oscillator 4", "kParamVolume", -50, env + 1],
      [env + 2, "Oscillator 3", "kParamVolume", 100, SOURCES.note],
      [env + 2, "Oscillator 3", "kParamVolume", 100, SOURCES.note],
      [env + 2, "Oscillator 3", "kParamVolume", -35],
      [SOURCES.note, "VoiceFilter 1", "kParamFreq", 12],
      [macro, "FXReverb 1", "kParamWet", 40],
    ],
    macros: ["Bathroom"],
  },
  {
    name: "Throat of the Machine",
    tags: ["Vocal", "Bass", "Growl"],
    settings: {
      ...throat("FormantTWO", { kParamReso: 60, kParamDrive: 40 }),
      Global: { kParamMasterVolume: 0.63, ...MONO, kParamPortamentoTime: 0.05 },
      "Oscillator 0": { kParamVolume: 0.75, kParamOctave: -1 },
      "WTOsc 0": { kParamTablePos: THIN_PULSE, kParamWarpMenu: "kFM_SUB", kParamWarp: 0.15 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "LFO 0": { kParamRate: bars(1) },
      "LFO 1": { kParamRate: bars(1 / 2), kParamTriplets: true },
    },
    curves: {
      0: speech(SHORT, "y a:3 w uh:2 r er:3 y a:2 .:1 w uh:4 ih:3")[0],
      1: steps(1, 0.2, 0.7, 0),
    },
    effects: [
      ["FXComp", { kParamMultiband: true, kParamWet: 50 }],
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 35, kParamWet: 60 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "WTOsc 0", "kParamWarp", 35],
      [macro, "WTOsc 0", "kParamWarp", 45],
      [macro + 1, "LFO 0", "kParamRate", 12],
      [modWheel, "VoiceFilter 0", "kParamVar", 30],
    ],
    macros: ["Gravel", "Faster"],
  },
  {
    name: "Barbershop Aliens",
    tags: ["Vocal", "Choir", "One finger chord"],
    settings: {
      Global: { kParamMasterVolume: 0.55 },
      ...throat("FormantTWB"),
      "Oscillator 0": { kParamVolume: 0.6 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.5, kParamPitch: 4 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0.5, kParamPitch: 10 },
      "WTOsc 2": { kParamTablePos: PULSE },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 1": {
        kParamEnable: true,
        kParamType: "FormantONE",
        kParamFreq: 0,
        kParamReso: 60,
      },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -1 },
      "Env 1": { kParamDecay: 0.16, kParamSustain: 0 },
      "LFO 0": { kParamRate: bars(1) },
      "LFO 1": { kParamRate: bars(1) },
    },
    curves: {
      0: speech(HIGH, "w ah:4 oh:2 w ah:2 ay ee:3 oh:3")[0],
      1: speech(DEEP, "w ah:4 aw:2 w ah:2 eh ee:3 aw:3")[0],
    },
    effects: [
      ["FXChorus", { kParamWet: 25 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 24, kParamSize: 50 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "VoiceFilter 1", "kParamFreq", 100],
      VIBRATO,
      [lfo + 4, "Oscillator 1", "kParamFine", 10],
      // they slide into the chord
      [env + 1, "Oscillator 0", "kParamCoarsePit", -2 * SEMITONE],
      [env + 1, "Oscillator 1", "kParamCoarsePit", -4 * SEMITONE],
      [env + 1, "Oscillator 2", "kParamCoarsePit", 3 * SEMITONE],
      [macro, "Oscillator 2", "kParamFine", -40, lfo + 4],
    ],
    macros: ["Tipsy"],
  },
  {
    name: "Baby Alien",
    tags: ["Vocal", "Cute", "Mono"],
    settings: {
      ...throat("FormantTWB", { kParamVar: 72 }),
      Global: { kParamMasterVolume: 0.83, ...MONO, kParamPortamentoTime: 0.09 },
      "Oscillator 0": { kParamVolume: 0.7, kParamOctave: 1 },
      "WTOsc 0": { kParamTablePos: SQUARE },
      "LFO 0": { kParamType: "RandomSH", kParamRate: bars(1 / 8), kParamSmooth: 35 },
      "LFO 1": { kParamRate: bars(1 / 4), kParamMode: "Envelope" },
    },
    curves: { 1: line([0, 0.2], [0.35, 1], [0.6, 0.6], [1, 0.8]) },
    effects: [
      ["FXBode", { kParamShift: 8, kParamRange: 200, kParamWet: 35 }],
      ["FXDelay", { kParamWet: 20 }],
      ["FXReverb", { kParamWet: 18, kParamSize: 40 }],
    ],
    modulations: [
      MOUTH,
      [lfo, "Oscillator 0", "kParamCoarsePit", 3 * SEMITONE],
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 5 * SEMITONE],
      VIBRATO,
      [macro, "FXBode 0", "kParamShift", 40],
    ],
    macros: ["Homeworld"],
  },
  {
    name: "Humming in the Shower",
    tags: ["Vocal", "Singer", "Soft"],
    settings: {
      ...throat("FormantONE", { kParamFreq: 1, kParamReso: 45, kParamVar: 40 }),
      Global: { kParamMasterVolume: 1.0, ...MONO, kParamLegato: true, kParamPortamentoTime: 0.06 },
      "Oscillator 0": { kParamVolume: 0.8 },
      "WTOsc 0": { kParamTablePos: HOLLOW },
      "RoutingSlot 5": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 1": { kParamEnable: true, kParamType: "L12", kParamFreq: 0.6 },
      // the water
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.12 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_MAIN },
      "Env 0": { kParamAttack: 0.08, kParamRelease: 0.3 },
      "LFO 1": { kParamType: "Lorenz", kParamBeatSync: false, kParamRate: 1.5, kParamMode: "Free" },
    },
    effects: [
      ["FXEQ", { kParamFreq2: 5000, kParamGain2: -6 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 42, kParamSize: 35 }],
    ],
    modulations: [
      VIBRATO,
      [lfo + 1, "Oscillator 3", "kParamVolume", 7],
      [lfo + 1, "Oscillator 0", "kParamFine", 6],
      // now the mouth opens
      [macro, "VoiceFilter 0", "kParamFreq", -100],
      [macro, "VoiceFilter 1", "kParamFreq", 25],
      [macro + 1, "Oscillator 3", "kParamVolume", 25],
    ],
    macros: ["Sing", "Water"],
  },
  {
    // whole vowels, that change on each chord and duck on each beat
    name: "Vocal House Chords",
    tags: ["Vocal", "Chords", "Pumping"],
    settings: {
      Global: { kParamMasterVolume: 0.74 },
      ...throat("FormantTWB", { kParamReso: 55 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 5, kParamDetune: 0.15 },
      "WTOsc 0": { kParamTablePos: SAW },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.2, kParamOctave: 1, kParamUnison: 2 },
      "WTOsc 1": { kParamTablePos: VOCAL },
      "Env 0": { kParamAttack: 0.01, kParamDecay: 0.6, kParamSustain: 0.75, kParamRelease: 0.35 },
      "LFO 0": { kParamRate: bars(1), kParamSmooth: 6, kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(1 / 4), kParamMode: "Free" },
    },
    curves: { 0: steps(0, 0, 0.25, 0, 0.75, 0.75, 0.25, 0.5), 1: PUMP },
    effects: [
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 35 }],
      ["FXDelay", { kParamWet: 16 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 24, kParamSize: 55 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 72],
      [random1, "VoiceFilter 0", "kParamVar", 8],
      [velocity, "VoiceFilter 0", "kParamReso", 12],
      [macro, "VoiceFilter 0", "kParamVar", 30],
      [macro + 1, "Oscillator 1", "kParamVolume", 35],
    ],
    macros: ["Size", "Air"],
  },
  {
    // it starts far away, and then it is behind you
    name: "Banshee",
    tags: ["Vocal", "Scary", "FX"],
    settings: {
      Global: { kParamMasterVolume: 0.62 },
      ...throat("FormantTWB", { kParamReso: 75, kParamDrive: 20 }),
      "Oscillator 0": { kParamVolume: 0.6, kParamOctave: 1, kParamUnison: 4, kParamDetune: 0.2 },
      "WTOsc 0": { kParamTablePos: SAW, kParamWarpMenu: "kFM_NOISE", kParamWarp: 0.05 },
      "RoutingSlot 5": { kParamFXBus1Level: 40 },
      "Env 0": { kParamAttack: 0.7, kParamRelease: 1.6 },
      "LFO 0": { kParamRate: bars(2), kParamMode: "Envelope" },
      "LFO 1": { kParamBeatSync: false, kParamRate: 7.5, kParamRise: 1.5 },
    },
    curves: { 0: line([0, 1], [0.35, 0.75], [0.6, 0.05], [0.85, 0], [1, 0.25]) },
    effects: [
      ["FXPhaser", { kParamWet: 25 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 42, kParamSize: 95 }],
    ],
    bus: [
      ["FXBode", { kParamShift: -20, kParamRange: 80, kParamFeedback: 55, kParamDelayTime: 0.2 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 80, kParamSize: 95 }],
    ],
    modulations: [
      MOUTH,
      [lfo, "Oscillator 0", "kParamCoarsePit", -9 * SEMITONE],
      [lfo + 1, "Oscillator 0", "kParamFine", 40],
      [random2, "Oscillator 0", "kParamPan", 50],
      [macro, "WTOsc 0", "kParamWarp", 40],
      [macro + 1, `FXBode ${BUS}`, "kParamShift", -40],
    ],
    macros: ["Scream", "Grave"],
  },
];
