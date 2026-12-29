import { SOURCES } from "#synth/patch.ts";

import { LONG_KICK } from "./bounce-waves.ts";
import { BIG_SNARE, CLAP, FIELD_BUZZ, HEXAGON, ORCHESTRA, SNOW } from "./eighties-waves.ts";
import { TINY_BUBBLE } from "./hyper-waves.ts";
import { CHORUS, crush, DEEP_CHORUS, FLANGER, PHASER, sweep } from "./kit.ts";
import { dirt, room, squash, wide } from "./moving.ts";
import * as raw from "./palette-waves.ts";
import { HOLLOW, type Recipe, SAW, SINE, SQUARE, TRIANGLE } from "./recipe.ts";
import { cycle, hit, kind, osc, shot, tab, uni } from "./sound.ts";
import { line } from "./speech.ts";

const { lfo } = SOURCES;

const dreamwave = kind("Dreamwave", 90);
const vhs = kind("VHS", 90);
const color = kind("Color bass", 140);
const kawaii = kind("Kawaii future bass", 150);
const hardwave = kind("Hardwave", 140);
const midtempo = kind("Midtempo bass", 100);
const phonk = kind("Drift phonk", 140);
const gqom = kind("Gqom", 126);
const amapiano = kind("Amapiano", 112);
const techno = kind("Hard techno", 150);
const atmospheric = kind("Atmospheric drum and bass", 170);
const dariacore = kind("Dariacore", 170);
const club = kind("Deconstructed club", 130);
const hexd = kind("Hexd", 140);

export const GENRE_SOUNDS: Record<string, Recipe[]> = {
  Dreamwave: [
    dreamwave("Boardwalk Saxophone", ["Lead", "Saxophone"], 0.92, {
      parts: [cycle(raw.SAX, 2.4, 0.9, 0)],
      play: "glide",
      glide: 0.05,
      shape: [0.035, 1, 0.9, 0.1],
      shakes: [5.1, 26],
      hiss: [6, "Pink", true],
      fx: [CHORUS, room(14)],
    }),
    dreamwave("Seashell Vibraphone", ["Keys", "Mallet"], 0.64, {
      parts: [tab(raw.VIBES, 2, 0.9, 0)],
      shape: [0.001, 2.2, 0, 0.5],
      gate: [1 / 4, line([0, 1], [0.5, 0.6], [1, 1])],
    }),
    dreamwave("First Snow Glockenspiel", ["Bell", "Mallet"], 0.7, {
      parts: [osc(SINE, 0.7, 2), osc(SINE, 0.25, 3, { kParamCoarsePit: 17 })],
      shape: [0.001, 1.1, 0, 0.5],
      fx: [CHORUS],
    }),
    dreamwave("Gated Toms on the Pier", ["Drum", "Tom"], 1.12, {
      parts: [hit(HEXAGON, 0.8, 5), hit(BIG_SNARE, 0.25, -12)],
      play: "mono",
      shape: [0.001, 0.4, 0, 0.05],
    }),
    dreamwave("Slow Jam Digital Bass", ["Bass", "FM", "Mono"], 0.73, {
      parts: [tab(raw.DIGITAL_BASS, 1.4, 0.8)],
      play: "glide",
      sub: 0.6,
      shape: [0.001, 1.6, 0.35, 0.08],
      fx: [DEEP_CHORUS],
    }),
    dreamwave("Holding Hands Pad", ["Pad", "Analog"], 0.63, {
      parts: [cycle(raw.PWM, 4, 0.5, 0, uni(3, 0.1)), osc(TRIANGLE, 0.5, 0)],
      filter: ["MgL12", 0.45, 5],
      shape: [0.7, 1, 1, 0.8],
      fx: [wide(25)],
    }),
    dreamwave("Tide Coming In", ["Texture", "Weather"], 0.79, {
      parts: [shot(raw.WIND, 0.5, { pitch: 5 }), osc(SINE, 0.3, 0, uni(3, 0.1))],
      hiss: [45, "Pink", true],
      filter: ["L6", 0.3, 0],
      wobble: [2, 45],
      shape: [0.8, 1, 1, 1],
    }),
    dreamwave("Polaroid Guitar Harmonics", ["Guitar", "Pluck"], 0.73, {
      parts: [tab(raw.FEEDBACK, 1.6, 0.4, 0), osc(SINE, 0.6, 1)],
      shape: [0.001, 1.3, 0, 0.4],
      shakes: [4.4, 16],
      fx: [CHORUS, room(16)],
    }),
  ],
  VHS: [
    vhs("Aerobics Tape Slap Bass", ["Bass", "Slap", "Lo-fi"], 0.96, {
      parts: [tab(raw.CLAVINET, 0.5, 0.7, -1), tab(raw.DIGITAL_BASS, 0.5, 0.6, -1)],
      play: "mono",
      shakes: [1.1, 40],
      fx: [crush(16, 50), sweep("L12", 0.66, 5)],
      shape: [0.001, 0.6, 0.1, 0.04],
    }),
    vhs("Station Ident Fanfare", ["Brass", "Lo-fi"], 1.12, {
      parts: [shot(raw.HORN_FALL, 0.8), hit(raw.TIMPANI, 0.5)],
      play: "mono",
      fx: [crush(14, 40), CHORUS],
      shape: [0.001, 1, 1, 0.3],
    }),
    vhs("Horror Rental Organ", ["Organ", "Lo-fi"], 0.79, {
      parts: [cycle(raw.THEREMIN, 1.5, 0.5, 1), cycle(raw.ORGAN, 2, 0.7, 0)],
      shakes: [0.8, 60],
      shape: [0.02, 1, 1, 0.15],
      fx: [sweep("B12", 0.5, 5)],
    }),
    vhs("Nature Documentary Rain", ["Texture", "Weather"], 1.76, {
      parts: [shot(raw.RAIN, 0.8), shot(FIELD_BUZZ, 0.15)],
      fx: [sweep("L12", 0.6, 0)],
      shape: [0.1, 1, 1, 0.4],
    }),
    vhs("Camcorder Click and Whirr", ["Effect", "Mechanical"], 1.03, {
      parts: [shot(raw.CAMERA, 0.9), shot(raw.SERVO, 0.4, { pitch: 5 })],
      play: "mono",
      shape: [0.001, 1, 1, 0.3],
    }),
  ],
  "Color bass": [
    color("Harmonic Ladder", ["Bass", "Chord", "Sweep"], 0.63, {
      parts: [cycle(raw.THROAT_SONG, 0.7, 0.8, 0, uni(3, 0.08)), osc(SQUARE, 0.35, -1)],
      sub: 0.5,
      play: "glide",
      fx: [dirt("kTube", 45, 60), squash(35)],
    }),
    color("Steel Drum Resonator", ["Pluck", "Tonal"], 0.75, {
      parts: [shot(raw.STEEL_PAN, 0.9)],
      filter: ["Combs", 0.5, 40],
      shape: [0.001, 1, 1, 0.3],
    }),
    color("Vocoded Rainbow Snare", ["Drum", "Tonal"], 0.78, {
      parts: [hit(raw.TRAP_SNARE, 0.9)],
      play: "mono",
      fx: [
        ["FXFilter", { kParamType: "Combs", kParamFreq: 0.5, kParamReso: 85, kParamWet: 70 }],
        squash(30),
      ],
      shape: [0.001, 1, 1, 0.4],
    }),
    color("Peacock Scream", ["Lead", "Scream"], 0.98, {
      parts: [cycle(raw.OBOE, 0.4, 0.7, 1), osc(SAW, 0.4, 0, {}, ["kSync", 0.6])],
      play: "glide",
      falls: [-12, 0.12],
      filter: ["ScreamBP", 0.55, 45, 40],
      wobble: [1 / 8, 25],
    }),
  ],
  "Kawaii future bass": [
    kawaii("Recorder Recital", ["Lead", "Flute", "Cute"], 0.76, {
      parts: [cycle(raw.FLUTE, 1.5, 0.9, 1)],
      play: "mono",
      falls: [-1, 0.03],
      hiss: [16, "White"],
      shape: [0.008, 1, 1, 0.04],
    }),
    kawaii("Bubble Tea Pop Drums", ["Percussion", "Bubble"], 1.01, {
      parts: [hit(TINY_BUBBLE, 0.9)],
      play: "mono",
      riffs: ["0! . 7 . 12 . 7x2 . 0! 4 . 7 . 12 16 ."],
    }),
    kawaii("Accordion Cat Café", ["Keys", "Accordion"], 0.73, {
      parts: [cycle(raw.ACCORDION, 1, 0.7, 1)],
      gate: [1 / 2, line([0, 1], [0.4, 0.8], [0.5, 0.05], [0.55, 0.9], [0.9, 0.7], [1, 0])],
      shape: [0.02, 1, 1, 0.05],
    }),
    kawaii("Taiko in a Tutu", ["Drum", "Taiko"], 0.92, {
      parts: [hit(raw.TAIKO, 0.9), hit(CLAP, 0.3)],
      play: "mono",
      shape: [0.001, 1, 1, 0.3],
    }),
  ],
  Hardwave: [
    hardwave("Icicle Pizzicato", ["Pluck", "Cold"], 1.0, {
      parts: [tab(raw.SPARSE, 0.35, 0.8, 0), osc(TRIANGLE, 0.5, 0)],
      riffs: ["0! . 3 . 7 . 12! . 10 . 7 . 3 . 2 ."],
      shape: [0.001, 0.2, 0, 0.1],
      fx: [room(16)],
    }),
    hardwave("Blizzard Choir Wall", ["Choir", "Big"], 0.54, {
      parts: [cycle(raw.CHOIR_OH, 2, 0.8, 0, uni(6, 0.2)), shot(raw.WIND, 0.25)],
      shape: [0.08, 1, 1, 0.3],
      sub: 0.3,
      fx: [dirt("kTapeSat", 50, 60), squash(35)],
    }),
    hardwave("Trap Kit Frozen Solid", ["Drum", "Loop"], 1.32, {
      parts: [hit(raw.TIGHT_HAT, 0.45, 2), hit(raw.RIMSHOT, 0.5)],
      play: "mono",
      riffs: ["0! . 0? 0 0x3 . 0 0? 0! . 0 0x4 0 . 0x2 0"],
      fx: [room(14)],
    }),
    hardwave("Tundra Sub Glide", ["Bass", "Sub", "Glide"], 0.63, {
      parts: [osc(SINE, 0.9, -1, {}, ["kDistSoftClip", 0.6]), osc(SQUARE, 0.12, 0)],
      play: "glide",
      glide: 0.18,
      shape: [0.004, 1, 1, 0.12],
    }),
  ],
  "Midtempo bass": [
    midtempo("Chainsaw Cello", ["Bass", "Bowed", "Dark"], 0.79, {
      parts: [cycle(raw.OBOE, 1.6, 0.8, -1), cycle(raw.HARMONICA, 2.3, 0.5, -1)],
      play: "glide",
      shape: [0.06, 1, 1, 0.08],
      shakes: [4.6, 35],
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 22, kParamMode: "Free" } },
      moves: [
        [lfo + 7, "Oscillator 0", "kParamVolume", -60],
        [lfo + 7, "Oscillator 1", "kParamVolume", -35],
      ],
      fx: [dirt("kDiode2", 30, 50)],
      sub: 0.4,
    }),
    midtempo("Execution Drum", ["Drum", "Impact"], 0.73, {
      parts: [hit(raw.TAIKO, 0.9, -4), hit(raw.OIL_DRUM, 0.5, -5)],
      play: "mono",
      fx: [dirt("kOverdrive", 40, 50), squash(35)],
      shape: [0.001, 1, 1, 0.4],
    }),
    midtempo("Data Center Morse", ["Sequence", "Digital"], 1.02, {
      parts: [tab(raw.STAIRS, 0.5, 0.8, 0)],
      riffs: ["0! . 0 0 . 0 _ _ 0! 0 . 12 . 0 . ."],
      fx: [dirt("kZeroSquare", 25, 40), sweep("BP12", 0.5, 35)],
      hold: 55,
    }),
    midtempo("Low Brass Tribunal", ["Brass", "Stab", "Dark"], 0.87, {
      parts: [shot(raw.LOW_BRASS, 0.9)],
      play: "mono",
      shape: [0.001, 1, 1, 0.15],
      fx: [squash(25)],
    }),
  ],
  "Drift phonk": [
    phonk("Memphis Piano Loop", ["Keys", "Piano", "Lo-fi"], 0.8, {
      parts: [tab(raw.GRAND, 1.2, 0.9, 0)],
      riffs: ["0! . 3 . 7 . 3 . 8! . 7 . 3 . 2 ."],
      shape: [0.001, 1, 0, 0.12],
      fx: [crush(30, 60), sweep("L12", 0.56, 8)],
    }),
    phonk("Tyre Squeal Lead", ["Lead", "Squeal"], 0.86, {
      parts: [osc(SQUARE, 0.4, 2), cycle(raw.FEEDBACK, 0.9, 0.7, 1)],
      play: "glide",
      glide: 0.2,
      shakes: [8.5, 90],
      filter: ["B12", 0.68, 40, 40],
    }),
    phonk("Turntable Scratches", ["Effect", "Scratch"], 0.93, {
      parts: [shot(raw.SCRATCH, 0.9)],
      play: "mono",
      shape: [0.001, 1, 1, 0.05],
    }),
    phonk("Horrorcore Bells", ["Bell", "Lo-fi", "Sequence"], 0.76, {
      parts: [shot(raw.CHAPEL_BELL, 0.8, { pitch: 5 })],
      play: "mono",
      riffs: ["0! _ _ _ 1 _ 0 _ 6! _ _ _ 5 _ 1 _"],
      fx: [dirt("kTapeSat", 45, 60), crush(24, 40)],
    }),
  ],
  Gqom: [
    gqom("Stick on a Paint Tin", ["Percussion", "Metal"], 1.21, {
      parts: [hit(raw.OIL_DRUM, 0.7, 12), hit(raw.RIMSHOT, 0.5)],
      play: "mono",
      riffs: ["0! . . 0 . . 7! . 0 . . 0 7? . 0! ."],
      shape: [0.001, 0.25, 0, 0.06],
    }),
    gqom("Choral Chant From the Hall", ["Vocal", "Chant"], 0.71, {
      parts: [cycle(raw.CHOIR_OH, 0.9, 0.8, -1, uni(5, 0.16)), cycle(raw.YOI, 1.6, 0.4, -1)],
      riffs: ["0! _ . 0 _ . 0! . . . -2 _ . 0 . ."],
      shape: [0.02, 1, 1, 0.08],
      fx: [room(18)],
    }),
    gqom("Djembe Interrogation", ["Drum", "Hand drum"], 1.04, {
      parts: [hit(raw.DJEMBE, 0.9)],
      play: "mono",
      riffs: ["0! 0? . 0 7! . 0x3 . 0! . 7 0? 0 . 7!x2 ."],
    }),
    gqom("Whistle at the Taxi Rank", ["Effect", "Whistle"], 0.66, {
      parts: [osc(SINE, 0.7, 2), osc(SQUARE, 0.15, 2, { kParamFine: 30 })],
      riffs: ["0! 0 . 0! _ _ _ . . 0 0 . 0! _ . ."],
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 27, kParamMode: "Free" } },
      moves: [[lfo + 7, "Oscillator 0", "kParamVolume", 60]],
      hiss: [14, "White", true],
    }),
  ],
  Amapiano: [
    amapiano("Kalimba at Sunset", ["Pluck", "Kalimba"], 0.72, {
      parts: [tab(raw.KALIMBA, 1.2, 0.9, 1)],
      chords: ["0 . 2 1 . 3 . 2 4 . 1 . 3 . 2 ."],
      shape: [0.001, 0.8, 0, 0.3],
    }),
    amapiano("Shaker Loop, Two Drinks In", ["Percussion", "Shaker"], 1.43, {
      parts: [hit(raw.TIGHT_HAT, 0.7, -4)],
      play: "mono",
      riffs: ["0! 0? 0 0? 0! 0? 0 0 0! 0? 0 0? 0! 0x2 0 0?"],
      fx: [sweep("H12", 0.5, 5)],
      shape: [0.012, 1, 1, 0.03],
    }),
    amapiano("Jazz Club Vibes", ["Keys", "Vibraphone"], 0.63, {
      parts: [tab(raw.VIBES, 1.6, 0.8, 1), osc(SINE, 0.3, 0)],
      shape: [0.001, 1.5, 0, 0.35],
      shakes: [5.8, 6],
      chords: ["0+1+2+3! . . 0+1+2+3 . . 1+2+3? . . . 0+1+2+3! . . 1+2 . 0"],
    }),
    amapiano("Muted Trumpet, Late Set", ["Lead", "Trumpet"], 0.96, {
      parts: [cycle(raw.MUTED_HORN, 2, 0.9, 0)],
      play: "glide",
      glide: 0.04,
      shape: [0.02, 1, 0.9, 0.07],
      shakes: [5.4, 22],
      fx: [room(12)],
    }),
  ],
  "Hard techno": [
    techno("Ride Cymbal at Full Speed", ["Drum", "Cymbal", "Loop"], 0.81, {
      parts: [hit(raw.RIDE, 0.9)],
      play: "mono",
      riffs: ["0! . 0 . 0! . 0 0? 0! . 0 . 0! 0? 0 ."],
      fx: [dirt("kDiode1", 30, 50)],
    }),
    techno("Mentasm Piano", ["Keys", "Rave", "Stab"], 0.98, {
      parts: [shot(raw.RAVE_PIANO, 0.9, { pitch: 5 })],
      play: "mono",
      riffs: ["0! . . 0 . . 0! . 3 . . 3! . . 5 ."],
      shape: [0.001, 1, 1, 0.06],
    }),
    techno("Welding Torch Sequence", ["Sequence", "Noise"], 1.2, {
      parts: [cycle(raw.CHIP_NOISE, 0.2, 0.7, 1)],
      riffs: ["0! 0 0 0? 0! 0 12 0 0! 0 0 0? 0! 7 0 0"],
      filter: ["B24", 0.6, 45, 50],
      opens: [25, 0.05],
      shape: [0.001, 0.09, 0, 0.02],
    }),
    techno("Gabber Kick in a Silo", ["Drum", "Kick"], 0.6, {
      parts: [hit(LONG_KICK, 1, 10)],
      play: "mono",
      fx: [dirt("kHardClip", 75), sweep("L24", 0.68, 15), squash(50)],
      shape: [0.001, 1, 1, 0.1],
    }),
  ],
  "Atmospheric drum and bass": [
    atmospheric("Walking Bass on Tape", ["Bass", "Acoustic", "Riff"], 0.86, {
      parts: [hit(raw.RIDE, 0.12), tab(raw.FRETLESS, 0.7, 0.9), osc(TRIANGLE, 0.3, 0)],
      riffs: ["0! _ _ 0? 4 _ _ . 7! _ _ 9? 10 _ 9 7"],
      falls: [-2, 0.04],
      shape: [0.002, 0.8, 0.2, 0.05],
      fx: [sweep("L12", 0.58, 5), crush(14, 40)],
    }),
    atmospheric("Rainforest Flute", ["Lead", "Flute", "Airy"], 0.56, {
      parts: [cycle(raw.PAN, 2.2, 0.8, 1), shot(raw.RAIN, 0.2)],
      shape: [0.08, 1, 1, 0.5],
      shakes: [4.8, 28],
      fx: [room(28, 65)],
    }),
    atmospheric("Rolling Break Ghost Notes", ["Drum", "Break"], 0.7, {
      parts: [hit(raw.TRAP_SNARE, 0.6, -4), hit(raw.RIDE, 0.3)],
      play: "mono",
      riffs: [". . 0? . 0! . . 0? . 0? . . 0! . 0?x2 ."],
      fx: [squash(45), crush(12, 40)],
    }),
    atmospheric("Orbiting Rhodes", ["Keys", "Electric piano", "Airy"], 0.68, {
      parts: [tab(raw.EPIANO, 2.6, 0.8, 0), cycle(raw.DIGITAL_WIND, 5, 0.25, 0)],
      shape: [0.002, 3, 0.1, 0.7],
      fx: [PHASER, room(24, 60)],
    }),
  ],
  Dariacore: [
    dariacore("Kindergarten Marching Band", ["Brass", "Chaos"], 0.81, {
      parts: [shot(raw.HORN_STAB, 0.8), hit(raw.CRASH, 0.35)],
      play: "mono",
      riffs: ["0! 0 . 5 5 . 7!x3 . 9! . 7 . 5x2 4 0 ."],
      fx: [squash(45), dirt("kTapeSat", 30, 50)],
    }),
    dariacore("Dial Tone Rave", ["Lead", "Phone"], 0.61, {
      parts: [osc(SINE, 0.7, 1), osc(SINE, 0.7, 1, { kParamCoarsePit: 4.6 })],
      riffs: ["0! 0 5 . 3 3 7 . 0x4 . 12 . 10 7 5 3"],
      step: 1 / 32,
      fx: [dirt("kDiode2", 40, 60), squash(30)],
    }),
    dariacore("Accordion Speedrun", ["Keys", "Accordion", "Sequence"], 0.61, {
      parts: [tab(raw.ACCORDION, 1, 0.8, 1, uni(2, 0.15))],
      riffs: ["0 4 7 12 16 12 7 4 5 9 12 17 21 17 12 9"],
      step: 1 / 32,
      fx: [squash(35)],
    }),
    dariacore("Surprise Folk Guitar", ["Guitar", "Strum", "Glitch"], 0.75, {
      parts: [shot(raw.ACOUSTIC_STRUM, 0.9, { pitch: 7 })],
      play: "mono",
      riffs: ["0!x4 . 0! 5 . 7x3 . 5! 0 . 12!x2 7 ."],
      fx: [crush(14, 40), squash(30)],
    }),
  ],
  "Deconstructed club": [
    club("Camera Flash Runway", ["Percussion", "Camera"], 1.14, {
      parts: [hit(raw.CAMERA, 0.9)],
      play: "mono",
      riffs: ["0! . . 0x2 . 0 . . 0! . 0x3 . . . 5 0"],
    }),
    club("Gong Under Anaesthetic", ["Impact", "Gong"], 1.02, {
      parts: [shot(raw.GONG, 0.8, { pitch: 7 }), shot(raw.SMASH, 0.4, { pitch: -5 })],
      play: "mono",
      shape: [0.001, 1, 1, 1.4],
    }),
    club("Harp String Snaps", ["Pluck", "Metal"], 0.88, {
      parts: [shot(raw.TWANG, 0.9)],
      play: "mono",
      falls: [0, 0.1],
      fx: [["FXBode", { kParamShift: 25, kParamRange: 300, kParamWet: 50 }]],
      shape: [0.001, 1, 1, 0.2],
    }),
    club("Sirens Underwater", ["Lead", "Siren"], 0.6, {
      parts: [cycle(raw.THEREMIN, 0.8, 0.8, 1), osc(HOLLOW, 0.3, 0)],
      play: "glide",
      shakes: [0.55, 100],
      filter: ["FlangeP", 0.4, 60],
      wobble: [1, 40],
    }),
  ],
  Hexd: [
    hexd("Crunched Folk Strum", ["Guitar", "Bitcrushed"], 0.74, {
      parts: [shot(raw.ACOUSTIC_STRUM, 0.9)],
      shape: [0.001, 1, 1, 0.3],
      fx: [crush(48, 100), FLANGER],
    }),
    hexd("Dead Channel Lullaby", ["Texture", "Static"], 0.57, {
      parts: [shot(SNOW, 0.3), tab(raw.FELT, 2, 0.8, 1)],
      shape: [0.001, 2, 0.2, 0.4],
      fx: [crush(38, 80)],
    }),
    hexd("Low Bitrate Organ Solo", ["Organ", "Lead"], 0.61, {
      parts: [cycle(raw.ORGAN, 0.5, 0.8, 0)],
      shape: [0.002, 1, 1, 0.04],
      fx: [crush(44, 90), PHASER],
    }),
    hexd("Orchestra in a Flip Phone", ["Stab", "Orchestra"], 1.26, {
      parts: [shot(ORCHESTRA, 0.9)],
      play: "mono",
      riffs: ["0! . . 0 3! . . . 5! . . 3 0! . -2 ."],
      fx: [crush(40, 100), sweep("B12", 0.62, 10)],
    }),
  ],
};
