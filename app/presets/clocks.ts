import { SOURCES } from "#synth/patch.ts";

import { BIG_KICK } from "./bounce-waves.ts";
import {
  ALARM,
  CHIME,
  CLOCK_SHOP,
  COUNTDOWN,
  CUCKOO,
  DEEP_TOCK,
  DIGITAL_ALARM,
  FLIP,
  GEARS,
  GRANDFATHER,
  MANTEL_CLOCK,
  POCKET_WATCH,
  RATCHETING,
  REWIND,
  SAND,
  STRIKE,
  TICK,
  TIME_SLOWS,
  TOCK,
  TOWER_BELL,
  WATCH_TICK,
  WINDING,
} from "./clock-waves.ts";
import { dirt, type Effect, room, squash } from "./moving.ts";
import { tone } from "./phat.ts";
import {
  bars,
  HOLLOW,
  keys,
  type Recipe,
  riff,
  SAW,
  stepsOf,
  TO_FILTER,
  TRIANGLE,
  type Values,
  VOCAL,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { join } from "./styles.ts";
import { type Scene, scene, type Take } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const MONO = { kParamMonoToggle: true };
const HIT = { ...MONO, kParamLegato: false, kParamPortamentoTime: 0 };
const POLY = { kParamPolyCount: 8 };

type More = Partial<Omit<Scene, "name" | "tags" | "volume" | "takes" | "effects">>;

const clock = (
  name: string,
  tags: string[],
  volume: number,
  takes: Take[],
  effects: Effect[] = [],
  { modulations = [], ...more }: More = {},
): Recipe =>
  scene({
    name,
    tags: ["Clocks", ...tags],
    volume,
    global: MONO,
    release: 0.12,
    size: -12,
    takes,
    effects: [...effects, room(0, 45)],
    macros: ["Larger", "Hall"],
    ...more,
    modulations: [[macro + 1, `FXReverb ${effects.length}`, "kParamWet", 45], ...modulations],
  });

const layer = (
  id: number,
  shape: number,
  volume: number,
  octave: number,
  more: Values = {},
): Recipe["settings"] => ({
  [`Oscillator ${id}`]: {
    kParamEnable: true,
    kParamVolume: volume,
    kParamOctave: octave,
    ...more,
  },
  [`WTOsc ${id}`]: { kParamTablePos: shape },
  [`RoutingSlot ${id}`]: { kParamRoutingDest: TO_FILTER },
});
const filter = (type: string, cutoff: number, resonance: number, drive = 20) => ({
  "VoiceFilter 0": {
    kParamEnable: true,
    kParamType: type,
    kParamFreq: cutoff,
    kParamReso: resonance,
    kParamDrive: drive,
  },
});
const arp = (length: number, gate: number) => ({
  "ArpClip 0": { kParamRate: stepsOf(length), kParamGate: gate },
});
const by = (source: number, id: number, amount: number): [number, string, string, number] => [
  source,
  `Oscillator ${id}`,
  "kParamVolume",
  amount,
];

export const CLOCKS: Recipe[] = [
  clock("Grandfather Clock", ["Tick", "Loop", "Deep"], 0.96, [{ wave: GRANDFATHER }], [tone(3, 0)]),
  clock("Mantel Clock", ["Tick", "Loop"], 1.0, [{ wave: MANTEL_CLOCK }]),
  clock("Pocket Watch", ["Tick", "Loop", "Small"], 1.0, [{ wave: POCKET_WATCH }]),
  clock(
    "Tick, Tock",
    ["Tick", "Percussion", "Short"],
    1.0,
    [
      { wave: TICK, volume: 0, wild: 0.6 },
      { wave: TOCK, volume: 0, wild: 0.6 },
    ],
    [],
    {
      release: 0.3,
      global: HIT,
      modulations: [by(alternate1, 0, 90), by(alternate2, 1, 90)],
    },
  ),
  clock("Wind It Up", ["Winding", "Ratchet"], 0.98, [{ wave: WINDING }]),
  clock("Ratchet Wheel", ["Ratchet", "Loop"], 0.96, [{ wave: RATCHETING }], [], {
    modulations: [[modWheel, "LFO 0", "kParamRate", 12]],
  }),
  clock("Wake Up!", ["Alarm", "Bell", "Loop"], 0.9, [{ wave: ALARM }], [squash(25)]),
  clock("Snooze Button Enemy", ["Alarm", "Digital", "Loop"], 0.79, [{ wave: DIGITAL_ALARM }]),
  clock("Cuckoo Clock", ["Cuckoo", "Cute"], 0.81, [{ wave: CUCKOO }], [], { release: 0.4 }),
  clock("Clock Shop", ["Tick", "Loop", "Texture"], 0.94, [{ wave: CLOCK_SHOP }]),
  clock(
    "Inside the Clockwork",
    ["Gears", "Loop", "Texture"],
    0.88,
    [{ wave: GEARS }],
    [tone(3, 0)],
  ),
  clock("Hourglass", ["Sand", "Loop", "Soft"], 1.0, [{ wave: SAND, volume: 0.8 }], [], {
    release: 0.2,
    settings: { "Env 0": { kParamAttack: 0.06, kParamRelease: 0.2 } },
  }),
  clock("Departure Board", ["Flip clock", "Short"], 1.0, [{ wave: FLIP, wild: 2 }], [], {
    release: 0.3,
    global: POLY,
  }),
  clock(
    "Midnight Strike",
    ["Strike", "Gong", "Deep"],
    0.64,
    [
      { wave: STRIKE, volume: 0.9 },
      { wave: DEEP_TOCK, volume: 0.35 },
    ],
    [tone(3, 0)],
    { release: 1.4, global: POLY },
  ),
  clock("Bell Tower", ["Bell", "Deep", "Huge"], 0.72, [{ wave: TOWER_BELL }], [tone(3, 0)], {
    release: 1.4,
    global: POLY,
  }),
  clock(
    "Chime Rods",
    ["Chime", "Bell", "Keys"],
    0.59,
    [{ wave: CHIME, volume: 0.85 }],
    [tone(3, 0)],
    { release: 0.9, global: POLY, modulations: [by(velocity, 0, 12)] },
  ),
  clock(
    "Quarter Past, Half Past",
    ["Chime", "Melody", "Arp", "Hold one key"],
    0.84,
    [
      { wave: CHIME, volume: 0.7 },
      { wave: STRIKE, volume: 0.45 },
    ],
    [tone(3, 0), squash(20)],
    {
      release: 1.2,
      global: POLY,
      settings: arp(1 / 4, 100),
      pattern: riff("4! 2 0 -5! _ _ . ."),
      variations: [
        riff("0! 4 2 -5! _ . 0! 2 4 0! _ _ . ."),
        riff("4! 0 2 -5! _ . -5! 2 4 0! _ . 4! 2 0 -5! _ _ . ."),
        riff("0! 4 2 -5! _ . 0! 2 4 0! _ . 4! 0 2 -5! _ . -5! 2 4 0! _ _ . -12! _ _ -12! _ _"),
      ],
    },
  ),
  clock("Time Slows Down", ["Tick", "Effect", "Long"], 0.93, [{ wave: TIME_SLOWS }], [tone(3, 0)]),
  clock("Rewind the Day", ["Reverse", "Effect", "Long"], 0.87, [{ wave: REWIND }], [squash(25)]),
  clock(
    "Three, Two, One",
    ["Countdown", "Bomb", "Effect", "Long"],
    0.65,
    [{ wave: COUNTDOWN }],
    [dirt("kSoftSat", 20, 50)],
    { release: 0.3 },
  ),
  clock(
    "Tick Tock Beat",
    ["Tick", "Beat", "Arp", "Hold one key"],
    0.58,
    [
      { wave: TICK, volume: 0, pitch: 0 },
      { wave: TOCK, volume: 0, pitch: 0 },
      { wave: BIG_KICK, volume: 0, pitch: 12 },
    ],
    [dirt("kTube", 25, 50), squash(35), tone(3, 0)],
    {
      release: 0.08,
      global: HIT,
      settings: arp(1 / 16, 100),
      modulations: [
        by(alternate1, 0, 85),
        by(alternate2, 1, 85),
        [velocity, "Oscillator 2", "kParamVolume", 95, velocity],
      ],
      pattern: riff("0! 5? 0? 5? 7 5? 0? 0?x2 0! 5? 0! 5? 7 5? 12?x3 5?"),
      variations: [
        riff("0! . 12?x3 0? 7 . 0! 0?x4 . 0! 5? . 7 0? 12?x2 12?x4"),
        riff("0! 0? 7? 0? 0! 0? 7? 12?x3 0! 0? 7? 0? 0! 5?x2 7?x4 12?x6"),
      ],
    },
  ),
  clock(
    "Cuckoo Malfunction",
    ["Cuckoo", "Glitch", "Arp", "Hold one key"],
    0.75,
    [
      { wave: CUCKOO, volume: 0.8 },
      { wave: RATCHETING, volume: 0.3 },
    ],
    [dirt("kSoftSat", 30, 60), squash(35)],
    {
      release: 0.04,
      global: HIT,
      settings: arp(1 / 16, 95),
      modulations: [by(random1, 1, 40)],
      pattern: riff("0! _ _ _ 0x3 0x4 _ . 5! _ _ . 7x6 3x3 0! _"),
      variations: [
        riff("0!x8 _ _ . 3!x6 _ . 0! _ _ _ _ _ 12x4 7x3"),
        riff("0! _ _ 12 _ _ 7 _ _ 0x4 0x6 0x8 -5! _ _ _"),
      ],
    },
  ),
  clock(
    "Clockwork Music Box",
    ["Chime", "Gears", "Arp", "Hold a chord"],
    0.72,
    [
      { wave: CHIME, volume: 0.75, pitch: 12 },
      { wave: WATCH_TICK, volume: 0.55 },
    ],
    [tone(4, -1), squash(20)],
    {
      release: 0.35,
      global: { kParamPolyCount: 12 },
      settings: join(arp(1 / 16, 100), layer(2, TRIANGLE, 0.45, 0)),
      pattern: keys("0! 2 1 3 2 4 . 3 1! 3 2 4 5 . 3 2"),
      variations: [
        keys("4! 3 2 1 0 . 2 3x2 5! 4 3 2 1 . 0 1"),
        keys("0! . 3 0 . 4 0 . 5! . 2 4 . 1 3x3 ."),
      ],
    },
  ),
  clock(
    "Doomsday Bass",
    ["Bass", "Tick", "Dark"],
    0.57,
    [{ wave: MANTEL_CLOCK, volume: 0.45, pitch: 12 }],
    [dirt("kDiode1", 45, 70), squash(40), tone(4, 0)],
    {
      release: 0.06,
      settings: join(
        layer(1, SAW, 0.75, -1, { kParamUnison: 3, kParamDetune: 0.09 }),
        layer(2, HOLLOW, 0.55, -1),
        filter("LadderMg", 0.36, 30, 60),
        {
          "Oscillator 4": { kParamEnable: true, kParamVolume: 0.85, kParamOctave: -1 },
          "LFO 5": { kParamRate: bars(1 / 4) },
        },
      ),
      curves: { 5: line([0, 1], [0.35, 0.25], [1, 0]) },
      modulations: [
        [lfo + 5, "VoiceFilter 0", "kParamFreq", 35],
        [modWheel, "VoiceFilter 0", "kParamFreq", 35],
      ],
    },
  ),
  clock(
    "Pendulum",
    ["Bass", "Swing", "Hypnotic"],
    0.56,
    [{ wave: GRANDFATHER, volume: 0.5, pitch: 12 }],
    [dirt("kTapeSat", 30, 60), squash(30), tone(4, 0)],
    {
      release: 0.1,
      settings: join(
        layer(1, SAW, 0.7, -1, { kParamUnison: 2, kParamDetune: 0.06 }),
        layer(2, TRIANGLE, 0.7, -1),
        filter("MgL24", 0.4, 35, 40),
        {
          "Oscillator 4": { kParamEnable: true, kParamVolume: 0.8, kParamOctave: -1 },
          "LFO 5": { kParamRate: bars(1) },
        },
      ),
      curves: {
        5: line(
          [0, 0.5],
          [0.12, 0.85],
          [0.25, 1],
          [0.38, 0.85],
          [0.62, 0.15],
          [0.75, 0],
          [0.88, 0.15],
          [1, 0.5],
        ),
      },
      modulations: [
        [lfo + 5, "VoiceFilter 0", "kParamFreq", 22],
        [lfo + 5, "Oscillator 1", "kParamPan", 70],
        [env, "Oscillator 1", "kParamPan", -35],
      ],
    },
  ),
  clock(
    "Eternity",
    ["Pad", "Slow", "Huge"],
    0.53,
    [{ wave: SAND, volume: 0.12 }],
    [dirt("kSoftSat", 20, 50), ["FXChorus", { kParamWet: 35 }], tone(3, 0)],
    {
      release: 0.5,
      global: POLY,
      settings: join(
        layer(1, SAW, 0.65, 0, { kParamUnison: 7, kParamDetune: 0.15 }),
        layer(2, VOCAL, 0.55, -1, { kParamUnison: 4, kParamDetune: 0.1 }),
        filter("MgL24", 0.42, 15),
        {
          "Oscillator 4": { kParamEnable: true, kParamVolume: 0.4, kParamOctave: -1 },
          "Env 0": { kParamAttack: 0.4, kParamRelease: 0.5 },
          "LFO 5": { kParamBeatSync: false, kParamRate: 0.08 },
        },
      ),
      modulations: [
        [lfo + 5, "VoiceFilter 0", "kParamFreq", 28],
        [modWheel, "VoiceFilter 0", "kParamFreq", 30],
      ],
    },
  ),
  clock(
    "Time Machine Ignition",
    ["Effect", "Riser", "Sci-fi", "Long"],
    0.59,
    [
      { wave: GEARS, volume: 0.6 },
      { wave: ALARM, volume: 0 },
    ],
    [dirt("kTube", 35, 60), squash(45), tone(4, 0)],
    {
      release: 0.3,
      settings: join(
        layer(2, SAW, 0.6, -1, { kParamUnison: 6, kParamDetune: 0.16 }),
        filter("LadderMg", 0.25, 25, 50),
        {
          "Oscillator 4": { kParamEnable: true, kParamVolume: 0.7, kParamOctave: -1 },
          "LFO 5": { kParamBeatSync: false, kParamRate: 0.16, kParamMode: "Envelope" },
        },
      ),
      curves: { 5: line([0, 0], [0.5, 0.25], [1, 1]) },
      modulations: [
        [lfo + 5, "LFO 0", "kParamRate", 32],
        [lfo + 5, "Oscillator 0", "kParamCoarsePit", 12 * SEMITONE],
        [lfo + 5, "Oscillator 2", "kParamCoarsePit", 24 * SEMITONE],
        [lfo + 5, "VoiceFilter 0", "kParamFreq", 60],
        [lfo + 5, "Oscillator 1", "kParamVolume", 45],
      ],
    },
  ),
  clock(
    "Five to Midnight",
    ["Drone", "Tension", "Tick", "Cinematic"],
    0.58,
    [
      { wave: GRANDFATHER, volume: 0.75, pitch: 12 },
      { wave: CLOCK_SHOP, volume: 0.15, pitch: 12 },
    ],
    [dirt("kSoftSat", 25, 50), squash(35), tone(4, -1)],
    {
      release: 0.5,
      settings: join(
        layer(2, HOLLOW, 0.6, -1, { kParamUnison: 6, kParamDetune: 0.18 }),
        filter("LadderMg", 0.36, 20, 45),
        {
          "Oscillator 4": { kParamEnable: true, kParamVolume: 0.7, kParamOctave: -1 },
          "LFO 5": { kParamBeatSync: false, kParamRate: 0.12 },
        },
      ),
      modulations: [
        [lfo + 5, "VoiceFilter 0", "kParamFreq", 25],
        [lfo + 5, "Oscillator 2", "kParamDetune", 20],
        by(modWheel, 1, 60),
      ],
    },
  ),
];
