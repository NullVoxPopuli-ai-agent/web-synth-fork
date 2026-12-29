import { SOURCES } from "#synth/patch.ts";

import * as drum from "./drum-waves.ts";
import { crush, DEEP_CHORUS, FLANGER, sweep } from "./kit.ts";
import { dirt, room, squash } from "./moving.ts";
import * as raw from "./palette-waves.ts";
import { type Recipe, SAW, SINE, SQUARE, TRIANGLE } from "./recipe.ts";
import { shaped } from "./shape-drums.ts";
import { cycle, kind, osc, shot, tab, uni } from "./sound.ts";

import type { Wave } from "./waves.ts";

const { env, modWheel, velocity } = SOURCES;

const struck = (wave: Wave, volume = 0.9, pitch = 3, follow = 0.2) =>
  shot(wave, volume, { pitch, follow, settings: { kParamPitchBendTrack: true } });
const rings = (release: number): [number, number, number, number] => [0.0005, 1, 1, release];

const cymbal = kind("Cymbal", 120);
const snare = kind("Snare", 120);
const cymbalShape = shaped("Cymbal");
const snareShape = shaped("Snare");

export const CYMBALS: Recipe[] = [
  cymbal("Paper Thin Crash", ["Crash", "Bright", "Real"], 0.92, {
    parts: [struck(drum.THIN_CRASH)],
    shape: rings(1.2),
  }),
  cymbal("Big Dark Crash", ["Crash", "Dark", "Real"], 0.87, {
    parts: [struck(drum.DARK_CRASH, 0.9, -1)],
    shape: rings(1.4),
  }),
  cymbal("Marching Band Clash", ["Clash", "Orchestra", "Real"], 0.85, {
    parts: [struck(drum.CLASH)],
    shape: rings(1.4),
  }),
  cymbal("Grabbed by the Drummer", ["Choke", "Short", "Real"], 0.93, {
    parts: [struck(drum.CHOKED)],
    shape: rings(0.3),
  }),
  cymbal("Suspended, Hit With a Mallet", ["Orchestra", "Warm", "Real"], 0.9, {
    parts: [struck(drum.SUSPENDED, 0.9, -4)],
    shape: rings(1.6),
  }),
  cymbal("Trashy China", ["China", "Trashy", "Metal"], 0.64, {
    parts: [struck(drum.CHINA)],
    shape: rings(0.8),
  }),
  cymbal("Splash in a Puddle", ["Splash", "Small", "Short"], 0.95, {
    parts: [struck(drum.SPLASH)],
    shape: rings(0.6),
  }),
  cymbal("Stack of Broken Cymbals", ["Stack", "Dry", "Trashy"], 0.7, {
    parts: [struck(drum.STACK, 0.9, 0)],
    shape: rings(0.3),
    fx: [dirt("kSoftClip", 30, 60)],
  }),
  cymbal("Jazz Club Ride", ["Ride", "Ping", "Real"], 0.98, {
    parts: [struck(drum.PING)],
    shape: rings(1.2),
  }),
  cymbal("Dry Ride, No Reverb Budget", ["Ride", "Dry", "Dark"], 1.09, {
    parts: [struck(drum.DRY_RIDE, 0.9, -6)],
    shape: [0.0005, 0.6, 0, 0.3],
    fx: [["FXEQ", { kParamFreq1: 500, kParamGain1: 5, kParamFreq2: 6500, kParamGain2: -9 }]],
  }),
  cymbal("Ride Bell, Exactly There", ["Bell", "Ride", "Real"], 1.04, {
    parts: [struck(drum.HIGH_BELL, 0.9, 3, 0.4)],
    shape: rings(1),
  }),
  cymbal("Cup of Brass", ["Bell", "Dark", "Tuned"], 0.95, {
    parts: [struck(drum.CUP, 0.9, 0, 1)],
    shape: rings(1),
  }),
  cymbal("Ride With Loose Rivets", ["Ride", "Sizzle", "Long"], 1.06, {
    parts: [struck(drum.SIZZLE)],
    shape: rings(1.4),
  }),
  cymbal("Belly Dancer's Finger Cymbals", ["Bell", "Small", "Real"], 0.91, {
    parts: [struck(drum.FINGER, 0.9, 0, 0.5)],
    shape: rings(1.2),
  }),
  cymbal("Gong Bath", ["Gong", "Deep", "Real"], 0.81, {
    parts: [struck(drum.TAM, 0.9, 0, 0.5)],
    shape: rings(2),
  }),
  cymbalShape("Closed Hat", ["Hat", "Short", "Real"], 0.7, {
    isMetal: true,
    high: { pitch: 8.45, detune: 0, blend: 77, bend: 0.31, hit: 37, held: 20, decay: 0.012 },
    middle: { pitch: 55.7, detune: 0.18, blend: 27, bend: 0.99, hit: 35, held: 79, decay: 0.097 },
    body: { pitch: 39.6, level: 17, seconds: 0.14, falls: 39 },
    ring: { pitch: 16.9, level: 25, seconds: 0.053 },
    noise: { color: 0.52, hit: 77, held: 100, decay: 0.35 },
    highPass: { cutoff: 0.439, resonance: 38, opens: -15 },
    bandPass: { cutoff: 0.69, resonance: 13, opens: -40 },
    opensFor: 0.024,
    shape: [0.0012, 0.88, 64],
    tone: [627, 18, 1500, 15],
    level: 0.24,
    release: 0.15,
  }),

  cymbal("Sloshy Hat at the Punk Show", ["Hat", "Loose", "Punk"], 0.6, {
    parts: [struck(drum.LOOSE_HAT, 0.9, -2)],
    shape: rings(0.4),
    fx: [dirt("kTube", 45, 60)],
  }),
  cymbalShape("Open Hat", ["Hat", "Open", "Real"], 0.7, {
    isMetal: true,
    high: { pitch: 42.1, detune: 0.38, blend: 94, bend: 0.98, hit: 38, held: 66, decay: 1.7 },
    middle: { pitch: 8.84, detune: 0.65, blend: 13, bend: 0.31, hit: 38, held: 54, decay: 0.62 },
    body: { pitch: 25.3, level: 98, seconds: 0.026, falls: 17 },
    ring: { pitch: -2.28, level: 100, seconds: 0.12 },
    noise: { color: 0.15, hit: 73, held: 28, decay: 0.21 },
    highPass: { cutoff: 0.634, resonance: 26, opens: -30 },
    bandPass: { cutoff: 0.525, resonance: 18, opens: 50 },
    opensFor: 0.028,
    shape: [0.02, 4.8, 58],
    tone: [133, -17, 4772, 8.4],
    level: 0.25,
    release: 0.06,
  }),

  cymbal("Foot on the Hat", ["Hat", "Chick", "Real"], 1.01, {
    parts: [struck(drum.FOOT_HAT, 0.9, 0)],
    shape: rings(0.15),
  }),
  cymbal("Six Squares in a Tin Box", ["Hat", "Analog", "Metallic"], 0.94, {
    parts: [
      osc(SQUARE, 0.7, 4, { kParamPitchTrack: false, kParamCoarsePit: 1.7 }, ["kRM_OSC", 0.9]),
      osc(SQUARE, 0.6, 4, { kParamPitchTrack: false, kParamCoarsePit: 6.3 }),
      osc(SQUARE, 0.5, 5, { kParamPitchTrack: false, kParamCoarsePit: 3.9 }, ["kFM_OSC", 0.4]),
    ],
    shape: [0.0005, 0.14, 0, 0.1],
    filter: ["H24", 0.68, 25, 20],
    macros: ["Longer"],
    moves: [[SOURCES.macro + 2, "Env 0", "kParamDecay", 25]],
  }),
  cymbal("Trap Hat, One Coffee", ["Hat", "Trap", "Tiny"], 1.2, {
    parts: [struck(raw.TIGHT_HAT, 0.8, 0, 0.4), struck(drum.HAT, 0.35, 9, 0.4)],
    shape: [0.0005, 0.07, 0, 0.05],
  }),
  cymbal("Bowed by a Ghost", ["Bowed", "Eerie", "Slow"], 0.93, {
    parts: [struck(drum.BOWED, 0.9, 0, 1)],
    shape: rings(0.6),
    fx: [room(15)],
  }),
  cymbal("Two Mallets and a Crescendo", ["Swell", "Orchestra", "Riser"], 0.88, {
    parts: [struck(drum.SWELL, 0.9, 0)],
    shape: rings(0.7),
  }),
  cymbal("Drumstick Down the Grooves", ["Scrape", "Effect", "Real"], 0.9, {
    parts: [struck(drum.SCRAPE, 0.9, 0)],
    shape: rings(0.3),
  }),
  cymbal("Crash in Reverse", ["Reverse", "Riser", "Transition"], 0.87, {
    parts: [struck(drum.BACKWARDS_CRASH, 0.9, 0)],
    shape: rings(0.02),
    fx: [FLANGER],
  }),
  cymbal("Cymbal Eaten by an Arcade", ["Crash", "8-bit", "Crushed"], 1.32, {
    parts: [struck(drum.THIN_CRASH, 0.9, 0, 0.6)],
    shape: [0.0005, 0.7, 0, 0.2],
    fx: [crush(72, 100), sweep("B12", 0.62, 30)],
  }),
  cymbal("Crash Frozen Mid-Air", ["Pad", "Metallic", "Held"], 0.99, {
    parts: [cycle(raw.SPARSE, 5, 0.6, 1, uni(5, 0.4, 100)), struck(drum.SUSPENDED, 0.6, 0)],
    shape: [0.001, 1, 1, 0.4],
    fx: [DEEP_CHORUS, sweep("H12", 0.4, 0)],
  }),
  cymbal("Hat in a Wind Tunnel", ["Hat", "Open", "Filtered"], 1.37, {
    parts: [struck(drum.OPEN_HAT, 0.8, 0), struck(drum.FOOT_HAT, 0.6, 4)],
    shape: rings(0.3),
    fx: [sweep("BP12", 0.55, 65)],
    set: { "Env 3": { kParamAttack: 0, kParamDecay: 0.5, kParamSustain: 0 } },
    moves: [
      [env + 3, "FXFilter 0", "kParamFreq", 30],
      [modWheel, "FXFilter 0", "kParamFreq", 25],
    ],
  }),
];

export const SNARES: Recipe[] = [
  snareShape("Studio Snare, Take 9", ["Acoustic", "Tight", "Real"], 0.69, {
    high: { pitch: 2.57, detune: 0.35, blend: 96, bend: 0.29, hit: 50, held: 67, decay: 0.2 },
    middle: { pitch: 19.9, detune: 0.32, blend: 9, bend: 0.72, hit: 100, held: 95, decay: 0.052 },
    body: { pitch: 40, level: 57, seconds: 0.025, falls: 29 },
    ring: { pitch: 5.69, level: 67, seconds: 0.15 },
    noise: { color: 0.45, hit: 86, held: 100, decay: 0.051 },
    highPass: { cutoff: 0.325, resonance: 0, opens: -19 },
    bandPass: { cutoff: 0.3, resonance: 58, opens: 41 },
    opensFor: 0.1,
    shape: [0.017, 1.8, 82],
    tone: [587, 3.1, 9575, -18],
    level: 0.46,
    release: 0.4,
  }),

  snare("Forgot to Turn the Snares On", ["Acoustic", "Tom", "Real"], 0.81, {
    parts: [struck(drum.SNARES_OFF, 0.9, 0, 0.6)],
    shape: rings(0.5),
  }),
  snareShape("Power Ballad Snare", ["Gated", "Big", "Rock"], 0.51, {
    high: { pitch: 59.1, detune: 0.61, blend: 0, bend: 0.96, hit: 34, held: 7, decay: 0.017 },
    middle: { pitch: 62.9, detune: 0.98, blend: 65, bend: 0.64, hit: 100, held: 92, decay: 0.16 },
    body: { pitch: -22.6, level: 84, seconds: 0.26, falls: 11 },
    ring: { pitch: -4.63, level: 51, seconds: 0.56 },
    noise: { color: 0.39, hit: 0, held: 94, decay: 0.06 },
    highPass: { cutoff: 0.844, resonance: 28, opens: -28 },
    bandPass: { cutoff: 0.355, resonance: 4, opens: 22 },
    opensFor: 0.5,
    shape: [0.01, 1.3, 56],
    tone: [357, 16, 8109, -18],
    level: 0.36,
    release: 0.02,
    fx: [
      ["FXReverb", { kParamType: "kPlate", kParamSize: 14, kParamWet: 45 }],
      squash(80),
      dirt("kTapeSat", 40, 60),
    ],
  }),

  snareShape("Funky Drummer's Cousin", ["Break", "Vinyl", "Lo-fi"], 0.53, {
    high: { pitch: -14.7, detune: 0.67, blend: 81, bend: 0.37, hit: 19, held: 26, decay: 0.2 },
    middle: { pitch: -15.6, detune: 0.92, blend: 94, bend: 0.11, hit: 100, held: 39, decay: 0.24 },
    body: { pitch: 2.17, level: 81, seconds: 0.15, falls: 12 },
    ring: { pitch: 16, level: 25, seconds: 0.28 },
    noise: { color: 0.69, hit: 97, held: 24, decay: 0.47 },
    highPass: { cutoff: 0.426, resonance: 60, opens: -47 },
    bandPass: { cutoff: 0.632, resonance: 11, opens: -22 },
    opensFor: 0.021,
    shape: [0.0014, 1.5, 67],
    tone: [229, 6.7, 9643, -18],
    level: 0.64,
    release: 0.3,
    fx: [
      crush(45, 60),
      dirt("kTapeSat", 45, 80),
      ["FXEQ", { kParamFreq1: 260, kParamGain1: 9, kParamFreq2: 5000, kParamGain2: -10 }],
    ],
  }),

  snareShape("Cross Stick on a Slow Night", ["Stick", "Wood", "Real"], 0.69, {
    high: { pitch: 6.4, detune: 0.66, blend: 76, bend: 0.33, hit: 80, held: 31, decay: 0.079 },
    middle: { pitch: 42.9, detune: 0.084, blend: 46, bend: 0.16, hit: 77, held: 48, decay: 0.028 },
    body: { pitch: 7, level: 19, seconds: 0.35, falls: 2.1 },
    ring: { pitch: -18.3, level: 59, seconds: 0.05 },
    noise: { color: 0.41, hit: 0, held: 99, decay: 0.021 },
    highPass: { cutoff: 0.372, resonance: 48, opens: 4 },
    bandPass: { cutoff: 0.3, resonance: 0, opens: 9 },
    opensFor: 0.18,
    shape: [0.00033, 1, 64],
    tone: [100, 7.2, 8468, -18],
    level: 0.5,
    release: 0.25,
  }),

  snareShape("Revolutionary War Drum", ["Rope", "Deep", "Real"], 0.7, {
    high: { pitch: 63.6, detune: 0.86, blend: 26, bend: 0.69, hit: 0, held: 0, decay: 1.1 },
    middle: { pitch: 42.8, detune: 0.91, blend: 92, bend: 0.75, hit: 90, held: 83, decay: 0.15 },
    body: { pitch: -0.155, level: 72, seconds: 0.069, falls: 14 },
    ring: { pitch: -5.7, level: 24, seconds: 0.025 },
    noise: { color: 0.73, hit: 8, held: 45, decay: 0.067 },
    highPass: { cutoff: 1, resonance: 60, opens: 36 },
    bandPass: { cutoff: 0.3, resonance: 4, opens: 23 },
    opensFor: 0.097,
    shape: [0, 2.8, 59],
    tone: [111, 7.1, 5463, -2.7],
    level: 0.91,
    release: 0.7,
  }),

  snare("Field Drum at Dawn", ["Hollow", "Low", "Real"], 0.95, {
    parts: [struck(drum.FIELD_DRUM, 0.9, -3, 0.5)],
    shape: rings(0.7),
  }),
  snare("Front Row of the Parade", ["Marching", "Tight", "High"], 1.3, {
    parts: [struck(drum.MARCHING, 0.9, 13), struck(drum.CROSS_STICK, 0.4, 7)],
    shape: [0.0005, 0.16, 0, 0.08],
    fx: [["FXEQ", { kParamFreq1: 300, kParamGain1: -6, kParamFreq2: 3500, kParamGain2: 7 }]],
  }),
  snare("Rimshot Heard Next Door", ["Rimshot", "Loud", "Real"], 0.73, {
    parts: [struck(drum.REAL_RIMSHOT, 0.9, 5)],
    shape: rings(0.3),
    fx: [squash(50)],
  }),

  snareShape("Popcorn Piccolo", ["Piccolo", "High", "Funk"], 0.7, {
    high: { pitch: 8.37, detune: 0.62, blend: 54, bend: 0.37, hit: 41, held: 98, decay: 0.01 },
    middle: { pitch: 14, detune: 0.41, blend: 59, bend: 0.73, hit: 56, held: 41, decay: 0.47 },
    body: { pitch: 3.73, level: 72, seconds: 0.02, falls: 40 },
    ring: { pitch: -18.2, level: 55, seconds: 0.085 },
    noise: { color: 0.81, hit: 33, held: 96, decay: 0.01 },
    highPass: { cutoff: 0.421, resonance: 0, opens: -30 },
    bandPass: { cutoff: 0.464, resonance: 0, opens: 45 },
    opensFor: 0.088,
    shape: [0.00046, 2, 80],
    tone: [272, -9.7, 3704, -12],
    level: 0.5,
    release: 0.35,
  }),

  snareShape("Sixteen Inches of Thud", ["Deep", "Fat", "Real"], 0.58, {
    high: { pitch: -23.6, detune: 0.71, blend: 73, bend: 0.79, hit: 17, held: 51, decay: 0.22 },
    middle: { pitch: 39.2, detune: 0, blend: 58, bend: 0.68, hit: 100, held: 0, decay: 0.15 },
    body: { pitch: 19.8, level: 12, seconds: 0.021, falls: 20 },
    ring: { pitch: -19.5, level: 100, seconds: 0.086 },
    noise: { color: 0.21, hit: 55, held: 92, decay: 0.96 },
    highPass: { cutoff: 0.358, resonance: 51, opens: 3 },
    bandPass: { cutoff: 0.463, resonance: 51, opens: -4 },
    opensFor: 0.068,
    shape: [0.00028, 2.4, 59],
    tone: [618, -0.067, 6680, -16],
    level: 0.69,
    release: 0.6,
    fx: [dirt("kTube", 35, 55)],
  }),

  snareShape("Aluminium Ring", ["Metal", "Ringing", "Real"], 0.69, {
    high: { pitch: 3.18, detune: 0.48, blend: 0, bend: 0.83, hit: 3, held: 7, decay: 0.58 },
    middle: { pitch: 47.4, detune: 0, blend: 61, bend: 1, hit: 86, held: 0, decay: 0.077 },
    body: { pitch: -24, level: 26, seconds: 1.2, falls: 32 },
    ring: { pitch: -13.8, level: 47, seconds: 0.3 },
    noise: { color: 0.26, hit: 93, held: 99, decay: 0.78 },
    highPass: { cutoff: 0.392, resonance: 35, opens: -33 },
    bandPass: { cutoff: 0.545, resonance: 44, opens: -6 },
    opensFor: 0.044,
    shape: [0.002, 2.4, 62],
    tone: [205, 16, 7032, -18],
    level: 0.57,
    release: 0.4,
    follow: 0.5,
  }),

  snareShape("Wooden Shell, Old Heads", ["Vintage", "Dry", "Warm"], 0.7, {
    high: { pitch: -3.66, detune: 0.4, blend: 11, bend: 0.77, hit: 12, held: 59, decay: 0.092 },
    middle: { pitch: 50.1, detune: 0.62, blend: 0, bend: 0.26, hit: 5, held: 77, decay: 0.023 },
    body: { pitch: 6.43, level: 35, seconds: 1.4, falls: 23 },
    ring: { pitch: -2.41, level: 73, seconds: 0.076 },
    noise: { color: 0.65, hit: 95, held: 12, decay: 0.023 },
    highPass: { cutoff: 0.3, resonance: 6, opens: -17 },
    bandPass: { cutoff: 0.3, resonance: 34, opens: 18 },
    opensFor: 0.22,
    shape: [0.00063, 2.4, 68],
    tone: [1283, 15, 8776, -18],
    level: 0.38,
    release: 0.2,
    fx: [sweep("L12", 0.66, 5)],
  }),

  snare("Garbage Can Lid", ["Trashy", "Lo-fi", "Noisy"], 0.67, {
    parts: [struck(drum.GARBAGE), struck(drum.CHOKED, 0.4, -9)],
    shape: rings(0.35),
    fx: [dirt("kDiode1", 45, 60)],
  }),
  snare("Short Burst of Static", ["Noise", "Tiny", "Digital"], 0.95, {
    parts: [struck(drum.STATIC, 0.9, 0)],
    shape: rings(0.1),
    fx: [crush(55, 80)],
  }),

  snare("Glitter in the Air Vents", ["Sparkling", "Pop", "Long"], 1.02, {
    parts: [struck(drum.GLITTER, 0.9, 2), struck(drum.FINGER, 0.3, 14)],
    shape: rings(0.7),
  }),

  snare("Eight-Oh-Hate", ["808", "Boom", "Trap"], 0.61, {
    parts: [struck(drum.BOOM, 0.9, 0, 0.5)],
    shape: rings(0.4),
    fx: [dirt("kSoftClip", 55, 70)],
  }),
  snare("Nine-Oh-Nine Lives", ["909", "Analog", "Tunable"], 0.88, {
    parts: [
      osc(TRIANGLE, 0.7, 0, { kParamPitchTrack: false }),
      osc(SINE, 0.5, 0, { kParamPitchTrack: false, kParamCoarsePit: 7.3 }),
    ],
    shape: [0.0005, 0.11, 0, 0.1],
    falls: [14, 0.02],
    hiss: [75, "White"],
    set: { "Env 3": { kParamAttack: 0, kParamDecay: 0.17, kParamSustain: 0, kParamRelease: 0.1 } },
    fx: [dirt("kSoftSat", 35, 60)],
    moves: [[env + 3, "Oscillator 3", "kParamVolume", 10]],
  }),
  snareShape("House Party Clap", ["Clap", "House", "Real"], 0.7, {
    high: { pitch: 43.6, detune: 1, blend: 72, bend: 0.6, hit: 82, held: 60, decay: 0.11 },
    middle: { pitch: 53.6, detune: 0.4, blend: 42, bend: 0.26, hit: 41, held: 41, decay: 0.11 },
    body: { pitch: -24, level: 100, seconds: 0.36, falls: 30 },
    ring: { pitch: 18.5, level: 33, seconds: 0.17 },
    noise: { color: 0.84, hit: 80, held: 29, decay: 0.018 },
    highPass: { cutoff: 0.665, resonance: 15, opens: -30 },
    bandPass: { cutoff: 0.555, resonance: 0, opens: 13 },
    opensFor: 0.072,
    shape: [0.0079, 1, 59],
    tone: [1120, 0.84, 7391, -18],
    level: 0.5,
    release: 0.25,
  }),

  snare("Festival Clap, Row 40", ["Clap", "Big", "EDM"], 0.64, {
    parts: [struck(drum.BIG_CLAP), struck(drum.CROWD, 0.5, 4)],
    shape: rings(0.4),
    fx: [["FXHyperD", { kParamWet: 50 }], room(18), squash(55)],
  }),
  snareShape("One Person Clapping", ["Clap", "Dry", "Real"], 0.74, {
    high: { pitch: 24.2, detune: 0, blend: 76, bend: 0.53, hit: 2, held: 14, decay: 0.31 },
    middle: { pitch: 26.6, detune: 0.28, blend: 100, bend: 0.88, hit: 68, held: 37, decay: 0.042 },
    body: { pitch: 3.45, level: 74, seconds: 0.02, falls: 28 },
    ring: { pitch: 11.5, level: 0, seconds: 0.063 },
    noise: { color: 0.16, hit: 97, held: 7, decay: 0.014 },
    highPass: { cutoff: 1, resonance: 54, opens: -6 },
    bandPass: { cutoff: 0.629, resonance: 35, opens: 3 },
    opensFor: 0.046,
    shape: [0, 0.8, 77],
    tone: [638, -0.92, 3048, -18],
    level: 1,
    release: 0.2,
  }),

  snare("Snap Your Fingers", ["Snap", "Pop", "Real"], 0.9, {
    parts: [struck(drum.SNAP, 0.9, 0)],
    shape: rings(0.5),
  }),
  snare("Drum and Bass Whipcrack", ["Snappy", "Layered", "Hard"], 0.49, {
    parts: [
      struck(drum.SNAPPY, 0.9, 3),
      osc(SINE, 0.5, 0, { kParamPitchTrack: false, kParamCoarsePit: -4 }),
    ],
    shape: [0.0005, 0.13, 0, 0.12],
    falls: [18, 0.03],
    fx: [dirt("kHardClip", 35, 60), squash(70)],
  }),
  snare("Drainpipe Snare", ["Tuned", "Resonant", "Melodic"], 1.02, {
    parts: [struck(drum.PIPE, 0.8, 0, 0.3)],
    filter: ["CombP", 0.42, 88, 10],
    shape: rings(0.35),
    moves: [[SOURCES.note, "VoiceFilter 0", "kParamFreq", 40]],
  }),
  snare("Wet Cardboard", ["Lo-fi", "Dull", "Short"], 1.02, {
    parts: [struck(drum.CARDBOARD, 0.9, -7)],
    shape: rings(0.15),
    fx: [sweep("BP12", 0.42, 20)],
  }),
  snare("Buzz Off", ["Buzz", "Acoustic", "Real"], 0.98, {
    parts: [struck(drum.BUZZ_STROKE)],
    shape: rings(0.4),
  }),
  snare("Two Sticks, Almost Together", ["Flam", "Fat", "Acoustic"], 0.94, {
    parts: [struck(drum.FLAM, 0.9, 0, 0.4)],
    shape: rings(0.4),
  }),
  snare("Snare, Unhit", ["Reverse", "Transition", "Swell"], 0.83, {
    parts: [struck(drum.BACKWARDS_SNARE, 0.9, 0)],
    shape: rings(0.02),
  }),
  snare("Laser Snare From the Mall", ["Electronic", "80s", "Laser"], 1.08, {
    parts: [osc(SAW, 0.6, 1, {}, ["kSync", 0.3]), struck(drum.STATIC, 0.5, 0)],
    shape: [0.0005, 0.22, 0, 0.1],
    falls: [36, 0.12],
  }),
  snare("Hyperpop Snare With a Note", ["Tuned", "Pop", "Bright"], 0.54, {
    parts: [struck(drum.SNAPPY, 0.8, 9, 1), tab(raw.CLAVINET, 0.3, 0.6, 1)],
    shape: [0.0005, 0.2, 0, 0.08],
    falls: [12, 0.025],
    fx: [dirt("kSinFold", 25, 50), squash(75)],
    moves: [[velocity, "FXDistortion 0", "kParamDrive", 15]],
  }),
  snare("Snare Out of the Blender", ["Glitch", "Metallic", "Shifted"], 1.12, {
    parts: [struck(drum.GARBAGE, 0.8, 5), struck(drum.ROPE, 0.5, 3)],
    shape: [0.0005, 0.3, 0, 0.15],
    fx: [["FXBode", { kParamShift: 45, kParamRange: 900, kParamWet: 70 }], crush(40, 50)],
    moves: [[modWheel, "FXBode 0", "kParamShift", 50]],
  }),
];
