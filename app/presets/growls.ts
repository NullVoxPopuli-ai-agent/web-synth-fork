import { SOURCES } from "#synth/patch.ts";

import * as maw from "./growl-waves.ts";
import { crush, FLANGER, free, sweep, synced } from "./kit.ts";
import { dirt, squash } from "./moving.ts";
import * as raw from "./palette-waves.ts";
import { PULSE, type Recipe, SAW, SINE, SQUARE, steps, TRIANGLE } from "./recipe.ts";
import { cycle, kind, osc, shot, tab, uni } from "./sound.ts";
import { line } from "./speech.ts";

const { env, lfo, modWheel, note, random1 } = SOURCES;

const growl = kind("Growl", 140);
const beast = { follow: 0.35, pitch: 6 };

export const GROWLS: Recipe[] = [
  growl("Lion With a Subwoofer", ["Bass", "Animal", "Roar"], 0.86, {
    parts: [shot(maw.LION, 0.9, beast), osc(SINE, 0.5, -1)],
    play: "mono",
    shape: [0.001, 1, 1, 0.15],
    falls: [5, 0.6],
  }),
  growl("Angry Dog, Do Not Pet", ["Animal", "Snarl", "Bite"], 0.85, {
    parts: [shot(maw.DOG_SNARL, 0.9, beast)],
    play: "mono",
    shape: [0.001, 1, 1, 0.08],
    sub: 0.4,
  }),
  growl("Crocodile Bellow", ["Bass", "Animal", "Deep"], 0.76, {
    parts: [shot(maw.CROCODILE, 0.9, { follow: 0.35, pitch: 9 })],
    play: "mono",
    shape: [0.001, 1, 1, 0.2],
    fx: [["FXChorus", { kParamWet: 40, kParamRate: 0.3 }]],
  }),
  growl("T-Rex at the Dentist", ["Animal", "Roar", "Scream"], 0.64, {
    parts: [shot(maw.DINOSAUR, 0.9, beast), osc(SAW, 0.45, -2)],
    play: "mono",
    sub: 0.55,
    shape: [0.001, 1, 1, 0.15],
    fx: [["FXBode", { kParamShift: 25, kParamRange: 300, kParamWet: 45 }], dirt("kTube", 40, 50)],
  }),
  growl("Demon Reads the Terms", ["Voice", "Demon", "Metal"], 0.72, {
    parts: [shot(maw.DEMON, 0.9, beast), shot(maw.DEMON, 0.5, { follow: 0.35, pitch: 1 })],
    play: "mono",
    sub: 0.6,
    shape: [0.001, 1, 1, 0.1],
  }),
  growl("Death Metal Warm-Up", ["Voice", "Metal", "Held"], 0.7, {
    parts: [cycle(maw.FALSE_CORDS, 0.9, 0.9, -2)],
    play: "glide",
    hiss: [26, "Pink", true],
    set: { "LFO 7": free(27) },
    moves: [[lfo + 7, "Oscillator 0", "kParamVolume", -45]],
    fx: [dirt("kTapeSat", 60, 80), squash(40)],
  }),
  growl("Five Vowel Fury", ["Bass", "Talking", "Vowels"], 0.65, {
    parts: [tab(maw.FIVE_VOWELS, 1, 0.9, -1)],
    play: "glide",
    set: { "LFO 0": { kParamBeatSync: true, kParamMode: "Retrig", ...synced(1) } },
    sub: 0.6,
    fx: [dirt("kSoftClip", 45, 70), squash(40)],
  }),
  growl("Two Beaks Arguing", ["Bass", "Yai", "Formant"], 0.65, {
    parts: [cycle(maw.BEAK, 0.3, 0.9, -1)],
    play: "glide",
    sub: 0.6,
    fx: [dirt("kDiode1", 45, 60)],
  }),
  growl("Mouthwash Monster", ["Bass", "Gargle", "Wet"], 0.74, {
    parts: [cycle(maw.GARGLE, 0.42, 0.9, -1), osc(SINE, 0.4, -1)],
    play: "glide",
    filter: ["L24", 0.62, 35, 20],
    set: { "LFO 7": free(11) },
    moves: [[lfo + 7, "VoiceFilter 0", "kParamFreq", 25]],
  }),
  growl("Tooth Comb", ["Bass", "Notches", "Sharp"], 0.55, {
    parts: [cycle(maw.TEETH, 0.75, 0.9, -1, uni(2, 0.05))],
    play: "glide",
    sub: 0.7,
    fx: [dirt("kXShaper", 35, 60), squash(35)],
  }),
  growl("Ratchet Throat", ["Bass", "Stepped", "Clicky"], 0.64, {
    parts: [tab(maw.RATCHET, 1, 0.9, -1)],
    play: "glide",
    set: {
      "LFO 0": { kParamBeatSync: true, kParamMode: "Retrig", ...synced(1 / 2), kParamSmooth: 0 },
    },
    sub: 0.6,
    fx: [dirt("kHardClip", 30, 50)],
  }),
  growl("Gremlin in the Drill Bit", ["Lead", "Drill", "Screech"], 0.69, {
    parts: [cycle(maw.DRILL_BIT, 0.17, 0.9, -1)],
    play: "glide",
    sub: 0.6,
    glide: 0.12,
    fx: [dirt("kOverdrive", 40, 50)],
  }),
  growl("Hollow Maw", ["Bass", "Hollow", "Wub"], 0.67, {
    parts: [tab(maw.HOLLOW_MAW, 1, 0.9, -1)],
    play: "glide",
    set: { "LFO 0": { kParamBeatSync: true, kParamMode: "Retrig", ...synced(1 / 6) } },
    curves: { 0: line([0, 0], [0.35, 1], [1, 0]) },
    sub: 0.4,
  }),
  growl("Three Throats, One Chord", ["Chords", "Voice", "Wide"], 0.56, {
    parts: [cycle(maw.SPLIT_THROAT, 0.5, 0.8, -1, uni(3, 0.1))],
    shape: [0.01, 1, 1, 0.1],
    fx: [dirt("kTube", 30, 50), squash(40)],
  }),
  growl("Talking Tractor", ["Bass", "Talking", "Engine"], 0.7, {
    parts: [osc(SAW, 0.8, -1), osc(PULSE, 0.6, -2)],
    play: "glide",
    filter: ["FormantONE", 0, 45, 60],
    wobble: [
      1,
      100,
      line([0, 0.75], [0.12, 0], [0.4, 0], [0.5, 0.5], [0.7, 0.5], [0.8, 1], [1, 0.75]),
    ],
    set: { "LFO 7": free(19) },
    moves: [
      [lfo + 7, "Oscillator 0", "kParamVolume", -50],
      [lfo + 7, "Oscillator 1", "kParamVolume", -30],
    ],
    fx: [squash(40)],
  }),
  growl("Riddim Goblin", ["Bass", "Riddim", "Triplets"], 0.55, {
    parts: [osc(SQUARE, 0.8, -1, {}, ["kASYMPosNeg", 0.5])],
    play: "glide",
    gate: [1 / 12, line([0, 1], [0.6, 1], [0.62, 0], [1, 0])],
    set: { "LFO 7": synced(1 / 2) },
    moves: [[lfo + 7, "WTOsc 0", "kParamWarp", 45]],
    sub: 0.5,
    fx: [
      ["FXFlanger", { kParamRate: 0.6, kParamWet: 60, kParamDepth: 90, kParamFeedback: 85 }],
      squash(60),
    ],
  }),
  growl("Machine Gun Tonsils", ["Bass", "Tearout", "Fast"], 0.59, {
    parts: [osc(SAW, 0.8, -1, {}, ["kSync", 0.2]), osc(SAW, 0.4, -1, { kParamFine: 14 })],
    play: "glide",
    gate: [1 / 32, steps(1, 0.1)],
    set: { "LFO 7": synced(1 / 4) },
    moves: [[lfo + 7, "WTOsc 0", "kParamWarp", 75]],
    fx: [dirt("kHardClip", 60, 80), sweep("BP12", 0.6, 10)],
    sub: 0.9,
  }),
  growl("Printer With Rabies", ["Bass", "Digital", "Crushed"], 0.75, {
    parts: [osc(SAW, 0.8, 0), osc(SQUARE, 0.5, 1)],
    play: "glide",
    fx: [crush(35, 100)],
    set: { "LFO 7": { ...synced(1 / 2), kParamSmooth: 0 } },
    curves: { 7: steps(0.1, 0.8, 0.3, 1, 0.5, 0.2, 0.9, 0) },
    moves: [[lfo + 7, "FXDistortion 0", "kParamDrive", 55]],
    sub: 0.35,
  }),
  growl("Origami Beast", ["Bass", "Folded", "Smooth"], 0.69, {
    parts: [osc(SINE, 0.9, -1, {}, ["kDistSinFold", 0.15])],
    play: "glide",
    set: { "LFO 7": synced(1 / 3) },
    moves: [
      [lfo + 7, "WTOsc 0", "kParamWarp", 65],
      [modWheel, "WTOsc 0", "kParamWarp", 25],
    ],
  }),
  growl("Ogre Out of Tune With Physics", ["Bass", "Metallic", "Shifted"], 0.59, {
    parts: [osc(PULSE, 0.8, 0), osc(TRIANGLE, 0.6, -1)],
    play: "glide",
    fx: [
      [
        "FXBode",
        {
          kParamShift: -60,
          kParamRange: 700,
          kParamFeedback: 55,
          kParamDelayTime: 0.004,
          kParamWet: 80,
        },
      ],
      dirt("kTapeSat", 50, 70),
    ],
    set: { "LFO 7": synced(1 / 2) },
    moves: [[lfo + 7, "FXBode 0", "kParamShift", 60]],
    sub: 0.7,
  }),
  growl("Wolverine at 43 Hertz", ["Bass", "Rough", "Buzz"], 0.58, {
    parts: [osc(SAW, 0.8, -1, uni(3, 0.06, 40))],
    play: "glide",
    filter: ["L24", 0.3, 55, 60],
    set: { "LFO 7": free(43), "LFO 8": synced(1) },
    moves: [
      [lfo + 7, "VoiceFilter 0", "kParamFreq", 40],
      [lfo + 8, "LFO 7", "kParamRate", 22],
    ],
    sub: 0.5,
  }),
  growl("Flying Saucer With a Grudge", ["Bass", "Ring", "Alien"], 0.64, {
    parts: [osc(TRIANGLE, 0.9, 0, {}, ["kRM_OSC", 1]), osc(SQUARE, 0, 0, { kParamCoarsePit: 5 })],
    play: "glide",
    set: { "LFO 7": synced(1 / 4) },
    moves: [[lfo + 7, "Oscillator 1", "kParamCoarsePit", 24]],
    fx: [dirt("kRectify", 40, 45)],
    sub: 0.8,
  }),
  growl("Phase Vortex", ["Bass", "Phaser", "Swirl"], 0.66, {
    parts: [osc(SAW, 0.7, -1, uni(4, 0.12, 60))],
    play: "glide",
    fx: [
      [
        "FXPhaser",
        {
          kParamRate: 5.8,
          kParamWet: 100,
          kParamDepth: 85,
          kParamFeedback: 88,
          kParamNumPoles: 10,
          kParamFreq: 700,
        },
      ],
      squash(45),
    ],
    sub: 0.6,
  }),
  growl("Swamp Gas Emergency", ["Bass", "Acid", "Bubbling"], 0.71, {
    parts: [osc(PULSE, 0.8, -2), osc(SINE, 0.4, -1)],
    play: "glide",
    filter: ["LadderAcid", 0.25, 88, 50],
    wobble: [1 / 1, 70, steps(0.2, 0.9, 0.05, 0.5, 0.75, 0.1, 1, 0.35, 0.6, 0, 0.85, 0.25)],
  }),
  growl("Demon Rewound", ["Voice", "Reversed", "Swell"], 0.69, {
    parts: [tab(maw.FALSE_CORDS, 1.4, 0.8, -1), tab(raw.CHOIR_OH, 1.4, 0.4, 0)],
    play: "mono",
    shape: [1.3, 0.05, 0, 0.03],
    falls: [-12, 1.2],
    filter: ["H12", 0.12, 20, 30],
    fx: [dirt("kSoftSat", 40, 60)],
  }),
  growl("Whale With Indigestion", ["Bass", "Slow", "Slide"], 0.58, {
    parts: [cycle(raw.THROAT_SONG, 2.2, 0.7, -2), osc(SINE, 0.5, 0, {}, ["kFMP_OSC", 0.45])],
    play: "glide",
    glide: 0.4,
    shakes: [3.1, 160],
    falls: [-7, 0.7],
    fx: [dirt("kTube", 50, 70), FLANGER],
  }),
  growl("Growl and Response", ["Riff", "Funny", "Two voices"], 0.59, {
    parts: [cycle(maw.BEAK, 0.2, 0.7, -1), cycle(maw.HOLLOW_MAW, 0.14, 0.7, -1)],
    riffs: ["0! _ 0 . 12! . 12 12 -2! _ _ . 10! 9 7 ."],
    set: { "Oscillator 0": { kParamVolume: 0.7 }, "Oscillator 1": { kParamVolume: 0 } },
    moves: [
      [SOURCES.alternate1, "Oscillator 0", "kParamVolume", -70],
      [SOURCES.alternate1, "Oscillator 1", "kParamVolume", 80],
    ],
    sub: 0.5,
    fx: [dirt("kStompBox", 35, 60)],
  }),
  growl("Chainsaw Beatboxer", ["Riff", "FM", "Drums"], 0.73, {
    parts: [
      shot(raw.TRAP_SNARE, 0.35, { follow: 0 }),
      osc(SINE, 0.8, -1, {}, ["kFMX_OSC2", 0.35]),
      osc(SINE, 0, 0, { kParamCoarsePit: 0 }),
    ],
    riffs: ["0! _ . 0 0 . 0! . 3! _ . 3 -2 -2 -2! ."],
    set: { "Env 3": { kParamAttack: 0, kParamDecay: 0.14, kParamSustain: 0.15 } },
    moves: [
      [env + 3, "WTOsc 1", "kParamWarp", 60],
      [random1, "Oscillator 2", "kParamCoarsePit", 12],
      [note, "WTOsc 1", "kParamWarp", -10],
    ],
    fx: [squash(45)],
  }),
];
