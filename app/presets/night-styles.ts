import { SOURCES } from "#synth/patch.ts";

import { GATED_ROBOT, REACTOR_BASS, SKY_SNARE } from "./arcadia-waves.ts";
import { BIG_KICK, CRUNCH_BASS } from "./bounce-waves.ts";
import { CONTROL_ROOM_LOOP } from "./engine-waves.ts";
import { METAL_BASS, PIPE_DROP } from "./hyper-waves.ts";
import { clear, dirt, type Effect, moving, room, squash } from "./moving.ts";
import { STACCATO, TIGHT, tone } from "./phat.ts";
import {
  bars,
  DRIVEN,
  hits,
  HOLLOW,
  PULSE,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  steps,
  THIN_PULSE,
  TRIANGLE,
  VOCAL,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { arp, filter, join, layer, scenes, style } from "./styles.ts";
import { NO_LOWS, thin } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";
import { SHATTERED, SYLLABLES } from "./voice-waves.ts";

const { alternate1, alternate2, env, lfo, macro, modWheel, random1, velocity } = SOURCES;

const free = (rate: number) => ({ kParamBeatSync: false, kParamRate: rate });
const GLIDE = { kParamMonoToggle: true, kParamLegato: true, kParamPortamentoTime: 0.12 };

const cyber = style("Cyberpunk", 105);
const machine = scenes("Cyberpunk", "Bigger", -12);

export const CYBERPUNK: Recipe[] = [
  cyber("Zero Day Bass", ["Bass", "Distorted", "Growl", "Mono"], 0.5, {
    voices: [
      [SAW, 0.8, -1, 3, 0.08],
      [DRIVEN, 0.7, -1],
      [SQUARE, 0.4, 0, 2, 0.07],
    ],
    warps: [["kSync", 0.05]],
    sub: 0.9,
    type: "DirtyMg",
    filter: [0.34, 35, 70],
    settings: { "LFO 1": { kParamRate: bars(1 / 2) } },
    curves: { 1: steps(0.1, 1, 0.3, 0.7, 0, 0.9, 0.5, 0.2) },
    effects: [dirt("kDiode2", 55, 80), squash(45), tone(4, 0)],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 32],
      [lfo + 1, "WTOsc 0", "kParamWarp", 35],
    ],
  }),
  cyber("Rain on Chrome", ["Pad", "Dark", "Cinematic"], 0.51, {
    voices: [
      [SAW, 0.75, 0, 7, 0.17],
      [PULSE, 0.55, -1, 4, 0.12],
      [HOLLOW, 0.35, 1, 3, 0.1],
    ],
    isPoly: true,
    sub: 0.45,
    type: "MgL24",
    filter: [0.44, 20, 35],
    pluck: [20, 1.4],
    wobble: { rate: 0.1, amount: 22, isFree: true },
    shape: [0.05, 1, 0.85, 0.35],
    noise: { amount: 5, isHeld: true },
    effects: [
      dirt("kTapeSat", 30, 60),
      ["FXPhaser", { kParamWet: 25, kParamRate: 0.1 }],
      tone(4, -1),
      room(12, 65),
    ],
    modulations: [[macro + 2, "FXReverb 3", "kParamWet", 35]],
    macros: ["Open", "Dirt", "Skyline"],
  }),
  cyber("Megacorp Anthem", ["Brass", "Chords", "Huge"], 0.52, {
    voices: [
      [SAW, 0.8, -1, 6, 0.13],
      [SAW, 0.65, 0, 5, 0.14],
      [SQUARE, 0.45, -1, 2, 0.05],
    ],
    isPoly: true,
    sub: 0.6,
    filter: [0.32, 12, 55],
    pluck: [38, 0.9],
    shape: [0.02, 0.9, 0.8, 0.12],
    settings: { "Env 1": { kParamAttack: 0.12, kParamDecay: 0.9, kParamSustain: 0.3 } },
    effects: [dirt("kSoftSat", 45, 70), squash(45), tone(4, 0), room(6, 50)],
  }),
  cyber("Riot Van Siren", ["Lead", "Siren", "Glide", "Mono"], 0.58, {
    voices: [
      [SAW, 0.75, 0, 4, 0.1],
      [SQUARE, 0.7, 0],
      [SAW, 0.6, -1, 2, 0.05],
    ],
    global: { ...GLIDE, kParamPortamentoTime: 0.2 },
    sub: 0.5,
    filter: [0.52, 35, 60],
    settings: { "LFO 1": { kParamRate: bars(1 / 2) } },
    effects: [dirt("kOverdrive", 45, 70), squash(40), tone(5, -1)],
    modulations: [
      ...[0, 1, 2].map((id): [number, string, string, number, number] => [
        lfo + 1,
        `Oscillator ${id}`,
        "kParamCoarsePit",
        7 * SEMITONE,
        modWheel,
      ]),
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 20],
    ],
  }),
  cyber("Firewall Breach", ["Arpeggio", "Bass", "Sequence"], 0.53, {
    voices: [
      [SAW, 0.8, -1, 2, 0.05],
      [SQUARE, 0.65, 0],
      [THIN_PULSE, 0.45, 0, 3, 0.1],
    ],
    sub: 0.8,
    type: "LadderAcid",
    filter: [0.3, 50, 65],
    pluck: [40, 0.09],
    shape: [0.0005, 0.22, 0.35, 0.03],
    settings: { "LFO 1": { kParamRate: bars(4) } },
    effects: [dirt("kDiode1", 45, 75), squash(40), tone(4, 0)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 28]],
    riffs: [
      "0! 0 12 0 3 0 10 0x2 0! 1 12 0 6! 5 3 1",
      "0! . 0 12x3 . 0 7! 6 0! . 0 13x3 . 0 -2! .",
      "0!x2 7 12 0!x2 6 12 0!x2 5 12 1!x2 8 13x4 1",
    ],
  }),
  moving({
    name: "Neural Handshake",
    tags: ["Cyberpunk", "Lead", "Robot", "Digital", "Mono"],
    volume: 0.63,
    layers: [
      { wave: GATED_ROBOT, seconds: 0.4, octave: 0, volume: 0.7, repeats: bars(1 / 8) },
      { wave: METAL_BASS, seconds: 0.4, octave: -1, volume: 0.6 },
    ],
    settings: {
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.5,
        kParamOctave: 0,
        kParamUnison: 5,
        kParamDetune: 0.12,
      },
      "WTOsc 2": { kParamTablePos: SAW },
    },
    sub: 0.6,
    decay: 0.6,
    sustain: 0.6,
    release: 0.05,
    drop: [12, 0.02],
    effects: [dirt("kSoftSat", 45, 70), dirt("kDownsample", 5, 30), squash(45), tone(4, -1), TIGHT],
    modulations: [
      [macro, "LFO 0", "kParamRate", 10],
      [modWheel, "LFO 0", "kParamRate", 10],
      [macro + 1, "FXDistortion 0", "kParamDrive", 40],
    ],
    macros: ["Data rate", "Dirt"],
  }),
  machine(
    "Glitched Billboard",
    ["Vocals", "Glitch", "Arp", "Hold one key"],
    0.72,
    [
      thin({ wave: SYLLABLES.you, volume: 0, pitch: 12 }),
      thin({ wave: SYLLABLES.win, volume: 0, pitch: 12 }),
    ],
    [dirt("kDownsample", 8, 45), dirt("kDiode1", 30, 55), squash(30), clear(4, 1)],
    {
      global: STACCATO,
      release: 0.03,
      settings: join(
        arp(1 / 16, 90),
        layer(2, SAW, 0.55, -1, { kParamUnison: 4, kParamDetune: 0.12 }),
        NO_LOWS,
        { "Oscillator 4": { kParamEnable: true, kParamVolume: 0.5, kParamOctave: -1 } },
      ),
      modulations: [
        [alternate1, "Oscillator 0", "kParamVolume", 85],
        [alternate2, "Oscillator 1", "kParamVolume", 85],
        [random1, "VoiceFilter 0", "kParamFreq", 30],
      ],
      pattern: riff("0! _ 0x3 . 3! _ 0x4 . 0! 0x2 . 10! _ 7x6 . 0"),
      variations: [
        riff("0!x3 _ . 0 0! _ . 5x4 6! _ 5x3 . 3! 0x8 _ ."),
        riff("12! _ _ 0x4 _ . 10! _ _ 0x6 _ . 1! _ 0x3 ."),
      ],
    },
  ),
  cyber("Acid Rain Reese", ["Bass", "Reese", "Wide", "Mono"], 0.53, {
    voices: [
      [SAW, 0.8, -1, 3, 0.12],
      [SAW, 0.75, -1, 3, 0.2],
      [PULSE, 0.4, 0, 2, 0.1],
    ],
    global: GLIDE,
    sub: 0.95,
    type: "LN12",
    filter: [0.46, 45, 55],
    wobble: { rate: 0.3, amount: 30, isFree: true },
    effects: [dirt("kTapeSat", 50, 75), squash(40), tone(4, 0)],
  }),
  machine(
    "Back Alley Surgeon",
    ["Industrial", "Percussion", "Metal"],
    0.61,
    [
      { wave: BIG_KICK, volume: 0.85, pitch: 5, follow: 0.35 },
      thin({ wave: PIPE_DROP, volume: 0.55, wild: 5, follow: 0.35 }),
    ],
    [dirt("kHardClip", 40, 65), squash(25), clear(5, 1)],
    { global: STACCATO, release: 0.2, settings: NO_LOWS },
  ),
  machine(
    "Server Farm at Night",
    ["Drone", "Texture", "Dark"],
    0.61,
    [{ wave: CONTROL_ROOM_LOOP, volume: 0.7, pitch: 12 }],
    [dirt("kTube", 30, 60), squash(35), tone(4, -1)],
    {
      release: 0.4,
      settings: join(
        layer(1, HOLLOW, 0.55, -1, { kParamUnison: 5, kParamDetune: 0.14 }),
        layer(2, THIN_PULSE, 0.4, 0, { kParamUnison: 2, kParamDetune: 0.05 }),
        filter("BP12", 0.4, 35, 40),
        {
          "Oscillator 4": { kParamEnable: true, kParamVolume: 0.65, kParamOctave: -1 },
          "LFO 5": { kParamRate: bars(1) },
        },
      ),
      curves: { 5: steps(0, 0.8, 0.2, 0.2, 1, 0.1, 0.5, 0, 0.9, 0.3, 0, 0.6, 0.2, 1, 0.4, 0.1) },
      modulations: [
        [lfo + 5, "VoiceFilter 0", "kParamFreq", 35],
        [modWheel, "Oscillator 2", "kParamVolume", 40],
      ],
    },
  ),
  cyber("Hover Taxi", ["Lead", "Glide", "Sci-fi", "Mono"], 0.6, {
    voices: [
      [PULSE, 0.75, 0, 3, 0.09],
      [TRIANGLE, 0.7, -1],
      [SAW, 0.45, 0, 4, 0.14],
    ],
    global: { ...GLIDE, kParamPortamentoTime: 0.24 },
    sub: 0.5,
    type: "FlangeHL6P",
    filter: [0.55, 40, 35],
    wobble: { rate: 0.35, amount: 35, isFree: true },
    effects: [dirt("kSoftSat", 40, 65), squash(35), tone(4, 0), room(6, 45)],
  }),
  cyber("Implant Rejection", ["Bass", "Glitch", "Gated", "Mono"], 0.58, {
    voices: [
      [DRIVEN, 0.8, -1, 2, 0.06],
      [SAW, 0.7, -1, 4, 0.12],
      [VOCAL, 0.5, 0],
    ],
    warps: [["kFM_OSC", 0.15]],
    sub: 0.7,
    type: "FormantTWO",
    filter: [0.3, 35, 55],
    wobble: {
      rate: 1,
      curve: steps(0.2, 0.9, 0.5, 0, 1, 0.3, 0.7, 0.1),
      amount: 45,
      isFree: false,
    },
    gate: { curve: steps(1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1), rate: 1 },
    effects: [dirt("kDiode1", 50, 75), squash(50), tone(4, 0)],
  }),
  machine(
    "Memory Leak",
    ["Vocals", "Glitch", "Dark", "Long"],
    0.63,
    [{ wave: SHATTERED, volume: 0.75, pitch: -5 }],
    [dirt("kTapeSat", 40, 65), dirt("kDownsample", 6, 35), squash(45), tone(4, -1)],
    {
      release: 0.1,
      settings: join(
        layer(1, SAW, 0.5, -1, { kParamUnison: 5, kParamDetune: 0.15 }),
        filter("LadderMg", 0.32, 25, 50),
        {
          "Oscillator 4": { kParamEnable: true, kParamVolume: 0.35, kParamOctave: -1 },
          "LFO 5": free(0.3),
        },
      ),
      modulations: [[lfo + 5, "VoiceFilter 0", "kParamFreq", 30]],
    },
  ),
  cyber("Last Train to Sector Nine", ["Bass", "Drive", "Sequence"], 0.54, {
    voices: [
      [SAW, 0.8, -1, 3, 0.07],
      [SQUARE, 0.6, -1],
      [SAW, 0.45, 0, 4, 0.13],
    ],
    sub: 1,
    kick: { duck: true },
    filter: [0.4, 25, 65],
    pluck: [28, 0.15],
    shape: [0.0005, 0.4, 0.75, 0.03],
    effects: [dirt("kDiode2", 45, 75), squash(40), tone(4, 0)],
    riffs: [
      "0! _ 0 0 0! _ 0 0x2 0! _ 0 3 0! _ -2 1",
      "0! _ 12 0 0! _ 10 0 0! _ 8 0 0! _ 7x3 5",
      "-4! _ -4 -4 -4! _ 3 -4 -2! _ -2 -2 -2! _ 5 1",
    ],
  }),
];

const retro = style("Synthwave", 100);
const drive = scenes("Synthwave", "Bigger", -12);
const CHORUS: Effect = ["FXChorus", { kParamWet: 35 }];
const ROOMY = ["Open", "Dirt", "Room"];
const more = (slot: number): [number, string, string, number] => [
  macro + 2,
  `FXReverb ${slot}`,
  "kParamWet",
  40,
];
const octaves = (...notes: number[]) =>
  notes.flatMap((note) => [`${note}!`, note, note + 12, note]).join(" ");

export const SYNTHWAVE: Recipe[] = [
  retro("Midnight Overpass", ["Bass", "Octaves", "Analog"], 0.58, {
    voices: [
      [SAW, 0.8, -1, 2, 0.05],
      [SQUARE, 0.6, -1],
      [SAW, 0.4, 0],
    ],
    sub: 0.7,
    filter: [0.36, 20, 45],
    pluck: [35, 0.12],
    shape: [0.0005, 0.22, 0.4, 0.03],
    hold: 70,
    effects: [dirt("kTube", 35, 65), squash(30), tone(3, 0)],
    riffs: [
      octaves(0, 0, -4, -2),
      octaves(0, 3, -4, -5),
      "0! 0 0 0 0! 0 0 0 -4! -4 -4 -4 -2! -2 -2 5",
    ],
  }),
  retro("Convertible Lead", ["Lead", "Analog", "Vibrato", "Mono"], 0.55, {
    voices: [
      [SAW, 0.8, 0, 2, 0.07],
      [PULSE, 0.65, 0, 2, 0.06],
      [SAW, 0.6, -1],
    ],
    global: { ...GLIDE, kParamPortamentoTime: 0.07 },
    sub: 0.25,
    filter: [0.58, 15, 40],
    pluck: [22, 0.4],
    settings: { "LFO 1": { ...free(5.6), kParamDelay: 0.25, kParamRise: 0.4 } },
    effects: [dirt("kTube", 35, 60), CHORUS, squash(30), tone(4, 0), room(8, 45)],
    modulations: [
      ...[0, 1, 2].map((id): [number, string, string, number] => [
        lfo + 1,
        `Oscillator ${id}`,
        "kParamCoarsePit",
        0.35 * SEMITONE,
      ]),
      more(4),
    ],
    macros: ROOMY,
  }),
  retro("Neon Palm Brass", ["Brass", "Chords", "Poly"], 0.53, {
    voices: [
      [SAW, 0.8, 0, 3, 0.09],
      [SAW, 0.7, -1, 3, 0.07],
      [PULSE, 0.4, 0, 2, 0.05],
    ],
    isPoly: true,
    sub: 0.4,
    type: "MgL24",
    filter: [0.38, 15, 35],
    settings: { "Env 1": { kParamAttack: 0.05, kParamDecay: 0.6, kParamSustain: 0.35 } },
    pluck: [40, 0.6],
    shape: [0.008, 0.6, 0.85, 0.1],
    effects: [dirt("kSoftSat", 30, 60), CHORUS, squash(35), tone(4, 1), room(6, 45)],
    modulations: [more(4)],
    macros: ROOMY,
  }),
  retro("Rental Tape Pad", ["Pad", "Lo-fi", "Warm"], 0.5, {
    voices: [
      [SAW, 0.7, 0, 4, 0.11],
      [PULSE, 0.65, 0, 3, 0.08],
      [SAW, 0.6, -1, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.35,
    type: "MgL24",
    filter: [0.46, 12, 25],
    wobble: { rate: 0.2, amount: 14, isFree: true },
    shape: [0.12, 1, 0.9, 0.35],
    settings: { "LFO 1": free(0.7), "LFO 2": free(6.5) },
    effects: [dirt("kTapeSat", 40, 70), CHORUS, tone(4, -2), room(10, 55)],
    modulations: [
      ...[0, 1, 2].flatMap((id): [number, string, string, number][] => [
        [lfo + 1, `Oscillator ${id}`, "kParamFine", 8],
        [lfo + 2, `Oscillator ${id}`, "kParamFine", 2],
      ]),
      more(3),
    ],
    macros: ["Open", "Old tape", "Room"],
  }),
  retro("Shopping Mall Slap", ["Bass", "Digital", "Slap", "Mono"], 0.61, {
    voices: [
      [SINE, 0.95, -1],
      [SINE, 0, 1],
      [SQUARE, 0.3, -1],
    ],
    warps: [["kFM_OSC", 0.06]],
    global: { ...STACCATO },
    sub: 0.5,
    filter: [0.68, 5, 40],
    pluck: [15, 0.08],
    shape: [0.0005, 0.6, 0.3, 0.05],
    effects: [dirt("kTube", 35, 60), squash(35), tone(3, 2)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 52],
      [velocity, "WTOsc 0", "kParamWarp", 12],
    ],
  }),
  retro("Power Ballad Keys", ["Keys", "Electric piano", "Digital"], 0.47, {
    voices: [
      [SINE, 0.85, 0, 2, 0.04],
      [SINE, 0, 3],
      [SINE, 0.65, -1],
    ],
    warps: [["kFM_OSC", 0.04]],
    isPoly: true,
    filter: [0.75, 5, 25],
    pluck: [5, 0.2],
    shape: [0.0005, 2, 0.2, 0.22],
    effects: [dirt("kSoftSat", 20, 45), CHORUS, tone(3, 2), room(10, 50)],
    modulations: [
      [env + 1, "WTOsc 0", "kParamWarp", 14],
      [velocity, "WTOsc 0", "kParamWarp", 10],
      more(3),
    ],
    macros: ROOMY,
  }),
  retro("Roller Rink Bells", ["Bell", "Digital", "Bright"], 0.52, {
    voices: [
      [SINE, 0.85, 0],
      [SINE, 0, 1],
      [TRIANGLE, 0.5, -1],
    ],
    tune: [0, 7, 0],
    warps: [["kFM_OSC", 0.1]],
    isPoly: true,
    sub: 0.25,
    filter: [0.8, 5, 20],
    pluck: [0, 0.5],
    shape: [0.0005, 1.1, 0, 0.25],
    effects: [dirt("kSoftSat", 20, 45), CHORUS, tone(3, 0), room(8, 50)],
    modulations: [[env + 1, "WTOsc 0", "kParamWarp", 18], more(3)],
    macros: ROOMY,
  }),
  retro("Arcade Parking Lot", ["Arpeggio", "Analog", "Bright"], 0.58, {
    voices: [
      [PULSE, 0.8, 0, 2, 0.06],
      [SAW, 0.6, 0, 3, 0.1],
      [SQUARE, 0.5, -1],
    ],
    global: { kParamPolyCount: 8 },
    sub: 0.35,
    filter: [0.46, 25, 30],
    pluck: [35, 0.13],
    shape: [0.0005, 0.22, 0.25, 0.06],
    settings: { "LFO 1": { kParamRate: bars(4) } },
    effects: [dirt("kSoftSat", 30, 55), CHORUS, squash(30), tone(3, 1), room(5, 45)],
    modulations: [[lfo + 1, "VoiceFilter 0", "kParamFreq", 22], more(4)],
    macros: ROOMY,
    chords: [
      "0! 1 2 3 4 3 2 1 0! 2 1 3 2 4 3 5",
      "0! 2 4 1 3 5 2 4 6! 4 2 5 3 1 4 2",
      "0! 0 3 0 4 0 3 0 1! 1 4 1 5 1 4 1",
    ],
  }),
  drive(
    "Gated Snare of Destiny",
    ["Snare", "Drums", "Gated"],
    0.53,
    [{ wave: SKY_SNARE, volume: 0.85 }],
    [
      ["FXReverb", { kParamType: "kPlate", kParamWet: 45, kParamSize: 60 }],
      dirt("kTube", 35, 60),
      squash(60),
      tone(4, -1),
      ["FXUtils", {}],
    ],
    {
      global: STACCATO,
      release: 0.25,
      settings: {
        "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
        "NoiseOsc 3": { kParamNoiseType: "White" },
        "Env 1": { kParamAttack: 0, kParamHold: 0.17, kParamDecay: 0.02, kParamSustain: 0 },
        "LFO 5": { ...free(2), kParamMode: "Envelope" },
      },
      curves: { 5: line([0, 1], [0.44, 0.95], [0.5, 0], [1, 0]) },
      modulations: [
        [env + 1, "Oscillator 3", "kParamVolume", 45],
        [SOURCES.fixed, "FXUtils 4", "kParamLevelOut", -50],
        [lfo + 5, "FXUtils 4", "kParamLevelOut", 50],
      ],
    },
  ),
  retro("Laser Tom Fill", ["Tom", "Drums", "Laser"], 0.62, {
    voices: [
      [SINE, 0.95, 0],
      [TRIANGLE, 0.5, 0],
    ],
    global: STACCATO,
    filter: [0.65, 5, 50],
    shape: [0.0005, 0.4, 0, 0.1],
    drop: 19,
    sub: 0.4,
    noise: { amount: 20, type: "Pink" },
    settings: { "Env 2": { kParamAttack: 0, kParamDecay: 0.16, kParamSustain: 0 } },
    effects: [dirt("kTube", 40, 60), squash(35), tone(4, 0)],
    modulations: [[macro + 2, "Env 2", "kParamDecay", 20]],
    macros: ["Open", "Dirt", "Longer laser"],
  }),
  retro("Sunset Speedway", ["Chords", "Supersaw", "Pumping"], 0.54, {
    voices: [
      [SAW, 0.8, 0, 7, 0.14],
      [SAW, 0.65, -1, 4, 0.09],
      [PULSE, 0.4, 1, 2, 0.06],
    ],
    isPoly: true,
    sub: 0.5,
    filter: [0.58, 10, 30],
    gate: { curve: line([0, 0], [0.2, 0.15], [0.7, 1], [1, 1]), rate: 1 / 4 },
    effects: [dirt("kSoftSat", 35, 60), CHORUS, squash(40), tone(4, 1), room(5, 45)],
    modulations: [more(4)],
    macros: ROOMY,
  }),
  retro("Training Montage", ["Bass", "Kick", "Sequence"], 0.56, {
    voices: [
      [SAW, 0.8, -1, 2, 0.06],
      [PULSE, 0.55, 0, 2, 0.07],
      [SAW, 0.45, 0, 5, 0.13],
    ],
    sub: 1,
    kick: { duck: true },
    filter: [0.46, 18, 45],
    pluck: [28, 0.12],
    shape: [0.0005, 0.35, 0.7, 0.03],
    effects: [dirt("kTube", 40, 65), squash(40), tone(3, 1)],
    riffs: [
      "0! _ 0 12 0! _ 7 12 -4! _ -4 8 -2! _ 5 10",
      "0! _ 3 7 0! _ 3 8 -5! _ 2 7 -5! _ 2 -1",
      "0! _ 12 12x2 0! _ 10 12 3! _ 15 15x2 5! _ 17 12",
    ],
  }),
  retro("Leather Jacket Solo", ["Lead", "Guitar", "Distorted", "Mono"], 0.58, {
    voices: [
      [SAW, 0.8, 0],
      [PULSE, 0.6, 0, 2, 0.04],
      [SAW, 0.6, -1],
    ],
    global: { ...GLIDE, kParamPortamentoTime: 0.06 },
    warps: [["kSync", 0.1]],
    sub: 0.35,
    filter: [0.55, 25, 90],
    pluck: [18, 0.3],
    drop: -2,
    settings: { "LFO 1": { ...free(6), kParamDelay: 0.3, kParamRise: 0.3 } },
    effects: [
      dirt("kOverdrive", 60, 85),
      dirt("kTube", 30, 50),
      squash(35),
      tone(4, -3),
      room(6, 40),
    ],
    modulations: [
      ...[0, 1, 2].map((id): [number, string, string, number] => [
        lfo + 1,
        `Oscillator ${id}`,
        "kParamCoarsePit",
        0.45 * SEMITONE,
      ]),
      [modWheel, "WTOsc 0", "kParamWarp", 50],
      more(4),
    ],
    macros: ROOMY,
  }),
  moving({
    name: "Night Drive Engine",
    tags: ["Synthwave", "Bass", "Pulse", "Dark", "Mono", "100 BPM"],
    volume: 0.58,
    sub: 0.85,
    layers: [
      { wave: REACTOR_BASS, seconds: 0.4, volume: 0.75, repeats: bars(1 / 8) },
      { wave: CRUNCH_BASS, seconds: 0.5, volume: 0.55 },
    ],
    settings: {
      "Oscillator 2": {
        kParamEnable: true,
        kParamVolume: 0.4,
        kParamOctave: 0,
        kParamUnison: 4,
        kParamDetune: 0.11,
      },
      "WTOsc 2": { kParamTablePos: SAW },
      "LFO 5": { kParamRate: bars(1 / 4) },
    },
    curves: { 5: hits(1, 0.6, 0.85, 0.6) },
    release: 0.05,
    effects: [dirt("kTube", 45, 70), squash(40), tone(4, 0), ["FXUtils", { kParamLFMono: true }]],
    modulations: [
      [lfo + 5, "Oscillator 2", "kParamVolume", 40],
      [macro, "Oscillator 2", "kParamVolume", 30],
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
      [modWheel, "LFO 0", "kParamRate", 9],
    ],
    macros: ["Headlights", "Dirt"],
  }),
];
