import { SOURCES } from "#synth/patch.ts";

import * as drum from "./drum-waves.ts";
import { crush, DEEP_CHORUS, FLANGER, free, sweep, synced } from "./kit.ts";
import { dirt, room, squash } from "./moving.ts";
import * as raw from "./palette-waves.ts";
import { type Recipe, SAW, SINE, SQUARE, steps, TRIANGLE } from "./recipe.ts";
import { cycle, kind, osc, shot, tab, uni } from "./sound.ts";
import { SEMITONE } from "./vocals.ts";

import type { Wave } from "./waves.ts";

const { env, lfo, modWheel, random1, velocity } = SOURCES;

const struck = (wave: Wave, volume = 0.9, pitch = 3, follow = 0.2) =>
  shot(wave, volume, { pitch, follow, settings: { kParamPitchBendTrack: true } });
const rings = (release: number): [number, number, number, number] => [0.0005, 1, 1, release];

const cymbal = kind("Cymbal", 120);
const snare = kind("Snare", 120);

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
  cymbal("Swing Ride, Four Bars Late", ["Ride", "Swing", "Riff"], 1.03, {
    parts: [struck(drum.DRY_RIDE)],
    riffs: ["0! _ _ 0 _ 0? 0! _ _ 0 _ 0?"],
    step: 1 / 12,
    shape: rings(0.5),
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
  cymbal("Closed Hat", ["Hat", "Short", "Real"], 0.96, {
    parts: [struck(drum.HAT)],
    shape: rings(0.15),
  }),
  cymbal("Sloshy Hat at the Punk Show", ["Hat", "Loose", "Punk"], 0.6, {
    parts: [struck(drum.LOOSE_HAT, 0.9, -2)],
    shape: rings(0.4),
    fx: [dirt("kTube", 45, 60)],
  }),
  cymbal("Open Hat", ["Hat", "Open", "Real"], 0.9, {
    parts: [struck(drum.OPEN_HAT, 0.9, 5)],
    shape: [0.0005, 1, 1, 0.06],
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
  cymbal("Trap Hats With Too Much Coffee", ["Hat", "Trap", "Rolls"], 1.04, {
    parts: [struck(raw.TIGHT_HAT, 0.8, 0, 0.1), struck(drum.HAT, 0.35, 9, 0.1)],
    riffs: ["0! 0 0x3 0 0! 0 0 0x4 0! 0x2 0 0 0! 0x6 0 0x2"],
    shape: rings(0.05),
    moves: [[random1, "Oscillator 0", "kParamCoarsePit", 3 * SEMITONE]],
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
  cymbal("Hat Loop in a Wind Tunnel", ["Hat", "Riff", "Filtered"], 1.92, {
    parts: [struck(drum.OPEN_HAT, 0.8, 0), struck(drum.FOOT_HAT, 0.6, 4)],
    riffs: [". . 0! _ . 0? 0! _ . . 0! _ 0? . 0! 0?"],
    shape: rings(0.03),
    fx: [sweep("BP12", 0.6, 65)],
    set: { "LFO 7": synced(2) },
    moves: [[lfo + 7, "FXFilter 0", "kParamFreq", 30]],
  }),
];

export const SNARES: Recipe[] = [
  snare("Studio Snare, Take 9", ["Acoustic", "Tight", "Real"], 1.05, {
    parts: [struck(drum.STUDIO)],
    shape: rings(0.4),
  }),
  snare("Forgot to Turn the Snares On", ["Acoustic", "Tom", "Real"], 0.81, {
    parts: [struck(drum.SNARES_OFF, 0.9, 0, 0.6)],
    shape: rings(0.5),
  }),
  snare("Power Ballad Snare", ["Gated", "Big", "Rock"], 0.57, {
    parts: [struck(drum.ROCK, 0.9, -2)],
    shape: [0.0005, 0.3, 0.9, 0.02],
    fx: [
      ["FXReverb", { kParamType: "kPlate", kParamSize: 14, kParamWet: 45 }],
      squash(80),
      dirt("kTapeSat", 40, 60),
    ],
  }),
  snare("Funky Drummer's Cousin", ["Acoustic", "Break", "Riff"], 1.03, {
    parts: [struck(drum.FUNK, 0.9, 4)],
    riffs: [". . . . 0! . . 0? . 0? . 0? 0! . . 0?"],
    shape: rings(0.2),
  }),
  snare("Cross Stick on a Slow Night", ["Stick", "Wood", "Real"], 1.05, {
    parts: [struck(drum.CROSS_STICK)],
    shape: rings(0.25),
  }),
  snare("Revolutionary War Drum", ["Rope", "Deep", "Real"], 0.9, {
    parts: [struck(drum.ROPE, 0.9, -1)],
    shape: rings(0.7),
  }),
  snare("Field Drum at Dawn", ["Hollow", "Low", "Real"], 0.95, {
    parts: [struck(drum.FIELD_DRUM, 0.9, -3, 0.5)],
    shape: rings(0.7),
  }),
  snare("Marching Cadence", ["Marching", "Riff", "Rolls"], 1.04, {
    parts: [struck(drum.MARCHING)],
    riffs: ["0! . 0? 0? 0! 0? 0? 0! 0x3 0? 0! . 0x4 0x4 0! ."],
    shape: rings(0.1),
  }),
  snare("Rimshot Heard Next Door", ["Rimshot", "Loud", "Real"], 0.73, {
    parts: [struck(drum.REAL_RIMSHOT, 0.9, 5)],
    shape: rings(0.3),
    fx: [squash(50)],
  }),
  snare("Popcorn Piccolo", ["Piccolo", "High", "Funk"], 1.1, {
    parts: [struck(drum.PICCOLO, 0.9, 8)],
    shape: rings(0.35),
  }),
  snare("Sixteen Inches of Thud", ["Deep", "Fat", "Real"], 0.69, {
    parts: [struck(drum.DEEP, 0.9, -5)],
    shape: rings(0.6),
    fx: [dirt("kTube", 35, 55)],
  }),
  snare("Aluminium Ring", ["Metal", "Ringing", "Real"], 1.06, {
    parts: [struck(drum.METAL, 0.85, 2, 0.5), osc(SINE, 0.12, 2)],
    shape: [0.0005, 0.45, 0, 0.4],
  }),
  snare("Wooden Shell, Old Heads", ["Vintage", "Dry", "Warm"], 1.09, {
    parts: [struck(drum.WOOD, 0.9, -2)],
    shape: [0.0005, 0.25, 0, 0.2],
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
  snare("House Party Clap", ["Clap", "House", "Real"], 1.04, {
    parts: [struck(drum.HOUSE_CLAP)],
    shape: rings(0.25),
  }),
  snare("Festival Clap, Row 40", ["Clap", "Big", "EDM"], 0.64, {
    parts: [struck(drum.BIG_CLAP), struck(drum.CROWD, 0.5, 4)],
    shape: rings(0.4),
    fx: [["FXHyperD", { kParamWet: 50 }], room(18), squash(55)],
  }),
  snare("One Person Clapping", ["Clap", "Dry", "Real"], 1.04, {
    parts: [struck(drum.ONE_CLAP, 0.9, 0)],
    shape: rings(0.2),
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
  snare("Drum Roll Please", ["Roll", "Held", "Suspense"], 0.93, {
    parts: [struck(drum.PRESS_ROLL)],
    shape: [0.02, 1, 1, 0.08],
    set: { "Env 3": { kParamAttack: 2.5, kParamDecay: 1, kParamSustain: 1 } },
    moves: [
      [env + 3, "Oscillator 0", "kParamVolume", 45],
      [SOURCES.fixed, "Oscillator 0", "kParamVolume", -45],
      [modWheel, "Oscillator 0", "kParamVolume", 20],
    ],
  }),
  snare("Drummer Falls Down the Stairs", ["Flam", "Fill", "Riff"], 1.03, {
    parts: [struck(drum.FLAM, 0.9, 0, 0.9)],
    riffs: ["12! 12 10 _ 7! 7x2 5 . 3! 0 0x3 -2 -5! . -7 -12!"],
    shape: rings(0.2),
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
  snare("Snare Trapped in a Blender", ["Glitch", "Stutter", "Gated"], 1.14, {
    parts: [struck(drum.PRESS_ROLL, 0.8, -5), struck(drum.GARBAGE, 0.5, 5)],
    shape: [0.001, 1, 1, 0.03],
    gate: [1 / 16, steps(1, 0, 0.7, 0.1)],
    set: { "LFO 7": free(0.7) },
    fx: [["FXBode", { kParamShift: 30, kParamRange: 900, kParamWet: 60 }]],
    moves: [[lfo + 7, "FXBode 0", "kParamShift", 50]],
  }),
];
