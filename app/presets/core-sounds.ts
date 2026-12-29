import { SOURCES } from "#synth/patch.ts";

import {
  COIL_SPRING,
  DUSTY_KICK,
  LONG_KICK,
  RUBBER_FAT,
  SMALL_KICK,
  THICK_KICK,
} from "./bounce-waves.ts";
import { CLAP } from "./eighties-waves.ts";
import { FIELD_LOOP, LOW_MACHINE_LOOP, PULSE_CORE_LOOP } from "./engine-waves.ts";
import { MOUTH_POP, SQUEAK_WOO } from "./hyper-waves.ts";
import { crush, FLANGER, PHASER, sweep } from "./kit.ts";
import { dirt, room, squash } from "./moving.ts";
import * as raw from "./palette-waves.ts";
import { type Recipe, SAW, SINE, SQUARE, steps, TRIANGLE } from "./recipe.ts";
import { cycle, hit, kind, osc, shot, tab, uni } from "./sound.ts";
import { line } from "./speech.ts";

const { env, lfo } = SOURCES;

const basic = kind("Basics");
const bell = kind("Bells");
const glitch = kind("Glitch-hop", 100);
const kick = kind("Kicks");
const bass = kind("Bass");
const psytrance = kind("Psytrance", 145);
const whimsy = kind("Whimsy", 110);
const engine = kind("Sci-fi engines");

export const CORE_SOUNDS: Record<string, Recipe[]> = {
  Basics: [
    basic("Grand Piano", ["Keys", "Piano"], 0.59, {
      parts: [tab(raw.GRAND, 3, 0.9, 0), tab(raw.GRAND, 2.6, 0.4, 0, { kParamFine: 4 })],
      shape: [0.001, 3.2, 0, 0.18],
      hiss: [5, "Pink"],
    }),
    basic("Drawbar Organ", ["Keys", "Organ"], 0.65, {
      parts: [cycle(raw.ORGAN, 0.15, 0.8, 0)],
      shape: [0.002, 1, 1, 0.02],
      hiss: [6, "White"],
    }),
    basic("Marimba", ["Mallet", "Pluck"], 0.61, {
      parts: [tab(raw.MARIMBA, 0.7, 0.95, 0)],
      shape: [0.0005, 0.7, 0, 0.3],
    }),
    basic("Muted Guitar", ["Guitar", "Pluck"], 0.72, {
      parts: [tab(raw.MUTED_GUITAR, 0.6, 0.95, 0)],
      shape: [0.0005, 0.45, 0, 0.05],
    }),
    basic("Choir", ["Vocal", "Pad"], 0.56, {
      parts: [cycle(raw.CHOIR_OH, 4.4, 0.8, 0, uni(5, 0.09))],
      shape: [0.18, 1, 1, 0.35],
      shakes: [5, 12],
      fx: [room(16)],
    }),
    basic("Pulse Width Pad", ["Pad", "Analog"], 0.59, {
      parts: [cycle(raw.PWM, 3.4, 0.7, 0), cycle(raw.PWM, 4.7, 0.6, 0, { kParamFine: 9 })],
      shape: [0.3, 1, 1, 0.4],
    }),
    basic("Trumpet", ["Lead", "Brass"], 0.89, {
      parts: [tab(raw.TRUMPET, 1.2, 0.9, 0)],
      play: "glide",
      glide: 0.03,
      falls: [-1, 0.03],
      shape: [0.012, 1, 0.9, 0.05],
      shakes: [5.3, 14],
    }),
  ],
  Bells: [
    bell("Village Chapel", ["Tolling", "Natural"], 0.73, {
      parts: [shot(raw.CHAPEL_BELL, 0.9, { pitch: 7 }), shot(raw.CHAPEL_BELL, 0.4, { pitch: 7.1 })],
      shape: [0.001, 1, 1, 1.8],
      fx: [room(14, 60)],
    }),
    bell("Wine Glass Rim", ["Glass", "Sustained"], 0.48, {
      parts: [osc(SINE, 0.8, 1), osc(SINE, 0.12, 2, { kParamCoarsePit: 4.4 })],
      shape: [0.35, 1, 1, 0.7],
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 3.1, kParamMode: "Free" } },
      moves: [[lfo + 7, "Oscillator 0", "kParamVolume", 25]],
      hiss: [4, "White", true],
    }),
    bell("Carousel at Midnight", ["Melody", "Sequence"], 0.81, {
      parts: [tab(raw.VIBES, 0.9, 0.7, 1), cycle(raw.PIPES, 1, 0.25, 0)],
      chords: ["0! . 1 2 . 1 3! . 1 2 . 1"],
      step: 1 / 12,
      shape: [0.001, 0.8, 0.2, 0.2],
    }),
    bell("Triangle Player's Big Moment", ["Percussion", "Bright"], 0.62, {
      parts: [osc(SINE, 0.7, 3, {}, ["kFM_OSC", 0.18]), osc(SINE, 0, 2, { kParamCoarsePit: 8.3 })],
      shape: [0.0005, 1.8, 0, 0.9],
    }),
    bell("Steel Pan Sunday", ["Tuned", "Island"], 0.67, {
      parts: [shot(raw.STEEL_PAN, 0.95)],
      shape: [0.001, 1, 1, 0.3],
    }),
    bell("Sleigh Ride", ["Shaker", "Rhythm"], 1.3, {
      parts: [shot(raw.CHAIN, 0.7, { pitch: 11 })],
      play: "mono",
      filter: ["H12", 0.65, 10],
      gate: [1 / 8, line([0, 1], [0.6, 0.15], [1, 0.05])],
    }),
    bell("Anvil Carillon", ["Metal", "Melody"], 0.95, {
      parts: [shot(raw.ANVIL, 0.8, { pitch: -14 })],
      chords: ["0! . 2 . 1 . 3 . 2! . 4 . 1 . 0 ."],
      shape: [0.001, 1, 1, 0.5],
    }),
    bell("Dream Gong", ["Gong", "Low"], 0.84, {
      parts: [shot(raw.GONG, 0.9, { pitch: 12 }), osc(SINE, 0.4, 0)],
      shape: [0.04, 3, 0, 1.4],
      fx: [["FXBode", { kParamShift: 3, kParamRange: 20, kParamWet: 50 }]],
    }),
  ],
  "Glitch-hop": [
    glitch("Scratch Hook", ["Turntable", "Riff"], 1.0, {
      parts: [shot(raw.SCRATCH, 0.9, { pitch: 4 })],
      play: "mono",
      riffs: ["0! . . 7 . 0x2 . . 0! . 12 . 0x3 . 5 ."],
      shape: [0.001, 1, 1, 0.02],
    }),
    glitch("Clavinet Malfunction", ["Keys", "Funk"], 1.04, {
      parts: [tab(raw.CLAVINET, 0.6, 0.9, 0)],
      riffs: ["0! . 0x3 10 . 12 0? . 3! 5x2 . 0 . 0x4 -2 ."],
      fx: [sweep("BP12", 0.5, 30), crush(12, 40)],
      shape: [0.001, 0.4, 0, 0.02],
    }),
    glitch("Horn Section Skips", ["Brass", "Stutter"], 0.89, {
      parts: [shot(raw.HORN_FALL, 0.9)],
      play: "mono",
      gate: [1 / 2, steps(1, 0, 1, 1, 0, 1, 0, 0)],
      fx: [squash(35)],
    }),
    glitch("Mouth Pop Beat", ["Percussion", "Mouth"], 1.05, {
      parts: [hit(MOUTH_POP, 0.9)],
      play: "mono",
      riffs: ["0! . 7 . 12! . 0 5 . 0x2 . 7 12! . 3 ."],
    }),
    glitch("Robot Learns to Whistle", ["Lead", "Whistle"], 0.68, {
      parts: [osc(SINE, 0.8, 1)],
      play: "glide",
      set: { "LFO 7": { kParamRate: 9.5 } },
      curves: { 7: steps(0.5, 0.5, 0.9, 0.5, 0.2, 0.5, 1, 0) },
      moves: [[lfo + 7, "Oscillator 0", "kParamCoarsePit", 18.8]],
      fx: [crush(20, 60)],
    }),
    glitch("Servo Arm Solo", ["Machine", "Lead"], 0.87, {
      parts: [shot(raw.SERVO, 0.9)],
      play: "mono",
      riffs: ["0! _ _ 5 _ . 7! _ 0 _ _ . 12! _ 3 _"],
      shape: [0.001, 1, 1, 0.03],
    }),
    glitch("Compressed Bongo Thief", ["Drum", "Percussion"], 0.69, {
      parts: [hit(raw.CONGA, 0.7, 7), hit(raw.DJEMBE, 0.5)],
      play: "mono",
      riffs: ["0! 0? . 5 . 0x3 7! . 0 . 5x2 . 0! 12 . 7?"],
      fx: [crush(18, 45), squash(45)],
      shape: [0.001, 1, 1, 0.08],
    }),
    glitch("Cassette Organ Chops", ["Organ", "Chop"], 0.6, {
      parts: [cycle(raw.ORGAN, 0.4, 0.8, 0)],
      gate: [1 / 1, steps(1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0)],
      shakes: [1.6, 45],
      fx: [dirt("kTapeSat", 40, 60), sweep("L12", 0.6, 15)],
    }),
  ],
  Kicks: [
    kick("Heartbeat Kick", ["Soft", "Deep"], 1.03, {
      parts: [osc(SINE, 1, 0)],
      play: "mono",
      falls: [12, 0.05],
      filter: ["L24", 0.3, 0, 0],
      shape: [0.006, 0.28, 0, 0.12],
    }),
    kick("Metal Drummer's Left Foot", ["Metal", "Click", "Tight"], 0.64, {
      parts: [hit(SMALL_KICK, 0.9, 10), hit(raw.WOODBLOCK, 0.25, 14)],
      play: "mono",
      fx: [
        ["FXEQ", { kParamFreq1: 350, kParamGain1: -12, kParamFreq2: 4200, kParamGain2: 4 }],
        squash(60),
      ],
      shape: [0.0005, 0.18, 0, 0.05],
    }),
    kick("One-Bit Kick", ["8-bit", "Game"], 0.81, {
      parts: [osc(SQUARE, 1, -1)],
      play: "mono",
      falls: [40, 0.16],
      fx: [crush(60, 100)],
      shape: [0.0005, 0.22, 0, 0.03],
    }),
    kick("Elevator Shaft Drop", ["Sub", "Long", "Drop"], 0.59, {
      parts: [osc(SINE, 1, 0), osc(TRIANGLE, 0.3, 0)],
      play: "mono",
      falls: [30, 0.9],
      fx: [dirt("kTube", 30, 60)],
      shape: [0.001, 1.8, 0, 0.2],
    }),
    kick("Trash Compactor Kick", ["Metal", "FM", "Aggressive"], 0.65, {
      parts: [osc(SINE, 1, 0, {}, ["kFM_OSC", 0.35]), osc(SINE, 0, 2.6)],
      play: "mono",
      falls: [36, 0.07],
      fx: [dirt("kDiode1", 40, 70)],
      shape: [0.0005, 0.35, 0, 0.06],
    }),
    kick("Taiko Kick", ["Acoustic", "Big"], 0.86, {
      parts: [hit(raw.TAIKO, 1)],
      play: "mono",
      shape: [0.001, 1, 1, 0.4],
    }),
    kick("Gabber Kick", ["Distorted", "Hardcore"], 0.49, {
      parts: [hit(LONG_KICK, 1, 12)],
      play: "mono",
      fx: [dirt("kSinFold", 35), dirt("kHardClip", 65), squash(40)],
      shape: [0.001, 1, 1, 0.08],
    }),
    kick("Cardboard Box Kick", ["Lo-fi", "Boxy"], 1.36, {
      parts: [hit(DUSTY_KICK, 0.9, 16), hit(raw.WOODBLOCK, 0.4, -14)],
      play: "mono",
      fx: [crush(24, 60), sweep("B12", 0.35, 5)],
      shape: [0.001, 0.2, 0, 0.05],
    }),
    kick("Oil Drum Kick", ["Metal", "Industrial"], 0.82, {
      parts: [hit(raw.OIL_DRUM, 0.8, -2), hit(THICK_KICK, 0.8, 12)],
      play: "mono",
      shape: [0.001, 1, 1, 0.25],
    }),
    kick("Zap Kick", ["Synthetic", "Zap"], 0.82, {
      parts: [osc(SINE, 1, -1), osc(TRIANGLE, 0.25, 0)],
      play: "mono",
      falls: [64, 0.09],
      shape: [0.0005, 0.4, 0, 0.05],
    }),
    kick("Kick and Snare Drawer", ["Snare", "Layer"], 0.65, {
      parts: [hit(SMALL_KICK, 0.9, 12), hit(raw.TRAP_SNARE, 0.7), hit(CLAP, 0.3)],
      play: "mono",
      shape: [0.001, 1, 1, 0.1],
      fx: [squash(35)],
    }),
    kick("Kick in the Tunnel", ["Rumble", "Techno"], 0.76, {
      parts: [hit(LONG_KICK, 1, 12), shot(raw.THUNDER, 0.4)],
      play: "mono",
      filter: ["L24", 0.42, 15, 40],
      fx: [["FXReverb", { kParamType: "kPlate", kParamSize: 15, kParamWet: 35 }], squash(50)],
      shape: [0.001, 0.5, 0, 0.2],
    }),
  ],
  Bass: [
    bass("Smoky Club Bass", ["Acoustic", "Pluck"], 0.95, {
      parts: [tab(raw.FRETLESS, 1.1, 0.9), hit(raw.WOODBLOCK, 0.12, -10)],
      play: "mono",
      shape: [0.001, 1.3, 0, 0.08],
    }),
    bass("Slap Bass Solo", ["Slap", "Funk", "Riff"], 0.7, {
      parts: [tab(raw.PICK_BASS, 0.5, 0.8), tab(raw.CLAVINET, 0.2, 0.4, 0)],
      riffs: ["0! . 0? 12! . 10 0? 12! 0 . 3! 0? 5 . 7! 12"],
      fx: [squash(40)],
      shape: [0.001, 0.6, 0.1, 0.03],
    }),
    bass("Tuba Subwoofer", ["Brass", "Low"], 0.74, {
      parts: [tab(raw.TRUMPET, 2.5, 0.9, -2), osc(TRIANGLE, 0.5, -1)],
      play: "mono",
      filter: ["L12", 0.4, 5, 20],
      shape: [0.03, 1, 1, 0.06],
    }),
    bass("Throat Singer Bass", ["Vocal", "Overtone"], 0.67, {
      parts: [cycle(raw.THROAT_SONG, 2.4, 0.9, -1)],
      play: "glide",
      sub: 0.5,
      fx: [dirt("kTube", 25, 50)],
    }),
    bass("Tape Deck Square", ["Lo-fi", "Square"], 0.6, {
      parts: [osc(SQUARE, 0.8, -1, {}, ["kBendPos", 0.35])],
      play: "mono",
      filter: ["MgL6", 0.42, 5, 60],
      shakes: [1.3, 22],
      sub: 0.3,
    }),
    bass("Rubber Band Upright", ["Rubber", "Pluck"], 1.01, {
      parts: [shot(RUBBER_FAT, 0.9), osc(SINE, 0.5, -1)],
      play: "mono",
      shape: [0.001, 0.9, 0.1, 0.08],
    }),
    bass("Organ Pedal Bass", ["Organ", "House"], 0.71, {
      parts: [osc(SINE, 0.8, -1), osc(SINE, 0.6, 0), osc(SINE, 0.45, 0, { kParamCoarsePit: 7 })],
      play: "mono",
      shape: [0.001, 0.4, 0.3, 0.03],
      hiss: [18, "White"],
      fx: [dirt("kSoftClip", 40, 60)],
    }),
  ],
  Psytrance: [
    psytrance("Alien Frog Choir", ["Creature", "Vocal"], 0.93, {
      parts: [cycle(raw.YOI, 0.16, 0.8, -1), cycle(raw.YOI, 0.23, 0.5, 0)],
      riffs: ["0! . 0 0? . 3 . 0! . . 0x2 . 5 . 1 ."],
    }),
    psytrance("Tabla Trance", ["Drum", "Tabla"], 0.85, {
      parts: [hit(raw.TABLA, 0.9, 5)],
      play: "mono",
      riffs: ["0! 0? 0 7 0! 0? 5 0 0! 0? 0 7x2 3 0 0x3 ."],
    }),
    psytrance("Laser Harp Ceremony", ["Pluck", "Sweep"], 0.97, {
      parts: [osc(SAW, 0.7, 0, {}, ["kSync", 0.2])],
      riffs: ["0! 12 7 12 3 12 7 15 0! 12 8 12 5 12 7 3"],
      set: { "Env 1": { kParamAttack: 0, kParamDecay: 0.08, kParamSustain: 0 } },
      moves: [[env + 1, "WTOsc 0", "kParamWarp", 60]],
      shape: [0.001, 0.15, 0, 0.05],
      fx: [FLANGER],
    }),
    psytrance("Didgeridoo of Glass", ["Drone", "Glass"], 0.82, {
      parts: [cycle(raw.NARROW, 0.8, 0.6, -1, uni(3, 0.08)), cycle(raw.SPARSE, 1.3, 0.5, -1)],
      play: "glide",
      sub: 0.4,
      fx: [PHASER],
    }),
    psytrance("Shaker of Ten Thousand Seeds", ["Percussion", "Shaker"], 2.04, {
      parts: [hit(raw.TIGHT_HAT, 0.5, -2), hit(raw.CRACKLE, 0.5)],
      play: "mono",
      riffs: ["0! 0? 0? 0! 0? 0? 0! 0? 0! 0? 0? 0! 0? 0? 0! 0?"],
      fx: [sweep("BP12", 0.72, 25), FLANGER],
      shape: [0.008, 1, 1, 0.02],
    }),
    psytrance("UFO Lands on the Main Stage", ["Effect", "Fall"], 0.72, {
      parts: [osc(SINE, 0.8, 1, {}, ["kFM_OSC", 0.3]), osc(SINE, 0, 0)],
      play: "mono",
      falls: [48, 4],
      set: { "LFO 7": { kParamRate: 26 } },
      moves: [[lfo + 7, "WTOsc 0", "kParamWarp", 50]],
      shape: [0.01, 5, 0.2, 0.6],
      fx: [room(20)],
    }),
  ],
  Whimsy: [
    whimsy("Hedgehog Typing Pool", ["Percussion", "Office"], 1.03, {
      parts: [hit(raw.TYPEWRITER, 0.9)],
      play: "mono",
      riffs: ["0! 0 0? 0 . 0x2 0 0? 0! . 0 0x3 . 0 0 12!"],
    }),
    whimsy("Recorder Section, Uncooperative", ["Flute", "Chords"], 0.61, {
      parts: [
        cycle(raw.FLUTE, 0.7, 0.7, 1, { kParamFine: -28 }),
        cycle(raw.PAN, 0.9, 0.6, 1, { kParamFine: 31 }),
      ],
      falls: [2, 0.09],
      hiss: [22, "White"],
      shape: [0.02, 1, 1, 0.05],
    }),
    whimsy("Slide Whistle Olympics", ["Effect", "Whistle"], 0.71, {
      parts: [tab(raw.WHISTLE, 1, 0.9, 1)],
      play: "mono",
      set: { "Env 2": { kParamAttack: 0.45, kParamDecay: 0.7, kParamSustain: 0 } },
      moves: [[env + 2, "Oscillator 0", "kParamCoarsePit", 15]],
      hiss: [12, "White", true],
      shakes: [7, 40],
    }),
    whimsy("Balloon Orchestra Warm-Up", ["Squeak", "Chaos"], 0.84, {
      parts: [shot(SQUEAK_WOO, 0.7, { wild: 9 }), shot(COIL_SPRING, 0.6, { wild: 5 })],
      chords: ["0! . 2 . . 1 3x2 . 0 . . 2 . 1! . 3"],
      shape: [0.001, 1, 1, 0.2],
    }),
  ],
  "Sci-fi engines": [
    engine("Antigravity Kettle", ["Whistle", "Steam"], 0.85, {
      parts: [shot(raw.WIND, 0.6, { pitch: 14 }), shot(FIELD_LOOP, 0.5)],
      shape: [0.3, 1, 1, 0.6],
      shakes: [3, 30],
    }),
    engine("Robot Dog Joints", ["Servo", "Walking"], 0.98, {
      parts: [hit(raw.SERVO, 0.7, 6), hit(raw.TURNSTILE, 0.35)],
      play: "mono",
      riffs: ["0! _ 7 . 0 _ 5 . 0! _ 7 . 3 _ 0 ."],
      hold: 95,
    }),
    engine("Hull Under Pressure", ["Metal", "Groan"], 0.99, {
      parts: [
        shot(raw.THUNDER_SHEET, 0.6, { pitch: -5 }),
        shot(raw.SPRING_TANK, 0.5, { pitch: -12 }),
        cycle(raw.FEEDBACK, 6, 0.5, -1),
      ],
      play: "mono",
      glide: 0.3,
      shape: [0.05, 1, 1, 0.8],
      fx: [room(24, 75)],
    }),
    engine("Portal Closing", ["Sweep", "Pulse"], 0.98, {
      parts: [
        shot(PULSE_CORE_LOOP, 0.6),
        shot(LOW_MACHINE_LOOP, 0.5),
        cycle(raw.DIGITAL_WIND, 0.3, 0.5, 0),
      ],
      play: "mono",
      filter: ["FlangeHL6P", 0.75, 60, 20],
      set: { "Env 2": { kParamAttack: 0, kParamDecay: 5, kParamSustain: 0 } },
      moves: [
        [env + 2, "Oscillator 2", "kParamCoarsePit", 18],
        [env + 2, "VoiceFilter 0", "kParamFreq", -50],
      ],
      shape: [0.02, 1, 1, 0.5],
    }),
  ],
};
