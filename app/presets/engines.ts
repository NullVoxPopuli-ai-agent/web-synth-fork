import { SOURCES } from "#synth/patch.ts";

import {
  ARCADE_LOOP,
  BLAST_LOOP,
  CAR_FAST_LOOP,
  CAR_SLOW_LOOP,
  CONTROL_ROOM_LOOP,
  DARK_HALL_LOOP,
  DRIVE_LOOP,
  FAN_LOOP,
  FIELD_LOOP,
  LOW_MACHINE_LOOP,
  PULSE_CORE_LOOP,
  ROCKET_LOOP,
  THROB_LOOP,
  TURBINE_LOOP,
  WARP_LOOP,
} from "./engine-waves.ts";
import { dirt, type Effect, GLIDE, plain, room, squash, wide } from "./moving.ts";
import {
  bars,
  DRIVEN,
  hits,
  NEXT_SLOT,
  type Recipe,
  steps,
  THIN_PULSE,
  TO_DIRECT,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { scene, type Take, tune } from "./takes.ts";

import type { Wave } from "./waves.ts";

const { env, lfo, macro, modWheel, velocity } = SOURCES;

/** Too slow to be a beat */
const drift = (rate: number) => ({
  kParamBeatSync: false,
  kParamRate: rate,
  kParamMode: "Free",
});

/** A deep tone that something else makes loud */
const STEP = {
  "Oscillator 4": { kParamEnable: true, kParamVolume: 0, kParamOctave: -1 },
  "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
};

type Part = [wave: Wave, volume: number, pitch?: number];

interface Ship extends Partial<Omit<Recipe, "name" | "tags" | "effects">> {
  parts: Part[];
  effects: Effect[];
  /** In seconds */
  start?: number;
  stop?: number;
  /** A deep tone that stays clean */
  hum?: number;
  /** Oscillator A is a normal one instead of the first machine, so that it plays in tune */
  isPlayable?: boolean;
  /** How many semitones the engine speeds up with the first macro and the mod wheel */
  power?: number;
}

/**
 * Up to three machines at once, each a loop of three seconds that has no start and no end. The pitch
 * is the one of the recordings on C3, so the lower the key, the bigger the ship.
 */
function ship(
  name: string,
  tags: string[],
  volume: number,
  {
    parts,
    effects,
    start = 0.6,
    stop = 1.2,
    hum = 0,
    power = 10,
    isPlayable = false,
    ...more
  }: Ship,
): Recipe {
  const takes: Take[] = parts.map(([wave, loud, pitch = 0]) => ({
    wave,
    volume: loud,
    pitch: 12 + pitch,
  }));

  const recipe = scene({
    name,
    tags: ["Sci-fi", "Engine", ...tags],
    volume,
    release: stop,
    takes,
    size: power,
    macros: ["Throttle", "Far away"],
    ...more,
    global: GLIDE,
    effects: [...effects, room(16, 65)],
    settings: {
      "Env 0": { kParamAttack: start, kParamRelease: stop },
      ...(hum > 0
        ? {
            "Oscillator 4": { kParamEnable: true, kParamVolume: hum, kParamOctave: -1 },
            "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
          }
        : {}),
      ...more.settings,
    },
    modulations: [
      ...tune(modWheel, power, takes),
      [macro + 1, `FXReverb ${effects.length}`, "kParamWet", 50],
      ...(more.modulations ?? []),
    ],
  });

  if (!isPlayable) return recipe;

  const waves = Object.fromEntries(Object.entries(recipe.waves ?? {}).filter(([id]) => id !== "0"));
  // an engine that speeds up, but the note stays
  const own = ["WTOsc 0 kParamTablePos", "Oscillator 0 kParamCoarsePit", "LFO 0 kParamRate"];

  return {
    ...recipe,
    waves,
    modulations: recipe.modulations?.filter((_, i, all) => {
      const [, target, setting] = all.slice(i).find(([, name]) => name !== NEXT_SLOT) ?? [];

      return !own.includes(`${target} ${setting}`);
    }),
  };
}

/** Computed from recordings of machines, fans, cars and sound effects: see engine-waves.ts */
export const ENGINES: Recipe[] = [
  ship("Starship Bridge", ["Drone", "Ambience"], 0.87, {
    parts: [
      [CONTROL_ROOM_LOOP, 0.8],
      [DARK_HALL_LOOP, 0.65, -5],
      [FIELD_LOOP, 0.35, 7],
    ],
    hum: 0.3,
    start: 1.2,
    stop: 2,
    power: 5,
    effects: [["FXChorus", { kParamWet: 30, kParamRate: 0.2 }], wide(10)],
  }),
  ship("Warp Core", ["Drone", "Pulse"], 0.71, {
    parts: [
      [PULSE_CORE_LOOP, 0.8],
      [WARP_LOOP, 0.65],
      [THROB_LOOP, 0.6, -12],
    ],
    hum: 0.45,
    settings: { "LFO 5": { kParamRate: bars(1 / 2), kParamSmooth: 10 } },
    curves: { 5: hits(1, 0.7) },
    effects: [
      ["FXPhaser", { kParamWet: 45, kParamRate: 0.25, kParamFeedback: 60 }],
      squash(35),
      wide(15),
    ],
    modulations: [
      [lfo + 5, "Oscillator 1", "kParamVolume", 30],
      [lfo + 5, "Oscillator 4", "kParamVolume", 35],
    ],
  }),
  ship("Hyperspace Jump", ["Riser", "One shot", "Cinematic"], 0.75, {
    parts: [
      [DRIVE_LOOP, 0.75, -12],
      [TURBINE_LOOP, 0.5, -19],
      [WARP_LOOP, 0.7, -12],
    ],
    hum: 0.4,
    start: 0.3,
    stop: 1.6,
    power: 7,
    settings: {
      "LFO 6": { kParamBeatSync: false, kParamRate: 1 / 5, kParamMode: "Envelope" },
    },
    // four seconds of charging, and then it is gone
    curves: { 6: line([0, 0], [0.45, 0.22], [0.7, 0.55], [0.79, 1], [0.82, 0.1], [1, 0]) },
    effects: [
      ["FXFlanger", { kParamWet: 40, kParamRate: 0.15, kParamFeedback: 55 }],
      dirt("kTube", 30, 50),
      wide(18),
    ],
    modulations: [
      ...tune(lfo + 6, 34, [
        { wave: DRIVE_LOOP, pitch: 0 },
        { wave: TURBINE_LOOP, pitch: -7 },
        { wave: WARP_LOOP, pitch: 0 },
      ]),
      [lfo + 6, "FXReverb 3", "kParamWet", 45],
      [lfo + 6, "FXFlanger 0", "kParamRate", 40],
    ],
  }),
  ship("Idle Space Freighter", ["Rusty", "Drone"], 0.79, {
    parts: [
      [CAR_SLOW_LOOP, 0.8, -5],
      [LOW_MACHINE_LOOP, 0.75, -3],
      [FAN_LOOP, 0.35],
    ],
    hum: 0.35,
    effects: [dirt("kTapeSat", 40, 60), squash(35)],
  }),
  ship("Pod Racer", ["Fast", "Distorted"], 0.69, {
    parts: [
      [CAR_FAST_LOOP, 0.8, 3],
      [TURBINE_LOOP, 0.5, -5],
      [CAR_FAST_LOOP, 0.55, -4],
    ],
    start: 0.15,
    stop: 0.5,
    power: 16,
    effects: [
      dirt("kDiode1", 45, 70),
      ["FXFlanger", { kParamWet: 30, kParamRate: 0.2, kParamFeedback: 40 }],
      squash(40),
    ],
  }),
  ship("Fusion Reactor", ["Drone", "Dark", "Bass"], 0.72, {
    parts: [
      [THROB_LOOP, 0.85, -5],
      [FIELD_LOOP, 0.5, -12],
      [ARCADE_LOOP, 0.3, -12],
    ],
    hum: 0.55,
    settings: { "LFO 5": drift(0.13), "LFO 6": drift(0.31) },
    effects: [
      ["FXPhaser", { kParamWet: 40, kParamRate: 0.09, kParamFeedback: 70 }],
      dirt("kSineShaper", 25, 40),
      wide(12),
    ],
    modulations: [
      [lfo + 5, "Oscillator 1", "kParamVolume", 30],
      [lfo + 6, "FXDistortion 1", "kParamDrive", 35],
    ],
  }),
  ship("Rocket Launch", ["Noise", "Cinematic"], 0.75, {
    parts: [
      [ROCKET_LOOP, 0.85],
      [BLAST_LOOP, 0.7, -5],
      [ROCKET_LOOP, 0.5, -12],
    ],
    hum: 0.3,
    start: 1.6,
    stop: 2.4,
    effects: [dirt("kOverdrive", 40, 60), squash(45), wide(18)],
  }),
  ship("Airlock", ["Noise", "One shot", "Door"], 0.81, {
    parts: [
      [BLAST_LOOP, 1, 5],
      [FAN_LOOP, 0.6, 7],
      [LOW_MACHINE_LOOP, 0.6, -5],
    ],
    settings: {
      "Env 0": { kParamAttack: 0.01, kParamDecay: 2.4, kParamSustain: 0.35, kParamRelease: 0.6 },
      "Env 1": { kParamAttack: 0.0005, kParamDecay: 0.09, kParamSustain: 0 },
      ...STEP,
    },
    effects: [squash(45), dirt("kSoftSat", 30, 50)],
    modulations: [[env + 1, "Oscillator 4", "kParamVolume", 80]],
  }),
  ship("UFO Over the Farm", ["Alien", "Wobble"], 0.82, {
    parts: [
      [ARCADE_LOOP, 0.7],
      [FIELD_LOOP, 0.6, 12],
      [WARP_LOOP, 0.5, 5],
    ],
    settings: { "LFO 5": drift(5.5), "LFO 6": drift(0.4) },
    curves: { 6: line([0, 0], [0.4, 1], [0.6, 0.7], [1, 0]) },
    effects: [
      squash(45),
      ["FXBode", { kParamShift: 12, kParamRange: 40, kParamWet: 45 }],
      ["FXDelay", { kParamWet: 25, kParamFeedback: 50 }],
      wide(18),
    ],
    modulations: [
      ...tune(lfo + 6, 9, [
        { wave: ARCADE_LOOP, pitch: 12 },
        { wave: FIELD_LOOP, pitch: 24 },
        { wave: WARP_LOOP, pitch: 17 },
      ]),
      [lfo + 5, "Oscillator 0", "kParamVolume", -45],
    ],
  }),
  ship("Turbine Hall", ["Metal", "Drone"], 0.84, {
    parts: [
      [TURBINE_LOOP, 0.6, -7],
      [FAN_LOOP, 0.65, -5],
      [DARK_HALL_LOOP, 0.8],
    ],
    start: 2,
    stop: 2.5,
    hum: 0.3,
    effects: [["FXFlanger", { kParamWet: 25, kParamRate: 0.06, kParamFeedback: 60 }], wide(14)],
  }),
  ship("Mech Walking", ["Rhythm", "Heavy", "Hold one key"], 0.73, {
    parts: [
      [LOW_MACHINE_LOOP, 0.6, -7],
      [CAR_SLOW_LOOP, 0.42],
      [BLAST_LOOP, 0],
    ],
    start: 0.02,
    stop: 0.5,
    power: 5,
    settings: {
      "LFO 5": { kParamRate: bars(1), kParamSmooth: 4 },
      "LFO 6": { kParamRate: bars(1), kParamSmooth: 2 },
      ...STEP,
    },
    // the foot comes down on one and three, and the motor lifts it between them
    curves: { 5: hits(1, 0, 1, 0), 6: steps(0, 0.4, 0.8, 0, 0.1, 0.5, 1, 0) },
    effects: [dirt("kDiode2", 30, 50), squash(15)],
    modulations: [
      [lfo + 5, "Oscillator 4", "kParamVolume", 85],
      [lfo + 5, "Oscillator 2", "kParamVolume", 95],
      ...tune(lfo + 6, 7, [
        { wave: LOW_MACHINE_LOOP, pitch: 5 },
        { wave: CAR_SLOW_LOOP, pitch: 12 },
      ]),
    ],
  }),
  ship("Shield Generator", ["Electric", "Pulse"], 0.94, {
    parts: [
      [FIELD_LOOP, 0.8],
      [PULSE_CORE_LOOP, 0.6, 7],
      [DRIVE_LOOP, 0.4, 12],
    ],
    settings: { "LFO 5": { kParamRate: bars(1 / 16), kParamMode: "Free" } },
    curves: { 5: hits(1, 0.5) },
    effects: [
      ["FXBode", { kParamShift: 5, kParamRange: 40, kParamWet: 50 }],
      dirt("kZeroSquare", 12, 30),
      wide(15),
    ],
    modulations: [[lfo + 5, "Oscillator 0", "kParamVolume", -40]],
  }),
  ship("Dying Spaceship", ["Broken", "Glitch", "Dark"], 0.67, {
    parts: [
      [CAR_SLOW_LOOP, 0.8],
      [CONTROL_ROOM_LOOP, 0.6, -7],
      [ARCADE_LOOP, 0.4, -5],
    ],
    settings: {
      "LFO 5": { kParamRate: bars(2) },
      "LFO 6": { kParamRate: bars(1) },
    },
    curves: {
      5: line([0, 0.9], [0.3, 0.5], [0.34, 1], [0.6, 0.2], [0.66, 0.8], [0.9, 0], [1, 0.9]),
      6: steps(1, 1, 0, 1, 1, 1, 0.2, 0, 1, 0, 1, 1, 0, 0, 1, 0.3),
    },
    effects: [
      dirt("kDownsample", 20, 45),
      dirt("kOverdrive", 35, 60),
      ["FXDelay", { kParamWet: 18, kParamFeedback: 45 }],
    ],
    modulations: [
      ...tune(lfo + 5, 14, [
        { wave: CAR_SLOW_LOOP, pitch: 12 },
        { wave: CONTROL_ROOM_LOOP, pitch: 5 },
        { wave: ARCADE_LOOP, pitch: 7 },
      ]),
      [lfo + 6, "Oscillator 0", "kParamVolume", -60],
      [lfo + 6, "Oscillator 2", "kParamVolume", 40],
    ],
  }),
  ship("Black Hole Drive", ["Dark", "Drone", "Bass"], 0.64, {
    parts: [
      [DARK_HALL_LOOP, 0.85, -12],
      [DRIVE_LOOP, 0.75, -12],
      [ROCKET_LOOP, 0.3, -17],
    ],
    hum: 0.6,
    start: 1.5,
    stop: 3,
    power: -12,
    effects: [
      ["FXPhaser", { kParamWet: 55, kParamRate: 0.05, kParamFeedback: 75 }],
      dirt("kTapeSat", 45, 60),
      room(35, 90, "kAbyss"),
    ],
    macros: ["Event horizon", "Far away"],
  }),
  // a machine and a synth: these stay in tune
  ship("Engine Room Bass", ["Bass", "Playable"], 0.62, {
    isPlayable: true,
    parts: [
      [CAR_SLOW_LOOP, 0],
      [CAR_SLOW_LOOP, 0.6],
      [THROB_LOOP, 0.5],
    ],
    start: 0.005,
    stop: 0.12,
    settings: {
      ...plain(0, DRIVEN, 0.7, { kParamOctave: -1, kParamUnison: 2, kParamDetune: 0.05 }),
      "LFO 0": { kParamRate: bars(1 / 8) },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderMg",
        kParamFreq: 0.35,
        kParamReso: 25,
        kParamDrive: 40,
      },
      "RoutingSlot 0": { kParamRoutingDest: "kRoutingDestFilter" },
    },
    curves: { 0: hits(1, 0.6) },
    hum: 0.6,
    effects: [dirt("kTube", 35, 60), squash(40)],
    modulations: [
      [lfo, "VoiceFilter 0", "kParamFreq", 25],
      [velocity, "VoiceFilter 0", "kParamFreq", 15],
    ],
  }),
  ship("Lightspeed Lead", ["Lead", "Playable", "Bright"], 0.75, {
    isPlayable: true,
    parts: [
      [TURBINE_LOOP, 0],
      [WARP_LOOP, 0.4],
      [TURBINE_LOOP, 0.2],
    ],
    start: 0.01,
    stop: 0.3,
    settings: {
      ...plain(0, THIN_PULSE, 0.65, { kParamUnison: 5, kParamDetune: 0.12 }),
      "LFO 0": { ...drift(5.5), kParamMode: "Retrig", kParamDelay: 0.3, kParamRise: 0.4 },
    },
    effects: [
      dirt("kSoftSat", 20, 50),
      ["FXFlanger", { kParamWet: 25, kParamRate: 0.1, kParamFeedback: 45 }],
      ["FXDelay", { kParamWet: 25, kParamFeedback: 45 }],
    ],
    modulations: [[lfo, "Oscillator 0", "kParamFine", 10]],
  }),
];
