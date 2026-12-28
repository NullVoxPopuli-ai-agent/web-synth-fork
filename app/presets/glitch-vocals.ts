import { SOURCES } from "#synth/patch.ts";

import {
  bars,
  BUS,
  hits,
  keys,
  PULSE,
  type Recipe,
  riff,
  SAW,
  SINE,
  steps,
  stepsOf,
  THIN_PULSE,
  TO_FILTER,
  TO_MAIN,
  VOCAL,
} from "./recipe.ts";
import { DEEP, HIGH, line, SHORT, speech } from "./speech.ts";
import { MOUTH, OCTAVE, SEMITONE, TALK, talker, throat, VIBRATO } from "./vocals.ts";

const { env, lfo, macro, modWheel, random1, random2, velocity } = SOURCES;

const MONO = { kParamMonoToggle: true };
const TWICE_AS_FAST = 5.8;

/** Voices that get stuck, cut out, fall over, and come back. The arpeggios play on one held key. */
export const GLITCH_VOCALS: Recipe[] = [
  {
    // each step starts the word again, so a short step only gets to its first sound
    name: "Ye-Ye-Ye-Yeah",
    tags: ["Vocal", "Glitch", "Stutter", "Arp", "Hold one key"],
    settings: {
      ...talker("FormantONE", 1 / 4, "Envelope", { kParamDrive: 20 }),
      Global: { ...MONO, kParamMasterVolume: 0.78 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 92 },
    },
    curves: speech(DEEP, "y:0.7 eh:2 ah:4"),
    pattern: riff(
      "0!x2 0x2 0! _ _ _ 0! . 0!x3 0x3 0! _ _ . 0!x4 0x4 3! _ 0x2 0! _ _ 0! . -2! . 0!x6 0!x3 _",
    ),
    variations: [
      riff("0! _ 0!x2 0!x4 0! _ _ . 12!x2 0x2 0! _ 0!x8 _ _ ."),
      riff("0!x3 _ _ 0!x3 _ _ 0!x2 0x2 3!x3 _ _ 5!x3 _ _ 0!x4 0!x4"),
      riff("0! 0 0? . 0! 0 0? . 0!x2 0x2 12!x2 0x2 0! _ _ _"),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 20, kParamWet: 50 }],
      ["FXDelay", { kParamWet: 14, kParamOffsetL: 0.75 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 16, kParamSize: 40 }],
    ],
    modulations: [
      ...TALK,
      [macro, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [macro + 1, "VoiceFilter 0", "kParamVar", 35],
      [macro + 2, "Arp 0", "kParamGate", -20],
    ],
    macros: ["Panic", "Small mouth", "Chopped"],
  },
  {
    // a held note that a bad cable keeps cutting off
    name: "Bad Connection",
    tags: ["Vocal", "Glitch", "Cut-outs"],
    settings: {
      Global: { kParamMasterVolume: 0.57 },
      ...throat("FormantTWB"),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 3, kParamDetune: 0.1 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "Geiger", kParamColor: 0.8 },
      "RoutingSlot 3": { kParamRoutingDest: TO_MAIN },
      "LFO 0": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 2": { kParamType: "RandomSH", kParamRate: bars(1 / 16), kParamMode: "Free" },
    },
    curves: {
      0: speech(HIGH, "ah:6 ay:4 oh:3 oh:3 ee:2 ah:6")[0],
      1: steps(
        ...[1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1],
        ...[1, 1, 1, 1, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 1, 0],
      ),
    },
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 5, kParamWet: 35 }],
      ["FXDelay", { kParamWet: 15 }],
      ["FXReverb", { kParamWet: 16, kParamSize: 40 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 75],
      // the cable crackles while the voice is gone
      [SOURCES.fixed, "Oscillator 3", "kParamVolume", 28],
      [lfo + 1, "Oscillator 3", "kParamVolume", -40],
      [lfo + 2, "FXDistortion 0", "kParamDrive", 14],
      [macro, "FXDistortion 0", "kParamDrive", 40],
      [macro + 1, "LFO 1", "kParamRate", 12],
    ],
    macros: ["Fewer bits", "Worse cable"],
  },
  {
    // the word plays, and then somebody puts a finger on the tape
    name: "Tape Stop Diva",
    tags: ["Vocal", "Glitch", "Tape stop"],
    settings: {
      Global: { kParamMasterVolume: 0.54 },
      ...talker("FormantTWB", 2, "Retrig"),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 3, kParamDetune: 0.09 },
      "LFO 3": { kParamRate: bars(2) },
      "LFO 5": { kParamRate: bars(2) },
    },
    curves: {
      ...speech(HIGH, "ah:6 l ay:3 l oo:3 y ah:9"),
      3: line([0, 0], [0.42, 0], [0.5, 1], [0.501, 0], [0.8, 0], [0.97, 1], [1, 1]),
      5: line([0, 0], [0.45, 0], [0.5, 1], [0.501, 0], [0.88, 0], [0.97, 1], [1, 1]),
    },
    effects: [
      ["FXChorus", { kParamWet: 20 }],
      ["FXDelay", { kParamWet: 15 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 24, kParamSize: 65 }],
    ],
    modulations: [
      ...TALK,
      VIBRATO,
      [lfo + 3, "Oscillator 0", "kParamCoarsePit", -4 * OCTAVE],
      [lfo + 3, "VoiceFilter 0", "kParamVar", -50],
      [lfo + 5, "Oscillator 0", "kParamVolume", -75],
      [macro, "VoiceFilter 0", "kParamVar", 30],
      [modWheel, "Oscillator 0", "kParamCoarsePit", -3 * OCTAVE],
    ],
    macros: ["Younger"],
  },
  {
    // a sampler with one word on sixteen pads
    name: "Chopped Diva",
    tags: ["Vocal", "Glitch", "Chops", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 0.67 },
      ...throat("FormantTWB", { kParamReso: 58 }),
      "Oscillator 0": { kParamVolume: 0.7, kParamUnison: 3, kParamDetune: 0.1 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.2, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: VOCAL },
      "Env 0": { kParamAttack: 0.004, kParamDecay: 0.4, kParamSustain: 0.7, kParamRelease: 0.05 },
      "Env 1": { kParamDecay: 0.05, kParamSustain: 0 },
      // each pad has its own vowel
      "LFO 0": { kParamRate: bars(1), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 70 },
    },
    curves: { 0: steps(0, 0, 0.25, 0.75, 0, 0.5, 0.5, 0, 0.75, 0.75, 0, 0.25, 1, 0, 0.5, 0) },
    pattern: riff(
      "12! . 12x2 7 . 15! _ 12 . 10! 12x3 . 7! . 3x2 5 12! . 12x2 19 . 17! _ 15 . 12!x4 _ . 10! 7 5x2 3x2",
    ),
    variations: [
      riff("0+7+12! . . 0+7+12 . . 0+5+10! . . 0+5+10 . 0+3+8! . 0+3+8x2 . 0+2+7!x3"),
      riff("24!x4 _ 19 . 15!x3 _ 12 . 12!x2 7x2 . 24! . 0 12"),
      riff("12! 12?%60 15%50 19! . 12%70^ 10! 12x4%50 7! 5%60^ 3 12!x3 . 15%40 10! 7x2"),
    ],
    effects: [
      ["FXHyperD", { kParamWet: 15, kParamDimEWet: 35 }],
      ["FXDelay", { kParamWet: 20, kParamOffsetL: 0.75 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 22, kParamSize: 50 }],
    ],
    modulations: [
      MOUTH,
      [env + 1, "Oscillator 3", "kParamVolume", 30],
      [env + 1, "Oscillator 0", "kParamCoarsePit", 2 * SEMITONE],
      [random1, "Oscillator 0", "kParamPan", 40],
      [velocity, "VoiceFilter 0", "kParamReso", 15],
      [macro, "VoiceFilter 0", "kParamVar", 32],
      [macro + 1, "Oscillator 0", "kParamCoarsePit", -OCTAVE],
      [macro + 2, "Arp 0", "kParamChance", -25],
    ],
    macros: ["Helium", "Screwed", "Gaps"],
  },
  {
    // the choir breathes in backwards, and is cut before it lands
    name: "Backwards Choir",
    tags: ["Vocal", "Glitch", "Reverse", "Pad"],
    settings: {
      Global: { kParamMasterVolume: 0.82 },
      ...throat("FormantTWB", { kParamReso: 55 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 6, kParamDetune: 0.16 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 1, kParamUnison: 3 },
      "WTOsc 1": { kParamTablePos: VOCAL },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "RoutingSlot 5": { kParamFXBus1Level: 30 },
      "Env 0": { kParamAttack: 0.01, kParamRelease: 0.3 },
      "LFO 0": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(2), kParamMode: "Free" },
    },
    curves: {
      0: line(
        [0, 0.75],
        [0.24, 0],
        [0.25, 0.5],
        [0.49, 0],
        [0.5, 1],
        [0.74, 0.75],
        [0.75, 0.25],
        [1, 0],
      ),
      1: {
        xs: [0, 0.24, 0.25, 0.49, 0.5, 0.74, 0.75, 0.87, 0.875, 0.99, 1],
        ys: [0, 1, 0, 1, 0, 1, 0, 0.8, 0, 1, 0],
        bends: [0.25, 0.5, 0.25, 0.5, 0.25, 0.5, 0.25, 0.5, 0.25, 0.5],
      },
    },
    effects: [
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 35 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 14, kParamSize: 40 }],
    ],
    bus: [
      ["FXDelay", { kParamWet: 100, kParamFeedback: 55 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 70, kParamSize: 85 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 78],
      [lfo + 1, "Oscillator 1", "kParamVolume", 38],
      [lfo + 1, "VoiceFilter 0", "kParamVar", 14],
      [macro, "RoutingSlot 5", "kParamFXBus1Level", 60],
      [macro + 1, "LFO 0", "kParamRate", 11],
      [macro + 1, "LFO 1", "kParamRate", 11],
    ],
    macros: ["Space", "Faster"],
  },
  {
    // it wants to say "I am alive", and gets a little further each time
    name: "Robot Learns to Speak",
    tags: ["Vocal", "Glitch", "Robot", "Mono"],
    settings: {
      ...talker("FormantTWB", 4, "Retrig", { kParamReso: 75 }),
      Global: { ...MONO, kParamMasterVolume: 0.81 },
      "WTOsc 0": { kParamTablePos: PULSE, kParamRandomPhase: 0 },
      "LFO 3": { kParamRate: bars(1 / 16) },
      "LFO 5": { kParamRate: bars(4) },
    },
    curves: {
      ...speech(
        HIGH,
        `ah:1 .:1 ah:1 .:1 ah:1 ee:1 .:2 ah:1 ee:1 .:1 ah:1 ee:1 .:1 ay m:1 .:3
        ah ee ay m .:1 ah l:0.5 .:0.5 l:0.5 .:0.5 l:0.5 .:2 ah l ah:3 ee:3 f:2 .:2`,
      ),
      3: steps(0, 1),
      5: steps(0, 0, 0.5, 0, 0, 0, 1, 0),
    },
    effects: [
      ["FXBode", { kParamShift: 12, kParamRange: 300, kParamWet: 40 }],
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 9, kParamWet: 40 }],
      ["FXReverb", { kParamWet: 14, kParamSize: 30 }],
    ],
    modulations: [
      ...TALK,
      // some of the words buzz
      [lfo + 3, "Oscillator 0", "kParamVolume", -45, lfo + 5],
      [lfo + 5, "Oscillator 0", "kParamCoarsePit", -5 * SEMITONE],
      [macro, "FXDistortion 1", "kParamDrive", 40],
      [macro + 1, "FXBode 0", "kParamShift", 45],
    ],
    macros: ["Low battery", "Wrong planet"],
  },
  {
    // a buffer that repeats the last bit of the voice: long, short, shorter, and out
    name: "Buffer Underrun",
    tags: ["Vocal", "Glitch", "Stutter"],
    settings: {
      Global: { kParamMasterVolume: 0.49 },
      ...throat("FormantONE", { kParamDrive: 15 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 2, kParamDetune: 0.06 },
      "LFO 0": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 2": { kParamRate: bars(2), kParamMode: "Free" },
    },
    curves: (() => {
      // in 32nds: how long each repeat is, and how often it repeats
      const repeats = [
        ...[8, 8, 4, 4, 4, 4],
        ...[2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1],
        ...[8, 3, 3, 2, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5],
      ];
      const total = repeats.reduce((sum, length) => sum + length, 0);
      const mouth: [number, number][] = [];
      const gate: [number, number][] = [];
      let at = 0;

      for (const length of repeats) {
        const [start, end] = [at / total, (at + length) / total];

        // every repeat starts with the same "wa"
        mouth.push([start, 1], [start + (end - start) * 0.6, 1 - Math.min(1, length / 3)]);
        gate.push([start, 1], [start + (end - start) * 0.82, 1]);
        gate.push([start + (end - start) * 0.84, 0], [end, 0]);
        at += length;
      }

      return {
        0: line(...mouth, [1, 1]),
        1: line(...gate),
        2: steps(0, 0, 0, 0, 0, 0, 0.5, 1, 0, 0, 0.6, 0.6, 0.3, 0.3, 1, 1),
      };
    })(),
    effects: [
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 4, kParamWet: 30 }],
      ["FXDelay", { kParamWet: 10 }],
      ["FXReverb", { kParamWet: 15, kParamSize: 35 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 78],
      [lfo + 1, "Oscillator 3", "kParamVolume", 8],
      [lfo + 2, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [lfo + 2, "FXDistortion 0", "kParamDrive", 18],
      [macro, "LFO 1", "kParamRate", 11],
      [macro, "LFO 0", "kParamRate", 11],
      [macro + 1, "Oscillator 0", "kParamCoarsePit", -2 * OCTAVE, lfo + 2],
    ],
    macros: ["Smaller buffer", "Fall instead"],
  },
  {
    name: "Drunk Autotune",
    tags: ["Vocal", "Glitch", "Pitch", "Mono"],
    settings: {
      ...throat("FormantTWB"),
      Global: { kParamMasterVolume: 0.83, ...MONO, kParamPortamentoTime: 0.02 },
      "Oscillator 0": { kParamVolume: 0.75, kParamUnison: 2, kParamDetune: 0.05 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.35 },
      "WTOsc 1": { kParamTablePos: PULSE },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "LFO 0": { kParamRate: bars(1) },
      // it hits the wrong notes on purpose, and very exactly
      "LFO 1": { kParamRate: bars(1) },
      "LFO 2": { kParamRate: bars(1) },
    },
    curves: {
      0: speech(HIGH, "ah:4 ay:2 oh:3 oo:1 ah:3 ay:1 ah:1 ay:1")[0],
      // in semitones of an octave
      1: steps(...[0, 0, 0, 0, 3, 2, 3, 0, 0, 5, 3, 5, 7, 10, 7, 12].map((note) => note / 12)),
      2: steps(...[0, 0, 0, 0, 7, 7, 7, 4, 4, 9, 7, 9, 12, 12, 12, 7].map((note) => note / 12)),
    },
    effects: [
      ["FXHyperD", { kParamWet: 15, kParamDimEWet: 30 }],
      ["FXDelay", { kParamWet: 22 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 22, kParamSize: 55 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      [lfo + 2, "Oscillator 1", "kParamCoarsePit", OCTAVE],
      [macro, "LFO 1", "kParamSmooth", 35],
      [macro, "LFO 2", "kParamSmooth", 35],
      [macro + 1, "LFO 1", "kParamRate", 12],
      [macro + 1, "LFO 2", "kParamRate", 12],
      [macro + 2, "VoiceFilter 0", "kParamVar", 30],
    ],
    macros: ["Drunker", "Yodel", "Chipmunk"],
  },
  {
    name: "Helium Rave MC",
    tags: ["Vocal", "Glitch", "Stutter", "Arp", "Hold one key"],
    settings: {
      Global: { kParamMasterVolume: 0.6 },
      ...talker("FormantTWB", 1 / 4, "Envelope", { kParamVar: 72, kParamDrive: 30 }),
      "WTOsc 0": { kParamTablePos: SAW, kParamRandomPhase: 0 },
      "Env 1": { kParamDecay: 0.09, kParamSustain: 0 },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 88 },
    },
    curves: speech(HIGH, "k:0.6 ah:1.5 m:0.8 oh:2 n:1"),
    pattern: riff(
      "0! _ _ . 0!x2 0x2 0! _ 12!x4 12x4 0! _ . 0x2 7! _ 0! _ _ . 3!x2 3x2 5! _ 0!x3 0x3 0!x6 0!x6 12!x8 12!x8 . .",
    ),
    variations: [
      riff("0!x2 0! _ 0!x2 0! _ 0!x2 3! _ 5!x3 _ 12! ."),
      riff("0! _ . 12! . 0x4 0x4 0! _ . 10! . 7!x3 7!x3 7!x3 7!x3"),
      riff("0+12! _ _ _ 0+12!x2 0x2 . 0+7! _ . 0+7!x2 . 0+3! 0+5! 0+7!x4 0+12!x4"),
    ],
    effects: [
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 30, kParamWet: 50 }],
      ["FXDelay", { kParamWet: 20 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 22, kParamSize: 60 }],
    ],
    modulations: [
      ...TALK,
      [env + 1, "Oscillator 0", "kParamCoarsePit", 5 * SEMITONE],
      [macro, "VoiceFilter 0", "kParamVar", -50],
      [macro, "Oscillator 0", "kParamCoarsePit", -OCTAVE],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [macro + 2, "Arp 0", "kParamRate", TWICE_AS_FAST],
    ],
    macros: ["Helium runs out", "Megaphone", "Gabber"],
  },
  {
    // the voice comes apart into grains, and most of them find their way back
    name: "Shattered Siren",
    tags: ["Vocal", "Glitch", "Texture"],
    settings: {
      Global: { kParamMasterVolume: 0.58 },
      ...throat("FormantTWB", { kParamReso: 72 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 4, kParamDetune: 0.13 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 1 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 1": {
        kParamEnable: true,
        kParamType: "FormantTWO",
        kParamFreq: 0.5,
        kParamReso: 78,
      },
      "RoutingSlot 6": { kParamFXBus1Level: 60 },
      "Env 0": { kParamAttack: 0.1, kParamRelease: 1 },
      "LFO 0": {
        kParamType: "Rossler",
        kParamBeatSync: false,
        kParamRate: 0.5,
        kParamMode: "Free",
      },
      "LFO 1": { kParamRate: bars(1 / 16), kParamMode: "Free" },
      "LFO 2": { kParamType: "RandomSH", kParamRate: bars(1 / 32), kParamMode: "Free" },
      "LFO 3": {
        kParamType: "RandomSH",
        kParamRate: bars(1 / 16),
        kParamTriplets: true,
        kParamMode: "Free",
      },
      "LFO 5": { kParamRate: bars(4), kParamMode: "Free" },
    },
    curves: { 1: hits(1, 0.6), 5: line([0, 0], [0.5, 0.2], [0.75, 1], [0.9, 1], [1, 0]) },
    effects: [
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 35 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 30, kParamSize: 80 }],
    ],
    bus: [
      ["FXDelay", { kParamWet: 60, kParamFeedback: 65, kParamOffsetR: 1.25 }],
      ["FXReverb", { kParamType: "kSpace", kParamWet: 60, kParamSize: 85 }],
    ],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 75],
      [SOURCES.fixed, "Oscillator 0", "kParamVolume", 65],
      [lfo + 2, "Oscillator 0", "kParamVolume", -85, lfo + 5],
      [lfo + 2, "Oscillator 0", "kParamCoarsePit", OCTAVE, lfo + 5],
      [lfo + 3, "Oscillator 1", "kParamVolume", 60, lfo + 1],
      [lfo + 3, "Oscillator 1", "kParamPan", 80],
      [lfo + 3, "VoiceFilter 1", "kParamFreq", 50],
      [macro, "Oscillator 0", "kParamVolume", -70, lfo + 2],
      [macro + 1, "Oscillator 1", "kParamVolume", 40, lfo + 1],
      VIBRATO,
    ],
    macros: ["Shatter", "Shards"],
  },
  {
    name: "Demon in the Router",
    tags: ["Vocal", "Glitch", "Dark", "Mono"],
    settings: {
      ...talker("FormantTWO", 2, "Free", { kParamReso: 65, kParamDrive: 45, kParamVar: 35 }),
      Global: { ...MONO, kParamMasterVolume: 0.55 },
      "Oscillator 0": { kParamVolume: 0, kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.12 },
      "WTOsc 0": { kParamTablePos: THIN_PULSE, kParamWarpMenu: "kFM_NOISE", kParamWarp: 0.12 },
      "LFO 3": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 5": { kParamType: "RandomSH", kParamRate: bars(1 / 16), kParamMode: "Free" },
    },
    curves: {
      ...speech(
        SHORT,
        "h a:3 h a:3 h a:4 .:2 y uh:3 u:2 r .:1 w ih f uh ih:3 s .:2 ih s .:1 m uh ih:5 n .:4",
      ),
      // now and then, a packet is lost
      3: steps(
        ...[0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0],
        ...[0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
      ),
    },
    effects: [
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 35, kParamWet: 60 }],
      ["FXDistortion", { kParamMode: "kDownsample", kParamDrive: 0, kParamWet: 60 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 22, kParamSize: 70 }],
    ],
    modulations: [
      ...TALK,
      [lfo + 3, "FXDistortion 1", "kParamDrive", 30],
      [lfo + 3, "Oscillator 0", "kParamVolume", -60, lfo + 5],
      [lfo + 5, "Oscillator 0", "kParamCoarsePit", OCTAVE, lfo + 3],
      [macro, "WTOsc 0", "kParamWarp", 40],
      [macro + 1, "FXDistortion 1", "kParamDrive", 40],
    ],
    macros: ["Hellfire", "Packet loss"],
  },
  {
    // a chord of voices, and each eighth note takes another one away
    name: "Gated Gospel",
    tags: ["Vocal", "Glitch", "Trance gate", "Chords"],
    settings: {
      Global: { kParamMasterVolume: 0.58 },
      ...throat("FormantTWB", { kParamReso: 52 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 5, kParamDetune: 0.15 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0, kParamOctave: 1, kParamUnison: 3 },
      "WTOsc 1": { kParamTablePos: SAW },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
      "VoiceFilter 1": { kParamEnable: true, kParamType: "FormantONE", kParamReso: 52 },
      "RoutingSlot 5": { kParamFXBus1Level: 25 },
      "Env 0": { kParamAttack: 0.02, kParamRelease: 0.5 },
      "LFO 0": { kParamRate: bars(4), kParamMode: "Free" },
      "LFO 1": { kParamRate: bars(1), kParamSmooth: 2, kParamMode: "Free" },
      "LFO 2": { kParamRate: bars(1), kParamDotted: true, kParamSmooth: 2, kParamMode: "Free" },
    },
    curves: {
      0: speech(HIGH, "ah:8 ay:4 oh:6 oo:2 ah:8")[0],
      1: steps(1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0),
      2: steps(0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1),
    },
    effects: [
      ["FXHyperD", { kParamWet: 20, kParamDimEWet: 35 }],
      ["FXDelay", { kParamWet: 16 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 20, kParamSize: 50 }],
    ],
    bus: [["FXReverb", { kParamType: "kAbyss", kParamWet: 100, kParamSize: 95 }]],
    modulations: [
      MOUTH,
      [lfo, "VoiceFilter 1", "kParamFreq", 75],
      [lfo + 1, "Oscillator 0", "kParamVolume", 72],
      [lfo + 2, "Oscillator 1", "kParamVolume", 50],
      [lfo + 2, "Oscillator 1", "kParamPan", 40],
      [macro, "RoutingSlot 5", "kParamFXBus1Level", 60],
      [macro + 1, "LFO 1", "kParamRate", 12],
      [macro + 2, "VoiceFilter 0", "kParamVar", 30],
    ],
    macros: ["Cathedral", "Double time", "Younger"],
  },
  {
    // every note is another person, for a very short time
    name: "Channel Surfing",
    tags: ["Vocal", "Glitch", "Random", "Arp", "Hold one key"],
    settings: {
      ...throat("FormantTWO", { kParamFreq: 0.5 }),
      Global: { ...MONO, kParamMasterVolume: 0.72 },
      "Oscillator 0": { kParamVolume: 0.75 },
      "WTOsc 0": { kParamTablePos: THIN_PULSE, kParamRandomPhase: 0 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_MAIN },
      "Env 0": { kParamAttack: 0.004, kParamRelease: 0.02 },
      "Env 1": { kParamHold: 0.02, kParamDecay: 0.02, kParamSustain: 0 },
      "LFO 0": {
        kParamType: "RandomSH",
        kParamRate: bars(1 / 16),
        kParamSmooth: 25,
        kParamMode: "Free",
      },
      "LFO 1": { kParamRate: bars(1 / 8), kParamMode: "Retrig" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 95 },
    },
    curves: {
      1: line(
        [0, 0.2],
        [0.2, 1],
        [0.45, 0.9],
        [0.5, 0],
        [0.55, 0],
        [0.7, 1],
        [0.95, 0.8],
        [1, 0.2],
      ),
    },
    pattern: riff(
      "0! _ _ 12 _ 5!x2 _ . -7! _ _ _ 19 _ 0!x4 _ 3 _ _ . 14! _ -4 _ _ _ 24!x3 _ 0 _ 7 _",
    ),
    variations: [
      riff("0! 12 -12 7 19! . 5 -7 0!x2 24 3 -5 12! . 14x3 0"),
      riff("0! _ _ _ _ _ 12!x8 _ -5! _ _ _ _ 7!x6 _ ."),
      riff("0!%80^ _ 7%70 _ -12!%80 _ 12x2%60 _ 3!%80^ _ -5%70 _ 0!x3%80 _ 19%50 _"),
    ],
    effects: [
      ["FXFilter", { kParamType: "B12", kParamFreq: 0.62, kParamReso: 5 }],
      ["FXDistortion", { kParamMode: "kOverdrive", kParamDrive: 30, kParamWet: 50 }],
      ["FXReverb", { kParamWet: 10, kParamSize: 25 }],
    ],
    modulations: [
      [random1, "VoiceFilter 0", "kParamFreq", 50],
      [lfo, "VoiceFilter 0", "kParamFreq", 45],
      [SOURCES.fixed, "VoiceFilter 0", "kParamFreq", -48],
      [random2, "VoiceFilter 0", "kParamVar", 45],
      [SOURCES.fixed, "Oscillator 0", "kParamVolume", -45],
      [lfo + 1, "Oscillator 0", "kParamVolume", 48],
      [lfo, "Oscillator 0", "kParamCoarsePit", 3 * SEMITONE],
      // the static between two channels
      [env + 1, "Oscillator 3", "kParamVolume", 40],
      [macro, "Arp 0", "kParamRate", TWICE_AS_FAST],
      [macro + 1, "FXFilter 0", "kParamFreq", 15],
    ],
    macros: ["Bored", "Better speakers"],
  },
  {
    name: "Ghost in the Sampler",
    tags: ["Vocal", "Glitch", "Pad", "Texture"],
    settings: {
      Global: { kParamMasterVolume: 0.49 },
      ...talker("FormantTWB", 4, "Free", { kParamReso: 70 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 5, kParamDetune: 0.15 },
      "Oscillator 1": { kParamEnable: true, kParamVolume: 0.25, kParamOctave: -1, kParamUnison: 3 },
      "WTOsc 1": { kParamTablePos: VOCAL },
      "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
      "RoutingSlot 5": { kParamFXBus1Level: 0 },
      "Env 0": { kParamAttack: 0.35, kParamRelease: 1.5 },
      "LFO 3": { kParamRate: bars(2), kParamSmooth: 1, kParamMode: "Free" },
      "LFO 5": { kParamRate: bars(1 / 32), kParamMode: "Free" },
    },
    curves: {
      ...speech(HIGH, "h oo:5 .:2 oo:2 ah:5 .:3 h ay:3 l oh:4 .:4 ah:5 oh:2 .:3"),
      // where the sampler gets stuck
      3: steps(0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0),
      5: steps(0, 1),
    },
    effects: [
      ["FXChorus", { kParamWet: 25 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 36, kParamSize: 85 }],
    ],
    bus: [
      ["FXBode", { kParamShift: 15, kParamRange: 60, kParamFeedback: 70, kParamDelayTime: 0.1 }],
      ["FXDelay", { kParamWet: 60, kParamFeedback: 70 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 70, kParamSize: 95 }],
    ],
    modulations: [
      ...TALK,
      [lfo + 5, "Oscillator 0", "kParamVolume", -70, lfo + 3],
      [lfo + 5, "Oscillator 1", "kParamVolume", -50, lfo + 3],
      [lfo + 3, "Oscillator 0", "kParamCoarsePit", OCTAVE],
      // the echo only catches the glitches
      [lfo + 3, "RoutingSlot 5", "kParamFXBus1Level", 70],
      [macro, "RoutingSlot 5", "kParamFXBus1Level", 60],
      [macro + 1, `FXBode ${BUS}`, "kParamShift", 40],
    ],
    macros: ["Haunt", "Rise"],
  },
  {
    // a hoarse laugh on a scratched record
    name: "Scratched Record",
    tags: ["Vocal", "Glitch", "Scratch", "Mono"],
    settings: {
      ...throat("FormantONE", { kParamDrive: 20 }),
      Global: { ...MONO, kParamMasterVolume: 0.76 },
      "Oscillator 0": { kParamVolume: 0 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0.05 },
      "NoiseOsc 3": { kParamNoiseType: "Geiger", kParamColor: 0.6 },
      "RoutingSlot 3": { kParamRoutingDest: TO_MAIN },
      // the hand on the record moves the pitch and the mouth together
      "LFO 0": { kParamRate: bars(1) },
      "LFO 1": { kParamRate: bars(1) },
      "LFO 2": { kParamRate: bars(1) },
    },
    curves: {
      0: line(
        ...([
          [0, 0],
          [0.12, 1],
          [0.25, 0],
          [0.31, 0.8],
          [0.37, 0],
          [0.43, 0.8],
          [0.5, 0],
          [0.72, 1],
          [0.75, 0],
          [0.78, 1],
          [0.81, 0],
          [0.84, 1],
          [0.875, 0],
          [1, 1],
        ] as [number, number][]),
      ),
      1: line(
        ...([
          [0, 0.3],
          [0.06, 1],
          [0.12, 0.2],
          [0.19, 0.9],
          [0.25, 0.1],
          [0.28, 0.9],
          [0.31, 0.1],
          [0.34, 0.9],
          [0.37, 0.1],
          [0.4, 0.9],
          [0.43, 0.1],
          [0.47, 0.9],
          [0.5, 0.45],
          [0.7, 0.5],
          [0.72, 0.1],
          [0.735, 1],
          [0.75, 0.1],
          [0.765, 1],
          [0.78, 0.1],
          [0.795, 1],
          [0.81, 0.1],
          [0.825, 1],
          [0.84, 0.1],
          [0.86, 1],
          [0.875, 0.5],
          [1, 0.3],
        ] as [number, number][]),
      ),
      // and the other hand is on the fader
      2: steps(
        ...[1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1],
        ...[1, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
      ),
    },
    effects: [
      ["FXDistortion", { kParamMode: "kSoftSat", kParamDrive: 25, kParamWet: 60 }],
      ["FXFilter", { kParamType: "B12", kParamFreq: 0.62, kParamReso: 0, kParamWet: 50 }],
      ["FXReverb", { kParamWet: 10, kParamSize: 25 }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamCoarsePit", 2 * OCTAVE],
      [lfo + 1, "Oscillator 3", "kParamVolume", 14],
      [lfo + 2, "Oscillator 0", "kParamVolume", 78],
      [macro, "LFO 0", "kParamRate", 12],
      [macro, "LFO 1", "kParamRate", 12],
      [macro, "LFO 2", "kParamRate", 12],
      [macro + 1, "Oscillator 3", "kParamVolume", 30],
    ],
    macros: ["Show off", "Dust"],
  },
  {
    name: "Stutter Cathedral",
    tags: ["Vocal", "Glitch", "Stutter", "Arp", "Hold a chord"],
    settings: {
      Global: { kParamMasterVolume: 0.61 },
      ...throat("FormantTWB", { kParamReso: 60 }),
      "Oscillator 0": { kParamVolume: 0.6, kParamUnison: 4, kParamDetune: 0.13 },
      "RoutingSlot 5": { kParamFXBus1Level: 45 },
      "Env 0": { kParamAttack: 0.006, kParamDecay: 0.6, kParamSustain: 0.7, kParamRelease: 0.08 },
      "LFO 0": { kParamRate: bars(4), kParamMode: "Free" },
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 75, kParamWrapRange: 1 },
    },
    curves: { 0: steps(0, 0.25, 0, 0.75, 0.5, 0, 1, 0.25) },
    pattern: keys(`
      0+1+2! _ _ _ 0+1+2!x2 . 0+1+2!x4 . 3! _ 2x2 1 0+1+2! _ . 0?
      0+1+2! _ . 3x3 0+1+2!x3 . 4!x6 . 0+1+2! _ _ . 0+1+2!x4 0+1+2!x4 0+1+2!x8 .
    `),
    variations: [
      keys("0! 1x2 2 3x3 0! 1x4 2 3x6 0! 1x2 2 3x3 4!x8 3!x8 2!x8 1!x8"),
      keys("0+1+2!x4 . 0+1+2!x4 . 0+1+2!x4 . 0+1+2!x2 0+1+2!x2"),
      { kParamShape: "Chord", kParamRate: stepsOf(1 / 16), kParamChance: 65, kParamGate: 50 },
    ],
    effects: [
      ["FXHyperD", { kParamWet: 15, kParamDimEWet: 35 }],
      ["FXDelay", { kParamWet: 12 }],
      ["FXReverb", { kParamWet: 10, kParamSize: 30 }],
    ],
    // the building does not stutter
    bus: [["FXReverb", { kParamType: "kAbyss", kParamWet: 100, kParamSize: 95 }]],
    modulations: [
      MOUTH,
      [random1, "Oscillator 0", "kParamPan", 35],
      [macro, "RoutingSlot 5", "kParamFXBus1Level", 50],
      [macro + 1, "VoiceFilter 0", "kParamVar", 32],
      [macro + 2, "Arp 0", "kParamGate", -20],
    ],
    macros: ["Building", "Choirboys", "Tighter"],
  },
  {
    // the words stay, but the pitch of the ring changes all the time
    name: "Dial-Up Love Song",
    tags: ["Vocal", "Glitch", "Robot", "Chords"],
    settings: {
      Global: { kParamMasterVolume: 0.45 },
      ...talker("FormantONE", 4, "Free", { kParamReso: 65 }),
      "Oscillator 0": { kParamVolume: 0, kParamUnison: 2, kParamDetune: 0.06 },
      "Oscillator 2": { kParamEnable: true, kParamVolume: 0, kParamOctave: 2 },
      "WTOsc 2": { kParamTablePos: SINE, kParamWarpMenu: "kFM_NOISE", kParamWarp: 0 },
      "RoutingSlot 2": { kParamRoutingDest: TO_MAIN },
      "Env 0": { kParamAttack: 0.02, kParamRelease: 0.4 },
      "LFO 3": { kParamRate: bars(2), kParamMode: "Free" },
      "LFO 5": { kParamType: "RandomSH", kParamRate: bars(1 / 32), kParamMode: "Free" },
    },
    curves: {
      ...speech(
        DEEP,
        "ah:2 ee:2 .:1 l ah:4 .:1 y oo:5 .:4 w ee:3 l y oo:3 .:1 l ah:3 .:1 m ee:5 .:5",
      ),
      3: steps(0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 1),
    },
    effects: [
      ["FXBode", { kParamShift: 0, kParamRange: 600, kParamWet: 40 }],
      ["FXDelay", { kParamWet: 16 }],
      ["FXReverb", { kParamType: "kPlate", kParamWet: 22, kParamSize: 55 }],
    ],
    modulations: [
      ...TALK,
      VIBRATO,
      [lfo + 3, "Oscillator 2", "kParamVolume", 40],
      [lfo + 5, "Oscillator 2", "kParamCoarsePit", 1.5 * OCTAVE],
      [lfo + 5, "FXBode 0", "kParamShift", 60, lfo + 3],
      [macro, "FXBode 0", "kParamShift", 25],
      [macro + 1, "WTOsc 2", "kParamWarp", 45],
      [macro + 1, "Oscillator 2", "kParamVolume", 30],
    ],
    macros: ["Out of range", "Handshake"],
  },
  {
    name: "Mouth Full of Bees",
    tags: ["Vocal", "Glitch", "Bass", "Growl"],
    settings: {
      ...throat("FormantTWO", { kParamReso: 60, kParamDrive: 35 }),
      Global: { kParamMasterVolume: 0.66, ...MONO, kParamPortamentoTime: 0.04 },
      "Oscillator 0": { kParamVolume: 0, kParamOctave: -1, kParamUnison: 4, kParamDetune: 0.2 },
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.45, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: "kRoutingDestDirect" },
      "LFO 0": { kParamRate: bars(1) },
      // the buzz changes from sixteenths to triplets to a tone
      "LFO 1": { kParamRate: bars(1) },
    },
    curves: {
      0: speech(SHORT, "w a:3 er:2 w uh:3 y a:1 y a:1 y er:3 u:2")[0],
      1: (() => {
        const beats = [2, 2, 3, 3, 4, 8, 3, 12];

        return line(
          ...beats.flatMap((count, beat) =>
            Array.from({ length: count }, (_, i): [number, number][] => {
              const at = (beat + i / count) / beats.length;
              const size = 1 / count / beats.length;

              return [
                [at, 0],
                [at + size * 0.08, 1],
                [at + size * 0.6, 0.8],
                [at + size * 0.98, 0],
              ];
            }).flat(),
          ),
          [1, 0],
        );
      })(),
    },
    effects: [
      ["FXComp", { kParamMultiband: true, kParamWet: 55 }],
      ["FXDistortion", { kParamMode: "kDiode1", kParamDrive: 35, kParamWet: 60 }],
      ["FXUtils", { kParamLFMono: true }],
    ],
    modulations: [
      MOUTH,
      [lfo + 1, "Oscillator 0", "kParamVolume", 80],
      [macro, "Oscillator 0", "kParamDetune", 45],
      [macro + 1, "VoiceFilter 0", "kParamVar", 30],
    ],
    macros: ["More bees", "Smaller bees"],
  },
];
