import { SOURCES } from "#synth/patch.ts";

import { bars, type Recipe, riff, stepsOf, TO_FILTER, TO_MAIN } from "./recipe.ts";
import { line } from "./speech.ts";
import { scene } from "./takes.ts";
import { resonator } from "./vocal-chops.ts";
import {
  BACKWARDS,
  BREAKDOWN,
  CLOUD,
  COUNTDOWN,
  DEEP_GO,
  DROP_CALL,
  GO_GLITCH,
  HELD_EE,
  HELD_EH,
  HELD_OH,
  HELD_OO,
  LEVEL_CLIMB,
  POWER_CLIMB,
  SHATTERED,
  SYLLABLES,
  TAPE_STOP,
  WIN_FOREVER,
} from "./voice-waves.ts";

import type { Wave } from "./waves.ts";

const { alternate1, alternate2, lfo, macro, modWheel, random2, velocity } = SOURCES;

type Modulations = NonNullable<Recipe["modulations"]>;

const MONO = { kParamMonoToggle: true };

const room = (wet: number, size = 55): NonNullable<Recipe["effects"]>[number] => [
  "FXReverb",
  { kParamType: "kHall", kParamWet: wet, kParamSize: size },
];
/** Chops are loud and flat: in the recordings, all of them are as loud as each other */
const FLAT: NonNullable<Recipe["effects"]>[number] = [
  "FXDistortion",
  { kParamMode: "kTube", kParamDrive: 18, kParamWet: 45 },
];
const ECHO: NonNullable<Recipe["effects"]>[number] = [
  "FXDelay",
  { kParamWet: 16, kParamFeedback: 35 },
];

/** A whole phrase from one key. The key is its pitch and its speed, like in a sampler. */
const phrase = (
  name: string,
  tags: string[],
  wave: Wave,
  rest: Partial<Omit<Recipe, "name" | "tags">> & { volume?: number } = {},
): Recipe =>
  scene({
    name,
    tags: ["Vocal", "Chops", "Real voice", "Glitch", ...tags],
    volume: 0.7,
    global: MONO,
    release: 0.05,
    takes: [{ wave }],
    effects: [FLAT, ECHO, room(14)],
    modulations: [
      [macro, "FXDelay 1", "kParamWet", 35],
      [macro + 1, "FXReverb 2", "kParamWet", 45],
    ],
    macros: ["Echo", "Far away"],
    ...rest,
  });

/** Two syllables that take turns, note by note */
const inTurns: Modulations = [
  [alternate2, "Oscillator 0", "kParamVolume", 85],
  [alternate1, "Oscillator 1", "kParamVolume", 85],
];

const duet = (
  name: string,
  tags: string[],
  [first, second]: [Wave, Wave],
  pattern: string,
  variations: string[],
  rest: Partial<Omit<Recipe, "name" | "tags">> & { volume?: number } & { gate?: number } = {},
): Recipe => {
  const { gate = 85, modulations = [], settings, ...others } = rest;

  return scene({
    name,
    tags: ["Vocal", "Chops", "Real voice", "Arp", "Hold one key", ...tags],
    volume: 0.7,
    release: 0.02,
    takes: [
      { wave: first, volume: 0 },
      { wave: second, volume: 0 },
    ],
    settings: { "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: gate }, ...settings },
    pattern: riff(pattern),
    variations: variations.map((text) => riff(text)),
    effects: [FLAT, ECHO, room(16)],
    modulations: [
      ...inTurns,
      [macro, "Arp 0", "kParamRate", 5.8],
      [macro + 1, "FXReverb 2", "kParamWet", 45],
      ...modulations,
    ],
    macros: ["Faster", "Far away"],
    ...others,
  });
};

/** Both go through the second filter, a comb that rings on the note */
const RINGING: Recipe["settings"] = {
  ...resonator(90, 1),
  "RoutingSlot 0": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
  "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
};

/** Computed from recordings of real people: see voice-render.ts */
export const REAL_CHOPS: Recipe[] = [
  // whole phrases
  phrase("Go! Go! G-G-Go!", ["Stutter"], GO_GLITCH, { volume: 0.85 }),
  phrase("Power Up Up Up", ["Stutter", "Melody"], POWER_CLIMB, { volume: 0.89 }),
  phrase("Level Up Forever", ["Melody"], LEVEL_CLIMB, { volume: 1 }),
  phrase("You Win-in-in-in", ["Stutter", "Freeze"], WIN_FOREVER, { volume: 0.89 }),
  phrase("Three, Two, One, Go!", ["Build-up"], COUNTDOWN, { volume: 0.84 }),
  phrase("Ready? Tape Stop", ["Tape stop"], TAPE_STOP, { volume: 0.94 }),
  phrase("Backwards Girl", ["Reverse"], BACKWARDS, { volume: 0.82 }),
  phrase("Shattered Sentence", ["Random"], SHATTERED, {
    volume: 0.9,
    modulations: [
      [random2, "Oscillator 0", "kParamPan", 20],
      [macro, "FXDelay 1", "kParamWet", 35],
      [macro + 1, "FXReverb 2", "kParamWet", 45],
    ],
  }),
  phrase("Announcer Breakdown", ["Robot", "Dark"], BREAKDOWN, {
    volume: 0.74,
    effects: [["FXDistortion", { kParamMode: "kTube", kParamDrive: 40 }], ECHO, room(14)],
  }),
  phrase("Let's Go, Crowd", ["Shout"], DROP_CALL, {
    volume: 0.83,
    modulations: [
      [macro, "FXDelay 1", "kParamWet", 35],
      [macro + 1, "FXReverb 2", "kParamWet", 45],
    ],
  }),

  // hooks from one key, in time with the tempo
  duet(
    "Power Hook",
    ["Melody", "Anime"],
    [SYLLABLES.pow, SYLLABLES.er],
    "0 _ 7 . 12 _ 7 10 . 7 5 _ 3 . 5 .",
    [
      "0 0 7 7 12 12 10 10 7 7 5 5 3 3 5 7",
      "12 . 10 . 7x2 7 . 5 3 _ 0 . 3x3 5x3 7x4 .",
      "0 _ _ 3 _ _ 7 _ 10 _ _ 12 _ _ 15 _",
    ],
    { volume: 0.79 },
  ),
  duet(
    "Hurry Hurry Hurry",
    ["Fast", "Stutter"],
    [SYLLABLES.hur, SYLLABLES.ry],
    "0 4 0 4 7x2 . 0 4 9 7 4 7 12x4 . 7 4",
    ["0x4 4x4 7x4 12x4 . . 7x3 4x3", "12 9 7 4 12 9 7 4 14 12 9 7 16x2 14x2 12x2 9x2"],
    { volume: 0.89 },
  ),
  duet(
    "Tied to the Sky",
    ["Melody", "Dream"],
    [SYLLABLES.tie, SYLLABLES.you],
    "0 _ _ 7 _ _ 5 _ 3 _ _ 10 _ _ 7 _",
    ["12 _ _ 10 _ 7 _ _ 5 _ _ 7 _ 3 _ _", "0 . 3 . 7 . 10 . 12 . 15 . 14x3 _ 10 _"],
    {
      volume: 0.83,
      gate: 100,
      effects: [["FXChorus", { kParamWet: 25 }], ECHO, room(38, 85)],
      settings: { "Env 0": { kParamAttack: 0.002, kParamRelease: 0.25 } },
    },
  ),
  duet(
    "Tiny Men Shouting",
    ["Funny", "Bounce"],
    [SYLLABLES.hey, SYLLABLES.ayy],
    "0 . 0 . 3 . 0 12 . 0 . 5 3 . 0x3 .",
    ["0 0 . 0 . 7 . 5 3 3 . 3 . 12 10 7", "0x2 0 . 0x2 0 . 5x2 5 . 7x4 12x4 . ."],
    { volume: 0.78 },
  ),
  duet(
    "Yeah, You Win",
    ["Future bass", "Melody"],
    [SYLLABLES.yeah, SYLLABLES.win],
    "0 _ . 0 _ . 4 _ 7 _ . 4 _ . 2 _",
    ["12 _ 11 _ 7 _ . 4x2 9 _ 7 _ 4 _ . 2x2", "0 4 7 11 12 _ _ _ 16x4 14x4 12x4 11x4 7 _ _ _"],
    { volume: 0.71, gate: 95 },
  ),
  duet(
    "Resonator Ready",
    ["Resonator", "Color bass"],
    [SYLLABLES.rea, SYLLABLES.dy],
    "0 . 0x2 . 7 . 5 . 3 . 3x3 . 10 12 . .",
    ["0x4 . 12 . 0x3 . 10 . 7x4 . 5 . 3x2", "0 0 12 0 0 10 0 0 7 0 0 5 3x3 3x3 . ."],
    {
      volume: 0.57,
      gate: 60,
      settings: { ...RINGING, "Env 0": { kParamRelease: 0.5 } },
      modulations: [
        [macro + 2, "VoiceFilter 1", "kParamReso", 6],
        [velocity, "VoiceFilter 1", "kParamVar", 20],
      ],
      macros: ["Faster", "Far away", "Ring"],
    },
  ),
  duet(
    "Level Crossing",
    ["Stutter", "Rolls"],
    [SYLLABLES.lev, SYLLABLES.el],
    "0 3 . 0 3 . 7x2 10x2 12 10 . 7 5 . 3x4 0x4",
    ["0x3 3 0x3 7 0x3 10 0x3 12 . . 7x4 7x4", "12 . . 12 . . 10 . 7 . . 7 . 5x4 3x4 0"],
    { volume: 0.83, gate: 70 },
  ),

  // to play
  scene({
    // the length of the syllable is the length of the key
    name: "Go on Every Key",
    tags: ["Vocal", "Chops", "Real voice", "Playable"],
    volume: 0.73,
    release: 0.03,
    takes: [{ wave: SYLLABLES.go }],
    settings: { Global: { kParamMasterVolume: 0.7, kParamPolyCount: 8 } },
    effects: [["FXChorus", { kParamWet: 12 }], ECHO, room(18)],
    size: 12,
    modulations: [[macro + 1, "FXReverb 2", "kParamWet", 45]],
    macros: ["Up an octave", "Far away"],
  }),
  scene({
    name: "Deep Go Bass",
    tags: ["Vocal", "Bass", "Real voice"],
    volume: 0.63,
    global: MONO,
    release: 0.08,
    takes: [{ wave: DEEP_GO, volume: 0.8 }],
    settings: {
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.55, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_MAIN },
    },
    effects: [
      ["FXDistortion", { kParamMode: "kTube", kParamDrive: 45, kParamWet: 70 }],
      room(6, 25),
    ],
    modulations: [[macro, "FXDistortion 0", "kParamDrive", 50]],
    macros: ["Angry"],
  }),
  {
    // the mouth of a real person, that stays open
    ...scene({
      name: "Frozen Voices",
      tags: ["Vocal", "Pad", "Real voice", "Hold a chord"],
      volume: 0.88,
      release: 1.2,
      takes: [
        { wave: HELD_OO, volume: 0.45, settings: { kParamPan: -25 } },
        { wave: HELD_OH, volume: 0.1, settings: { kParamPan: 25 } },
        { wave: HELD_EH, volume: 0.05 },
      ],
      settings: {
        "Env 0": { kParamAttack: 0.25, kParamRelease: 1.2 },
        "LFO 4": { kParamRate: bars(4) },
        "LFO 5": { kParamRate: bars(8) },
      },
      effects: [["FXChorus", { kParamWet: 35 }], ECHO, room(42, 90)],
      modulations: [
        [lfo + 4, "Oscillator 1", "kParamVolume", 40],
        [lfo + 5, "Oscillator 2", "kParamVolume", 35],
        [modWheel, "Oscillator 2", "kParamVolume", 40],
        [macro, "FXReverb 2", "kParamWet", 35],
      ],
      macros: ["Heaven"],
    }),
  },
  scene({
    // the gate is a sixteenth note, and it cuts hard
    name: "Cut to Pieces",
    tags: ["Vocal", "Pad", "Real voice", "Gate", "Hold a chord"],
    volume: 0.67,
    release: 0.1,
    takes: [
      { wave: HELD_OH, volume: 0, settings: { kParamPan: -20 } },
      { wave: HELD_EE, volume: 0, settings: { kParamPan: 20 } },
    ],
    settings: {
      "LFO 4": { kParamRate: bars(1) },
      "LFO 5": { kParamRate: bars(1) },
    },
    curves: {
      4: cuts("1.1.11.1..1.1.11"),
      5: cuts(".1...1.11..1.11."),
    },
    effects: [FLAT, ECHO, room(25, 70)],
    modulations: [
      [lfo + 4, "Oscillator 0", "kParamVolume", 80],
      [lfo + 5, "Oscillator 1", "kParamVolume", 70],
      [modWheel, "FXDelay 1", "kParamWet", 40],
      [macro, "FXReverb 2", "kParamWet", 40],
    ],
    macros: ["Far away"],
  }),
  scene({
    name: "Cloud of Go",
    tags: ["Vocal", "Texture", "Real voice", "Granular"],
    volume: 0.82,
    release: 0.9,
    takes: [{ wave: CLOUD }],
    settings: { "Env 0": { kParamAttack: 0.15, kParamRelease: 0.9 } },
    effects: [["FXChorus", { kParamWet: 25 }], ECHO, room(45, 90)],
    modulations: [[macro, "FXReverb 2", "kParamWet", 35]],
    macros: ["Fog"],
  }),
];

/** On for each "1", and off for each "." */
function cuts(text: string) {
  const count = text.length;

  return line(
    ...Array.from(text).flatMap((letter, i): [number, number][] => {
      const height = letter === "1" ? 1 : 0;

      return [
        [i / count + 0.001, height],
        [(i + 0.82) / count, height],
        [(i + 0.83) / count, 0],
        [(i + 0.999) / count, 0],
      ];
    }),
  );
}
