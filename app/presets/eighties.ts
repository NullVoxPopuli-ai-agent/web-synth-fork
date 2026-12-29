import { SOURCES } from "#synth/patch.ts";

import {
  BIG_SNARE,
  CLAP,
  FAST_FORWARD,
  FIELD_BUZZ,
  HEXAGON,
  ORCHESTRA,
  PLAY_BUTTON,
  REWIND,
  SNOW,
  TAPE_CHEW,
} from "./eighties-waves.ts";
import { dirt, type Effect, type Modulations, room, squash } from "./moving.ts";
import { STACCATO, tone } from "./phat.ts";
import {
  HOLLOW,
  PULSE,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  steps,
  THIN_PULSE,
  TO_DIRECT,
  TO_FILTER,
  TRIANGLE,
  type Values,
  VOCAL,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { arp, scenes, style } from "./styles.ts";
import { SEMITONE } from "./vocals.ts";

import type { Curve } from "#synth/curve.ts";

const { env, fixed, lfo, macro, modWheel, note, random1, velocity } = SOURCES;

type Settings = NonNullable<Recipe["settings"]>;

const free = (rate: number) => ({ kParamBeatSync: false, kParamRate: rate });
const CHORUS: Effect = ["FXChorus", { kParamWet: 40 }];
const ROOMY = ["Open", "Dirt", "Room"];
const LEAD = { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.07 };
const more = (slot: number): Modulations[number] => [
  macro + 2,
  `FXReverb ${slot}`,
  "kParamWet",
  40,
];

const vhs = style("VHS", 100);
const deck = scenes("VHS", "Slower deck", -12);

const UNEVEN: Curve = {
  xs: [0, 0.09, 0.2, 0.31, 0.38, 0.52, 0.61, 0.73, 0.84, 1],
  ys: [0.5, 0.8, 0.35, 0.65, 0.2, 0.9, 0.45, 0.7, 0.1, 0.5],
  bends: Array.from({ length: 9 }, () => 0.5),
};
const WORN: Settings = {
  "LFO 7": { ...free(0.42), kParamMode: "Free", kParamSmooth: 10 },
  "LFO 8": { ...free(1.9), kParamMode: "Free", kParamSmooth: 5 },
};
const WORN_CURVES = { 7: UNEVEN, 8: UNEVEN };
const worn = (cents: number, voices = 3): Modulations =>
  Array.from({ length: voices }, (_, id): Modulations => [
    [lfo + 7, `Oscillator ${id}`, "kParamFine", cents],
    [lfo + 8, `Oscillator ${id}`, "kParamFine", cents * 0.35],
    [macro + 2, `Oscillator ${id}`, "kParamFine", cents * 1.6, lfo + 8],
  ]).flat();
const cassette = (low: number, high: number): Effect => [
  "FXEQ",
  {
    kParamFreq1: 110,
    kParamGain1: low,
    kParamType2: "0",
    kParamFreq2: 4200,
    kParamGain2: high,
    kParamReso2: 25,
  },
];
const TAPED = ["Open", "Generations", "Broken deck"];

export const VHS: Recipe[] = [
  vhs("Third Generation Copy", ["Pad", "Lo-fi", "Warm", "Wobbly"], 0.52, {
    voices: [
      [SAW, 0.75, 0, 4, 0.1],
      [PULSE, 0.65, -1, 3, 0.08],
      [TRIANGLE, 0.5, 0],
    ],
    isPoly: true,
    sub: 0.4,
    type: "MgL24",
    filter: [0.46, 12, 35],
    shape: [0.06, 1, 0.9, 0.25],
    noise: { amount: 7, type: "Pink", isHeld: true },
    settings: WORN,
    curves: WORN_CURVES,
    effects: [dirt("kTapeSat", 50, 80), CHORUS, squash(40), cassette(3, -5)],
    modulations: worn(16),
    macros: TAPED,
  }),
  vhs("Home Movie Piano", ["Keys", "Electric piano", "Wobbly", "Lo-fi"], 0.5, {
    voices: [
      [SINE, 0.9, 0, 2, 0.04],
      [SINE, 0, 1],
      [TRIANGLE, 0.6, -1],
    ],
    warps: [["kFM_OSC", 0.03]],
    isPoly: true,
    sub: 0.25,
    filter: [0.62, 5, 35],
    pluck: [8, 0.25],
    shape: [0.0005, 1.6, 0.2, 0.2],
    noise: { amount: 5, type: "Pink", isHeld: true },
    settings: WORN,
    curves: WORN_CURVES,
    effects: [dirt("kTapeSat", 50, 80), squash(45), cassette(3, -4)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 20],
      [velocity, "WTOsc 0", "kParamWarp", 10],
      ...worn(20),
    ],
    macros: TAPED,
  }),
  vhs("Late Night Creature Feature", ["Lead", "Theremin", "Spooky", "Mono"], 0.65, {
    voices: [
      [TRIANGLE, 0.85, 0],
      [HOLLOW, 0.55, 0, 2, 0.06],
      [SINE, 0.6, -1],
    ],
    global: { ...LEAD, kParamPortamentoTime: 0.22 },
    filter: [0.66, 15, 45],
    shape: [0.03, 1, 0.95, 0.15],
    noise: { amount: 8, type: "Pink", isHeld: true },
    settings: { ...WORN, "LFO 1": { ...free(6.2), kParamDelay: 0.1, kParamRise: 0.2 } },
    curves: WORN_CURVES,
    effects: [dirt("kTapeSat", 55, 80), squash(35), cassette(4, -4), room(8, 50)],
    modulations: [
      ...[0, 1, 2].map((id): Modulations[number] => [
        lfo + 1,
        `Oscillator ${id}`,
        "kParamCoarsePit",
        0.8 * SEMITONE,
      ]),
      ...worn(14),
    ],
    macros: TAPED,
  }),
  vhs("Public Access Theme", ["Arp", "Cheesy", "Melody"], 0.6, {
    voices: [
      [SQUARE, 0.7, 0, 2, 0.05],
      [SAW, 0.6, -1, 2, 0.06],
      [SINE, 0.5, 1],
    ],
    sub: 0.5,
    filter: [0.5, 15, 35],
    pluck: [26, 0.15],
    shape: [0.0005, 0.35, 0.3, 0.06],
    noise: { amount: 5, type: "Pink", isHeld: true },
    settings: WORN,
    curves: WORN_CURVES,
    effects: [dirt("kTapeSat", 50, 80), CHORUS, squash(45), cassette(3, -4)],
    modulations: worn(18),
    macros: TAPED,
    riffs: [
      "0! _ 4 7 12! _ 11 7 9! _ 5 9 7! 5 4 2",
      "0! 4 7 4 -3! 0 4 0 -7! -3 0 5 -5! -1 2 7",
      "12! _ 7 _ 9 7 4 _ 5! _ 9 _ 7 _ 2 _",
    ],
  }),
  vhs("Exercise Tape Bass", ["Bass", "Slap", "Lo-fi", "Mono"], 0.56, {
    voices: [
      [SINE, 0.9, -1],
      [SINE, 0, 0],
      [SQUARE, 0.45, -1],
    ],
    warps: [["kFM_OSC", 0.08]],
    global: STACCATO,
    sub: 0.75,
    filter: [0.6, 8, 45],
    pluck: [16, 0.09],
    shape: [0.0005, 0.6, 0.5, 0.05],
    settings: WORN,
    curves: WORN_CURVES,
    effects: [dirt("kTapeSat", 55, 85), squash(45), cassette(4, -3)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 45],
      [velocity, "WTOsc 0", "kParamWarp", 12],
      ...worn(10),
    ],
    macros: TAPED,
  }),
  vhs("Local Weather Keys", ["Keys", "Soft", "Smooth", "Lo-fi"], 0.55, {
    voices: [
      [TRIANGLE, 0.8, 0, 2, 0.05],
      [SINE, 0.5, 1],
      [HOLLOW, 0.5, -1, 2, 0.05],
    ],
    isPoly: true,
    sub: 0.3,
    filter: [0.62, 8, 30],
    pluck: [16, 0.35],
    shape: [0.001, 1.2, 0.45, 0.25],
    noise: { amount: 5, type: "Pink", isHeld: true },
    settings: WORN,
    curves: WORN_CURVES,
    effects: [dirt("kTapeSat", 45, 75), CHORUS, squash(35), cassette(3, -4), room(6, 40)],
    modulations: worn(13),
    macros: TAPED,
  }),
  vhs("Feature Presentation", ["Chords", "Logo", "Huge", "Rising"], 0.51, {
    voices: [
      [SAW, 0.8, 0, 7, 0.16],
      [SAW, 0.75, -1, 5, 0.12],
      [PULSE, 0.45, 1, 3, 0.1],
    ],
    isPoly: true,
    sub: 0.6,
    type: "MgL24",
    filter: [0.22, 20, 45],
    pluck: [60, 3],
    shape: [0.15, 2, 0.95, 0.3],
    settings: {
      ...WORN,
      "Env 1": { kParamAttack: 2.4, kParamDecay: 3, kParamSustain: 0.8 },
      "Env 2": { kParamAttack: 0, kParamDecay: 2.2, kParamSustain: 0 },
    },
    curves: WORN_CURVES,
    effects: [dirt("kTapeSat", 50, 80), CHORUS, squash(50), cassette(4, -2), room(10, 65)],
    modulations: [
      [env + 2, "Oscillator 0", "kParamCoarsePit", -12 * SEMITONE],
      [env + 2, "Oscillator 1", "kParamCoarsePit", -7 * SEMITONE],
      [env + 2, "Oscillator 2", "kParamCoarsePit", 9 * SEMITONE],
      ...worn(10),
    ],
    macros: TAPED,
  }),
  vhs("Haunted Camcorder", ["Texture", "Dark", "Dissonant", "Wobbly"], 0.52, {
    voices: [
      [HOLLOW, 0.75, -1, 4, 0.18],
      [VOCAL, 0.55, 0, 3, 0.16],
      [SINE, 0.45, 1],
    ],
    tune: [0, 0, 1],
    isPoly: true,
    sub: 0.6,
    type: "MgL24",
    filter: [0.42, 30, 50],
    wobble: { rate: 0.23, curve: UNEVEN, amount: 30, isFree: true },
    shape: [0.2, 1, 0.95, 0.3],
    noise: { amount: 16, type: "Brown", isHeld: true },
    settings: WORN,
    curves: WORN_CURVES,
    effects: [
      dirt("kTapeSat", 60, 85),
      ["FXBode", { kParamWet: 25 }],
      squash(45),
      cassette(4, -4),
      room(12, 65),
    ],
    modulations: worn(38),
    macros: TAPED,
  }),
  vhs("Paused on the Good Part", ["Chords", "Frozen", "Buzzing", "Glitch"], 0.42, {
    voices: [
      [SAW, 0.75, 0, 5, 0.12],
      [SQUARE, 0.6, -1, 3, 0.08],
      [PULSE, 0.4, 0],
    ],
    isPoly: true,
    sub: 0.45,
    filter: [0.54, 18, 45],
    settings: { ...WORN, "LFO 5": { ...free(29.97 / 4), kParamMode: "Free" } },
    curves: { ...WORN_CURVES, 5: steps(1, 0.35, 0.9, 0.5) },
    effects: [
      dirt("kTapeSat", 55, 85),
      squash(50),
      cassette(3, -3),
      ["FXUtils", { kParamLevelOut: 0.5 }],
    ],
    modulations: [[lfo + 5, "FXUtils 3", "kParamLevelOut", 25], ...worn(22)],
    macros: TAPED,
  }),
  deck(
    "Be Kind, Rewind",
    ["Effect", "Tape", "Mechanical"],
    0.83,
    [{ wave: REWIND }],
    [dirt("kTapeSat", 25, 50), squash(35)],
  ),
  deck(
    "Fast Forward",
    ["Effect", "Tape", "Chattering"],
    0.82,
    [{ wave: FAST_FORWARD }],
    [dirt("kTapeSat", 30, 55), squash(35)],
  ),
  deck(
    "Press Play",
    ["Effect", "Tape", "Mechanical", "Hit"],
    0.72,
    [{ wave: PLAY_BUTTON }],
    [dirt("kTapeSat", 25, 50), squash(35), tone(3, 0)],
    { global: STACCATO },
  ),
  deck(
    "Eaten by the VCR",
    ["Effect", "Tape", "Broken"],
    0.75,
    [{ wave: TAPE_CHEW }],
    [dirt("kTapeSat", 40, 65), squash(45), tone(4, 0)],
  ),
  deck(
    "Snow on Channel 3",
    ["Effect", "Noise", "Television", "Loop"],
    1.0,
    [
      { wave: SNOW, volume: 0.7 },
      { wave: FIELD_BUZZ, volume: 0.45 },
    ],
    [dirt("kTapeSat", 25, 50), cassette(3, -2)],
    {
      modulations: [
        [modWheel, "Oscillator 1", "kParamVolume", 40],
        [macro + 2, "Oscillator 1", "kParamVolume", 40],
      ],
      macros: ["Slower deck", "Hall", "Buzz"],
    },
  ),
  deck(
    "Tracking Error",
    ["Rhythm", "Glitch", "Noise", "Arp", "Hold one key", "100 BPM"],
    0.59,
    [
      { wave: SNOW, volume: 0.65 },
      { wave: FIELD_BUZZ, volume: 0.6 },
      { wave: FAST_FORWARD, volume: 0.5 },
    ],
    [dirt("kDiode1", 45, 70), squash(55), cassette(4, 0)],
    {
      global: STACCATO,
      release: 0.02,
      settings: arp(1 / 16, 60),
      pattern: riff("0! _ 0 12 _ 0! _ 7 0 _ 12! 12 _ -12! 0 _"),
      variations: [
        riff("0! 0 _ _ 12! _ -5 _ 0! 12 0 12 _ _ -12! _"),
        riff("-12! _ _ 0 _ _ 12! _ -12! _ 19 _ 7! 0 _ _"),
      ],
    },
  ),
];

const eighties = style("80s", 110);
const drum = scenes("80s", "Bigger", -12);

const PERCUSSIVE: Values = { kParamPolyCount: 8 };

interface Quake {
  wait: number;
  slide: number;
  isBackwards?: boolean;
  isOneFinger?: boolean;
}

const CLOUD_KEY = 60;

function quake(
  name: string,
  tags: string[],
  volume: number,
  { wait, slide, isBackwards = false, isOneFinger = false }: Quake,
): Recipe {
  const cloud = isOneFinger
    ? [
        { voices: 12, stack: "kOctave2", lands: -24, starts: -6, level: 0.8 },
        { voices: 16, stack: "kOctaveFifth2", lands: 0, starts: -6, level: 0.8 },
        { voices: 8, stack: "kOctave1", lands: 16, starts: 0, level: 0.5 },
      ]
    : [
        { voices: 5, stack: "kOff", lands: 0, starts: 0, level: 0.8 },
        { voices: 4, stack: "kOff", lands: -12, starts: -3, level: 0.75 },
        { voices: 4, stack: "kOctave1", lands: 12, starts: 3, level: 0.55 },
      ];
  const travel = (longer: number): Values =>
    isBackwards
      ? { kParamAttack: slide * longer, kParamHold: 30, kParamCurve1: 60, kParamRelease: 20 }
      : {
          kParamAttack: 0,
          kParamHold: wait,
          kParamDecay: slide * longer,
          kParamSustain: 0,
          kParamCurve2: 35,
          kParamRelease: 20,
        };
  const settings: Settings = {
    Global: {
      kParamMasterVolume: volume,
      ...(isOneFinger ? { kParamMonoToggle: true } : { kParamPolyCount: 12 }),
    },
    "VoiceFilter 0": {
      kParamEnable: true,
      kParamType: "MgL12",
      kParamFreq: 0.88,
      kParamReso: 5,
      kParamDrive: 25,
    },
    "Env 0": {
      kParamAttack: isBackwards ? 0.05 : (wait + slide) * 0.8,
      kParamCurve1: 58,
      kParamRelease: 1.2,
    },
  };
  const modulations: Modulations = [
    [env + 2, "VoiceFilter 0", "kParamFreq", -34],
    [macro, "VoiceFilter 0", "kParamFreq", -30],
    [macro + 1, "FXDistortion 0", "kParamDrive", 50],
    [macro + 2, "FXReverb 3", "kParamWet", 45],
  ];

  if (isOneFinger) {
    settings["Oscillator 4"] = { kParamEnable: true, kParamVolume: 0, kParamOctave: -2 };
    settings["RoutingSlot 4"] = { kParamRoutingDest: TO_DIRECT };
    modulations.push(
      [fixed, "Oscillator 4", "kParamVolume", 75],
      [env + 2, "Oscillator 4", "kParamVolume", -75],
    );
  }

  cloud.forEach(({ voices, stack, lands, starts, level }, id) => {
    const envelope = env + 1 + id;
    const pitch = `Oscillator ${id}`;

    settings[pitch] = {
      kParamEnable: true,
      kParamVolume: level,
      kParamCoarsePit: lands,
      kParamUnison: voices,
      kParamUnisonStack: stack,
      kParamUnisonRange: 24,
      kParamDetune: 0.008,
      kParamDetuneMode: "kDetuneRandom",
      kParamDetuneWid: 100,
      kParamUnisonStereo: 100,
    };
    settings[`WTOsc ${id}`] = { kParamTablePos: SAW, kParamRandomPhase: 100 };
    settings[`RoutingSlot ${id}`] = { kParamRoutingDest: TO_FILTER };
    settings[`Env ${id + 1}`] = travel([1, 0.86, 1.1][id] ?? 1);
    settings[`LFO ${id}`] = { ...free([0.31, 0.23, 0.42][id] ?? 0.3), kParamMode: "Free" };

    if (!isOneFinger)
      modulations.push(
        [note, pitch, "kParamCoarsePit", -127 * SEMITONE, envelope],
        [envelope, pitch, "kParamCoarsePit", CLOUD_KEY * SEMITONE],
        [random1, pitch, "kParamCoarsePit", 7 * SEMITONE, envelope],
      );

    modulations.push(
      [envelope, pitch, "kParamCoarsePit", (starts - lands) * SEMITONE],
      [envelope, pitch, "kParamDetune", 62],
      [lfo + id, pitch, "kParamCoarsePit", 5 * SEMITONE, envelope],
      [lfo + ((id + 1) % 3), pitch, "kParamDetune", 24, envelope],
    );
  });

  return {
    name,
    tags: ["80s", "Cinema", ...tags],
    settings,
    curves: { 0: UNEVEN, 1: UNEVEN, 2: UNEVEN },
    effects: [dirt("kSoftSat", 25, 50), squash(30), tone(3, 1), room(14, 75), ["FXUtils", {}]],
    modulations,
    macros: ["Darker", "Dirt", "Bigger room"],
  };
}

export const EIGHTIES: Recipe[] = [
  quake("Front Row Earthquake", ["Riser", "Huge", "Chords", "Hold a big chord"], 0.6, {
    wait: 4,
    slide: 5.5,
  }),
  quake("Trailer Quake", ["Riser", "Huge", "Chords", "Hold a big chord"], 0.6, {
    wait: 0.7,
    slide: 2.4,
  }),
  quake("Earthquake in Reverse", ["Downer", "Huge", "Chords", "Hold a big chord"], 0.6, {
    wait: 0,
    slide: 5,
    isBackwards: true,
  }),
  quake("One Finger Earthquake", ["Riser", "Huge", "Chord", "Mono"], 0.6, {
    wait: 4,
    slide: 5.5,
    isOneFinger: true,
  }),
  eighties("Glass Tine Piano", ["Keys", "Electric piano", "FM"], 0.46, {
    voices: [
      [SINE, 0.85, 0, 2, 0.03],
      [SINE, 0, 3],
      [SINE, 0.75, 0],
    ],
    tune: [0, 10, 0],
    warps: [["kFM_OSC", 0.01]],
    isPoly: true,
    sub: 0.3,
    filter: [0.85, 3, 20],
    pluck: [0, 0.13],
    shape: [0.0005, 2.4, 0.12, 0.22],
    settings: { "Oscillator 2": { kParamFine: 5 } },
    effects: [dirt("kSoftSat", 20, 45), CHORUS, squash(25), tone(4, 1), room(8, 45)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 15],
      [velocity, "WTOsc 0", "kParamWarp", 5],
      more(4),
    ],
    macros: ROOMY,
  }),
  eighties("Solid Rubber Bass", ["Bass", "FM", "Punchy", "Mono"], 0.56, {
    voices: [
      [SINE, 0.95, -1],
      [SINE, 0, 0],
      [SINE, 0.6, 0],
    ],
    warps: [["kFM_OSC", 0.12]],
    global: STACCATO,
    sub: 0.7,
    filter: [0.62, 12, 45],
    pluck: [20, 0.12],
    shape: [0.0005, 0.9, 0.45, 0.06],
    effects: [dirt("kTube", 40, 65), squash(40), tone(4, 1)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 50],
      [velocity, "WTOsc 0", "kParamWarp", 16],
      [modWheel, "WTOsc 0", "kParamWarp", 25],
    ],
  }),
  eighties("Arena Poly Brass", ["Brass", "Chords", "Bright", "Huge"], 0.49, {
    voices: [
      [SAW, 0.8, 0, 3, 0.07],
      [SAW, 0.7, 0, 2, 0.12],
      [SAW, 0.6, -1, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.45,
    filter: [0.7, 10, 35],
    pluck: [20, 0.5],
    shape: [0.004, 0.9, 0.85, 0.1],
    drop: -0.5,
    effects: [dirt("kSoftSat", 30, 55), CHORUS, squash(40), tone(4, 2), room(8, 50)],
    modulations: [more(4)],
    macros: ROOMY,
  }),
  drum(
    "Orchestra Stab '85",
    ["Orchestra", "Stab", "Sampler", "8 bit"],
    0.5,
    [{ wave: ORCHESTRA }],
    [dirt("kTube", 30, 55), squash(50), tone(4, 1)],
    { global: PERCUSSIVE },
  ),
  drum(
    "Hexagon Tom",
    ["Tom", "Drums", "Electronic"],
    0.54,
    [{ wave: HEXAGON }],
    [dirt("kTube", 35, 60), squash(45), tone(5, 0)],
    { global: PERCUSSIVE },
  ),
  drum(
    "Machine Clap",
    ["Clap", "Drums", "Electronic"],
    0.58,
    [{ wave: CLAP }],
    [dirt("kSoftSat", 30, 55), squash(50), tone(3, 1)],
    { global: PERCUSSIVE },
  ),
  drum(
    "Air Drum Solo Snare",
    ["Snare", "Drums", "Gated"],
    0.51,
    [{ wave: BIG_SNARE }],
    [dirt("kTube", 35, 60), squash(50), tone(4, 0)],
    { global: PERCUSSIVE },
  ),
  drum(
    "Air Drum Solo",
    ["Drums", "Fill", "Arp", "Hold one key", "110 BPM"],
    0.6,
    [{ wave: HEXAGON }, { wave: BIG_SNARE, volume: 0.5 }],
    [dirt("kTube", 40, 60), squash(50), tone(5, 0)],
    {
      global: STACCATO,
      settings: arp(1 / 16, 95),
      pattern: riff("7! 7 7 7 4! 4 4 4 0! 0 0 0 -5! -5 -8! _"),
      variations: [
        riff("7! _ 7 4 _ 4 0! _ 7! 4 0 -5 _ -8! _ _"),
        riff("0! 0 7! _ 0 0 4! _ 0 0 0! _ -5 -5 -8! _"),
      ],
    },
  ),
  eighties("Cowbell Fever", ["Cowbell", "Drums", "Electronic"], 0.58, {
    voices: [
      [SQUARE, 0.8, 0],
      [SQUARE, 0.7, 0],
      [SQUARE, 0.35, -1],
    ],
    tune: [0, 7, 0],
    settings: { "Oscillator 1": { kParamFine: -34 }, "WTOsc 0": { kParamRandomPhase: 0 } },
    isPoly: true,
    type: "B12",
    filter: [0.62, 25, 40],
    pluck: [8, 0.03],
    shape: [0.0005, 0.28, 0, 0.12],
    effects: [dirt("kTube", 40, 65), squash(40), tone(5, 0, 220)],
  }),
  eighties("Digital Slap Session", ["Bass", "Slap", "FM", "Funk"], 0.55, {
    voices: [
      [SINE, 0.9, -1],
      [SINE, 0, 1],
      [SAW, 0.4, -1],
    ],
    warps: [["kFM_OSC", 0.05]],
    sub: 0.7,
    filter: [0.58, 15, 50],
    pluck: [28, 0.07],
    shape: [0.0005, 0.3, 0.3, 0.03],
    hold: 65,
    effects: [dirt("kTube", 40, 65), squash(45), tone(4, 2)],
    modulations: [[env + 1, "WTOsc 0", "kParamWarp", 45]],
    riffs: [
      "0! _ 12 _ 0 12! _ 10 0! _ 3 _ 5 12! 7 10",
      "0! 0 _ 12 _ 0 10! 12 -2! _ 10 _ -4! 8 _ 7",
      "0! _ _ 12 0 _ 12! _ 3! _ 15 3 5! 17 6 7",
    ],
  }),
  eighties("Night Market Flute", ["Flute", "Breathy", "Lead", "Sampler"], 0.66, {
    voices: [
      [SINE, 0.9, 0],
      [TRIANGLE, 0.5, 0, 2, 0.04],
    ],
    global: LEAD,
    filter: [0.66, 5, 25],
    shape: [0.03, 1, 0.85, 0.12],
    drop: -0.8,
    settings: {
      "LFO 1": { ...free(5), kParamDelay: 0.25, kParamRise: 0.4 },
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "Pink" },
    },
    effects: [dirt("kTapeSat", 30, 60), squash(30), tone(4, 0, 220), room(12, 50)],
    modulations: [
      [env, "Oscillator 3", "kParamVolume", 14],
      [env + 1, "Oscillator 3", "kParamVolume", 38],
      [lfo + 1, "Oscillator 0", "kParamFine", 24],
      [lfo + 1, "Oscillator 1", "kParamFine", 24],
      more(3),
    ],
    macros: ROOMY,
  }),
  eighties("Fretless Turtleneck", ["Bass", "Fretless", "Smooth", "Mono"], 0.64, {
    voices: [
      [TRIANGLE, 0.85, -1],
      [SAW, 0.5, -1, 2, 0.05],
      [SINE, 0.5, 0],
    ],
    global: { ...LEAD, kParamPortamentoTime: 0.13 },
    sub: 0.6,
    type: "MgL24",
    filter: [0.54, 30, 45],
    pluck: [24, 0.3],
    shape: [0.006, 1.5, 0.7, 0.08],
    settings: { "LFO 1": { ...free(4.8), kParamDelay: 0.3, kParamRise: 0.4 } },
    effects: [dirt("kTube", 35, 60), CHORUS, squash(35), tone(3, 1)],
    modulations: [0, 1, 2].map((id): Modulations[number] => [
      lfo + 1,
      `Oscillator ${id}`,
      "kParamFine",
      22,
    ]),
  }),
  eighties("Hard Sync Heroics", ["Lead", "Sync", "Screaming", "Mono"], 0.59, {
    voices: [
      [SAW, 0.85, 0],
      [SAW, 0.6, -1, 2, 0.06],
      [SQUARE, 0.4, -1],
    ],
    warps: [["kSync", 0.12]],
    global: LEAD,
    sub: 0.35,
    filter: [0.64, 12, 55],
    pluck: [12, 0.5],
    settings: { "LFO 1": { ...free(5.8), kParamDelay: 0.3, kParamRise: 0.3 } },
    effects: [dirt("kTube", 45, 70), CHORUS, squash(40), tone(4, -1), room(8, 45)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 55],
      [modWheel, "WTOsc 0", "kParamWarp", 40],
      ...[0, 1, 2].map((id): Modulations[number] => [
        lfo + 1,
        `Oscillator ${id}`,
        "kParamCoarsePit",
        0.35 * SEMITONE,
      ]),
      more(4),
    ],
    macros: ROOMY,
  }),
  eighties("Chorus String Machine", ["Strings", "Pad", "Ensemble", "Warm"], 0.5, {
    voices: [
      [SAW, 0.75, 0, 3, 0.07],
      [SAW, 0.6, 1, 2, 0.06],
      [SAW, 0.6, -1, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.3,
    filter: [0.76, 5, 25],
    pluck: [0, 0.3],
    shape: [0.07, 1, 0.95, 0.3],
    effects: [
      dirt("kSoftSat", 25, 50),
      ["FXChorus", { kParamWet: 50, kParamRate: 0.6, kParamDepth: 7 }],
      ["FXChorus", { kParamWet: 40, kParamRate: 5.5, kParamDepth: 1.2 }],
      squash(25),
      tone(3, 1),
      room(8, 50),
    ],
    modulations: [more(5)],
    macros: ROOMY,
  }),
  eighties("S-S-Sampler Vocals", ["Vocal", "Stutter", "Sampler", "Chords"], 0.52, {
    voices: [
      [VOCAL, 0.85, 0, 3, 0.07],
      [VOCAL, 0.6, -1, 2, 0.06],
      [SINE, 0.5, 0],
    ],
    isPoly: true,
    sub: 0.3,
    filter: [0.58, 25, 45],
    wobble: { rate: 1 / 4, curve: line([0, 0.1], [0.3, 1], [1, 0.35]), amount: 26, isFree: false },
    gate: { curve: steps(1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0.6, 0) },
    effects: [dirt("kTapeSat", 40, 65), CHORUS, squash(50), tone(4, 1)],
  }),
  eighties("Chorus Pedal Guitar", ["Guitar", "Clean", "Pluck", "Glassy"], 0.52, {
    voices: [
      [THIN_PULSE, 0.75, 0, 2, 0.04],
      [SAW, 0.5, 0],
      [TRIANGLE, 0.6, -1],
    ],
    isPoly: true,
    sub: 0.25,
    filter: [0.62, 12, 40],
    pluck: [36, 0.18],
    shape: [0.0005, 1.3, 0.1, 0.2],
    effects: [
      dirt("kDiode1", 20, 45),
      ["FXChorus", { kParamWet: 55, kParamRate: 0.9, kParamDepth: 6 }],
      squash(45),
      tone(4, 2),
      room(8, 45),
    ],
    modulations: [[random1, "VoiceFilter 0", "kParamFreq", 6], more(4)],
    macros: ROOMY,
  }),
  eighties("Quarter in the Slot", ["Arcade", "Chip", "Arp", "Bright"], 0.6, {
    voices: [
      [SQUARE, 0.8, 0],
      [THIN_PULSE, 0.5, 0],
      [TRIANGLE, 0.7, -1],
    ],
    sub: 0.5,
    filter: [0.75, 5, 35],
    pluck: [10, 0.08],
    shape: [0.0005, 0.2, 0.4, 0.03],
    step: 1 / 32,
    effects: [dirt("kTube", 30, 50), squash(35), tone(4, 0)],
    riffs: [
      "0! 4 7 12 0 4 7 12 5! 9 12 17 5 9 12 17",
      "0! 3 7 12 15 12 7 3 -4! 0 3 8 12 8 3 0",
      "12! 11 10 9 8 7 6 5 4! 5 6 7 8 9 10 11",
    ],
  }),
  eighties("Aerobics Class", ["Bass", "Kick", "Synth pop", "Sequence"], 0.61, {
    voices: [
      [SAW, 0.75, -1, 2, 0.05],
      [SQUARE, 0.55, 0],
      [SAW, 0.45, 0, 5, 0.13],
    ],
    sub: 1,
    kick: { duck: true },
    filter: [0.48, 20, 50],
    pluck: [30, 0.1],
    shape: [0.0005, 0.25, 0.5, 0.03],
    effects: [dirt("kTube", 40, 65), CHORUS, squash(45), tone(3, 2)],
    riffs: [
      "0! _ 12 0 0! _ 12 0 5! _ 17 5 7! _ 19 7",
      "0! 12 0 12 0! 12 0 12 -3! 9 -3 9 -5! 7 -5 7",
    ],
  }),
  eighties("Boom Box Chant", ["Bass", "Vocal", "Robot", "Mono"], 0.55, {
    voices: [
      [VOCAL, 0.8, -1, 2, 0.05],
      [SQUARE, 0.6, -1],
      [SAW, 0.4, 0, 2, 0.06],
    ],
    global: { ...LEAD, kParamPortamentoTime: 0.05 },
    sub: 0.8,
    type: "LadderMg",
    filter: [0.44, 45, 55],
    wobble: {
      rate: 1 / 2,
      curve: steps(0.1, 0.9, 0.4, 1, 0.2, 0.7, 0, 0.6),
      amount: 34,
      isFree: false,
    },
    effects: [dirt("kTube", 45, 70), squash(45), tone(4, 0)],
  }),
];
