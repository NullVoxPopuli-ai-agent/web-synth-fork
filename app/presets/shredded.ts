import { SOURCES } from "#synth/patch.ts";

import { dirt, type Effect, type Modulations, plain, squash, wide } from "./moving.ts";
import { POLY, STACCATO, tone } from "./phat.ts";
import { bars, type Recipe, riff, SAW, SINE, TO_DIRECT, TO_FILTER } from "./recipe.ts";
import {
  ACCORDION_THROAT,
  BITS,
  CONFETTI_MOUTH,
  CREAKY_GATE,
  HELD_AH,
  HELD_CREAK,
  HELD_MAN,
  HELD_OW,
  LOW_THREAT,
  OUT_OF_BREATH,
  PAPER_SHREDDER,
  REWIND_REWIND,
  STUCK_IN_THE_DOOR,
  SYLLABLE_DUST,
  TWO_IN_A_BLENDER,
} from "./shred-waves.ts";
import { line } from "./speech.ts";
import { arp, filter, join, scenes } from "./styles.ts";
import { resonator } from "./vocal-chops.ts";

import type { Wave } from "./waves.ts";

const { alternate1, alternate2, lfo, modWheel, random2, velocity } = SOURCES;

const NATURAL_AT_C3 = 12;

const played = scenes("Shredded", "Smaller", 12);
const shredded: typeof played = (name, tags, volume, takes, ...rest) =>
  played(
    name,
    tags,
    volume,
    takes.map((take) => ({ ...take, pitch: NATURAL_AT_C3 + (take.pitch ?? 0) })),
    ...rest,
  );

const LOUD: Effect[] = [dirt("kTube", 24, 60), squash(25), tone(4, 0)];

const phrase = (
  name: string,
  tags: string[],
  volume: number,
  wave: Wave,
  modulations: Modulations = [],
): Recipe =>
  shredded(name, ["Vocal", "Chops", "Glitch", "Loop", ...tags], volume, [{ wave }], LOUD, {
    release: 0.04,
    modulations: [[modWheel, "FXDistortion 0", "kParamDrive", 50], ...modulations],
  });

const TURNS: Modulations = [
  [alternate2, "Oscillator 0", "kParamVolume", 85],
  [alternate1, "Oscillator 1", "kParamVolume", 85],
];

interface Hook {
  gate?: number;
  step?: number;
  settings?: Recipe["settings"];
  effects?: Effect[];
  modulations?: Modulations;
}

const hook = (
  name: string,
  tags: string[],
  volume: number,
  [first, second]: [Wave, Wave],
  [pattern = "0", ...variations]: string[],
  { gate = 80, step = 1 / 16, settings = {}, effects = LOUD, modulations = [] }: Hook = {},
): Recipe =>
  shredded(
    name,
    ["Vocal", "Chops", "Arp", "Hold one key", ...tags],
    volume,
    [
      { wave: first, volume: 0 },
      { wave: second, volume: 0 },
    ],
    effects,
    {
      release: 0.02,
      global: STACCATO,
      settings: join(arp(step, gate), settings),
      pattern: riff(pattern),
      variations: variations.map((text) => riff(text)),
      modulations: [...TURNS, ...modulations],
    },
  );

const sub = (volume: number) =>
  plain(4, SINE, volume, { kParamOctave: 0 }, TO_DIRECT);

function cuts(text: string) {
  const count = text.length;

  return line(
    ...Array.from(text).flatMap((letter, i): [number, number][] => {
      const height = letter === "1" ? 1 : 0;

      return [
        [i / count + 0.001, height],
        [(i + 0.7) / count, height],
        [(i + 0.71) / count, 0],
        [(i + 0.999) / count, 0],
      ];
    }),
  );
}

const RINGING: Recipe["settings"] = join(resonator(88, 1), {
  "RoutingSlot 0": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
  "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 100 },
});

export const SHREDDED: Recipe[] = [
  phrase("Paper Shredder", ["Stutter"], 0.68, PAPER_SHREDDER),
  phrase("Two in a Blender", ["Stutter", "Duet"], 0.68, TWO_IN_A_BLENDER),
  phrase("Stuck in the Door", ["Stutter", "Build-up"], 0.69, STUCK_IN_THE_DOOR),
  phrase("Rewind Rewind", ["Reverse"], 0.68, REWIND_REWIND),
  phrase("Low Threat", ["Dark", "Deep"], 0.69, LOW_THREAT),
  phrase("Accordion Throat", ["Build-up", "Melody"], 0.64, ACCORDION_THROAT),
  phrase("Creaky Gate", ["Vocal fry", "Dark"], 0.68, CREAKY_GATE),
  phrase("Out of Breath", ["Breath", "Percussion"], 0.75, OUT_OF_BREATH),
  phrase("Confetti Mouth", ["Random"], 0.69, CONFETTI_MOUTH, [
    [random2, "Oscillator 0", "kParamPan", 20],
  ]),

  hook(
    "Ka-Ta-Ka-Ta",
    ["Fast", "Rolls"],
    0.79,
    [BITS.ka, BITS.tee],
    [
      "0x2 0 . 3x4 . 0x2 7 0 . 5x3 5 3x6 . -5x2 -2x4",
      "0x4 . 12x2 . 7x4 . 3x2 0 . 0x3 0x6 10 . 7x8 .",
      "0 0x2 0x3 0x4 . 3x4 3x3 3x2 7 7x2 7x4 7x8 . -2x2 -2 .",
    ],
  ),
  hook(
    "Hyper Hiccup",
    ["Hyperpop", "Melody", "High"],
    0.75,
    [BITS.ow, BITS.whee],
    [
      "0 . 7 12x2 . 7 10x3 . 3 . 15 12x2 . 10 7x4 5x4",
      "12x2 15 . 19x4 . 15 12 10x2 7 . 10x3 . 12x6 . 14x6 .",
      "0x3 3x3 7x3 10x3 12 . 12 . 24x8 19x8 15x6 12x6 . 7 . 3",
    ],
  ),
  hook(
    "Half-time Threat",
    ["Bass", "Dark", "Heavy"],
    0.66,
    [BITS.noh, BITS.deh],
    ["0 _ _ . 0x3 . -2 _ . . 3x4 . 0 . -5x2 -5x6", "0 _ . 0x2 . . 0x4 . -7 _ _ . -5x3 . -2x6 -2x8"],
    {
      gate: 92,
      settings: sub(0.5),
      effects: [dirt("kTube", 45, 80), squash(35), tone(5, 0)],
    },
  ),
  hook(
    "Beatbox Lungs",
    ["Breath", "Percussion", "Beat"],
    0.74,
    [BITS.puff, BITS.snap],
    [
      "0! 7? 0 0x2 -5! 5x3 0 7? 0x2 . 0! 7x4 -5! . 5x2 7x6",
      "0! . 0x3 . -5! . 12?x4 0 0! 0x2 . 7x3 -5! 0x4 5x6 7x8",
    ],
  ),
  hook(
    "Shredded Resonator",
    ["Resonator", "Color bass"],
    0.76,
    [BITS.nah, BITS.rai],
    [
      "0x2 . 0 7x3 . 5 3x4 . 0 . 12x2 10 . 7x6 5 .",
      "0 0x4 . 3x2 . 3x6 . 7 10x3 . 12 . 7x8 . 5x2 3",
    ],
    { gate: 60, settings: join(RINGING, { "Env 0": { kParamRelease: 0.18 } }) },
  ),
  hook(
    "Sixty-fourths",
    ["Fast", "Drill"],
    0.76,
    [BITS.yoh, BITS.sher],
    [
      "0x8 . 0x4 . 3x8 . 0x2 7x8 . 0x4 0x8 . 5x8 3x4 . 0x2",
      "12x8 7x8 . 12x4 . 10x8 . 7x8 5x4 . 3x8 0x8 0x4 . 0x2 .",
    ],
    { gate: 70 },
  ),

  shredded(
    "One Oh Per Key",
    ["Vocal", "Chops", "Playable", "Keys"],
    0.6,
    [{ wave: BITS.ow }],
    LOUD,
    {
      release: 0.04,
      global: POLY,
      modulations: [[velocity, "FXDistortion 0", "kParamDrive", 25]],
    },
  ),
  shredded(
    "Throat Drill Bass",
    ["Vocal", "Bass", "Vocal fry", "Dirty"],
    0.61,
    [{ wave: HELD_CREAK, volume: 0.6, pitch: -24, route: TO_FILTER }],
    [dirt("kTube", 50, 85), squash(35), tone(4, 0)],
    {
      release: 0.06,
      settings: join(
        sub(0.6),
        plain(1, SAW, 0.3, { kParamOctave: -1, kParamUnison: 3, kParamDetune: 0.06 }, TO_FILTER),
        filter("LadderMg", 0.38, 25, 40),
        { "LFO 4": { kParamRate: bars(1) } },
      ),
      curves: { 4: cuts("1.11.1111.1.11.111111.1.1111.111") },
      modulations: [
        [lfo + 4, "VoiceFilter 0", "kParamFreq", 32],
        [modWheel, "VoiceFilter 0", "kParamFreq", 25],
      ],
    },
  ),
  shredded(
    "Choir Through a Fan",
    ["Vocal", "Pad", "Gate", "Hold a chord"],
    0.74,
    [
      { wave: HELD_AH, volume: 0, settings: { kParamPan: -30 } },
      { wave: HELD_OW, volume: 0, settings: { kParamPan: 30 } },
      { wave: HELD_MAN, volume: 0 },
    ],
    [dirt("kTube", 20, 50), wide(25), tone(3, 0)],
    {
      global: POLY,
      release: 0.06,
      settings: {
        "LFO 4": { kParamRate: bars(1) },
        "LFO 5": { kParamRate: bars(1) },
        "LFO 6": { kParamRate: bars(1) },
      },
      curves: {
        4: cuts("1.1.11.11.1.1111..11.1.1.1111111"),
        5: cuts(".1.1..1..1.1....11..1.1.1.1.1.1."),
        6: cuts("1...1...1.1.....1...1...11..1.1."),
      },
      modulations: [
        [lfo + 4, "Oscillator 0", "kParamVolume", 65],
        [lfo + 5, "Oscillator 1", "kParamVolume", 65],
        [lfo + 6, "Oscillator 2", "kParamVolume", 75],
      ],
    },
  ),
  shredded(
    "Syllable Dust",
    ["Vocal", "Texture", "Granular", "Loop"],
    0.81,
    [{ wave: SYLLABLE_DUST }],
    [dirt("kTube", 20, 50), wide(30), tone(3, 0)],
    { release: 0.25, global: POLY },
  ),
  shredded(
    "Gasp Hit",
    ["Breath", "Percussion", "Short"],
    0.74,
    [
      { wave: BITS.gasp, volume: 0.5, wild: 1 },
      { wave: BITS.snap, volume: 0.7, wild: 1 },
    ],
    [dirt("kTube", 28, 60), tone(3, 0)],
    { release: 0.2, global: POLY },
  ),
];
