import { SOURCES } from "#synth/patch.ts";

import { NATURAL_PITCH } from "./foley-render.ts";
import {
  bars,
  hits,
  keys,
  type Recipe,
  riff,
  steps,
  stepsOf,
  TO_FILTER,
  type Values,
} from "./recipe.ts";
import { line } from "./speech.ts";
import {
  BASS_BOW,
  BASS_FINGER,
  type Bowed,
  CELLO_BOW,
  HARP_STRING,
  HARPSICHORD_STRING,
  NYLON_STRING,
  ORCHESTRA_BOW,
  type Plucked,
  PSALTERY_BOW,
  STEEL_STRING,
  STRUMSTICK_STRING,
  VIOLIN_BOW,
  VIOLIN_FINGER,
  VIOLINS_BOW,
  ZITHER_STRING,
} from "./string-waves.ts";
import { SEMITONE } from "./vocals.ts";

import type { Curve } from "#synth/curve.ts";

const { env, fixed, lfo, macro, modWheel, note, random1, random2, velocity } = SOURCES;

type Modulations = NonNullable<Recipe["modulations"]>;
type Effect = NonNullable<Recipe["effects"]>[number];

/** The rest of a preset: its settings are added to the ones of the string */
type More = Omit<Recipe, "settings" | "waves"> & { volume: number; settings?: Recipe["settings"] };

const room = (wet: number, size = 45): Effect => [
  "FXReverb",
  { kParamType: "kHall", kParamWet: wet, kParamSize: size },
];

/** The source "Note" is 0 to 1 for the keys 0 to 127, like the waves of the tables */
const byKey = (id: number): Modulations[number] => [note, `WTOsc ${id}`, "kParamTablePos", 100];

/** Slots only go up to 100% */
const move = (source: number, target: string, name: string, amount: number): Modulations =>
  Math.abs(amount) > 100
    ? [
        [source, target, name, amount / 2],
        [source, target, name, amount / 2],
      ]
    : [[source, target, name, amount]];

/** How fast an envelope with this bend falls: it is 8.7 dB down after 1 / FALL of its time */
const DECAY_BEND = 80;
const FALL = 7.2;

const fades = (seconds: number): Values => ({
  kParamAttack: 0.0005,
  kParamDecay: seconds,
  kParamSustain: 0,
  kParamCurve2: DECAY_BEND,
});

/**
 * An envelope that fades like a string: longer on low keys. The knob goes from 0 to 1 for 0 to 32 s,
 * to the power of 5, and a line is close enough to the real curve then. It starts at the longest
 * time, because the line does too, and an envelope of no time at all would be over right away.
 */
function fade(id: number, seconds: number, keysToDouble: number): Modulations {
  const knob = ((seconds * FALL) / 32) ** 0.2;
  const slope = (-knob * Math.LN2 * 127) / (5 * keysToDouble);

  return [
    ...move(note, `Env ${id}`, "kParamDecay", 100 * slope),
    ...move(fixed, `Env ${id}`, "kParamDecay", 100 * (knob - (slope * 60) / 127 - 1)),
  ];
}

interface Pluck {
  /** 1 rings as long as the real one */
  length?: number;
  /** In seconds, for the hand that stops the string */
  release?: number;
  /** How loud the finger and the wood are */
  knock?: number;
  /** Two strings per key, like a 12-string guitar */
  isDouble?: boolean;
}

/** Oscillator A is the attack, B is the string that rings, and C is the knock on the wood */
function pluck(
  { strings, fast, slow, knock }: Plucked,
  { length = 1, release = 0.25, knock: wood = 0.6, isDouble = false }: Pluck,
  { volume, settings = {}, modulations = [], ...rest }: More,
): Recipe {
  const { fast: attack = 0.1, slow: ringing = 1, fastKeys = 20, slowKeys = 14 } = strings;
  // the first envelope is on everything. The volume knob is squared, so the second one takes twice as long.
  const extra = 2 / (1 / attack - 1 / ringing);
  const two: Values = isDouble
    ? { kParamUnison: 2, kParamDetune: 0.06, kParamUnisonStereo: 60 }
    : {};
  const table = { kParamTablePos: 1, kParamRandomPhase: 0 };

  return {
    ...rest,
    waves: { 0: fast, 1: slow, 2: knock },
    curves: { 9: line([0, 0], [1, 1]), ...rest.curves },
    settings: {
      ...settings,
      Global: { kParamMasterVolume: volume, kParamPolyCount: 16, ...settings.Global },
      "Oscillator 0": { kParamVolume: 0, ...two, ...settings["Oscillator 0"] },
      "WTOsc 0": table,
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, ...settings["RoutingSlot 1"] },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "L12",
        kParamFreq: 0.57,
        kParamReso: 0,
        ...settings["VoiceFilter 0"],
      },
      "Oscillator 1": {
        kParamEnable: true,
        kParamVolume: 0.85,
        ...two,
        ...settings["Oscillator 1"],
      },
      "WTOsc 1": table,
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: wood,
        kParamPitchTrack: false,
        kParamCoarsePit: NATURAL_PITCH,
      },
      "WTOsc 2": { ...table, kParamInitialPhase: 0 },
      "LFO 9": {
        kParamBeatSync: false,
        kParamRate: 1 / knock.seconds,
        kParamMode: "Envelope",
      },
      "Env 0": { ...fades(32), kParamRelease: release },
      "Env 1": { ...fades(32), kParamRelease: release },
    },
    modulations: [
      byKey(0),
      byKey(1),
      [lfo + 9, "WTOsc 2", "kParamTablePos", 100],
      [env + 1, "Oscillator 0", "kParamVolume", 85],
      [env, "VoiceFilter 0", "kParamFreq", 43],
      ...fade(0, ringing * length, slowKeys),
      ...fade(1, extra, fastKeys),
      ...modulations,
    ],
  };
}

interface Bow {
  /** In seconds */
  attack?: number;
  release?: number;
  /** 1 is one player */
  players?: number;
  /** In percent of a semitone, from the lowest to the highest */
  vibrato?: number;
  /** The hair of the bow on the string. It is dull on thick strings. */
  hair?: number;
  isDull?: boolean;
}

function bow(
  { close, far }: Bowed,
  { attack = 0.06, release = 0.15, players = 1, vibrato = 30, hair = 0.2, isDull = false }: Bow,
  { volume, settings = {}, modulations = [], ...rest }: More,
): Recipe {
  const isGroup = players > 1;
  const group = (part: number): Values =>
    isGroup
      ? { kParamUnison: Math.ceil(players * part), kParamDetune: 0.07, kParamUnisonStereo: 90 }
      : {};
  const table = { kParamTablePos: 1, kParamRandomPhase: 100 };
  const shake = (rate: number, phase: number): Values => ({
    kParamBeatSync: false,
    kParamRate: rate,
    kParamPhase: phase,
    kParamDelay: isGroup ? 0 : 0.25,
    kParamRise: 0.5,
  });
  const rate = Number(settings["LFO 0"]?.["kParamRate"] ?? 5.4);

  return {
    ...rest,
    curves: { 8: ARM, 9: ARM, ...rest.curves },
    waves: isGroup ? { 0: close, 1: far, 2: close } : { 0: close, 1: far },
    settings: {
      ...settings,
      Global: { kParamMasterVolume: volume, ...settings.Global },
      "Oscillator 0": {
        kParamVolume: isGroup ? 0.7 : 0.85,
        kParamFine: -vibrato / 2,
        ...group(0.4),
        ...settings["Oscillator 0"],
      },
      "WTOsc 0": table,
      "Oscillator 1": {
        kParamEnable: true,
        kParamVolume: isGroup ? 0.7 : 0.66,
        kParamFine: -vibrato / 2,
        ...group(0.4),
        ...settings["Oscillator 1"],
      },
      "WTOsc 1": table,
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      ...(isGroup
        ? {
            "Oscillator 2": {
              kParamEnable: true,
              kParamVolume: 0.55,
              kParamFine: -vibrato / 2,
              ...group(0.2),
              ...settings["Oscillator 2"],
            },
            "WTOsc 2": table,
            "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
          }
        : {}),
      "Oscillator 3": { kParamEnable: true, kParamVolume: hair * 0.55 },
      "NoiseOsc 3": { kParamNoiseType: isDull ? "Brown" : "Pink" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "L6",
        kParamFreq: 0.6,
        kParamReso: 0,
        ...settings["VoiceFilter 0"],
      },
      "Env 0": { kParamAttack: attack, kParamRelease: release, ...settings["Env 0"] },
      "Env 1": fades(0.35),
      "LFO 0": { ...shake(rate, 0), ...settings["LFO 0"] },
      "LFO 1": { ...shake(isGroup ? rate * 0.87 : rate, 80), ...settings["LFO 1"] },
      "LFO 7": shake(rate * 1.09, 200),
      "LFO 8": { kParamBeatSync: false, kParamRate: 0.8, kParamMode: "Free" },
      "LFO 9": { kParamBeatSync: false, kParamRate: 0.66, kParamMode: "Free" },
    },
    modulations: [
      byKey(0),
      byKey(1),
      [lfo, "Oscillator 0", "kParamFine", vibrato / 2],
      [lfo + 1, "Oscillator 1", "kParamFine", vibrato / 2],
      ...(isGroup
        ? ([byKey(2), [lfo + 7, "Oscillator 2", "kParamFine", vibrato / 2]] satisfies Modulations)
        : []),
      [lfo + 8, "LFO 0", "kParamRate", 2],
      [lfo + 8, "LFO 1", "kParamRate", 2],
      [env + 1, "Oscillator 3", "kParamVolume", Math.min(100, hair * 230)],
      [lfo + 8, "Oscillator 3", "kParamVolume", hair * 15],
      [env + 1, "Oscillator 0", "kParamFine", -8],
      [lfo + 8, "Oscillator 0", "kParamVolume", -18],
      [lfo + 9, "Oscillator 1", "kParamVolume", -18],
      [lfo + 9, "Oscillator 0", "kParamFine", 3],
      [lfo + 8, "Oscillator 1", "kParamFine", 4],
      [velocity, "VoiceFilter 0", "kParamFreq", 28],
      [modWheel, "VoiceFilter 0", "kParamFreq", 25],
      ...modulations,
    ],
  };
}

/** No arm is as steady as a machine: the bow gets a little faster and slower all the time */
const ARM: Curve = {
  xs: [0, 0.07, 0.16, 0.22, 0.33, 0.41, 0.52, 0.58, 0.69, 0.78, 0.86, 1],
  ys: [0.6, 0.9, 0.35, 0.7, 0.1, 0.8, 0.45, 1, 0.3, 0.65, 0.15, 0.6],
  bends: Array.from({ length: 11 }, () => 0.5),
};

const LEGATO = { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.045 };

/** The hand goes over the strings, down from the lowest or up from the highest one */
const strum = (count: number, ...strokes: [at: number, hand: "down" | "up", velocity?: number][]) =>
  strokes.flatMap(([at, hand, loud = 0.6], i) => {
    const next = strokes[i + 1]?.[0] ?? 16;

    return Array.from({ length: count }, (_, string) => {
      const late = (hand === "down" ? string : count - 1 - string) * 0.14;

      return {
        start: at + late,
        length: next - at - late,
        row: string,
        semitones: 0,
        velocity: loud * (hand === "down" ? 1 : 0.8) * (1 - late / 6),
        chance: 1,
        jump: 0,
      };
    });
  });

const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 100 };

/** Computed from the overtones of real instruments: see string-spectra.ts */
export const STRINGS: Recipe[] = [
  bow(
    VIOLIN_BOW,
    {},
    {
      name: "Solo Violin",
      tags: ["Strings", "Bowed", "Lead", "Mono"],
      volume: 0.97,
      settings: { Global: LEGATO },
      effects: [room(20)],
      modulations: [
        [macro, "Oscillator 0", "kParamFine", 20, lfo],
        [macro, "Oscillator 1", "kParamFine", 20, lfo + 1],
        [macro + 1, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["More vibrato", "Church"],
    },
  ),
  bow(
    CELLO_BOW,
    { attack: 0.08, isDull: true, vibrato: 36 },
    {
      name: "Solo Cello",
      tags: ["Strings", "Bowed", "Lead", "Mono"],
      volume: 0.84,
      settings: {
        Global: LEGATO,
        "LFO 0": { kParamRate: 5.6 },
      },
      effects: [room(20)],
      modulations: [
        [macro, "Oscillator 0", "kParamFine", 20, lfo],
        [macro, "Oscillator 1", "kParamFine", 20, lfo + 1],
        [macro + 1, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["More vibrato", "Church"],
    },
  ),
  bow(
    BASS_BOW,
    { attack: 0.16, vibrato: 14, hair: 0.2, isDull: true },
    {
      name: "Bowed Double Bass",
      tags: ["Strings", "Bowed", "Bass", "Dark"],
      volume: 0.62,
      effects: [room(14)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Cave"],
    },
  ),
  bow(
    VIOLINS_BOW,
    { attack: 0.14, release: 0.35, players: 12 },
    {
      name: "Violin Section",
      tags: ["Strings", "Bowed", "Section", "Pad"],
      volume: 0.76,
      effects: [room(26, 60)],
      modulations: [
        [macro, "Env 0", "kParamAttack", 35],
        [macro + 1, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["Slow bows", "Church"],
    },
  ),
  bow(
    CELLO_BOW,
    { attack: 0.14, isDull: true, release: 0.35, players: 8, vibrato: 34 },
    {
      name: "Cello Section",
      tags: ["Strings", "Bowed", "Section", "Dark"],
      volume: 0.61,
      effects: [room(24, 60)],
      modulations: [
        [macro, "Env 0", "kParamAttack", 35],
        [macro + 1, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["Slow bows", "Church"],
    },
  ),
  bow(
    ORCHESTRA_BOW,
    { attack: 0.18, release: 0.5, players: 14 },
    {
      name: "Whole String Orchestra",
      tags: ["Strings", "Bowed", "Section", "Pad", "Cinematic"],
      volume: 0.63,
      effects: [room(32, 70)],
      modulations: [
        [macro, "Env 0", "kParamAttack", 35],
        [macro + 1, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["Slow bows", "Church"],
    },
  ),
  bow(
    ORCHESTRA_BOW,
    { attack: 0.05, players: 14, hair: 0.26 },
    {
      name: "Tremolo Strings",
      tags: ["Strings", "Bowed", "Section", "Tension", "Cinematic"],
      volume: 0.62,
      settings: {
        "Oscillator 0": { kParamVolume: 0.5 },
        "Oscillator 1": { kParamVolume: 0.4 },
        // no two players shake their bows at the same speed
        "LFO 2": { kParamBeatSync: false, kParamRate: 12.6, kParamMode: "Free" },
        "LFO 3": { kParamBeatSync: false, kParamRate: 11.3, kParamMode: "Free" },
      },
      effects: [room(28, 60)],
      modulations: [
        [lfo + 2, "Oscillator 0", "kParamVolume", 40],
        [lfo + 3, "Oscillator 1", "kParamVolume", 45],
        [macro, "LFO 2", "kParamRate", 8],
        [macro, "LFO 3", "kParamRate", 7],
      ],
      macros: ["Panic"],
    },
  ),
  bow(
    ORCHESTRA_BOW,
    { attack: 0.008, release: 0.14, players: 12, vibrato: 0, hair: 0.35 },
    {
      name: "Spiccato Strings",
      tags: ["Strings", "Bowed", "Section", "Short"],
      volume: 0.85,
      settings: {
        "Env 0": { kParamDecay: 0.42, kParamSustain: 0, kParamCurve2: 62, kParamRelease: 0.16 },
      },
      effects: [room(24, 55)],
      modulations: [
        [macro, "Env 0", "kParamDecay", 20],
        [macro + 1, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["Longer", "Church"],
    },
  ),
  bow(
    ORCHESTRA_BOW,
    { attack: 0.008, release: 0.1, players: 12, vibrato: 0, hair: 0.33 },
    {
      name: "Staccato Chase",
      tags: ["Strings", "Bowed", "Section", "Arp", "Hold one key", "Cinematic"],
      volume: 0.86,
      settings: {
        "Env 0": { kParamDecay: 0.3, kParamSustain: 0, kParamCurve2: 60 },
        "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 70 },
      },
      pattern: riff("0! 0? 0? 12! 0? 0? 10! 0? 0! 0? 7! 0? 8! 0? 7! 3?"),
      variations: [
        riff("0! 7? 12? 0! 7? 12? 0! 7? -2! 5? 10? -2! 5? 10? -4! 3?"),
        riff("0! 0? 12! 0? 15! 0? 12! 0? 14! 0? 12! 0? 10! 0? 7! 0?"),
        riff("0! . 0! 0? . 0! . 0! 1! . 1! 1? . 1! 12!x3 ."),
      ],
      effects: [room(22, 55)],
      modulations: [
        [macro, "Env 0", "kParamDecay", 20],
        [macro + 1, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["Longer", "Church"],
    },
  ),
  bow(
    VIOLINS_BOW,
    { attack: 0.02, release: 0.4, players: 16, vibrato: 60, hair: 0.4 },
    {
      name: "Shower Scene",
      tags: ["Strings", "Bowed", "Horror", "Funny"],
      volume: 0.49,
      settings: {
        // the players do not agree about the note
        "Oscillator 0": { kParamDetune: 0.4 },
        "Oscillator 1": { kParamDetune: 0.45, kParamCoarsePit: 1 },
        "VoiceFilter 0": { kParamFreq: 0.8 },
        "LFO 2": { kParamRate: bars(1 / 4) },
      },
      curves: { 2: hits(1) },
      effects: [["FXDistortion", { kParamMode: "kTube", kParamDrive: 30 }], room(30, 60)],
      modulations: [
        // each stab goes up a little before it falls
        [lfo + 2, "Oscillator 0", "kParamCoarsePit", 1.5 * SEMITONE],
        [lfo + 2, "Oscillator 1", "kParamCoarsePit", 1.5 * SEMITONE],
        [lfo + 2, "Global", "kParamMasterVolume", 12],
        [macro, "Oscillator 1", "kParamCoarsePit", 6 * SEMITONE],
      ],
      macros: ["Worse"],
    },
  ),
  bow(
    PSALTERY_BOW,
    { attack: 0.2, release: 1.2, vibrato: 3, hair: 0.11 },
    {
      name: "Bowed Psaltery",
      tags: ["Strings", "Bowed", "Folk", "Bright"],
      volume: 0.91,
      effects: [room(34, 65)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Church"],
    },
  ),
  pluck(
    VIOLIN_FINGER,
    { release: 0.3, knock: 0.5 },
    {
      name: "Violin Pizzicato",
      tags: ["Strings", "Plucked", "Short"],
      volume: 0.73,
      effects: [room(22)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Church"],
    },
  ),
  pluck(
    VIOLIN_FINGER,
    { release: 0.3, knock: 0.5 },
    {
      name: "Sneaky Pizzicato",
      tags: ["Strings", "Plucked", "Arp", "Hold one key", "Funny"],
      volume: 0.81,
      settings: {
        "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 90 },
      },
      pattern: riff("0! . 3 . 7! . 6 . 5! . 3 2 0! . -5! ."),
      variations: [
        riff("0! 12? 1! 13? 2! 14? 3! 15? 4! 16? 5! 17? 6! 18? 7! ."),
        riff("0! 7 3 7 -1! 7 3 7 -2! 7 3 7 -3! 6 3 6"),
        riff("12! 11 10 9 8! . . . 0! . 0? 0? 12!x3 . . ."),
      ],
      effects: [room(24)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Church"],
    },
  ),
  pluck(
    BASS_FINGER,
    { release: 0.12, knock: 0.6 },
    {
      name: "Upright Bass",
      tags: ["Strings", "Plucked", "Bass", "Jazz"],
      volume: 0.64,
      effects: [room(8, 25)],
      modulations: [[macro, "Oscillator 2", "kParamVolume", 40]],
      macros: ["Slap"],
    },
  ),
  pluck(
    BASS_FINGER,
    { release: 0.1, knock: 0.6 },
    {
      name: "Walking Bass",
      tags: ["Strings", "Plucked", "Bass", "Jazz", "Arp", "Hold one key"],
      volume: 0.75,
      settings: {
        Global: { kParamSwing: 66 },
        "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 95 },
      },
      pattern: riff("0! _ 4 _ 7! _ 9 _ 10! _ 9 _ 7! _ 4 5?"),
      variations: [
        riff("0! _ 3 _ 5! _ 6 _ 7! _ 10 _ 12! _ 11 0?"),
        riff("0! 0? 12 _ 10! _ 9 7? 5! _ 6 _ 7! 7? 11 _"),
        riff("0! _ 2 _ 4! _ 5 _ 6! _ 7 _ 9! 11? 12 _"),
      ],
      effects: [room(8, 25)],
      modulations: [[macro, "Oscillator 2", "kParamVolume", 40]],
      macros: ["Slap"],
    },
  ),
  pluck(
    NYLON_STRING,
    {},
    {
      name: "Nylon Guitar",
      tags: ["Strings", "Plucked", "Guitar"],
      volume: 0.62,
      effects: [room(14, 35)],
      modulations: [
        [macro, "Oscillator 2", "kParamVolume", 40],
        [macro + 1, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["Knock", "Church"],
    },
  ),
  pluck(
    STEEL_STRING,
    {},
    {
      name: "Steel Guitar",
      tags: ["Strings", "Plucked", "Guitar", "Bright"],
      volume: 0.61,
      effects: [room(14, 35)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Church"],
    },
  ),
  pluck(
    STEEL_STRING,
    { isDouble: true, length: 1.4 },
    {
      name: "Twelve Strings",
      tags: ["Strings", "Plucked", "Guitar", "Wide"],
      volume: 0.56,
      settings: {
        "Oscillator 1": { kParamUnison: 4, kParamUnisonStack: "kOctave1" },
      },
      effects: [room(18, 45)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Church"],
    },
  ),
  pluck(
    STEEL_STRING,
    { knock: 0.4 },
    {
      name: "Campfire Strummer",
      tags: ["Strings", "Plucked", "Guitar", "Arp", "Hold a chord"],
      volume: 0.56,
      settings: { "ArpClip 0": SIXTEENTHS },
      pattern: strum(
        6,
        [0, "down", 0.8],
        [4, "down"],
        [6, "up"],
        [10, "up"],
        [12, "down"],
        [14, "up"],
      ),
      variations: [
        strum(6, [0, "down", 0.8], [8, "down", 0.7]),
        strum(
          6,
          [0, "down", 0.8],
          [3, "down"],
          [6, "down", 0.7],
          [8, "up"],
          [11, "down"],
          [14, "up"],
        ),
        keys("0! 3 4 5 1 5 4 3 0! 3 4 5 2 5 4 3"),
      ],
      effects: [room(14, 35)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Church"],
    },
  ),
  pluck(
    NYLON_STRING,
    { knock: 0.7 },
    {
      name: "Angry Flamenco",
      tags: ["Strings", "Plucked", "Guitar", "Arp", "Hold one key"],
      volume: 0.57,
      settings: { "ArpClip 0": SIXTEENTHS },
      pattern: riff("0+7+12! _ 1x3 0 -2 0 1 4 5+8+12! _ 4x3 1 0! . 0+7+12! ."),
      variations: [
        riff("12! 0 13 0 16! 0 17 0 16! 0 13 0 12! 0 10 0"),
        riff("0! 1 4 5 7! 8 10 12 13!x3 12 10 8 7! 5 4 1"),
        riff("0+7+12+16! _ _ 0x3 1+8+13+17! _ _ 1x3 3+10+15+19! _ 1+8+13! _ 0+7+12! _ _ ."),
      ],
      effects: [room(18, 40)],
      modulations: [[macro, "Oscillator 2", "kParamVolume", 30]],
      macros: ["Stomp"],
    },
  ),
  pluck(
    HARP_STRING,
    // nobody stops the strings of a harp
    { release: 1.6, knock: 0.35 },
    {
      name: "Concert Harp",
      tags: ["Strings", "Plucked", "Harp"],
      volume: 0.69,
      effects: [room(26, 60)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Heaven"],
    },
  ),
  pluck(
    HARP_STRING,
    { release: 1.6, knock: 0.3 },
    {
      name: "Dream Sequence Harp",
      tags: ["Strings", "Plucked", "Harp", "Arp", "Hold one key", "Funny"],
      volume: 0.61,
      settings: {
        Global: { kParamPolyCount: 24 },
        "ArpClip 0": { kParamRate: stepsOf(1 / 32), kParamGate: 100 },
      },
      pattern: riff(
        "0! 2 4 6 8 10 12 14 16 18 20 22 24 26 28 30 28 26 24 22 20 18 16 14 12 10 8 6 4 2 0 .",
      ),
      variations: [
        riff("0! 4 7 12 16 19 24 28 31 36 . . . . . ."),
        riff("36! 35 31 28 24 23 19 16 12 11 7 4 0! . . ."),
        riff("0! 3 6 9 12 15 18 21 24 27 30 33 36! . . ."),
      ],
      effects: [room(32, 65)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Heaven"],
    },
  ),
  pluck(
    HARPSICHORD_STRING,
    { release: 0.08, knock: 0.65 },
    {
      name: "Harpsichord",
      tags: ["Strings", "Plucked", "Keys", "Baroque"],
      volume: 0.63,
      effects: [room(18, 45)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Castle"],
    },
  ),
  pluck(
    HARPSICHORD_STRING,
    { release: 0.08, knock: 0.65 },
    {
      name: "Vampire Harpsichord",
      tags: ["Strings", "Plucked", "Keys", "Baroque", "Arp", "Hold one key", "Dark"],
      volume: 0.68,
      settings: { "ArpClip 0": SIXTEENTHS },
      pattern: riff("0! 12 7 12 3! 12 7 12 -1! 11 7 11 2! 11 7 11"),
      variations: [
        riff("12! 11 12 7 8! 7 8 3 5! 3 5 2 3! 2 0 -1"),
        riff("0+12! 3 7 12 15! 12 7 3 -4+8! 3 8 12 15! 12 8 3"),
        riff("24! 23 20 19 17! 15 14 12 11! 8 7 5 3! 2 0 ."),
      ],
      effects: [room(26, 60)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Castle"],
    },
  ),
  pluck(
    STRUMSTICK_STRING,
    { knock: 0.5 },
    {
      name: "Strumstick",
      tags: ["Strings", "Plucked", "Folk", "Bright"],
      volume: 0.62,
      effects: [room(12, 35)],
      modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
      macros: ["Barn"],
    },
  ),
  pluck(
    ZITHER_STRING,
    { release: 0.5, length: 1.5, knock: 0.4 },
    {
      name: "Bending Zither",
      tags: ["Strings", "Plucked", "World", "Lead"],
      volume: 0.67,
      settings: {
        "LFO 1": { kParamBeatSync: false, kParamRate: 5.8, kParamDelay: 0.18, kParamRise: 0.3 },
      },
      curves: { 1: { xs: [0, 0.5, 1], ys: [0, 1, 0], bends: [0.5, 0.5] } },
      effects: [room(22, 50)],
      modulations: [
        // the other hand presses the string behind the bridge
        [lfo + 1, "Oscillator 0", "kParamFine", 18],
        [lfo + 1, "Oscillator 1", "kParamFine", 18],
        [env + 1, "Oscillator 0", "kParamCoarsePit", -0.7 * SEMITONE],
        [env + 1, "Oscillator 1", "kParamCoarsePit", -0.7 * SEMITONE],
        [modWheel, "Oscillator 0", "kParamCoarsePit", 2 * SEMITONE],
        [modWheel, "Oscillator 1", "kParamCoarsePit", 2 * SEMITONE],
        [macro, "FXReverb 0", "kParamWet", 40],
      ],
      macros: ["Valley"],
    },
  ),
  pluck(
    NYLON_STRING,
    { length: 2, release: 0.9, knock: 0.3 },
    {
      name: "Broken Music Machine",
      tags: ["Strings", "Plucked", "Glitch", "Arp", "Hold a chord"],
      volume: 0.57,
      settings: {
        "ArpClip 0": SIXTEENTHS,
        "LFO 2": { kParamRate: bars(1) },
      },
      curves: { 2: steps(0, 0, 0.5, 0, 0, 1, 0, 0) },
      pattern: keys("0! 2^ 1 3%60 0x3 . 2^ 1 0! 3%50 1x3%70 2 . 1^ 3 2x3%40"),
      variations: [
        keys("0+2! . 1^ 3 1+3 . 0^ 2x3 0+2! . 3^ 1%50 1+3 . 2x3 ."),
        keys("3! 2 1 0 3x3 2 1x3 0 3! 2^ 1^ 0^ . . 0!x3 ."),
        keys("0! 1%50 2%50 3%50 0^ 1%50 2%50 3%50 0! 1x3%40 2x3%40 3x3%40 0^ . 1 ."),
      ],
      effects: [
        ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 0, kParamWet: 60 }],
        ["FXDelay", { kParamWet: 22, kParamFeedback: 45 }],
        room(24, 55),
      ],
      modulations: [
        [lfo + 2, "FXDistortion 0", "kParamDrive", 45],
        [lfo + 2, "Oscillator 1", "kParamCoarsePit", 12 * SEMITONE],
        [random1, "Oscillator 0", "kParamPan", 40],
        [random2, "Oscillator 1", "kParamPan", 40],
        [macro, "FXDistortion 0", "kParamDrive", 40],
      ],
      macros: ["More broken"],
    },
  ),
];
