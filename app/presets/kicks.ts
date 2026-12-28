import { SOURCES } from "#synth/patch.ts";

import {
  BIG_KICK,
  CLEAN_BASS,
  CRUNCH_BASS,
  DUSTY_KICK,
  LONG_KICK,
  PSY_KICK,
  RUBBER_FAT,
  RUBBER_SNAP,
  SMALL_KICK,
  THICK_KICK,
} from "./bounce-waves.ts";
import { BLAST_LOOP, LOW_MACHINE_LOOP } from "./engine-waves.ts";
import { dirt, type Effect, MONO, moving, room, squash } from "./moving.ts";
import { type Recipe, riff, stepsOf } from "./recipe.ts";
import { scene, type Take } from "./takes.ts";

import type { Wave } from "./waves.ts";

const { env, macro, modWheel, velocity } = SOURCES;

const SIXTEENTHS = { kParamRate: stepsOf(1 / 16), kParamGate: 100 };

type More = Partial<Omit<Recipe, "name" | "tags">> & { release?: number };

/** One key, one hit. It is as recorded on C3, and lower keys are deeper and longer. */
const kick = (
  name: string,
  tags: string[],
  volume: number,
  waves: (Wave | Take)[],
  effects: Effect[],
  more: More = {},
): Recipe =>
  scene({
    name,
    tags: ["Kick", "Drums", ...tags],
    volume,
    global: MONO,
    release: 0.6,
    size: -12,
    takes: waves.map((wave) =>
      "wave" in wave ? { pitch: 12, ...wave } : { wave, pitch: 12, volume: 0.9 },
    ),
    effects: [...effects, room(0, 35, "kPlate")],
    macros: ["Bigger", "Room"],
    ...more,
    modulations: [
      [velocity, "Oscillator 0", "kParamVolume", 8],
      [macro + 1, `FXReverb ${effects.length}`, "kParamWet", 40],
      ...(more.modulations ?? []),
    ],
  });

/** Computed from the kicks of real drum machines and tracks: see bounce-waves.ts */
export const KICKS: Recipe[] = [
  kick("Thick Kick", ["Punch"], 0.65, [THICK_KICK], [dirt("kSoftSat", 15, 50)]),
  kick("Big Room Kick", ["Punch", "House"], 0.69, [BIG_KICK], [dirt("kTube", 20, 50)]),
  kick("Long Boom Kick", ["808", "Deep"], 0.72, [LONG_KICK], [dirt("kSoftSat", 12, 40)]),
  kick("Little Knock Kick", ["Dry", "Short"], 0.72, [SMALL_KICK], [dirt("kTube", 12, 40)]),
  kick(
    "Dusty Tape Kick",
    ["Lo-fi"],
    0.73,
    [DUSTY_KICK],
    [dirt("kTapeSat", 30, 70), dirt("kDownsample", 12, 25)],
  ),
  kick("Laser Beam Kick", ["Psytrance"], 0.67, [PSY_KICK], [dirt("kSoftSat", 15, 50)]),
  kick(
    "Rubber Room Kick",
    ["Bouncy"],
    0.61,
    [THICK_KICK, { wave: RUBBER_FAT, volume: 0.7, pitch: 12 }, { wave: RUBBER_SNAP, volume: 0.35 }],
    [dirt("kTube", 25, 50)],
  ),
  kick(
    "Reactor Door Kick",
    ["Industrial", "Cinematic"],
    0.6,
    [
      BIG_KICK,
      { wave: BLAST_LOOP, volume: 0.45, pitch: 0 },
      { wave: LOW_MACHINE_LOOP, volume: 0.5, pitch: 0 },
    ],
    [dirt("kDiode1", 40, 70), squash(35)],
    {
      settings: {
        "Env 0": { kParamAttack: 0.0005, kParamDecay: 0.9, kParamSustain: 0, kParamRelease: 0.6 },
      },
      modulations: [[modWheel, "FXDistortion 0", "kParamDrive", 50]],
    },
  ),
  moving({
    name: "Hardstyle Demolition",
    tags: ["Kick", "Drums", "Hardstyle", "Distorted", "Bass"],
    volume: 0.58,
    global: MONO,
    layers: [{ wave: CRUNCH_BASS, seconds: 0.5 }],
    decay: 0.65,
    release: 0.12,
    drop: [48, 0.09],
    settings: {
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "Env 1": { kParamAttack: 0.0005, kParamDecay: 0.02, kParamSustain: 0 },
    },
    effects: [
      dirt("kOverdrive", 70),
      ["FXEQ", { kParamFreq1: 90, kParamGain1: 4, kParamFreq2: 1800, kParamGain2: 6 }],
      dirt("kHardClip", 55),
      room(8, 25, "kPlate"),
    ],
    modulations: [
      [env + 1, "Oscillator 3", "kParamVolume", 45],
      [macro, "Env 0", "kParamDecay", 15],
      [macro + 1, "FXReverb 3", "kParamWet", 40],
      [modWheel, "FXDistortion 0", "kParamDrive", 30],
    ],
    macros: ["Longer", "Warehouse"],
  }),
  moving({
    name: "Candy 808",
    tags: ["Kick", "808", "Bass", "Glide"],
    volume: 0.58,
    layers: [{ wave: CLEAN_BASS, seconds: 0.5, volume: 0.9 }],
    decay: 2.6,
    release: 0.2,
    drop: [30, 0.07],
    effects: [dirt("kTube", 45, 70), dirt("kSoftSat", 20, 60)],
    modulations: [
      [macro, "FXDistortion 0", "kParamDrive", 50],
      [macro + 1, "Env 3", "kParamDecay", 12],
      [modWheel, "FXDistortion 0", "kParamDrive", 40],
    ],
    macros: ["Blown speaker", "Longer dive"],
  }),
  kick(
    "Four on the Floor",
    ["Arp", "Hold one key", "House"],
    0.63,
    [BIG_KICK],
    [dirt("kTube", 20, 50)],
    {
      settings: { "ArpClip 0": SIXTEENTHS },
      release: 0.3,
      pattern: riff("0! . . . 0! . . . 0! . . . 0! . . ."),
      variations: [
        riff("0! . . . 0! . . 0? 0! . . . 0! . 0 ."),
        riff("0! . . 0 . . 0! . . . 0! . 0! . . 0?"),
        riff("0! . . . 0! . . . 0! . 0! . 0! 0 0x2 0x3"),
      ],
    },
  ),
  kick(
    "Kick Drum Avalanche",
    ["Arp", "Hold one key", "Fill", "Glitch"],
    0.58,
    [THICK_KICK, { wave: DUSTY_KICK, volume: 0.4, pitch: 12 }],
    [dirt("kDiode1", 30, 60)],
    {
      settings: { "ArpClip 0": SIXTEENTHS },
      release: 0.1,
      pattern: riff("0! . . 0 . 0! . . 0! . 0x3 . 0! 5 7 12"),
      variations: [
        riff("0!x2 0! . 0 0!x3 . 0 . 0! . 12x4 . 7x3 5x3 3x4 0x6"),
        riff("0! . 12x3 . 0! . . 0 0!x2 . 0 . 24x6 12x4 7x3 0x2"),
        riff("0! 0 0 0 0! 0 0 0 0!x2 0x2 0x2 0x2 0!x3 0x3 0x4 0x6"),
      ],
    },
  ),
];
