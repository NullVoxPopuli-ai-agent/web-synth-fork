import { SOURCES } from "#synth/patch.ts";

import {
  ARCADE_BELL,
  BENT_BASS,
  CHIP,
  DARK_SAWS,
  GATED_ROBOT,
  GLASS_KEYS,
  PLUSH_KEYS,
  REACTOR_BASS,
  SINGING_BASS,
  SKY_KICK,
  SKY_LEAD,
  SKY_SNARE,
  SLIDING_SUB,
  WALL_BASS,
} from "./arcadia-waves.ts";
import {
  dirt,
  type Effect,
  GLIDE,
  type Modulations,
  moving,
  plain,
  room,
  squash,
} from "./moving.ts";
import { POLY, SIXTEENTHS, STACCATO, TIGHT, tone } from "./phat.ts";
import {
  bars,
  hits,
  keys,
  PULSE,
  type Recipe,
  riff,
  SAW,
  SINE,
  SQUARE,
  steps,
  stepsOf,
  TO_DIRECT,
  TO_FILTER,
  type Values,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { scene } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";

const { env, lfo, macro, modWheel, velocity } = SOURCES;

/**
 * In the drops, there is nothing at the sides below 125 Hz and about as much there as in the middle
 * above 700 Hz. From 500 Hz to 14 kHz every octave is as loud as the next one, so it is bright.
 */
const wideSaws = (id: number, octave: number, volume: number, voices = 7, more: Values = {}) =>
  plain(
    id,
    SAW,
    volume,
    {
      kParamOctave: octave,
      kParamUnison: voices,
      kParamDetune: 0.13,
      kParamUnisonStereo: 100,
      ...more,
    },
    TO_FILTER,
  );
const SPREAD: Values = { kParamUnison: 2, kParamDetune: 0.05, kParamUnisonStereo: 100 };
const LOWCUT = (cutoff = 0.42): Recipe["settings"] => ({
  "VoiceFilter 0": { kParamEnable: true, kParamType: "H12", kParamFreq: cutoff, kParamReso: 5 },
});

/** The chords are gone for 60 ms around each kick, and back 40 ms later */
const DUCK = line([0, 0], [0.1, 0.03], [0.24, 1], [0.86, 0.72], [0.93, 0.05], [1, 0]);
const DUCKS = { kParamRate: bars(1 / 4) };
const ducked = (amount: number, ...ids: number[]): Modulations =>
  ids.map((id) => [lfo + 6, `Oscillator ${id}`, "kParamVolume", amount]);

const LOUD: Effect[] = [squash(40), dirt("kSoftSat", 30, 70)];
/** Off until the second macro turns it up */
const HALL = room(0, 40);
const hall = (slot: number): Modulations[number] => [
  macro + 1,
  `FXReverb ${slot}`,
  "kParamWet",
  40,
];
const T = "Arcadia";

/**
 * The sounds of one mix by Geoxor, made again from measurements: see arcadia-waves.ts. The riffs are
 * our own.
 */
export const ARCADIA: Recipe[] = [
  // bells and keys
  moving({
    name: "Arcade Bell",
    tags: [T, "Bell", "Pluck", "Keys"],
    volume: 0.6,
    global: POLY,
    layers: [{ wave: ARCADE_BELL, seconds: 0.25, octave: 0 }],
    settings: plain(1, SINE, 0.45, { kParamOctave: -1 }),
    decay: 0.7,
    release: 0.12,
    effects: [dirt("kSoftSat", 12, 40), HALL],
    modulations: [
      [velocity, "Oscillator 0", "kParamVolume", 10],
      [macro, "Oscillator 1", "kParamVolume", 40],
      hall(1),
    ],
    macros: ["Body", "Hall"],
  }),
  moving({
    name: "Glass Keys",
    tags: [T, "Keys", "E-piano", "Wide"],
    volume: 0.62,
    global: POLY,
    layers: [
      { wave: GLASS_KEYS, seconds: 0.4, octave: 0, volume: 0.8, settings: SPREAD },
      { wave: PLUSH_KEYS, seconds: 0.3, octave: -1, volume: 0.45, settings: SPREAD },
    ],
    decay: 1.6,
    sustain: 0.25,
    release: 0.14,
    effects: [squash(20), tone(3, 2), TIGHT, HALL],
    modulations: [[macro, "Oscillator 1", "kParamVolume", 40], hall(3)],
    macros: ["Warmth", "Hall"],
  }),
  moving({
    name: "Plush Wide Keys",
    tags: [T, "Keys", "Chord", "Warm", "Wide"],
    volume: 0.54,
    global: POLY,
    layers: [{ wave: PLUSH_KEYS, seconds: 0.5, octave: 0, volume: 0.85, settings: SPREAD }],
    settings: plain(1, SINE, 0.7, { kParamOctave: -1 }),
    decay: 2.2,
    sustain: 0.45,
    release: 0.15,
    effects: [dirt("kTube", 25, 50), squash(25), tone(3, 1), TIGHT, HALL],
    modulations: [[macro, "FXDistortion 0", "kParamDrive", 45], hall(4)],
    macros: ["Dirt", "Hall"],
  }),
  moving({
    name: "Clock Tower Keys",
    tags: [T, "Arp", "Hold a chord", "Bell", "Keys"],
    volume: 0.69,
    global: POLY,
    layers: [
      { wave: ARCADE_BELL, seconds: 0.25, octave: 1, volume: 0.6 },
      { wave: GLASS_KEYS, seconds: 0.3, octave: 0, volume: 0.75, settings: SPREAD },
    ],
    settings: { "ArpClip 0": SIXTEENTHS },
    decay: 0.45,
    release: 0.08,
    effects: [squash(25), tone(4, 2), TIGHT, HALL],
    modulations: [[macro, "Env 0", "kParamDecay", 15], hall(3)],
    macros: ["Longer", "Hall"],
    pattern: keys("0! 2 1 3 0+4! 2 3 1 0! 3 2 4 1+3! 2 5 4"),
    variations: [
      keys("0! . 3 2 . 4 1 . 0! 2x2 3 . 5 . 4 2"),
      keys("0+2! 3 4 5 1+3! 4 5 6 0+2! 3x3 4 5 2+4! 5 6x2 7"),
    ],
  }),
  // leads
  moving({
    name: "Sky Lead",
    tags: [T, "Lead", "Glide", "Wide", "Mono"],
    volume: 0.7,
    global: { ...GLIDE, kParamPortamentoTime: 0.09 },
    layers: [
      { wave: SKY_LEAD, seconds: 0.3, octave: 0, volume: 0.8, settings: SPREAD },
      { wave: SKY_LEAD, seconds: 0.5, octave: -1, volume: 0.6 },
    ],
    settings: { "LFO 7": { kParamBeatSync: false, kParamRate: 5.5, kParamRise: 0.4 } },
    release: 0.09,
    effects: [...LOUD, tone(3, 1), TIGHT, HALL],
    modulations: [
      [lfo + 7, "Oscillator 0", "kParamFine", 14],
      [modWheel, "Oscillator 0", "kParamFine", 40, lfo + 7],
      [macro, "WTOsc 0", "kParamTablePos", -60],
      hall(4),
    ],
    macros: ["Harder", "Hall"],
  }),
  moving({
    name: "Double Rainbow Lead",
    tags: [T, "Lead", "Supersaw", "Glide", "Mono"],
    volume: 0.68,
    global: { ...GLIDE, kParamPortamentoTime: 0.07 },
    layers: [{ wave: SKY_LEAD, seconds: 0.3, octave: 0, volume: 0.7, settings: SPREAD }],
    settings: {
      ...wideSaws(1, 0, 0.7),
      ...wideSaws(2, -1, 0.65, 3, { kParamUnisonStereo: 50 }),
      ...LOWCUT(0.3),
    },
    release: 0.08,
    effects: [...LOUD, tone(3, 1), TIGHT, HALL],
    modulations: [[macro, "Oscillator 1", "kParamDetune", 20], hall(4)],
    macros: ["Wider", "Hall"],
  }),
  moving({
    name: "Chip Hero",
    tags: [T, "Lead", "Chiptune", "Mono"],
    volume: 0.66,
    global: { ...GLIDE, kParamPortamentoTime: 0.03 },
    layers: [
      { wave: CHIP, seconds: 1, octave: 0, volume: 0.8 },
      { wave: CHIP, seconds: 1, octave: -1, volume: 0.65 },
    ],
    release: 0.04,
    drop: [12, 0.03],
    effects: [dirt("kDownsample", 8, 20), ...LOUD, tone(3, -1), HALL],
    modulations: [[macro, "FXDistortion 0", "kParamDrive", 45], hall(4)],
    macros: ["Crush", "Hall"],
  }),
  moving({
    name: "Robot Morse",
    tags: [T, "Arp", "Hold one key", "Robot", "Chops", "Stutter"],
    volume: 0.64,
    global: STACCATO,
    layers: [
      { wave: GATED_ROBOT, seconds: 0.12, octave: 0, volume: 0.85 },
      { wave: GATED_ROBOT, seconds: 0.2, octave: -1, volume: 0.65 },
    ],
    settings: { "ArpClip 0": { ...SIXTEENTHS, kParamGate: 88 } },
    release: 0.01,
    effects: [...LOUD, tone(4, 0)],
    modulations: [
      [macro, "WTOsc 0", "kParamTablePos", -80],
      [macro + 1, "FXDistortion 1", "kParamDrive", 50],
      [velocity, "Oscillator 0", "kParamVolume", 10],
    ],
    macros: ["Other vowel", "Dirt"],
    pattern: riff("0! _ 0 7 0! 12 _ 10 0! 0x2 7 5 0! _ 3x3 ."),
    variations: [
      riff("0! 0 . 0! 0 . 12 . 0! 0x3 . 7 . 10x2 12 ."),
      riff("0!x3 . 7x3 . 0!x2 5x2 10x2 12x2 15! . 12x4 ."),
      riff("0! _ _ 12x2 0! _ _ 7x2 0! _ 3 _ 5 _ 7x6 _"),
    ],
  }),
  // basses
  moving({
    name: "Singing Bass",
    tags: [T, "Bass", "Vocal", "Rich", "Mono"],
    volume: 0.64,
    sub: 0.7,
    layers: [
      { wave: SINGING_BASS, seconds: 0.6, volume: 0.85 },
      { wave: SINGING_BASS, seconds: 1.4, octave: 0, volume: 0.4, settings: SPREAD },
    ],
    release: 0.06,
    effects: [dirt("kTube", 30, 60), squash(35), tone(2, 0), TIGHT],
    modulations: [
      [macro, "WTOsc 0", "kParamTablePos", -80],
      [macro + 1, "FXDistortion 0", "kParamDrive", 50],
      [modWheel, "WTOsc 1", "kParamTablePos", -90],
    ],
    macros: ["Sing", "Dirt"],
  }),
  moving({
    name: "Wall of Bass",
    tags: [T, "Bass", "Reese", "Wide", "Heavy", "Mono"],
    volume: 0.6,
    sub: 0.85,
    layers: [
      { wave: WALL_BASS, seconds: 0.5, volume: 0.8 },
      {
        wave: WALL_BASS,
        seconds: 0.9,
        octave: 0,
        volume: 0.55,
        settings: { ...SPREAD, kParamUnison: 4, kParamDetune: 0.1 },
      },
    ],
    settings: wideSaws(2, -1, 0.45, 4),
    release: 0.06,
    effects: [dirt("kTapeSat", 35, 60), squash(45), tone(3, 0), TIGHT],
    modulations: [
      [macro, "Oscillator 2", "kParamVolume", 35],
      [macro + 1, "FXDistortion 0", "kParamDrive", 50],
    ],
    macros: ["Wall", "Dirt"],
  }),
  moving({
    name: "Reactor Bass",
    tags: [T, "Bass", "Dark", "Pulse", "Mono"],
    volume: 0.61,
    sub: 0.75,
    layers: [{ wave: REACTOR_BASS, seconds: 1, volume: 0.9 }],
    settings: {
      ...plain(1, SQUARE, 0.4, { kParamOctave: -1 }, TO_FILTER),
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "LadderMg",
        kParamFreq: 0.42,
        kParamReso: 25,
        kParamDrive: 40,
      },
      // in the mix, it gets quieter and louder again about three times per second
      "LFO 1": { kParamRate: bars(1 / 8) },
    },
    curves: { 1: line([0, 1], [0.8, 0.55], [1, 0]) },
    release: 0.05,
    effects: [dirt("kDiode2", 30, 50), squash(35), tone(3, 0)],
    modulations: [
      [lfo + 1, "VoiceFilter 0", "kParamFreq", 22],
      [macro, "VoiceFilter 0", "kParamFreq", 30],
      [macro + 1, "FXDistortion 0", "kParamDrive", 50],
      [modWheel, "LFO 1", "kParamRate", 8],
    ],
    macros: ["Open", "Dirt"],
  }),
  moving({
    name: "Bent Bass",
    tags: [T, "Bass", "Bouncy", "Slide", "Mono"],
    volume: 0.6,
    sub: 0.8,
    layers: [
      { wave: BENT_BASS, seconds: 0.25, volume: 0.9 },
      { wave: BENT_BASS, seconds: 0.4, octave: 0, volume: 0.4, settings: SPREAD },
    ],
    // each note sags a little, and comes back up
    settings: {
      "LFO 5": { kParamBeatSync: false, kParamRate: 1 / 0.24, kParamMode: "Envelope" },
      "Oscillator 4": { kParamEnable: true },
    },
    curves: { 5: line([0, 1], [0.45, 0], [1, 1]) },
    release: 0.05,
    effects: [dirt("kTube", 40, 70), squash(40), tone(3, 0), TIGHT],
    modulations: [
      ...[0, 1, 4].map((id): Modulations[number] => [
        lfo + 5,
        `Oscillator ${id}`,
        "kParamCoarsePit",
        3 * SEMITONE,
      ]),
      ...[0, 1, 4].map((id): Modulations[number] => [
        macro,
        `Oscillator ${id}`,
        "kParamCoarsePit",
        9 * SEMITONE,
        lfo + 5,
      ]),
      [macro + 1, "FXDistortion 0", "kParamDrive", 45],
    ],
    macros: ["Bend", "Dirt"],
  }),
  moving({
    name: "Long Slide Sub",
    tags: [T, "Bass", "Sub", "808", "Slide", "Mono"],
    volume: 0.63,
    global: { ...GLIDE, kParamPortamentoTime: 0.22 },
    sub: 0.6,
    layers: [{ wave: SLIDING_SUB, seconds: 1, volume: 0.95 }],
    release: 0.09,
    drop: [12, 0.04],
    effects: [dirt("kTube", 35, 60), squash(20), tone(2, 0)],
    modulations: [
      [macro, "FXDistortion 0", "kParamDrive", 50],
      [macro + 1, "Global", "kParamPortamentoTime", 15],
    ],
    macros: ["Dirt", "Slower slide"],
  }),
  // chords
  moving({
    name: "Skyline Saws",
    tags: [T, "Chord", "Supersaw", "Lead", "Bright", "Wide"],
    volume: 0.51,
    global: POLY,
    layers: [{ wave: DARK_SAWS, seconds: 0.2, octave: -1, volume: 0.55 }],
    settings: { ...wideSaws(1, 0, 0.8), ...wideSaws(2, 1, 0.5, 5), ...LOWCUT(0.28) },
    release: 0.07,
    effects: [squash(45), dirt("kSoftSat", 30, 60), tone(3, 3), TIGHT, HALL],
    modulations: [
      [macro, "Oscillator 2", "kParamVolume", 30],
      [modWheel, "VoiceFilter 0", "kParamFreq", 30],
      hall(4),
    ],
    macros: ["Brighter", "Hall"],
  }),
  moving({
    name: "Breathing Skyline",
    tags: [T, "Chord", "Supersaw", "Sidechain", "Wide"],
    volume: 0.52,
    global: POLY,
    layers: [{ wave: DARK_SAWS, seconds: 0.4, octave: -1, volume: 0 }],
    settings: {
      ...wideSaws(1, 0, 0),
      ...wideSaws(2, 1, 0, 5),
      ...LOWCUT(0.28),
      "LFO 6": DUCKS,
    },
    curves: { 6: DUCK },
    release: 0.05,
    effects: [squash(35), dirt("kSoftSat", 30, 60), tone(3, 2), TIGHT, HALL],
    modulations: [
      ...ducked(75, 0, 1),
      ...ducked(50, 2),
      [macro, "Oscillator 2", "kParamVolume", 30, lfo + 6],
      hall(4),
    ],
    macros: ["Brighter", "Hall"],
  }),
  moving({
    name: "Behind the Door",
    tags: [T, "Chord", "Filtered", "Sidechain", "Dark"],
    volume: 0.49,
    global: POLY,
    layers: [
      { wave: DARK_SAWS, seconds: 0.4, octave: -1, volume: 0, route: TO_FILTER },
      { wave: DARK_SAWS, seconds: 0.8, octave: 0, volume: 0, route: TO_FILTER, settings: SPREAD },
    ],
    settings: {
      ...wideSaws(2, 0, 0),
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL24",
        kParamFreq: 0.66,
        kParamReso: 12,
        kParamDrive: 25,
      },
      "LFO 6": DUCKS,
    },
    curves: { 6: DUCK },
    release: 0.05,
    effects: [squash(30), dirt("kTube", 25, 50), tone(3, 0), TIGHT, HALL],
    modulations: [
      ...ducked(80, 0, 1),
      ...ducked(70, 2),
      [macro, "VoiceFilter 0", "kParamFreq", 45],
      [modWheel, "VoiceFilter 0", "kParamFreq", 45],
      hall(4),
    ],
    macros: ["Open the door", "Hall"],
  }),
  moving({
    name: "Cloud Floor",
    tags: [T, "Pad", "Warm", "Wide"],
    volume: 0.61,
    global: POLY,
    layers: [
      { wave: PLUSH_KEYS, seconds: 3, octave: 0, volume: 0.6, settings: SPREAD },
      { wave: DARK_SAWS, seconds: 2, octave: -1, volume: 0.75, settings: SPREAD },
    ],
    settings: {
      ...wideSaws(2, 0, 0.4, 5),
      ...LOWCUT(0.35),
      "Env 0": { kParamAttack: 0.18, kParamRelease: 0.35 },
      "LFO 7": { kParamBeatSync: false, kParamRate: 0.3, kParamMode: "Free" },
    },
    effects: [squash(25), tone(3, 1), TIGHT, HALL],
    modulations: [
      [lfo + 7, "Oscillator 2", "kParamVolume", 15],
      [macro, "Oscillator 2", "kParamVolume", 35],
      hall(3),
    ],
    macros: ["Air", "Hall"],
  }),
  // effects and drums
  scene({
    name: "Skybreaker Kick",
    tags: [T, "Kick", "Drums", "Punch"],
    volume: 0.66,
    global: STACCATO,
    release: 0.4,
    size: -12,
    takes: [{ wave: SKY_KICK, pitch: 12, volume: 0.9 }],
    effects: [dirt("kTube", 20, 50), tone(2, 0, 70), room(0, 35, "kPlate")],
    modulations: [[macro + 1, "FXReverb 2", "kParamWet", 35]],
    macros: ["Bigger", "Room"],
  }),
  scene({
    name: "Skybreaker Snare",
    tags: [T, "Snare", "Drums", "Punch"],
    volume: 0.72,
    global: STACCATO,
    release: 0.4,
    size: -12,
    takes: [{ wave: SKY_SNARE, volume: 0.9 }],
    effects: [squash(30), dirt("kSoftSat", 30, 60), tone(3, 1, 200), room(8, 30, "kPlate")],
    modulations: [[macro + 1, "FXReverb 3", "kParamWet", 35]],
    macros: ["Bigger", "Room"],
  }),
  moving({
    name: "Falling Zap",
    tags: [T, "FX", "Zap", "Laser", "Mono"],
    volume: 0.71,
    global: STACCATO,
    layers: [
      { wave: SKY_LEAD, seconds: 0.08, octave: 0, volume: 0.8 },
      { wave: CHIP, seconds: 0.2, octave: -1, volume: 0.4 },
    ],
    decay: 0.22,
    release: 0.05,
    // from 1000 to 355 Hz in 50 ms
    drop: [18, 0.07],
    effects: [...LOUD, tone(4, 0), HALL],
    modulations: [[macro, "Env 3", "kParamDecay", 20], hall(3)],
    macros: ["Longer fall", "Hall"],
  }),
  moving({
    name: "Up Through the Clouds",
    tags: [T, "Riser", "FX", "Supersaw"],
    volume: 0.53,
    global: POLY,
    layers: [{ wave: DARK_SAWS, seconds: 1, octave: -1, volume: 0.6, route: TO_FILTER }],
    settings: {
      ...wideSaws(1, 0, 0.7),
      ...wideSaws(2, 1, 0.45, 5),
      "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
      "NoiseOsc 3": { kParamNoiseType: "White" },
      "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "MgL24",
        kParamFreq: 0.3,
        kParamReso: 20,
        kParamDrive: 25,
      },
      // four bars up, while the gate gets deeper
      "LFO 4": { kParamRate: bars(4), kParamMode: "Envelope" },
      "LFO 6": { kParamRate: bars(1 / 16) },
    },
    curves: { 4: line([0, 0], [0.5, 0.35], [1, 1]), 6: hits(1) },
    release: 0.05,
    effects: [squash(40), dirt("kSoftSat", 30, 60), tone(3, 1), TIGHT, HALL],
    modulations: [
      [lfo + 4, "VoiceFilter 0", "kParamFreq", 60],
      [lfo + 4, "Oscillator 3", "kParamVolume", 35],
      [lfo + 4, "Oscillator 1", "kParamCoarsePit", 12 * SEMITONE],
      [lfo + 4, "Oscillator 2", "kParamCoarsePit", 12 * SEMITONE],
      [lfo + 6, "Oscillator 1", "kParamVolume", 30, lfo + 4],
      [macro, "VoiceFilter 0", "kParamFreq", 30],
      hall(4),
    ],
    macros: ["Open", "Hall"],
  }),
  // whole drops from one key
  moving({
    name: "One Key Skybreaker",
    tags: [T, "Arp", "Hold one key", "Drop", "Supersaw", "Kick"],
    volume: 0.55,
    global: STACCATO,
    // the sub is the kick: it falls three octaves in 30 ms on each note
    sub: 0.95,
    layers: [
      { wave: WALL_BASS, seconds: 0.3, octave: -1, volume: 0 },
      { wave: SKY_LEAD, seconds: 0.3, octave: 1, volume: 0, settings: SPREAD },
    ],
    settings: {
      ...wideSaws(2, 0, 0),
      ...LOWCUT(0.3),
      "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 96 },
      "Env 2": { kParamAttack: 0, kParamDecay: 0.045, kParamSustain: 0 },
      "LFO 6": { kParamBeatSync: false, kParamRate: 1 / 0.42, kParamMode: "Envelope" },
    },
    curves: { 6: line([0, 0], [0.13, 0.03], [0.24, 1], [1, 0.85]) },
    release: 0.03,
    effects: [squash(40), dirt("kSoftSat", 30, 60), tone(2, 5), TIGHT],
    modulations: [
      [env + 2, "Oscillator 4", "kParamCoarsePit", 36 * SEMITONE],
      ...ducked(65, 0),
      ...ducked(60, 1),
      ...ducked(100, 2),
      [macro, "Oscillator 1", "kParamVolume", 30, lfo + 6],
      [macro + 1, "FXDistortion 1", "kParamDrive", 45],
    ],
    macros: ["Brighter", "Dirt"],
    pattern: riff("0! _ _ 0 _ _ 7! _ 3! _ _ 3 _ _ 10! _"),
    variations: [
      riff("0! _ _ _ 12! _ 10 _ -4! _ _ -4 _ 3! _ _"),
      riff("0! _ 0x3 _ 0! _ 7x2 5 3! _ 3x3 _ -2! _ 5x2 7x4"),
      riff("-4! _ _ _ -2! _ _ _ 0! _ _ 0 3! _ 5! 7"),
    ],
  }),
  moving({
    name: "Arcade Drift",
    tags: [T, "Arp", "Hold a chord", "Chiptune", "Bass", "Keys"],
    volume: 0.62,
    global: POLY,
    layers: [
      { wave: CHIP, seconds: 1, octave: 0, volume: 0.5 },
      { wave: GLASS_KEYS, seconds: 0.3, octave: 0, volume: 0.7, settings: SPREAD },
    ],
    settings: {
      ...plain(2, PULSE, 0.4, { kParamOctave: -1 }, TO_DIRECT),
      "ArpClip 0": { ...SIXTEENTHS, kParamGate: 70 },
    },
    decay: 0.35,
    sustain: 0.3,
    release: 0.05,
    effects: [...LOUD, tone(4, 1), TIGHT, HALL],
    modulations: [[macro, "Env 0", "kParamDecay", 15], hall(4)],
    macros: ["Longer", "Hall"],
    pattern: keys("0! . 0 2 . 1 . 3 0! . 2 3x2 . 4 1 ."),
    variations: [
      keys("0! 1 2 3 0! 1 2 4 0! 1 2 5 4 3 2 1x3"),
      keys("0+2! . . 1+3 . . 0+2! . . 2+4 . . 1+3! . 3+5x2 ."),
    ],
  }),
  moving({
    name: "Pixel Parade",
    tags: [T, "Arp", "Hold one key", "Lead", "Supersaw", "Glide"],
    volume: 0.62,
    global: { ...STACCATO, kParamPortamentoTime: 0.03 },
    layers: [
      { wave: SKY_LEAD, seconds: 0.2, octave: 0, volume: 0.75, settings: SPREAD },
      { wave: SINGING_BASS, seconds: 0.3, octave: -1, volume: 0.75 },
    ],
    settings: {
      ...wideSaws(2, 0, 0.45, 5),
      ...LOWCUT(0.3),
      "ArpClip 0": { ...SIXTEENTHS, kParamGate: 85 },
      "LFO 5": { kParamRate: bars(1) },
    },
    curves: { 5: steps(0.2, 0.9, 0.4, 1, 0.1, 0.7, 0.5, 1) },
    release: 0.03,
    effects: [...LOUD, tone(3, 1), TIGHT, HALL],
    modulations: [
      [lfo + 5, "Oscillator 2", "kParamVolume", 25],
      [macro, "Oscillator 2", "kParamDetune", 20],
      hall(4),
    ],
    macros: ["Wider", "Hall"],
    pattern: riff("0! _ 12 7 _ 10 12! _ 15 14 _ 12 7! _ 10x2 5"),
    variations: [
      riff("0! 7 12 . 0! 7 14 . 0! 7 15 14 12! 10 7 3"),
      riff("12! _ _ 10 _ _ 7! _ 3 _ 5x3 _ 7! _ 0 ."),
    ],
  }),
];
