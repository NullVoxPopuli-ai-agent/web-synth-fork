import { SOURCES } from "#synth/patch.ts";

import { BIG_KICK } from "./bounce-waves.ts";
import { BARK, HOWL, LOWEST_PEAK, PEAK_OCTAVES, TAP, TONGUE, TOOT } from "./didgeridoo-waves.ts";
import { dirt, type Effect, type Modulations, room, squash } from "./moving.ts";
import { STACCATO, TIGHT, tone } from "./phat.ts";
import {
  bars,
  type Recipe,
  riff,
  SAW,
  steps,
  stepsOf,
  TO_DIRECT,
  TO_FILTER,
  type Values,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { arp, join, scenes } from "./styles.ts";
import { SEMITONE } from "./vocals.ts";

import type { Curve } from "#synth/curve.ts";

const { env, fixed, lfo, macro, modWheel, note, random1, velocity } = SOURCES;

const free = (rate: number) => ({ kParamBeatSync: false, kParamRate: rate, kParamMode: "Free" });
const split = (source: number, target: string, name: string, amount: number): Modulations => {
  const parts = Math.ceil(Math.abs(amount) / 100);

  return Array.from({ length: parts }, () => [source, target, name, amount / parts]);
};

const KEY_ZERO = 8.1758;
const place = (hz: number, higher = 0) =>
  (Math.log2(hz / (KEY_ZERO * LOWEST_PEAK)) - higher / 12) / PEAK_OCTAVES;
const BY_NOTE = (-100 * 127) / (12 * PEAK_OCTAVES);

const shapes = (id: number, [from, to]: [number, number], higher = 0): Modulations => [
  ...split(note, `WTOsc ${id}`, "kParamTablePos", BY_NOTE),
  ...split(fixed, `WTOsc ${id}`, "kParamTablePos", 100 * place(from, higher)),
  [lfo + id, `WTOsc ${id}`, "kParamTablePos", (100 * Math.log2(to / from)) / PEAK_OCTAVES],
];

const LIPS: Curve = {
  xs: [0, 0.06, 0.13, 0.22, 0.29, 0.4, 0.47, 0.58, 0.66, 0.79, 0.88, 1],
  ys: [0.5, 0.9, 0.3, 0.75, 0.15, 0.6, 1, 0.35, 0.8, 0, 0.65, 0.5],
  bends: Array.from({ length: 11 }, () => 0.5),
};

interface Didge extends Partial<Omit<Recipe, "name" | "tags" | "effects">> {
  mouth: [from: number, to: number];
  tongue: Curve;
  rate?: number;
  isFree?: boolean;
  puffs?: Curve;
  voice?: { level: number; when: Curve; rate?: number; semitones: number; hz: [number, number] };
  players?: number;
  breath?: number;
  sub?: number;
  global?: Values;
  effects?: Effect[];
  release?: number;
}

const BREATHES = { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.05 };

function didge(
  name: string,
  tags: string[],
  volume: number,
  {
    mouth,
    tongue,
    rate = 1,
    isFree = false,
    puffs,
    voice,
    players = 1,
    breath = 7,
    sub = 0.35,
    global = BREATHES,
    effects = [dirt("kTube", 25, 50), squash(30), tone(3, 0)],
    release = 0.09,
    settings = {},
    modulations = [],
    curves = {},
    ...rest
  }: Didge,
): Recipe {
  const isGroup = players > 1;
  const speed = (speedOf: number) =>
    isFree ? free(speedOf) : { kParamRate: bars(1 / speedOf), kParamSmooth: 8 };
  const hall = effects.length + 1;
  const moves: Record<number, Curve> = { 0: tongue, 6: LIPS, 7: LIPS, 8: LIPS };

  if (puffs) moves[2] = puffs;
  if (voice) moves[1] = voice.when;

  return {
    name,
    tags: ["Didgeridoo", ...tags],
    waves: voice ? { 0: TONGUE, 1: TONGUE } : { 0: TONGUE },
    macros: ["Tongue", "Growl", "Cave"],
    ...rest,
    curves: { ...moves, ...curves },
    settings: join(
      {
        Global: { kParamMasterVolume: volume, ...global },
        "Oscillator 0": {
          kParamEnable: true,
          kParamVolume: puffs ? 0.4 : 0.85,
          ...(isGroup ? { kParamUnison: players, kParamDetune: 0.07, kParamUnisonStereo: 85 } : {}),
        },
        "WTOsc 0": { kParamTablePos: 1, kParamRandomPhase: 100 },
        "RoutingSlot 0": { kParamRoutingDest: TO_FILTER },
        "Oscillator 3": { kParamEnable: true, kParamVolume: breath / 100 },
        "NoiseOsc 3": { kParamNoiseType: "Pink" },
        "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
        "Oscillator 4": { kParamEnable: sub > 0, kParamVolume: sub, kParamOctave: 0 },
        "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
        "VoiceFilter 0": {
          kParamEnable: true,
          kParamType: "L12",
          kParamFreq: 0.8,
          kParamReso: 5,
          kParamDrive: 20,
        },
        "Env 0": { kParamAttack: 0.025, kParamRelease: release },
        "Env 1": { kParamAttack: 0.004, kParamDecay: 0.14, kParamSustain: 0 },
        "LFO 0": speed(rate),
        "LFO 2": speed(rate),
        "LFO 6": free(19),
        "LFO 7": free(2.3),
        "LFO 8": free(0.37),
      },
      voice
        ? {
            "Oscillator 1": {
              kParamEnable: true,
              kParamVolume: 0,
              kParamCoarsePit: voice.semitones,
            },
            "WTOsc 1": { kParamTablePos: 1, kParamRandomPhase: 100 },
            "RoutingSlot 1": { kParamRoutingDest: TO_FILTER },
            "LFO 1": speed(voice.rate ?? rate),
          }
        : {},
      settings,
    ),
    effects: [...effects, TIGHT, room(0, 60)],
    modulations: [
      ...shapes(0, mouth),
      ...(voice
        ? ([
            ...shapes(1, voice.hz, voice.semitones),
            [lfo + 1, "Oscillator 1", "kParamVolume", voice.level * 100],
            [lfo + 1, "Oscillator 1", "kParamCoarsePit", 5 * SEMITONE],
            [lfo + 7, "Oscillator 1", "kParamCoarsePit", 1.4 * SEMITONE],
            [macro + 1, "Oscillator 1", "kParamVolume", 30, lfo + 1],
          ] as Modulations)
        : []),
      ...(puffs ? ([[lfo + 2, "Oscillator 0", "kParamVolume", 45]] as Modulations) : []),
      [env + 1, "Oscillator 0", "kParamCoarsePit", 1.6 * SEMITONE],
      [env + 1, "Oscillator 3", "kParamVolume", 22],
      [lfo + 6, "Oscillator 0", "kParamFine", 13],
      [lfo + 6, "Oscillator 0", "kParamVolume", 13],
      [lfo + 7, "Oscillator 0", "kParamFine", 9],
      [lfo + 7, "Oscillator 0", "kParamVolume", 9],
      [lfo + 8, "Oscillator 0", "kParamFine", -12],
      [lfo + 8, "WTOsc 0", "kParamTablePos", 4],
      [lfo, "Oscillator 3", "kParamVolume", breath],
      [velocity, "WTOsc 0", "kParamTablePos", 4],
      [modWheel, "WTOsc 0", "kParamTablePos", 36],
      [macro, "WTOsc 0", "kParamTablePos", 30],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [macro + 2, `FXReverb ${hall}`, "kParamWet", 50],
      ...modulations,
    ],
  };
}

const hit = scenes("Didgeridoo", "Longer pipe", -12);

const OO_EE = line([0, 0], [0.12, 0.1], [0.38, 0.95], [0.55, 1], [0.8, 0.25], [1, 0]);
const WAKKA = line([0, 0.05], [0.28, 1], [0.5, 0.3], [0.62, 0.05], [0.82, 0.75], [1, 0.05]);
const TUH = line([0, 1], [0.12, 0.55], [0.5, 0.12], [1, 0]);
const PUFF = line([0, 0.1], [0.08, 1], [0.45, 0.65], [0.85, 0.5], [0.95, 0], [1, 0.1]);

export const DIDGERIDOO: Recipe[] = [
  didge("Didgeridoo", ["Drone", "Natural", "Mono"], 0.75, {
    mouth: [560, 1500],
    tongue: OO_EE,
    rate: 0.22,
    isFree: true,
  }),
  didge("Circular Breathing", ["Drone", "Natural", "Breathing"], 0.8, {
    mouth: [520, 1900],
    tongue: line([0, 0.9], [0.15, 0.35], [0.5, 0.1], [0.82, 0.3], [0.9, 1], [1, 0.9]),
    rate: 1 / 2,
    puffs: PUFF,
    breath: 13,
  }),
  didge("Wakka Wakka", ["Rhythm", "Natural", "Talking"], 0.76, {
    mouth: [480, 2300],
    tongue: WAKKA,
    rate: 2,
    puffs: line([0, 1], [0.4, 0.5], [0.55, 0.2], [0.62, 0.9], [1, 0.5]),
  }),
  didge("Tongue Twister", ["Rhythm", "Talking", "Fast"], 0.79, {
    mouth: [450, 2600],
    tongue: steps(0, 0.8, 0.2, 1, 0.1, 0.5, 0.9, 0.3, 0, 1, 0.4, 0.7, 0.15, 0.85, 0.5, 1),
    rate: 1,
    puffs: steps(1, 0.5, 0.8, 0.4, 1, 0.5, 0.9, 0.3, 1, 0.6, 0.7, 0.4, 1, 0.8, 0.3, 0.9),
  }),
  didge("Dingo in the Pipe", ["Rhythm", "Barking", "Animal"], 0.78, {
    settings: { "Oscillator 0": { kParamVolume: 0.2 } },
    mouth: [520, 1300],
    tongue: TUH,
    rate: 4,
    puffs: TUH,
    voice: {
      level: 1,
      when: steps(0, 0, 0.9, 0, 0, 0, 0, 1, 0, 0, 0.8, 0, 0, 1, 0.6, 0),
      rate: 1,
      semitones: 14,
      hz: [600, 760],
    },
  }),
  didge("Kookaburra Gossip", ["Rhythm", "Laughing", "Animal"], 0.77, {
    mouth: [520, 1600],
    tongue: OO_EE,
    rate: 1,
    voice: {
      level: 0.9,
      when: line(
        ...Array.from({ length: 9 }, (_, i): [number, number][] => [
          [i / 14, i === 0 ? 0 : 0.1],
          [i / 14 + 0.025, 1 - i * 0.06],
        ]).flat(),
        [0.66, 0],
        [1, 0],
      ),
      rate: 1 / 2,
      semitones: 27,
      hz: [900, 1500],
    },
  }),
  didge("Red Dust Drone", ["Drone", "Pad", "Wide", "Huge"], 0.58, {
    mouth: [500, 1700],
    tongue: OO_EE,
    rate: 0.09,
    isFree: true,
    players: 5,
    release: 0.35,
    global: { kParamPolyCount: 6 },
    effects: [dirt("kTapeSat", 35, 60), squash(35), tone(4, 0)],
  }),
  didge("Two Players, One Pub", ["Rhythm", "Duo", "Wide"], 0.84, {
    mouth: [520, 1900],
    tongue: WAKKA,
    rate: 1,
    puffs: line([0, 1], [0.3, 0.6], [1, 0.3]),
    voice: {
      level: 0.7,
      when: steps(0, 0.7, 0, 1, 0, 0.6, 1, 0),
      rate: 1,
      semitones: 5,
      hz: [700, 2200],
    },
    settings: { "Oscillator 0": { kParamPan: 25 }, "Oscillator 1": { kParamPan: 75 } },
  }),
  didge("Growling Hollow Log", ["Drone", "Growl", "Dirty"], 0.64, {
    mouth: [420, 1100],
    tongue: OO_EE,
    rate: 1 / 2,
    voice: {
      level: 0.8,
      when: line([0, 0.6], [0.3, 1], [0.6, 0.5], [1, 0.6]),
      rate: 1 / 2,
      semitones: 7,
      hz: [560, 900],
    },
    effects: [dirt("kTube", 55, 80), squash(45), tone(4, -1)],
  }),
  didge("Drainpipe Virtuoso", ["Lead", "Buzzing", "Bright"], 0.6, {
    mouth: [900, 3000],
    tongue: TUH,
    rate: 2,
    breath: 12,
    effects: [dirt("kDiode1", 45, 70), squash(40), tone(3, 2)],
  }),
  didge("Didge Bass", ["Bass", "Playable", "Punchy"], 0.62, {
    mouth: [380, 1500],
    tongue: line([0, 0.9], [0.1, 0.5], [0.3, 0.15], [1, 0]),
    rate: 1.6,
    isFree: true,
    sub: 0.7,
    release: 0.05,
    global: STACCATO,
    settings: { "LFO 0": { kParamMode: "Envelope" }, "Env 0": { kParamAttack: 0.004 } },
    effects: [dirt("kTube", 40, 65), squash(45), tone(4, 0)],
  }),
  didge("Didgestep", ["Bass", "Wobble", "Dubstep", "Heavy"], 0.54, {
    mouth: [350, 2800],
    tongue: line([0, 1], [0.45, 0.1], [0.55, 0], [1, 0.9]),
    rate: 3,
    players: 3,
    sub: 0.85,
    voice: {
      level: 0.7,
      when: steps(0.3, 1, 0.5, 0, 1, 0.2, 0.8, 0.4),
      rate: 1,
      semitones: 12,
      hz: [500, 2400],
    },
    effects: [dirt("kDiode2", 60, 85), dirt("kTube", 35, 60), squash(65), tone(4, 0)],
    settings: { "LFO 0": { kParamSmooth: 2 } },
  }),
  didge("Desert Rave", ["Bass", "Trance", "Arp", "Hold one key", "120 BPM"], 0.58, {
    mouth: [420, 2400],
    tongue: line([0, 0], [0.5, 1], [1, 0]),
    rate: 1 / 2,
    sub: 0.8,
    release: 0.03,
    global: STACCATO,
    settings: { ...arp(1 / 16, 70), "Env 0": { kParamAttack: 0.002 } },
    effects: [dirt("kTube", 50, 75), squash(50), tone(4, 1)],
    pattern: riff("_ 0! 0 0 _ 0! 0 0 _ 0! 0 0 _ 0! 0 12"),
    variations: [
      riff("0! _ 0 0 12! 0 _ 0 0! _ 0 3 _ 0! -2 0"),
      riff("0! 0 0 _ 0! 0 0 _ 3! 3 3 _ -2! -2 -2 _"),
    ],
  }),
  didge("Robot Walkabout", ["Bass", "Robot", "Metallic"], 0.6, {
    mouth: [450, 3200],
    tongue: steps(0.1, 0.9, 0.4, 0.7, 0, 1, 0.3, 0.6),
    rate: 1,
    effects: [
      dirt("kOverdrive", 45, 70),
      ["FXPhaser", { kParamWet: 60, kParamFeedback: 70, kParamRate: 0.3 }],
      squash(50),
      tone(4, 0),
    ],
    settings: {
      "WTOsc 0": { kParamWarpMenu: "kSync", kParamWarp: 0.1 },
      "LFO 0": { kParamSmooth: 0 },
      "LFO 3": { kParamRate: bars(1 / 2) },
    },
    curves: { 3: steps(0, 0.6, 0.2, 1) },
    modulations: [[lfo + 3, "WTOsc 0", "kParamWarp", 40]],
  }),
  didge("Supersaw Songline", ["Chords", "Supersaw", "Wide", "Huge"], 0.51, {
    mouth: [500, 1800],
    tongue: WAKKA,
    rate: 1,
    players: 3,
    release: 0.14,
    global: { kParamPolyCount: 8 },
    settings: {
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.6,
        kParamOctave: 0,
        kParamUnison: 7,
        kParamDetune: 0.14,
        kParamUnisonStereo: 95,
      },
      "WTOsc 2": { kParamTablePos: SAW },
      "RoutingSlot 2": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": { kParamFreq: 0.62 },
    },
    effects: [dirt("kSoftSat", 40, 60), squash(45), tone(4, 1)],
    modulations: [[lfo, "VoiceFilter 0", "kParamFreq", 20]],
  }),
  hit(
    "Didge Bark",
    ["Hit", "Animal", "Growl"],
    0.72,
    [{ wave: BARK, wild: 1 }],
    [dirt("kTube", 30, 55), squash(40), tone(4, 0)],
  ),
  hit(
    "Dingo Howl",
    ["Animal", "Howl", "Long"],
    0.7,
    [{ wave: HOWL, wild: 1 }],
    [dirt("kTube", 25, 50), squash(35), tone(3, 0)],
  ),
  hit(
    "Overblown Toot",
    ["Hit", "Horn", "Natural"],
    0.82,
    [{ wave: TOOT }],
    [dirt("kTube", 25, 50), squash(35), tone(3, 1)],
  ),
  hit(
    "Knock on the Pipe",
    ["Percussion", "Wood", "Hollow"],
    0.83,
    [{ wave: TAP, wild: 0.6 }],
    [dirt("kTube", 25, 50), squash(35), tone(3, 1)],
  ),
  hit(
    "Pipe Orchestra",
    ["Rhythm", "Arp", "Hold one key", "120 BPM"],
    0.58,
    [
      { wave: TAP, volume: 0.8 },
      { wave: BARK, volume: 0.5 },
      { wave: BIG_KICK, volume: 0.6 },
    ],
    [dirt("kTube", 40, 65), squash(50), tone(4, 1)],
    {
      global: STACCATO,
      settings: { "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 90 } },
      pattern: riff("0! _ 7 _ 0 7 _ 12 -5! _ 7 0 _ 7 12 _"),
      variations: [
        riff("0! 0 _ 7 _ 0! _ 12 0! _ _ 7 -5 _ 7 7"),
        riff("-12! _ _ 0 7 _ 0 _ -12! _ 0 _ 7 7 12 _"),
      ],
      modulations: [[random1, "Oscillator 1", "kParamVolume", 25]],
    },
  ),
];
