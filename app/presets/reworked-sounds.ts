import { SOURCES } from "#synth/patch.ts";

import { TONGUE } from "./didgeridoo-waves.ts";
import { BIG_SNARE, ORCHESTRA } from "./eighties-waves.ts";
import { GLASS_HIT } from "./foley-waves.ts";
import { DEMON } from "./growl-waves.ts";
import { LATEX_BASS } from "./hyper-waves.ts";
import { CHORUS, crush, DEEP_CHORUS, FLANGER, PHASER, sweep } from "./kit.ts";
import { dirt, room, squash, wide } from "./moving.ts";
import * as raw from "./palette-waves.ts";
import { tone } from "./phat.ts";
import {
  bars,
  HOLLOW,
  PULSE,
  type Recipe,
  SAW,
  SINE,
  SQUARE,
  steps,
  THIN_PULSE,
  TRIANGLE,
  VOCAL,
} from "./recipe.ts";
import { cycle, hit, kind, osc, shot, tab, uni } from "./sound.ts";
import { line } from "./speech.ts";

const { env, lfo, modWheel } = SOURCES;

const midtempo = kind("Midtempo bass", 100);
const phat = kind("Phat");
const hardwave = kind("Hardwave", 140);
const aggrotech = kind("Aggrotech", 138);
const hyperpop = kind("Hyperpop", 150);
const synthwave = kind("Synthwave", 100);
const eighties = kind("80s", 116);
const didge = kind("Didgeridoo", 100);
const color = kind("Color bass", 140);
const ebm = kind("EBM", 122);
const kawaii = kind("Kawaii future bass", 150);
const electro = kind("French electro", 122);
const neuro = kind("Neurofunk", 174);
const techno = kind("Hard techno", 150);
const cyber = kind("Cyberpunk", 105);
const liquid = kind("Liquid neuro", 100);
const hexd = kind("Hexd", 140);
const dreamwave = kind("Dreamwave", 90);
const darkwave = kind("Darkwave", 118);
const witch = kind("Witch house", 70);
const amapiano = kind("Amapiano", 112);
const whimsy = kind("Whimsy", 110);
const phonk = kind("Drift phonk", 140);
const dream = kind("Dreamsynth", 110);
const argent = kind("Argent metal", 120);

const dariacore = kind("Dariacore", 170);
const futurepop = kind("Futurepop", 132);

const BLINK = steps(1, 0, 0.6, 0, 1, 1, 0, 0.3);

export const REWORKED_SOUNDS: Record<string, Recipe[]> = {
  "Midtempo bass": [
    midtempo("Subway Predator", ["Bass", "Metallic", "Dark"], 0.63, {
      parts: [
        cycle(raw.NARROW, 3.5, 0.7, -1),
        osc(TRIANGLE, 0.6, -1, {}, ["kFM_OSC2", 0.35]),
        osc(SINE, 0, 0, { kParamCoarsePit: 6 }),
      ],
      play: "glide",
      sub: 0.6,
      fx: [dirt("kDiode2", 45, 60), squash(35)],
    }),
    midtempo("Chrome Panther", ["Bass", "Talking", "Purr"], 0.61, {
      parts: [cycle(raw.YOI, 2.4, 0.9, -1, uni(2, 0.05))],
      play: "glide",
      sub: 0.6,
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 24, kParamMode: "Free" } },
      moves: [[lfo + 7, "Oscillator 0", "kParamVolume", 45]],
      fx: [dirt("kTube", 35, 60)],
    }),
    midtempo("Night City Siren", ["Lead", "Siren", "Slow"], 0.73, {
      parts: [osc(TRIANGLE, 0.8, 1), osc(TRIANGLE, 0.5, 0)],
      play: "mono",
      set: { "LFO 7": { kParamRate: 0.65 } },
      moves: [
        [lfo + 7, "Oscillator 0", "kParamCoarsePit", 9.4],
        [lfo + 7, "Oscillator 1", "kParamCoarsePit", 9.4],
      ],
      fx: [dirt("kSinFold", 30, 60), room(18, 65)],
    }),
  ],
  Phat: [
    phat("Stadium Lead", ["Lead", "Brass", "Huge"], 0.69, {
      parts: [tab(raw.TRUMPET, 0.7, 0.8, 0, uni(4, 0.1)), cycle(raw.FIFTHS, 2, 0.6, -1)],
      play: "glide",
      sub: 0.5,
      shape: [0.008, 1, 1, 0.06],
      fx: [dirt("kTube", 35, 50), squash(25)],
    }),
    phat("Brass Knuckles", ["Stab", "Brass", "Punchy"], 0.86, {
      parts: [shot(raw.HORN_STAB, 0.8), osc(SINE, 0.7, -1)],
      play: "mono",
      falls: [12, 0.04],
      shape: [0.001, 0.6, 0.2, 0.08],
      fx: [dirt("kTapeSat", 40, 60), squash(30)],
    }),
    phat("Cellar Reese", ["Bass", "Reese", "Dark"], 0.48, {
      parts: [osc(HOLLOW, 0.8, -1, { kParamFine: -11 }), osc(HOLLOW, 0.8, -1, { kParamFine: 12 })],
      play: "glide",
      filter: ["Phase48N", 0.35, 55, 40],
      wobble: [4, 40],
      sub: 0.7,
      fx: [dirt("kTube", 30, 50)],
    }),
    phat("Truck Horn Bass", ["Bass", "Horn", "Loud"], 0.63, {
      parts: [
        cycle(raw.OBOE, 3, 0.8, -1),
        cycle(raw.OBOE, 3.7, 0.7, -1, { kParamCoarsePit: 4 }),
        cycle(raw.HARMONICA, 2, 0.6, -1, { kParamCoarsePit: -5 }),
      ],
      play: "mono",
      falls: [-2, 0.08],
      sub: 0.5,
      shape: [0.03, 1, 1, 0.06],
      fx: [dirt("kSoftClip", 45, 70)],
    }),
    phat("Growl Daddy", ["Bass", "Growl", "Vocal"], 0.64, {
      parts: [cycle(raw.THROAT_SONG, 0.32, 0.7, -1), osc(PULSE, 0.6, -2)],
      play: "glide",
      sub: 0.6,
      filter: ["LadderAcid", 0.6, 25, 70],
      wobble: [1 / 4, 25],
      fx: [squash(30)],
    }),
  ],
  Hardwave: [
    hardwave("Avalanche Warning", ["Effect", "Siren", "Rumble"], 1.12, {
      parts: [
        shot(raw.THUNDER, 0.7),
        osc(SQUARE, 0.4, 1),
        osc(SQUARE, 0.4, 1, { kParamCoarsePit: 6 }),
      ],
      play: "mono",
      filter: ["B12", 0.6, 15, 20],
      gate: [1 / 1, line([0, 1], [0.6, 1], [0.65, 0.2], [1, 0.2])],
    }),
    hardwave("Midnight Ski Lift", ["Sequence", "Pluck", "Cold"], 0.97, {
      parts: [tab(raw.EPIANO, 0.4, 0.8, 1)],
      riffs: ["0! . 7 . 3 . 10 . 0! . 7 . 2 . 12 ."],
      fx: [DEEP_CHORUS, room(18)],
      shape: [0.001, 0.3, 0, 0.15],
    }),
    hardwave("Glacier Reese", ["Bass", "Reese", "Slow"], 0.58, {
      parts: [osc(TRIANGLE, 0.8, -1, uni(5, 0.2, 60), ["kDistSinFold", 0.3])],
      play: "glide",
      filter: ["LN12", 0.42, 60, 30],
      wobble: [2, 45],
      sub: 0.7,
    }),
    hardwave("Frostbite Growl", ["Bass", "Growl", "Icy"], 0.65, {
      parts: [cycle(raw.SPARSE, 0.6, 0.8, -1), osc(SQUARE, 0.4, -1, {}, ["kSync", 0.3])],
      play: "glide",
      sub: 0.7,
      set: { "LFO 7": { kParamRate: 9.5 } },
      moves: [[lfo + 7, "WTOsc 1", "kParamWarp", 50]],
      fx: [dirt("kSineShaper", 40, 50), squash(30)],
    }),
  ],
  Aggrotech: [
    aggrotech("Cyber Goth Stomp Lead", ["Lead", "Square", "Riff"], 0.65, {
      parts: [osc(SQUARE, 0.8, 0, {}, ["kQuantize", 0.55])],
      riffs: ["0! . 0 12 . 0 3! . 0 . 0 12 . 0 -2! ."],
      shape: [0.001, 0.18, 0.4, 0.03],
      fx: [
        ["FXBode", { kParamShift: 12, kParamRange: 200, kParamWet: 40 }],
        dirt("kDiode1", 45, 60),
      ],
    }),
    aggrotech("Biohazard Hoover", ["Lead", "Hoover", "Toxic"], 0.78, {
      parts: [cycle(raw.PWM, 0.18, 0.7, 0), osc(SINE, 0.7, -1, {}, ["kFM_OSC", 0.4])],
      play: "glide",
      glide: 0.14,
      falls: [-19, 0.25],
      filter: ["CombN", 0.42, 55, 30],
      wobble: [1 / 1, 35],
      fx: [["FXChorus", { kParamWet: 60, kParamRate: 1.2, kParamDepth: 16 }]],
    }),
  ],
  Hyperpop: [
    hyperpop("Gigasaw Candy", ["Lead", "Formant", "Sweet"], 0.77, {
      parts: [osc(SAW, 0.6, 0, uni(7, 0.12)), osc(THIN_PULSE, 0.4, 0)],
      play: "glide",
      sub: 0.6,
      filter: ["FormantTWB", 0.2, 20, 20],
      wobble: [1 / 2, 70, steps(0, 0.5, 1, 0.25)],
      fx: [squash(35), tone(5, 3)],
    }),
    hyperpop("Trance Riff Princess", ["Pluck", "Riff", "Bright"], 0.68, {
      parts: [tab(raw.CLAVINET, 0.3, 0.7, 0, uni(3, 0.08)), osc(SQUARE, 0.5, 0)],
      riffs: ["0! 12 0 7 . 12 3! 15 3 10 . 15 5! 17 7 19"],
      sub: 0.4,
      shape: [0.001, 0.16, 0, 0.04],
      fx: [squash(35)],
    }),
    hyperpop("Latex Bass", ["Bass", "Latex", "Squeaky"], 0.65, {
      parts: [cycle(LATEX_BASS, 0.24, 0.8, -1), osc(SINE, 0.5, 0, {}, ["kFM_OSC", 0.25])],
      play: "glide",
      glide: 0.09,
      sub: 0.7,
      falls: [9, 0.06],
      filter: ["FlangeL6P", 0.45, 45, 30],
      wobble: [1 / 8, 25],
    }),
  ],
  Synthwave: [
    synthwave("Chrome Stallion", ["Lead", "Guitar", "Solo"], 0.62, {
      parts: [cycle(raw.FIFTHS, 1.2, 0.6, 0), tab(raw.FEEDBACK, 3, 0.7, 0)],
      play: "glide",
      shakes: [5.7, 30],
      fx: [dirt("kOverdrive", 45, 70), sweep("L12", 0.68, 5), room(14)],
    }),
    synthwave("Miami Homicide Brass", ["Brass", "Stab", "Dark"], 1.5, {
      parts: [shot(raw.LOW_BRASS, 0.8, { pitch: 5 }), hit(BIG_SNARE, 0.35)],
      play: "mono",
      shape: [0.001, 0.8, 0.3, 0.12],
      fx: [CHORUS],
    }),
    synthwave("Final Boss Credits", ["Lead", "Chip", "Choir"], 0.62, {
      parts: [tab(raw.STAIRS, 1, 0.5, 0), cycle(raw.CHOIR_OH, 3, 0.7, 0, uni(3, 0.1))],
      shape: [0.02, 1, 1, 0.25],
      shakes: [5.5, 20],
      sub: 0.3,
    }),
    synthwave("Leather Jacket Solo", ["Lead", "Saxophone", "Gritty"], 0.66, {
      parts: [cycle(raw.SAX, 0.9, 0.8, 0)],
      play: "glide",
      glide: 0.08,
      falls: [-3, 0.07],
      shakes: [6, 34],
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 31, kParamMode: "Free" } },
      moves: [[lfo + 7, "Oscillator 0", "kParamVolume", 30]],
      fx: [dirt("kDiode1", 35, 60)],
    }),
    synthwave("Radio Tower at Sundown", ["Pad", "Beacon", "Pulse"], 0.41, {
      parts: [osc(SINE, 0.6, 1), osc(HOLLOW, 0.6, 0, uni(4, 0.12)), osc(SINE, 0.3, 2)],
      filter: ["PP12", 0.45, 30],
      wobble: [2, 30],
      shape: [0.25, 1, 1, 0.5],
      set: { "LFO 7": { kParamRate: 0.65 } },
      curves: { 7: BLINK },
      moves: [[lfo + 7, "Oscillator 2", "kParamVolume", -30]],
    }),
    synthwave("Sunset Boulevard Sync", ["Lead", "Sync", "Screaming"], 0.63, {
      parts: [osc(SAW, 0.8, 0, {}, ["kSync", 0.75])],
      play: "glide",
      set: {
        "Env 2": { kParamAttack: 0.001, kParamDecay: 1.4, kParamSustain: 0.1 },
        "WTOsc 0": { kParamWarp: 0.15 },
      },
      moves: [[env + 2, "WTOsc 0", "kParamWarp", 70]],
      fx: [FLANGER, dirt("kTube", 25, 50)],
    }),
    synthwave("Turbo Button", ["Bass", "Chip", "Octaves"], 0.89, {
      parts: [tab(raw.STAIRS, 1, 0.9, -1), osc(PULSE, 0.35, 0)],
      riffs: ["0! 12 0 12 0! 12 0 12 3! 15 3 15 -2! 10 -2 10"],
      sub: 0.4,
      shape: [0.001, 0.14, 0.2, 0.02],
    }),
    synthwave("Convertible Lead", ["Lead", "Soft", "Glide"], 0.73, {
      parts: [tab(raw.WHISTLE, 1, 0.6, 1), osc(TRIANGLE, 0.7, 0, {}, ["kPWM", 0.3])],
      play: "glide",
      glide: 0.16,
      shakes: [5.2, 24],
      shape: [0.03, 1, 1, 0.15],
      fx: [DEEP_CHORUS],
    }),
    synthwave("Heatwave Brass Stabs", ["Brass", "Chords", "Stab"], 0.83, {
      parts: [tab(raw.TRUMPET, 0.35, 0.6, 0, uni(3, 0.1)), osc(SQUARE, 0.3, -1)],
      chords: ["0+1+2! . . 0+1+2 . . 0+1+2! _ . . 0+1+2 . 0+1+2! . . ."],
      filter: ["MgL12", 0.5, 10, 25],
      opens: [25, 0.12],
      shape: [0.004, 0.3, 0.3, 0.05],
    }),
    synthwave("Last Train to Neo City", ["Rhythm", "Train", "Loop"], 1.05, {
      parts: [hit(raw.STEAM, 0.4, 5), hit(raw.TURNSTILE, 0.35, -5), osc(SINE, 0.7, -1)],
      riffs: ["0! 0? 0 0 0! 0? 0 0 3! 3? 3 3 5! 5? 7 7"],
      shape: [0.001, 0.16, 0.2, 0.03],
      falls: [12, 0.03],
    }),
    synthwave("Sunset Speedway", ["Sequence", "Chords", "Drive"], 0.78, {
      parts: [tab(raw.MUTED_GUITAR, 0.5, 0.8, 0), osc(TRIANGLE, 0.3, 1)],
      chords: ["0 0 2 0 1 0 2 0 0 0 3 0 1 0 2 1"],
      shape: [0.001, 0.3, 0, 0.05],
      fx: [CHORUS, squash(25)],
    }),
    synthwave("Knight Driver", ["Bass", "Sequence", "FM"], 0.94, {
      parts: [tab(raw.DIGITAL_BASS, 0.25, 0.8)],
      riffs: ["0! 0 1 0 0 0 1 0 -1! -1 0 -1 -1 -1 0 -1"],
      fx: [FLANGER],
      sub: 0.4,
      shape: [0.001, 0.16, 0.15, 0.02],
    }),
    synthwave("Training Montage", ["Keys", "Riff", "Anthem"], 0.73, {
      parts: [tab(raw.GRAND, 0.9, 0.8, 0), tab(raw.TRUMPET, 0.5, 0.35, 0)],
      chords: ["0+1+2! . 0+1+2 . 0+1+2 . 0 0 1+2+3! . 1+2+3 . 0 . 0+1+2 ."],
      shape: [0.001, 0.8, 0.1, 0.08],
      fx: [CHORUS],
    }),
  ],
  "80s": [
    eighties("Arena Poly Brass", ["Brass", "Poly", "Swell"], 0.94, {
      parts: [
        tab(raw.TRUMPET, 1.6, 0.6, 0, { kParamFine: -7 }),
        tab(raw.TRUMPET, 2.1, 0.6, 0, { kParamFine: 8 }),
      ],
      filter: ["MgL12", 0.3, 5, 10],
      opens: [28, 0.9],
      shape: [0.06, 1, 1, 0.2],
      fx: [room(12)],
    }),
    eighties("Aerobics Class", ["Sequence", "Clavinet", "Bouncy"], 1.26, {
      parts: [tab(raw.CLAVINET, 0.4, 0.6, 0), hit(raw.CONGA, 0.4)],
      riffs: ["0! . 7 0 . 12 . 7 0! . 7 0 10 . 12 ."],
      shape: [0.001, 0.2, 0, 0.03],
      fx: [CHORUS],
    }),
    eighties("Hard Sync Heroics", ["Lead", "Sync", "Vowel"], 0.69, {
      parts: [osc(SINE, 0.9, 0, {}, ["kSyncWindow", 0.3])],
      play: "glide",
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 0.9, kParamMode: "Retrig" } },
      moves: [[lfo + 7, "WTOsc 0", "kParamWarp", 50]],
      shakes: [5.8, 26],
      fx: [dirt("kTapeSat", 30, 50)],
    }),
    eighties("Quarter in the Slot", ["Effect", "Arcade", "Coin"], 1.05, {
      parts: [shot(GLASS_HIT, 0.5, { pitch: 9 }), osc(SQUARE, 0.5, 1)],
      play: "mono",
      set: { "Env 2": { kParamAttack: 0, kParamHold: 0.09, kParamDecay: 0.001, kParamSustain: 0 } },
      moves: [[env + 2, "Oscillator 1", "kParamCoarsePit", -3.9]],
      shape: [0.001, 0.7, 0, 0.2],
    }),
  ],
  Didgeridoo: [
    didge("Kookaburra Gossip", ["Animal", "Laughing"], 1.32, {
      parts: [shot(raw.CROW, 0.5, { pitch: 9 }), cycle(TONGUE, 0.13, 0.7, -1)],
      play: "mono",
      riffs: ["0! 0 0 . 12! 0 0 0 0! 0 . 12 12 . 0 0"],
    }),
    didge("Wakka Wakka", ["Rhythm", "Tabla", "Talking"], 1.1, {
      parts: [hit(raw.TABLA, 0.5), cycle(TONGUE, 0.3, 0.8, -1)],
      riffs: ["0! 0 . 0 0! . 0? 0 0! 0 . 0x2 0! . 5 ."],
      shape: [0.001, 1, 1, 0.03],
    }),
    didge("Tongue Twister", ["Comb", "Fast", "Metallic"], 0.82, {
      parts: [cycle(TONGUE, 0.9, 0.9, -1)],
      play: "mono",
      filter: ["CombP", 0.5, 65, 20],
      wobble: [1, 45, steps(0, 0.8, 0.2, 1, 0.1, 0.5, 0.9, 0.3)],
      gate: [1 / 4, steps(1, 0.2, 0.8, 0.2, 1, 0.5)],
    }),
    didge("Growling Hollow Log", ["Drum", "Drone", "Wood"], 0.72, {
      parts: [
        hit(raw.WOODBLOCK, 0.6, -17),
        cycle(raw.THROAT_SONG, 4, 0.4, -1),
        osc(PULSE, 0.4, -1),
      ],
      play: "mono",
      filter: ["L24", 0.36, 25, 60],
      shape: [0.001, 1, 0.8, 0.1],
    }),
    didge("Circular Breathing", ["Drone", "Breath", "Slow"], 0.89, {
      parts: [cycle(TONGUE, 6, 0.8, -1, uni(3, 0.07)), shot(raw.WIND, 0.35)],
      gate: [2, line([0, 0.25], [0.3, 1], [0.7, 0.9], [0.85, 0.15], [1, 0.25])],
      hiss: [22, "Pink", true],
      shape: [0.3, 1, 1, 0.5],
      fx: [room(20, 70)],
    }),
  ],
  "Color bass": [
    color("Stained Glass Growl", ["Bass", "Choir", "Resonant"], 0.46, {
      parts: [cycle(raw.CHOIR_OH, 0.22, 0.8, -1), tab(raw.SPARSE, 1.2, 0.5, 0)],
      play: "glide",
      sub: 0.7,
      filter: ["Combs", 0.55, 60, 20],
      wobble: [1 / 2, 30, steps(0.2, 0.8, 0.5, 1)],
    }),
    color("Bismuth Crystal", ["Pluck", "Chord", "Metallic"], 0.72, {
      parts: [
        osc(SINE, 0.7, 0, {}, ["kFM_OSC2", 0.22]),
        osc(SINE, 0.4, 1, { kParamCoarsePit: 7 }),
        osc(SINE, 0.4, 0, { kParamCoarsePit: 15 }),
      ],
      sub: 0.5,
      play: "mono",
      shape: [0.001, 0.7, 0.1, 0.2],
      fx: [dirt("kLinFold", 30, 50), squash(35), wide(25)],
    }),
    color("Liquid Crystal Chords", ["Chords", "Vocoder", "Wet"], 0.51, {
      parts: [cycle(raw.DIGITAL_WIND, 0.7, 0.6, 0, uni(4, 0.12)), osc(VOCAL, 0.5, 0, uni(3, 0.1))],
      filter: ["PP12", 0.45, 55, 20],
      wobble: [1 / 4, 40],
      fx: [squash(35)],
    }),
    color("Prism Chord Bass", ["Bass", "Chord", "Organ"], 0.65, {
      parts: [
        tab(raw.PIPES, 1, 0.7, -1),
        tab(raw.PIPES, 1, 0.6, -1, { kParamCoarsePit: 7 }),
        tab(raw.PIPES, 1, 0.6, 0, { kParamCoarsePit: 3 }),
      ],
      play: "mono",
      filter: ["Comb2", 0.5, 50, 20],
      opens: [30, 0.4],
      sub: 0.8,
      fx: [dirt("kSoftSat", 45, 60), squash(45)],
    }),
    color("Glass Dolphin Growl", ["Bass", "Squeal", "Glassy"], 0.71, {
      parts: [cycle(raw.WHISTLE, 1, 0.5, 2), osc(TRIANGLE, 0.7, -1, {}, ["kSync", 0.45])],
      play: "glide",
      sub: 0.7,
      set: { "LFO 7": { kParamRate: 18 } },
      moves: [
        [lfo + 7, "Oscillator 0", "kParamCoarsePit", -12],
        [lfo + 7, "WTOsc 1", "kParamWarp", 40],
      ],
      fx: [["FXBode", { kParamShift: 10, kParamRange: 150, kParamWet: 35 }], squash(35)],
    }),
  ],
  EBM: [
    ebm("Megaphone Command", ["Voice", "Shout", "Mono"], 0.81, {
      parts: [shot(DEMON, 0.9, { follow: 0.35, pitch: 14 }), hit(raw.WHIP, 0.3)],
      play: "mono",
      riffs: ["0! . . . 0! . . 0 0! . . . 3! . -2! ."],
      shape: [0.001, 0.22, 0.2, 0.04],
      fx: [sweep("B12", 0.6, 45), dirt("kHardClip", 45, 70)],
      sub: 0.5,
    }),
    ebm("Drill Sergeant Stab", ["Stab", "Orchestra", "Command"], 0.76, {
      parts: [shot(ORCHESTRA, 0.7, { pitch: -5 }), hit(raw.WHIP, 0.4)],
      play: "mono",
      riffs: ["0! . . . 0! . 0! . . . 0! . 3! _ . ."],
      shape: [0.001, 1, 1, 0.06],
      fx: [dirt("kDiode1", 30, 50)],
    }),
  ],
  "Kawaii future bass": [
    kawaii("Mochi Bounce Chords", ["Chords", "Bouncy", "Soft"], 0.68, {
      parts: [osc(TRIANGLE, 0.7, 0, uni(5, 0.14)), tab(raw.MARIMBA, 0.4, 0.5, 1)],
      gate: [1 / 2, line([0, 0], [0.12, 1], [0.33, 0], [0.4, 1], [0.62, 0], [0.7, 1], [1, 0])],
      falls: [-5, 0.09],
      sub: 0.3,
      fx: [wide(20)],
    }),
    kawaii("Pudding Jiggle", ["Bass", "Wobble", "Glide"], 0.57, {
      parts: [osc(SINE, 0.9, -1, {}, ["kFM_OSC", 0.2]), osc(TRIANGLE, 0.4, 0)],
      play: "glide",
      set: { "LFO 7": { kParamRate: 9.5, kParamMode: "Retrig" } },
      moves: [
        [lfo + 7, "Oscillator 0", "kParamCoarsePit", 3.2],
        [lfo + 7, "Oscillator 1", "kParamCoarsePit", 3.2],
        [lfo + 7, "WTOsc 0", "kParamWarp", 35],
      ],
      fx: [dirt("kSoftClip", 40, 60)],
    }),
  ],
  "French electro": [
    electro("Waters of Gasoline", ["Bass", "Distorted", "Riff"], 0.67, {
      parts: [tab(raw.PICK_BASS, 0.5, 0.9), osc(SQUARE, 0.4, -1)],
      riffs: ["0! . 0 0? . 12 0 . 3! . 3 . -2! -2 . 10"],
      sub: 0.4,
      shape: [0.001, 0.25, 0.3, 0.02],
      fx: [
        dirt("kStompBox", 55, 75),
        ["FXFilter", { kParamType: "N12", kParamFreq: 0.5, kParamReso: 50 }],
      ],
      moves: [[modWheel, "FXFilter 1", "kParamFreq", 40]],
    }),
    electro("Hoover in Church", ["Lead", "Organ", "Hoover"], 0.72, {
      parts: [cycle(raw.PIPES, 0.7, 0.6, 0, uni(3, 0.2)), cycle(raw.PWM, 0.4, 0.5, -1)],
      play: "glide",
      glide: 0.2,
      falls: [7, 0.25],
      filter: ["French", 0.6, 30, 50],
      fx: [room(20, 70)],
    }),
    electro("Leather Cathedral", ["Chords", "Choir", "Heavy"], 0.61, {
      parts: [shot(raw.CHOIR_STAB, 0.8, { pitch: -5 }), osc(SQUARE, 0.4, -1)],
      play: "mono",
      gate: [1 / 4, line([0, 1], [0.6, 0.8], [0.7, 0], [1, 0])],
      fx: [dirt("kDiode2", 50, 70), squash(45)],
    }),
  ],
  Neurofunk: [
    neuro("Snarling Turbine", ["Bass", "Machine", "Rough"], 0.6, {
      parts: [
        shot(raw.POWER_DRILL, 0.8, { pitch: -9 }),
        osc(SINE, 0.5, -1, {}, ["kFM_OSC2", 0.3]),
        osc(SINE, 0, 1, { kParamCoarsePit: 3.3 }),
      ],
      play: "glide",
      filter: ["Scream3LP", 0.45, 60, 30],
      wobble: [1 / 2, 45, steps(0, 0.4, 1, 0.2)],
      sub: 0.7,
    }),
    neuro("Yoi Machine", ["Bass", "Yoi", "Talking"], 0.64, {
      parts: [cycle(raw.YOI, 0.35, 0.9, -1)],
      play: "glide",
      sub: 0.7,
      falls: [5, 0.08],
      fx: [dirt("kDiode1", 30, 50), squash(45)],
    }),
    neuro("Cybernetic Swamp Thing", ["Bass", "Wet", "Bubbling"], 0.6, {
      parts: [osc(SAW, 0.7, -1, {}, ["kPD_OSC", 0.4]), osc(SINE, 0, -2)],
      play: "glide",
      filter: ["SampHold", 0.55, 40, 20],
      wobble: [1 / 4, 40],
      sub: 0.7,
      fx: [["FXFilter", { kParamType: "Phase36P", kParamFreq: 0.4, kParamReso: 60 }], squash(35)],
      moves: [[lfo + 5, "WTOsc 0", "kParamWarp", 40]],
    }),
    neuro("Bone Conduction", ["Bass", "Hollow", "Knocking"], 0.65, {
      parts: [hit(raw.WOODBLOCK, 0.5, -9), cycle(raw.CLARINET, 0.4, 0.8, -1)],
      riffs: ["0! . . 0 . . 3! _ . 0 . 0 -2! _ 0 ."],
      sub: 0.6,
      fx: [dirt("kSinFold", 50, 60), squash(35)],
    }),
    neuro("Laser Scalpel", ["Lead", "Thin", "Precise"], 1.0, {
      parts: [osc(SINE, 0.8, 1, {}, ["kFM_OSC", 0.45]), osc(THIN_PULSE, 0.4, 0)],
      play: "glide",
      glide: 0.03,
      filter: ["BN12", 0.62, 60, 30],
      wobble: [1 / 1, 35],
    }),
  ],
  "Hard techno": [
    techno("Factory Gate Stab", ["Stab", "Metal", "Impact"], 0.66, {
      parts: [shot(raw.RAVE_STAB, 0.7), hit(raw.PRESS, 0.5, 4)],
      play: "mono",
      riffs: ["0! . . 0 . . 0! . . 0 . . 0! . 3 ."],
      fx: [dirt("kHardClip", 45, 60), room(14)],
      shape: [0.001, 1, 1, 0.08],
    }),
    techno("Acid Rust Bath", ["Acid", "Riff", "Folded"], 0.76, {
      parts: [osc(TRIANGLE, 0.9, -1, {}, ["kDistSinFold", 0.6])],
      riffs: ["0! 0 12 0 3! 0? 0 15 0! 0 10 0 0! 6 0 12"],
      filter: ["LadderAcid", 0.35, 88, 80],
      opens: [42, 0.11],
      shape: [0.001, 0.2, 0.3, 0.02],
      fx: [dirt("kRectify", 35, 40)],
    }),
  ],
  Cyberpunk: [
    cyber("Megacorp Anthem", ["Brass", "Choir", "Cinematic"], 0.62, {
      parts: [
        tab(raw.TRUMPET, 2.6, 0.6, -1, uni(3, 0.08)),
        cycle(raw.CHOIR_OH, 3, 0.6, 0, uni(3, 0.12)),
      ],
      shape: [0.15, 1, 1, 0.4],
      sub: 0.3,
      fx: [dirt("kTapeSat", 35, 50), room(18, 65)],
    }),
    cyber("Riot Van Siren", ["Lead", "Siren", "Alarm"], 0.85, {
      parts: [osc(PULSE, 0.7, 1)],
      play: "mono",
      filter: ["B12", 0.62, 40, 50],
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 3.4, kParamMode: "Free" } },
      curves: { 7: line([0, 0], [0.15, 1], [1, 0]) },
      moves: [[lfo + 7, "Oscillator 0", "kParamCoarsePit", 9.4]],
      fx: [FLANGER],
    }),
    cyber("Hover Taxi", ["Lead", "Engine", "Glide"], 0.86, {
      parts: [
        osc(TRIANGLE, 0.7, 0, uni(3, 0.1), ["kAM_OSC", 0.6]),
        osc(SINE, 0, -2),
        cycle(raw.DIGITAL_WIND, 0.9, 0.4, 0),
      ],
      play: "glide",
      glide: 0.25,
      fx: [PHASER],
    }),
    cyber("Zero Day Bass", ["Bass", "Bitcrushed", "Glitch"], 0.69, {
      parts: [cycle(raw.CHIP_NOISE, 0.5, 0.35, -1), osc(SQUARE, 0.7, -1)],
      play: "mono",
      sub: 0.7,
      gate: [1 / 2, steps(1, 1, 0.2, 1, 0, 1, 1, 0.2)],
      fx: [crush(32, 70)],
    }),
    cyber("Rain on Chrome", ["Texture", "Pad", "Weather"], 0.57, {
      parts: [shot(raw.RAIN, 0.45), cycle(raw.SPARSE, 3, 0.4, 0), osc(SINE, 0.6, 0, uni(3, 0.12))],
      shape: [0.4, 1, 1, 0.9],
      fx: [DEEP_CHORUS, room(26, 65)],
    }),
  ],
  "Liquid neuro": [
    liquid("Fractal Zipper", ["Bass", "Zipper", "Fast"], 0.72, {
      parts: [osc(SQUARE, 0.7, -1, {}, ["kRemap_2", 0.4]), osc(SAW, 0.4, 0, {}, ["kMirror", 0.3])],
      play: "glide",
      sub: 0.7,
      set: { "LFO 7": { kParamRate: 26 } },
      curves: { 7: line([0, 0], [1, 1]) },
      moves: [
        [lfo + 7, "WTOsc 0", "kParamWarp", 60],
        [lfo + 7, "WTOsc 1", "kParamWarp", 50],
      ],
      fx: [squash(35)],
    }),
  ],
  Hexd: [
    hexd("Melting Hard Drive", ["Effect", "Falling", "Data"], 0.89, {
      parts: [shot(raw.DIAL_UP, 0.4, { pitch: -7 }), osc(SQUARE, 0.5, 0)],
      play: "mono",
      falls: [19, 2.2],
      fx: [crush(45, 100)],
    }),
    hexd("Shareware Trance", ["Pluck", "Trance", "8-bit"], 0.92, {
      parts: [tab(raw.STAIRS, 0.5, 0.6, 1), tab(raw.KALIMBA, 0.5, 0.6, 0)],
      chords: ["0 1 2 3 1 2 3 4 0 1 2 3 2 3 4 5"],
      shape: [0.001, 0.2, 0, 0.15],
      fx: [crush(42, 90)],
    }),
    hexd("Blue Screen Bass", ["Bass", "Frozen", "Stutter"], 0.65, {
      parts: [osc(THIN_PULSE, 0.8, -1, {}, ["kASYMPosNeg", 0.6]), osc(SINE, 0.7, -1)],
      play: "mono",
      gate: [1 / 8, line([0, 1], [0.5, 1], [0.52, 0.3], [1, 0.3])],
      fx: [crush(50, 80)],
    }),
  ],
  Dreamwave: [
    dreamwave("Fireworks Over the Pier", ["Texture", "Sparkle", "Slow"], 0.88, {
      parts: [
        shot(raw.THUNDER, 0.35, { pitch: 10 }),
        osc(SINE, 0.5, 2),
        osc(TRIANGLE, 0.6, 0, uni(4, 0.12)),
      ],
      falls: [-7, 0.5],
      shape: [0.05, 1.8, 0.4, 0.8],
      gate: [1 / 16, line([0, 1], [1, 0.35])],
      fx: [room(24, 65)],
    }),
  ],
  Darkwave: [
    darkwave("Velvet Coffin Bass", ["Bass", "Bowed", "Slow"], 0.79, {
      parts: [cycle(raw.CLARINET, 2, 0.8, -1), cycle(raw.HARMONICA, 3, 0.4, -1)],
      play: "glide",
      glide: 0.1,
      filter: ["MgL12", 0.42, 5, 20],
      shape: [0.05, 1, 1, 0.12],
      shakes: [4.2, 16],
      fx: [CHORUS],
    }),
  ],
  "Witch house": [
    witch("Triangle Coven", ["Pad", "Percussion", "Ritual"], 0.81, {
      parts: [
        shot(raw.TAIKO, 0.8, { pitch: -4 }),
        osc(TRIANGLE, 0.6, 0, { kParamCoarsePit: 3 }, ["kDistLinFold", 0.3]),
        osc(TRIANGLE, 0.6, -1, { kParamCoarsePit: 6 }, ["kDistLinFold", 0.3]),
      ],
      play: "mono",
      shape: [0.02, 1, 0.8, 0.8],
      shakes: [0.5, 40],
      fx: [crush(18, 40), room(26, 70)],
    }),
  ],
  Amapiano: [
    amapiano("Sunset Rhodes", ["Keys", "Electric piano", "Chords"], 0.63, {
      parts: [tab(raw.REED_PIANO, 1.8, 0.8, 0), tab(raw.EPIANO, 1.4, 0.4, 1)],
      shape: [0.001, 1.8, 0, 0.18],
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 4.6, kParamMode: "Free" } },
      moves: [
        [lfo + 7, "Oscillator 0", "kParamPan", 35],
        [lfo + 7, "Oscillator 1", "kParamPan", -35],
      ],
      fx: [dirt("kTube", 22, 50)],
    }),
  ],
  Whimsy: [
    whimsy("Tiny Wizard Lead", ["Lead", "Oboe", "Tiny"], 1.11, {
      parts: [cycle(raw.BAGPIPE, 0.5, 0.6, 1), cycle(raw.OBOE, 0.8, 0.5, 1)],
      play: "glide",
      glide: 0.05,
      falls: [12, 0.05],
      shakes: [9, 45],
    }),
  ],
  "Drift phonk": [
    phonk("Blown Subwoofer", ["Bass", "808", "Torn"], 0.75, {
      parts: [osc(SINE, 1, -1, {}, ["kDistRectify", 0.5]), shot(raw.CRACKLE, 0.25)],
      play: "glide",
      falls: [18, 0.05],
      shape: [0.001, 1.6, 0.2, 0.15],
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 38, kParamMode: "Free" } },
      moves: [[lfo + 7, "WTOsc 1", "kParamWarp", 40]],
      fx: [dirt("kHardClip", 45, 60)],
    }),
  ],
  Dreamsynth: [
    dream("Titanium Unicorn Charge", ["Lead", "Bagpipe", "Epic"], 0.76, {
      parts: [cycle(raw.BAGPIPE, 2, 0.6, 0, uni(3, 0.08)), tab(raw.TRUMPET, 1, 0.6, -1)],
      play: "glide",
      sub: 0.6,
      gate: [1 / 4, line([0, 1], [0.3, 0.6], [0.34, 1], [0.62, 0.6], [0.67, 1], [1, 0.6])],
      fx: [dirt("kTapeSat", 40, 60), wide(25)],
    }),
  ],
  "Argent metal": [
    argent("Rip Lead", ["Lead", "Guitar", "Shred"], 0.61, {
      parts: [tab(raw.MUTED_GUITAR, 0.7, 0.8, 1), cycle(raw.FEEDBACK, 1.3, 0.5, 0)],
      riffs: ["0 3 7 12 7 3 0 6 0 5 8 12 8 5 1 6"],
      step: 1 / 32,
      fx: [dirt("kHardClip", 65, 80), squash(35)],
      shape: [0.001, 0.5, 0.4, 0.03],
    }),
  ],
  Dariacore: [
    dariacore("Trampoline Lawsuit", ["Mallet", "Bouncy", "Riff"], 0.74, {
      parts: [
        hit(raw.OIL_DRUM, 0.4, 5),
        tab(raw.MARIMBA, 0.6, 0.9, 0),
        tab(raw.CLAVINET, 0.5, 0.5, -1),
      ],
      riffs: ["0! 12 . 7 0! . 19 12 5! 17 . 12 -2! 10 7 ."],
      falls: [12, 0.09],
      shape: [0.001, 0.3, 0.1, 0.05],
      sub: 0.5,
      fx: [dirt("kSoftSat", 45, 60)],
    }),
  ],
  Futurepop: [
    futurepop("Heartbeat Protocol", ["Drums", "Pulse", "Glass"], 0.61, {
      parts: [hit(raw.HEARTBEAT, 0.9), cycle(raw.DIGITAL_WIND, 3, 0.6, 0, uni(3, 0.1))],
      shape: [0.15, 1, 0.9, 0.2],
      set: { "LFO 7": { kParamRate: bars(1 / 2) } },
      curves: { 7: line([0, 0], [0.04, 1], [0.2, 0], [0.24, 0.7], [0.45, 0], [1, 0]) },
      moves: [[lfo + 7, "Oscillator 1", "kParamVolume", 45]],
      sub: 0.4,
    }),
  ],
};
