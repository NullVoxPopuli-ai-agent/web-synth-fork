import { SOURCES } from "#synth/patch.ts";

import {
  dirt,
  type Effect,
  GLIDE,
  type Layer,
  type Modulations,
  moving,
  plain,
  room,
  squash,
  wide,
} from "./moving.ts";
import { POLY, SIXTEENTHS, STACCATO, TIGHT, tone } from "./phat.ts";
import {
  bars,
  DRIVEN,
  hits,
  keys,
  type Recipe,
  riff,
  SAW,
  SQUARE,
  steps,
  stepsOf,
  TO_FILTER,
  type Values,
} from "./recipe.ts";
import { SITAR_HIGH, SITAR_LOW, SITAR_SECONDS, SITAR_TIME } from "./sitar-waves.ts";
import { line } from "./speech.ts";
import { SEMITONE } from "./vocals.ts";

import type { Curve } from "#synth/curve.ts";

const { env, fixed, lfo, macro, modWheel, note, velocity } = SOURCES;

type Moving = Parameters<typeof moving>[0];

interface Sitar extends Partial<Omit<Moving, "name" | "tags" | "volume" | "layers">> {
  /** How fast the buzz goes down through the overtones. 1 is like the real one. */
  buzz?: number;
  /** Instead of the way that the buzz really goes */
  way?: Curve;
  repeats?: number;
  octave?: number;
  /** The first overtone, which a real sitar has only a little of */
  body?: number;
  /** The strings below, which nobody plays and which ring along. Without them, C is free. */
  below?: number;
  string?: Values;
}

/** Slots only go up to 100% */
const steep = (source: number, id: number, amount: number): Modulations =>
  Array.from({ length: 3 }, () => [source, `Oscillator ${id}`, "kParamVolume", amount / 3]);

/** The low string goes over into the high one between the keys 48 and 66 */
const STRINGS: Modulations = [
  [fixed, "Oscillator 0", "kParamVolume", 100],
  [fixed, "Oscillator 0", "kParamVolume", 13],
  ...steep(note, 0, -300),
  [fixed, "Oscillator 1", "kParamVolume", -56],
  ...steep(note, 1, 300),
];

/**
 * Oscillator A is a low string and B a high one, C are the strings that ring along, and the sub is
 * the belly of the instrument. The LFOs move the buzz down through the overtones.
 */
function sitar(
  name: string,
  tags: string[],
  volume: number,
  {
    buzz = 1,
    way = SITAR_TIME,
    repeats,
    octave = 0,
    body = 0.45,
    below = 0.35,
    string = {},
    settings = {},
    modulations = [],
    effects = [],
    decay = 5,
    sustain = 0,
    release = 0.18,
    ...rest
  }: Sitar = {},
): Recipe {
  const layer = (wave: Layer["wave"], loud: number, more: Partial<Layer> = {}): Layer => ({
    wave,
    seconds: SITAR_SECONDS / buzz,
    curve: way,
    volume: loud,
    octave,
    settings: string,
    ...(repeats ? { repeats } : {}),
    ...more,
  });

  return moving({
    name,
    tags: ["Sitar", ...tags],
    volume,
    layers: [
      layer(SITAR_LOW, 1),
      layer(SITAR_HIGH, 0),
      ...(below > 0
        ? [
            layer(SITAR_HIGH, 0, {
              seconds: SITAR_SECONDS * 1.7,
              octave: octave + 1,
              settings: { kParamUnison: 3, kParamDetune: 0.05, kParamUnisonStereo: 100 },
            }),
          ]
        : []),
    ],
    global: POLY,
    sub: body,
    subOctave: octave,
    macros: ["Buzz", below > 0 ? "Strings below" : "More body"],
    ...rest,
    settings: {
      ...settings,
      "Env 0": {
        kParamAttack: 0.0005,
        kParamDecay: decay,
        kParamSustain: sustain,
        kParamRelease: release,
        kParamCurve2: 80,
        ...settings["Env 0"],
      },
      "Env 2": { kParamAttack: 0.12, kParamDecay: 1.6, kParamSustain: 0, kParamRelease: 0.2 },
    },
    effects: [dirt("kTube", 12, 50), ...effects, TIGHT],
    modulations: [
      ...STRINGS,
      ...((below > 0
        ? [
            [env + 2, "Oscillator 2", "kParamVolume", below * 100],
            [macro + 1, "Oscillator 2", "kParamVolume", 45, env + 2],
          ]
        : [[macro + 1, "Oscillator 2", "kParamVolume", 40]]) as Modulations),
      [macro, "FXDistortion 0", "kParamDrive", 60],
      ...modulations,
    ],
  });
}

const ALL = [0, 1, 2, 4];
/** All strings go up together, like when the finger pulls a string to the side */
const bend = (source: number, semitones: number, aux = 0): Modulations =>
  ALL.map((id) => [source, `Oscillator ${id}`, "kParamCoarsePit", semitones * SEMITONE, aux]);

const HALL = room(8, 35);
const FAT: Effect[] = [squash(30), tone(4, 0)];

/** Computed from the overtones of a real sitar: see sitar-profiles.ts */
export const SITARS: Recipe[] = [
  // to play
  sitar("Classic Sitar", ["Plucked", "Lead", "World"], 0.56, {
    effects: [tone(3, 0), HALL],
    modulations: [[modWheel, "FXReverb 2", "kParamWet", 30]],
  }),
  sitar("Bending Sitar", ["Plucked", "Lead", "Slide", "Mono"], 0.64, {
    global: { ...GLIDE, kParamPortamentoTime: 0.14 },
    settings: {
      "LFO 7": { kParamBeatSync: false, kParamRate: 5, kParamDelay: 0.3, kParamRise: 0.5 },
    },
    decay: 7,
    effects: [squash(30), tone(3, 0), HALL],
    modulations: [
      ...bend(lfo + 7, 0.25),
      // the wheel pulls the string, up to five semitones
      ...bend(modWheel, 5),
    ],
  }),
  sitar("Grandfather Sitar", ["Plucked", "Bass", "Deep"], 0.47, {
    octave: -1,
    buzz: 0.6,
    body: 0.8,
    decay: 8,
    string: { kParamUnison: 2, kParamDetune: 0.03, kParamUnisonStereo: 40 },
    effects: [...FAT, HALL],
  }),
  sitar("Double String Sitar", ["Plucked", "Chord", "Wide"], 0.51, {
    string: { kParamUnison: 2, kParamDetune: 0.07, kParamUnisonStereo: 90 },
    body: 0.55,
    below: 0.5,
    effects: [squash(25), tone(4, 1), HALL],
  }),
  sitar("Sixties Electric Sitar", ["Plucked", "Pop", "Electric"], 0.52, {
    buzz: 1.8,
    below: 0.1,
    decay: 3,
    release: 0.08,
    effects: [squash(45), dirt("kSoftSat", 25, 60), wide(25), tone(3, 2)],
  }),
  // drones
  sitar("Tanpura Drone", ["Drone", "Arp", "Hold one key"], 0.55, {
    // the four strings, one after the other: fifth, octave, octave, and the low one
    pattern: riff("7! _ _ _ 12! _ _ _ 12 _ _ _ 0! _ _ _"),
    variations: [riff("5! _ _ _ 12! _ _ _ 12 _ _ _ 0! _ _ _")],
    settings: { "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 100 } },
    global: { kParamPolyCount: 8 },
    buzz: 0.45,
    below: 0.5,
    body: 0.6,
    decay: 12,
    release: 1.6,
    effects: [squash(30), tone(4, 0), HALL],
  }),
  sitar("Endless Sitar", ["Pad", "Drone", "Bowed"], 0.52, {
    // the buzz goes down and up again, so the string never ends
    way: line([0, 0.95], [0.35, 0.2], [0.6, 0.45], [1, 0.95]),
    repeats: bars(1),
    string: { kParamUnison: 3, kParamDetune: 0.05, kParamUnisonStereo: 90 },
    decay: 1,
    sustain: 1,
    release: 0.3,
    body: 0.6,
    settings: { "Env 0": { kParamAttack: 0.12 } },
    effects: [...FAT, HALL],
  }),
  // riffs and arps
  sitar("Snake Charmer", ["Arp", "Hold one key", "Lead", "Slide"], 0.64, {
    global: { ...STACCATO, kParamPortamentoTime: 0.05 },
    settings: { "ArpClip 0": { ...SIXTEENTHS, kParamGate: 95 } },
    effects: [...FAT, HALL],
    decay: 3,
    release: 0.06,
    pattern: riff("0! _ 1 4 5! _ 4 1 0! 1 4 5 7! _ 8x3 7"),
    variations: [
      riff("12! _ 11 8 7! _ 8 7 5! 4 5 7 4! 1 0 _"),
      riff("0! 12 0 13 0! 12 0 11 0! 8 0 7 5x3 4x3 1x3 0!"),
      riff("0! 1 4 5 7 8 11 12! 13 12 11 8 7 5 4 1"),
    ],
  }),
  sitar("Jhala Machine", ["Arp", "Hold a chord", "Fast"], 0.6, {
    // the melody on the lowest key, and the high strings strummed fast between its notes
    settings: { "ArpClip 0": { ...SIXTEENTHS, kParamGate: 100 } },
    decay: 2,
    release: 0.08,
    effects: [...FAT, HALL],
    pattern: keys("0! 3? 3? 3 1! 3? 3? 3 2! 3? 3? 1! 3? 3? 0! 3x2"),
    variations: [
      keys("0! 3x2 3x2 1! 3x2 3x2 2! 3x2 3x2 1! 3x2 2! 3x3 3x4 3x4"),
      keys("0+1! 3 3? 3 0! 4 3? 4 0+2! 3 3? 3 1! 4x2 5x3 6x4"),
    ],
  }),
  sitar("Strummed Palace", ["Arp", "Hold a chord", "Strum"], 0.57, {
    settings: { "ArpClip 0": { kParamRate: stepsOf(1 / 32), kParamGate: 100 } },
    decay: 4,
    release: 0.35,
    body: 0.6,
    effects: [...FAT, HALL],
    pattern: keys("0! 1 2 3 4 5 6 7 _ _ _ _ 4! 3 2 1 0! _ _ _ 0? 1 2 3 5! _ 4 _ 3 _ 2 _"),
    variations: [keys("7! 6 5 4 3 2 1 0! _ _ _ _ _ _ _ _ 0! 1 2 3 4! _ _ _ 3! 4 5 6 7! _ _ _")],
  }),
  // with girth
  sitar("Phat Sitar Bass", ["Bass", "Phat", "Plucked", "Mono"], 0.61, {
    octave: -1,
    global: GLIDE,
    body: 0.95,
    below: 0,
    settings: {
      ...plain(2, SAW, 0.5, { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.07 }, TO_FILTER),
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderMg",
        kParamFreq: 0.45,
        kParamReso: 15,
        kParamDrive: 45,
      },
      "Env 1": { kParamAttack: 0.001, kParamDecay: 0.3, kParamSustain: 0 },
    },
    decay: 3,
    release: 0.05,
    effects: [dirt("kTapeSat", 35, 60), squash(35), tone(4, 0)],
    modulations: [[env + 1, "VoiceFilter 0", "kParamFreq", 25]],
  }),
  sitar("Bombay 808", ["Bass", "808", "Trap", "Slide", "Mono"], 0.58, {
    global: { ...GLIDE, kParamPortamentoTime: 0.12 },
    body: 0.95,
    below: 0.15,
    drop: [7, 0.05],
    decay: 6,
    release: 0.08,
    effects: [dirt("kTube", 45, 70), squash(35), tone(5, 0)],
    settings: { "Oscillator 4": { kParamOctave: -1 } },
  }),
  sitar("Sitar Amp Stack", ["Lead", "Metal", "Distorted", "Mono"], 0.54, {
    global: { ...GLIDE, kParamPortamentoTime: 0.05 },
    body: 0.6,
    below: 0.1,
    buzz: 0.7,
    decay: 9,
    release: 0.06,
    effects: [squash(40), dirt("kDiode2", 65, 90), tone(5, -3), dirt("kSoftSat", 30, 60)],
    modulations: bend(modWheel, 2),
  }),
  sitar("Temple of Doom Riff", ["Arp", "Hold one key", "Metal", "Phat"], 0.5, {
    octave: -1,
    global: STACCATO,
    body: 0.9,
    below: 0,
    settings: {
      ...plain(2, DRIVEN, 0.5, { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.06 }),
      "ArpClip 0": { ...SIXTEENTHS, kParamGate: 80 },
    },
    decay: 1.2,
    release: 0.03,
    effects: [squash(40), dirt("kDiode2", 50, 80), tone(5, -1), dirt("kSoftSat", 30, 60)],
    pattern: riff("0! 0 . 0! 0 . 12 13 0! 0 . 8x2 7! _ 4 1"),
    variations: [
      riff("0! . 0x3 . 1! _ 0 . 0! 12 11 8 7! 1 ."),
      riff("0!x2 0x2 13! 0x2 0x2 12! 0x2 0x2 8! 0x2 7! 0x2 4x3 1x3 0! _"),
    ],
  }),
  sitar("Saffron Saws", ["Chord", "Supersaw", "Wide", "Phat"], 0.5, {
    body: 0.6,
    below: 0,
    settings: {
      ...plain(
        2,
        SAW,
        0.6,
        { kParamUnison: 7, kParamDetune: 0.12, kParamUnisonStereo: 100 },
        TO_FILTER,
      ),
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL12",
        kParamFreq: 0.62,
        kParamDrive: 25,
      },
    },
    decay: 4,
    sustain: 0.5,
    release: 0.08,
    effects: [squash(40), dirt("kSoftSat", 25, 60), tone(4, 1)],
    modulations: [[modWheel, "VoiceFilter 0", "kParamFreq", 30]],
  }),
  // strange
  sitar("Goa Sitar", ["Arp", "Hold one key", "Psytrance", "Acid"], 0.61, {
    global: STACCATO,
    below: 0,
    settings: {
      ...plain(2, SAW, 0.6, { kParamOctave: -1 }, TO_FILTER),
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderAcid",
        kParamFreq: 0.35,
        kParamReso: 60,
        kParamDrive: 40,
      },
      "LFO 5": { kParamRate: bars(4) },
      "Env 1": { kParamAttack: 0.001, kParamDecay: 0.14, kParamSustain: 0 },
      "ArpClip 0": { ...SIXTEENTHS, kParamGate: 80 },
    },
    decay: 0.9,
    release: 0.03,
    effects: [...FAT],
    modulations: [
      [env + 1, "VoiceFilter 0", "kParamFreq", 22],
      [lfo + 5, "VoiceFilter 0", "kParamFreq", 25],
    ],
    pattern: riff("0! 0 12 0 13! 0 12 8 0! 7 0 8 7! 4 1 0x2"),
    variations: [
      riff("0! 12 1 13 4! 16 5 17 7! 19 8 20 7! 19 4 13"),
      riff("0! 0x2 0 12! 0x2 0 13 0! 0x2 0 16! 13x2 12x2 8x4 7x4"),
    ],
  }),
  sitar("Broken Sitar", ["Arp", "Hold one key", "Glitch", "Stutter"], 0.61, {
    global: STACCATO,
    settings: {
      "ArpClip 0": { ...SIXTEENTHS, kParamGate: 75 },
      "LFO 5": { kParamRate: bars(1) },
    },
    curves: { 5: steps(0, 0, 0.7, 0, 0.3, 1, 0, 0.5) },
    decay: 1,
    release: 0.02,
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 0, kParamWet: 70 }],
      ...FAT,
    ],
    modulations: [[lfo + 5, "FXDistortion 1", "kParamDrive", 45]],
    pattern: riff("0!x4 . 7 0! 12x6 . 0! 1x3 . 5!x4 4 . 0"),
    variations: [
      riff("0! . 0x6 . 13! 12x3 . 0 0!x3 . 8x4 7 . 1x8 0!"),
      riff("12!x8 . 0! . 7x3 . 0!x2 4x4 5x6 . 0! . 13x3 12"),
    ],
  }),
  sitar("Backwards Sitar", ["Pad", "Reverse", "Swell"], 0.66, {
    // it starts at the end of the string, and stops at the pluck
    way: line([0, 1], [0.44, 0.75], [0.75, 0.5], [0.94, 0.25], [1, 0]),
    buzz: 1.6,
    decay: 0.08,
    settings: { "Env 0": { kParamAttack: 1.25, kParamCurve1: 20 } },
    release: 0.05,
    effects: [...FAT],
  }),
  sitar("Rubber Sitar", ["Bouncy", "Bass", "Funk", "Mono"], 0.7, {
    octave: -1,
    global: GLIDE,
    buzz: 2.2,
    body: 0.9,
    below: 0,
    drop: [-5, 0.07],
    decay: 1.4,
    release: 0.05,
    settings: plain(2, SQUARE, 0.5, { kParamOctave: -1 }),
    effects: [squash(35), tone(4, 0)],
  }),
  sitar("Sitar Gate Choir", ["Chord", "Gate", "Rhythm"], 0.6, {
    way: line([0, 0.6], [0.5, 0.15], [1, 0.6]),
    repeats: bars(1 / 2),
    string: { kParamUnison: 3, kParamDetune: 0.06, kParamUnisonStereo: 100 },
    sustain: 1,
    decay: 1,
    release: 0.04,
    settings: { "LFO 5": { kParamRate: bars(1) } },
    curves: { 5: hits(1, 0.3, 0.8, 0.9, 0, 1, 0.4, 0.9, 1, 0, 0.8, 0.5, 1, 0.6, 0.9, 0) },
    effects: [...FAT, HALL],
    modulations: [
      [fixed, "FXUtils 4", "kParamLevelOut", -50],
      [lfo + 5, "FXUtils 4", "kParamLevelOut", 50],
      [velocity, "FXDistortion 0", "kParamDrive", 10],
    ],
  }),
];
