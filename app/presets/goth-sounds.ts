import { SOURCES } from "#synth/patch.ts";

import { BIG_SNARE, CLAP, HEXAGON } from "./eighties-waves.ts";
import { CHORUS, crush, DEEP_CHORUS, FLANGER, PHASER, sweep } from "./kit.ts";
import { dirt, room, squash, wide } from "./moving.ts";
import * as raw from "./palette-waves.ts";
import { tone } from "./phat.ts";
import {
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

const darkwave = kind("Darkwave", 118);
const coldwave = kind("Coldwave", 125);
const ebm = kind("EBM", 122);
const aggrotech = kind("Aggrotech", 138);
const industrial = kind("Industrial", 95);
const futurepop = kind("Futurepop", 132);
const witch = kind("Witch house", 70);

const CHOP = steps(1, 0, 1, 0, 1, 1, 0, 1);

export const GOTH_SOUNDS: Record<string, Recipe[]> = {
  Darkwave: [
    darkwave("Post-Punk Picked Bass", ["Bass", "Guitar", "Mono"], 0.81, {
      parts: [tab(raw.PICK_BASS, 1.6, 0.9)],
      play: "mono",
      sub: 0.2,
      fx: [DEEP_CHORUS, tone(2, 3)],
    }),
    darkwave("Widow's Theremin", ["Lead", "Theremin", "Glide"], 0.78, {
      parts: [cycle(raw.THEREMIN, 3, 0.9, 0)],
      play: "glide",
      glide: 0.22,
      shakes: [6.1, 45],
      shape: [0.12, 1, 1, 0.2],
      fx: [room(22, 55)],
    }),
    darkwave("Church Bell at Three", ["Bell", "Toll"], 0.72, {
      parts: [shot(raw.CHAPEL_BELL, 0.9)],
      shape: [0.001, 1, 1, 1.6],
    }),
    darkwave("Funeral Oboe", ["Lead", "Woodwind"], 0.84, {
      parts: [cycle(raw.OBOE, 4, 0.9, 0)],
      play: "glide",
      shape: [0.07, 1, 1, 0.12],
      shakes: [5, 22],
      hiss: [7, "Pink", true],
      fx: [room(15)],
    }),
    darkwave("Choir Behind the Door", ["Choir", "Pad"], 0.62, {
      parts: [cycle(raw.CHOIR_OH, 5, 0.8, 0, uni(4, 0.1)), cycle(raw.CHOIR_OH, 7, 0.6, -1)],
      filter: ["L24", 0.5, 5],
      shape: [0.5, 1, 1, 0.7],
      fx: [room(30, 60)],
    }),
    darkwave("Rusty Music Box Waltz", ["Keys", "Music box"], 0.64, {
      parts: [tab(raw.KALIMBA, 1.4, 0.9, 1)],
      shape: [0.001, 1.1, 0, 0.5],
      chords: ["0! . . 1+2 . . 1+2 . . 0! . . 1+3 . . 2 . 3"],
      step: 1 / 12,
      shakes: [0.7, 25],
      fx: [crush(18, 40), room(12)],
    }),
    darkwave("Accordion for a Ghost", ["Keys", "Accordion"], 0.71, {
      parts: [osc(TRIANGLE, 0), tab(raw.ACCORDION, 1, 0.7, 0, uni(3, 0.12))],
      shape: [0.05, 1, 1, 0.08],
      moves: [[lfo + 7, "FXEQ 0", "kParamGain1", 6]],
    }),
    darkwave("Electronic Tom Procession", ["Drum", "Tom"], 0.8, {
      parts: [shot(HEXAGON, 0.9)],
      play: "mono",
      riffs: ["12! . 12 . 7! . 7 7 5! . 5 . 0! _ 0? 0"],
      shape: [0.001, 1, 1, 0.3],
      fx: [room(18)],
    }),
    darkwave("Abandoned Parlour Piano", ["Keys", "Piano", "Out of tune"], 0.63, {
      parts: [
        tab(raw.GRAND, 2.4, 0.8, 0, { kParamFine: -19 }),
        tab(raw.GRAND, 1.8, 0.6, 0, { kParamFine: 21 }),
        tab(raw.KALIMBA, 0.8, 0.2, 1),
      ],
      shape: [0.002, 1.7, 0, 0.4],
      hiss: [12, "Pink"],
      fx: [sweep("BP12", 0.5, 5), room(18)],
    }),
    darkwave("Murder of Crows", ["Effect", "Animal"], 0.85, {
      parts: [shot(raw.CROW, 0.8), shot(raw.CROW, 0.5, { pitch: -4, wild: 5 })],
      shape: [0.001, 1, 1, 0.5],
      fx: [room(28, 70)],
    }),
    darkwave("Séance Table Organ", ["Organ", "Pad"], 0.56, {
      parts: [cycle(raw.COMBO_ORGAN, 1.2, 0.8, 0)],
      shape: [0.02, 1, 1, 0.05],
      shakes: [6.8, 30],
      fx: [PHASER, dirt("kTube", 20, 40)],
    }),
    darkwave("Storm Over the Moor", ["Texture", "Weather"], 0.7, {
      parts: [shot(raw.WIND, 0.9), shot(raw.THUNDER, 0.6), shot(raw.RAIN, 0.35)],
      shape: [0.2, 1, 1, 0.8],
    }),
  ],
  Coldwave: [
    coldwave("Cheap Organ, Cold Hands", ["Organ", "Keys"], 0.71, {
      parts: [tab(raw.COMBO_ORGAN, 1, 0.8, 0)],
      shape: [0.003, 1, 1, 0.03],
      filter: ["HB12", 0.45, 10],
      fx: [FLANGER],
    }),
    coldwave("Preset Rhythm Box", ["Drum", "Hi-hat", "Loop"], 1.35, {
      parts: [hit(raw.TIGHT_HAT, 0.5), hit(raw.WOODBLOCK, 0.45)],
      play: "mono",
      riffs: ["0! . . . 0 . . . 7! . . . 0 . 7 ."],
    }),
    coldwave("Frozen Clarinet", ["Lead", "Woodwind"], 0.78, {
      parts: [cycle(raw.CLARINET, 5, 0.9, 0)],
      play: "glide",
      shape: [0.05, 1, 1, 0.08],
      hiss: [5, "Pink", true],
    }),
    coldwave("Swiss Synth Solo", ["Lead", "Sine"], 0.65, {
      parts: [osc(SINE, 0.9, 1), osc(SINE, 0.5, 0, {}, ["kFM_OSC", 0.12])],
      play: "glide",
      glide: 0.11,
      shakes: [5.5, 30],
      shape: [0.02, 1, 0.9, 0.1],
      fx: [CHORUS],
    }),
    coldwave("Telephone Exchange 1981", ["Effect", "Sequence"], 1.0, {
      parts: [osc(SINE, 0.7, 1), osc(SINE, 0.7, 1, { kParamCoarsePit: 5 })],
      riffs: ["0 . 7 . 2 . 9 . 4 . . . 12 12 . ."],
      hold: 60,
      fx: [sweep("B12", 0.62, 20)],
    }),
    coldwave("Concrete Snare", ["Drum", "Snare"], 0.78, {
      parts: [hit(BIG_SNARE, 0.8), hit(raw.PRESS, 0.35, 12)],
      shape: [0.001, 0.22, 0, 0.05],
      fx: [crush(25, 50)],
    }),
    coldwave("Night Bus Flute", ["Lead", "Flute"], 0.64, {
      parts: [cycle(raw.FLUTE, 2, 0.8, 1)],
      shape: [0.06, 1, 0.9, 0.15],
      hiss: [14, "White", true],
      shakes: [5.2, 18],
    }),
    coldwave("Ring Modulated Regret", ["Keys", "Metallic"], 0.69, {
      parts: [osc(SINE, 0.8, 0, {}, ["kRM_OSC", 1.0]), osc(SINE, 0, 1, { kParamCoarsePit: 6 })],
      shape: [0.002, 0.9, 0.15, 0.2],
    }),
    coldwave("Radiator Knocks", ["Effect", "Metal"], 1.17, {
      parts: [hit(raw.OIL_DRUM, 0.8, 7)],
      play: "mono",
      riffs: ["0! . . 3? . 0 . . . 5 . . 0! . . ."],
      shape: [0.001, 0.3, 0, 0.1],
    }),
    coldwave("Shoegaze Through a Wall", ["Pad", "Guitar"], 0.57, {
      parts: [cycle(raw.FIFTHS, 4, 0.7, -1, uni(5, 0.16))],
      filter: ["L12", 0.45, 5, 40],
      shape: [0.25, 1, 1, 0.5],
      fx: [dirt("kTapeSat", 55), room(28)],
    }),
    coldwave("Square Wave Winter", ["Lead", "Chip"], 0.72, {
      parts: [tab(raw.STAIRS, 1, 0.8, 1)],
      shape: [0.001, 0.35, 0.3, 0.06],
    }),
    coldwave("Radio Moscow", ["Texture", "Radio"], 0.83, {
      parts: [shot(raw.RADIO_DIAL, 0.8)],
      shape: [0.02, 1, 1, 0.1],
      fx: [sweep("B12", 0.55, 15)],
    }),
  ],
  EBM: [
    ebm("Factory Whistle", ["Effect", "Steam"], 0.76, {
      parts: [shot(raw.STEAM, 0.6), osc(SQUARE, 0.5, 2, uni(3, 0.2))],
      shape: [0.03, 1, 1, 0.15],
      filter: ["B12", 0.7, 20],
    }),
    ebm("Anvil Chorus", ["Drum", "Metal"], 1.03, {
      parts: [hit(raw.ANVIL, 0.9)],
      play: "mono",
      riffs: ["0! . . 0? 5! . 0 . 0! . 0? . 5! . 7 7"],
      shape: [0.001, 0.5, 0, 0.2],
    }),
    ebm("Frankfurt Bell Bass", ["Bass", "FM", "Mono"], 0.66, {
      parts: [tab(raw.DIGITAL_BASS, 0.6, 0.9)],
      play: "mono",
      sub: 0.5,
      shape: [0.001, 0.5, 0.3, 0.05],
      fx: [dirt("kDiode1", 35, 60)],
    }),
    ebm("Orchestra of Pistons", ["Stab", "Brass"], 2.24, {
      parts: [shot(raw.LOW_BRASS, 0.8), shot(raw.PRESS, 0.6)],
      play: "mono",
      shape: [0.001, 0.35, 0, 0.08],
    }),
    ebm("Muscle Clap", ["Drum", "Clap"], 0.65, {
      parts: [hit(CLAP, 0.8), hit(raw.TRAP_SNARE, 0.5, -7)],
      fx: [squash(40)],
      shape: [0.001, 1, 1, 0.2],
    }),
    ebm("Commander's Choir", ["Choir", "Stab"], 0.86, {
      parts: [shot(raw.CHOIR_STAB, 0.9)],
      play: "mono",
      riffs: ["0! . . . 0 . 3! _ . . 0 . -2! _ . ."],
      shape: [0.001, 1, 1, 0.12],
      fx: [dirt("kTube", 25, 50)],
    }),
    ebm("Rubber Hammer Sequence", ["Bass", "Sequence"], 0.98, {
      parts: [osc(TRIANGLE, 0.9, -1, {}, ["kSync", 0.38])],
      riffs: ["0! 0 12 0 0! 0 10 12 0! 0 12 0 3! 0 -2 0"],
      falls: [7, 0.03],
      shape: [0.001, 0.12, 0, 0.03],
      sub: 0.4,
    }),
    ebm("Two-Tone Alarm Lead", ["Lead", "Siren"], 0.9, {
      parts: [osc(PULSE, 0.7, 1), osc(PULSE, 0.5, 0)],
      play: "glide",
      filter: ["BP12", 0.6, 25],
      set: { "LFO 3": { kParamRate: 6.25 } },
      curves: { 3: steps(0, 1) },
      moves: [
        [lfo + 3, "Oscillator 0", "kParamCoarsePit", 3.9],
        [lfo + 3, "Oscillator 1", "kParamCoarsePit", 3.9],
      ],
    }),
    ebm("Chain Gang", ["Drum", "Chain", "Loop"], 1.29, {
      parts: [shot(raw.CHAIN, 0.8), hit(raw.OIL_DRUM, 0.5)],
      play: "mono",
      gate: [1 / 2, line([0, 1], [0.35, 0.05], [0.5, 0.7], [0.75, 0.05], [1, 0])],
    }),
    ebm("Vapor Lock Tom", ["Drum", "Tom"], 0.9, {
      parts: [osc(SINE, 0.9, 0), osc(TRIANGLE, 0.4, 0, { kParamCoarsePit: 7 })],
      falls: [22, 0.09],
      hiss: [40, "White"],
      shape: [0.001, 0.32, 0, 0.1],
      play: "mono",
    }),
    ebm("Belgian Sampler Vocal", ["Vocal", "Chop"], 0.81, {
      parts: [cycle(raw.YOI, 0.45, 0.9, -1)],
      riffs: ["0! . 0 0 . . 0! . 0 . 0 . 5! _ . ."],
      fx: [crush(35, 80)],
    }),
    ebm("Coal Conveyor", ["Texture", "Machine", "Loop"], 0.71, {
      parts: [shot(raw.POWER_DRILL, 0.5, { pitch: -14 }), shot(raw.CHAIN, 0.6, { pitch: -9 })],
      filter: ["L12", 0.6, 10, 40],
      wobble: [1 / 4, -30],
    }),
  ],
  Aggrotech: [
    aggrotech("Dentist From Hell", ["Lead", "Drill"], 0.67, {
      parts: [shot(raw.POWER_DRILL, 0.8, { pitch: 7 })],
      play: "mono",
      fx: [dirt("kHardClip", 40, 60)],
    }),
    aggrotech("Hazmat Choir", ["Choir", "Distorted"], 0.58, {
      parts: [cycle(raw.CHOIR_OH, 2, 0.8, 0, uni(3, 0.14))],
      shape: [0.05, 1, 1, 0.12],
      fx: [dirt("kSinFold", 38, 70), squash(30)],
    }),
    aggrotech("Reactor Warning Bell", ["Bell", "Alarm"], 0.98, {
      parts: [hit(raw.ANVIL, 0.5, -5), osc(SINE, 0.7, 2, {}, ["kFM_OSC", 0.4])],
      riffs: ["0! . 0 . 0! . 0 . 0! . 0 . . . . ."],
      shape: [0.001, 0.3, 0, 0.05],
    }),
    aggrotech("Glass in the Pit", ["Effect", "Glass"], 0.97, {
      parts: [shot(raw.SMASH, 0.9), shot(raw.PRESS, 0.7)],
      play: "mono",
      shape: [0.001, 1, 1, 0.4],
    }),
    aggrotech("Bone Saw Bass", ["Bass", "Comb", "Mono"], 0.71, {
      parts: [cycle(raw.COMBED, 0.35, 0.9, -1)],
      play: "mono",
      sub: 0.6,
      fx: [dirt("kRectify", 45, 60), squash(30)],
    }),
    aggrotech("Rave Piano Autopsy", ["Keys", "Stab"], 0.69, {
      parts: [shot(raw.RAVE_PIANO, 0.9)],
      play: "mono",
      riffs: ["0! . . 0 . . 3! . . 3 . . -2! . 5 ."],
      fx: [dirt("kDiode2", 30, 60), crush(15, 40)],
      shape: [0.001, 1, 1, 0.06],
    }),
    aggrotech("Whip and Hiss", ["Drum", "Whip"], 0.87, {
      parts: [hit(raw.WHIP, 0.9), hit(raw.STEAM, 0.35)],
      shape: [0.001, 1, 1, 0.2],
    }),
    aggrotech("Distorted Marching Snare", ["Drum", "Snare", "Roll"], 0.55, {
      parts: [hit(raw.TRAP_SNARE, 0.8, -3)],
      play: "mono",
      riffs: ["0! 0? 0? 0 0! 0? 0 0? 0! 0? 0? 0 0!x3 . 0!x3 ."],
      fx: [dirt("kOverdrive", 60), squash(40)],
    }),
    aggrotech("Fever Dream Arp", ["Sequence", "Resonant"], 0.81, {
      parts: [osc(THIN_PULSE, 0.7, 0)],
      filter: ["LadderAcid", 0.35, 75, 60],
      opens: [45, 0.09],
      riffs: ["0 12 24 12 1 13 25 13 0 12 24 12 -2 10 22 10"],
      step: 1 / 32,
      shape: [0.001, 0.2, 0.2, 0.03],
    }),
    aggrotech("Modem Possession", ["Effect", "Data"], 0.97, {
      parts: [shot(raw.DIAL_UP, 0.7)],
      play: "mono",
      gate: [1 / 2, CHOP],
      fx: [dirt("kZeroSquare", 20, 40)],
    }),
    aggrotech("Barbed Wire Guitar", ["Guitar", "Riff"], 0.85, {
      parts: [shot(raw.CHUG, 0.9)],
      play: "mono",
      riffs: ["0! 0 0 . 0! . 1 . 0! 0 0 . 6! _ 5 _"],
      fx: [crush(22, 45)],
      shape: [0.001, 1, 1, 0.04],
    }),
    aggrotech("Nerve Gas Pad", ["Pad", "Airy"], 0.57, {
      parts: [cycle(raw.DIGITAL_WIND, 3, 0.6, 0, uni(4, 0.2))],
      hiss: [30, "White", true],
      filter: ["PP12", 0.5, 40],
      wobble: [1, 35],
      shape: [0.35, 1, 1, 0.5],
    }),
  ],
  Industrial: [
    industrial("Drop Forge", ["Drum", "Impact"], 0.64, {
      parts: [hit(raw.PRESS, 1), hit(raw.ANVIL, 0.35, -9)],
      shape: [0.001, 1, 1, 0.4],
      fx: [dirt("kTapeSat", 45, 60)],
    }),
    industrial("Ballroom Piano in Ruins", ["Keys", "Piano"], 0.58, {
      parts: [tab(raw.GRAND, 2.2, 0.9, 0)],
      shape: [0.001, 2.4, 0, 0.3],
      fx: [dirt("kDiode2", 45, 45), sweep("L12", 0.62, 5)],
    }),
    industrial("Angle Grinder", ["Lead", "Machine"], 1.06, {
      parts: [shot(raw.POWER_DRILL, 0.7, { pitch: 12 }), shot(raw.CHAIN, 0.5, { pitch: 14 })],
      play: "mono",
      filter: ["H12", 0.4, 10],
    }),
    industrial("Sampled Bass Drum Drone", ["Drone", "Sub"], 0.48, {
      parts: [osc(SINE, 0.9, -2, {}, ["kDistSinFold", 0.4])],
      shape: [0.4, 1, 1, 0.6],
      sub: 0.4,
      moves: [[lfo + 7, "WTOsc 0", "kParamWarp", 45]],
      set: { "LFO 7": { kParamBeatSync: false, kParamRate: 0.18, kParamMode: "Free" } },
    }),
    industrial("Broken Amplifier Riff", ["Guitar", "Riff"], 0.88, {
      parts: [shot(raw.POWER_CHORD, 0.9)],
      play: "mono",
      riffs: ["0! _ _ . 0 . 3! _ _ _ . . 1! _ 0 _"],
      gate: [1 / 8, line([0, 1], [0.85, 1], [0.88, 0.2], [1, 0.2])],
      shape: [0.001, 1, 1, 0.05],
    }),
    industrial("Morgue Drawer", ["Effect", "Metal"], 1.09, {
      parts: [shot(raw.TURNSTILE, 0.8, { pitch: -10 }), shot(raw.PRESS, 0.6)],
      play: "mono",
      shape: [0.001, 1, 1, 0.4],
      fx: [room(25, 65)],
    }),
    industrial("Tape Loop of Machines", ["Loop", "Rhythm"], 0.98, {
      parts: [hit(raw.OIL_DRUM, 0.7), hit(raw.STEAM, 0.25), hit(raw.TURNSTILE, 0.4)],
      play: "mono",
      riffs: ["0! . . 5? . . 0 . 12! . . 0 . 7? . ."],
      fx: [dirt("kTapeSat", 60, 80)],
      shape: [0.001, 0.4, 0, 0.1],
    }),
    industrial("Pig Iron Bass", ["Bass", "Folded", "Mono"], 0.65, {
      parts: [osc(TRIANGLE, 0.9, -1, {}, ["kDistLinFold", 0.45])],
      play: "glide",
      sub: 0.5,
      filter: ["MgL18", 0.5, 25, 60],
      opens: [28, 0.25],
      shape: [0.001, 0.8, 0.7, 0.06],
    }),
    industrial("Screaming Bearings", ["Lead", "Feedback"], 0.59, {
      parts: [tab(raw.FEEDBACK, 2.5, 0.8, 1), osc(SINE, 0.3, 2, {}, ["kFM_OSC", 0.25])],
      play: "glide",
      glide: 0.18,
      shakes: [7, 60],
      fx: [dirt("kHardClip", 50, 60)],
    }),
    industrial("Air Raid Over Detroit", ["Effect", "Siren"], 0.74, {
      parts: [osc(SQUARE, 0.7, 0), osc(SQUARE, 0.5, 0, { kParamCoarsePit: 4 })],
      play: "mono",
      filter: ["B12", 0.55, 15, 50],
      shape: [0.6, 1, 1, 1.2],
      set: { "Env 2": { kParamAttack: 1.8, kParamDecay: 1, kParamSustain: 1, kParamRelease: 1.2 } },
      moves: [
        [env + 2, "Oscillator 0", "kParamCoarsePit", 15],
        [env + 2, "Oscillator 1", "kParamCoarsePit", 15],
      ],
    }),
    industrial("Contact Mic on a Bridge", ["Texture", "Spring"], 0.59, {
      parts: [shot(raw.SPRING_TANK, 0.8, { pitch: -7 }), shot(raw.WIND, 0.5)],
      shape: [0.001, 1, 1, 0.8],
    }),
    industrial("Heartbeat Monitor", ["Rhythm", "Medical"], 0.87, {
      parts: [hit(raw.HEARTBEAT, 1), osc(SINE, 0.35, 2)],
      play: "mono",
      gate: [1 / 2, line([0, 1], [0.45, 1], [0.5, 0.25], [1, 0.25])],
    }),
  ],
  Futurepop: [
    futurepop("Encore Supersaw Pluck", ["Pluck", "Trance"], 0.84, {
      parts: [osc(SAW, 0.6, 0, uni(7, 0.12)), osc(SQUARE, 0.4, 1)],
      filter: ["L24", 0.36, 15],
      opens: [42, 0.13],
      shape: [0.001, 0.35, 0, 0.15],
      fx: [room(12)],
    }),
    futurepop("Glass Elevator Keys", ["Keys", "Bell"], 0.66, {
      parts: [tab(raw.EPIANO, 1.2, 0.8, 0), tab(raw.SPARSE, 1.4, 0.25, 1)],
      shape: [0.001, 1.6, 0.1, 0.3],
      fx: [CHORUS],
    }),
    futurepop("Android's Whistle", ["Lead", "Whistle"], 0.77, {
      parts: [tab(raw.WHISTLE, 1, 0.8, 1)],
      play: "glide",
      glide: 0.09,
      hiss: [10, "White", true],
      shakes: [5.8, 28],
      shape: [0.03, 1, 1, 0.09],
    }),
    futurepop("Stage Fog Choir", ["Choir", "Gate"], 0.78, {
      parts: [cycle(raw.CHOIR_OH, 2.6, 0.7, 0, uni(5, 0.12)), osc(VOCAL, 0.3, 1, uni(3, 0.1))],
      gate: [
        1 / 2,
        line(
          [0, 1],
          [0.2, 0.1],
          [0.25, 0.8],
          [0.45, 0.1],
          [0.5, 1],
          [0.7, 0.1],
          [0.75, 0.6],
          [1, 0],
        ),
      ],
      shape: [0.02, 1, 1, 0.2],
    }),
    futurepop("Uplink Sonar", ["Effect", "Ping"], 0.63, {
      parts: [shot(raw.SONAR, 0.9)],
      shape: [0.001, 1, 1, 0.8],
    }),
    futurepop("Digital Marimba Heart", ["Pluck", "Mallet"], 0.73, {
      parts: [tab(raw.MARIMBA, 0.7, 0.9, 0)],
      shape: [0.001, 0.5, 0, 0.2],
      chords: ["0 2 1 3 2 4 1 2 0 3 1 4 2 5 3 1"],
    }),
    futurepop("Side-Chained Heaven", ["Pad", "Pump"], 0.63, {
      parts: [osc(TRIANGLE, 0.6, 0, uni(6, 0.18)), osc(HOLLOW, 0.4, 1, uni(4, 0.15))],
      gate: [1 / 4, line([0, 0], [0.2, 0.05], [0.7, 1], [1, 1])],
      shape: [0.1, 1, 1, 0.4],
      fx: [wide(30)],
    }),
    futurepop("Trance Gate Bass", ["Bass", "Offbeat"], 0.7, {
      parts: [osc(SQUARE, 0.8, -1), osc(SINE, 0.5, 0)],
      filter: ["MgL24", 0.42, 20, 30],
      opens: [25, 0.1],
      riffs: [". 0! 0 . . 0! 0 . . 0! 0 . . 0! 0 ."],
      sub: 0.5,
      shape: [0.001, 0.25, 0.4, 0.04],
    }),
    futurepop("Snare Rush to the Chorus", ["Drum", "Build-up"], 1.05, {
      parts: [hit(raw.TRAP_SNARE, 0.7), hit(CLAP, 0.4)],
      play: "mono",
      riffs: ["0 _ _ _ 0 _ _ _ 0 _ 0 _ 0 _ 0 _ 0 0 0 0 0 0 0 0 0x2 0x2 0x2 0x2 0x3 0x3 0x3 0x3"],
      set: { "LFO 7": { kParamRate: 2.3 } },
      fx: [sweep("H12", 0.2, 10)],
      moves: [[modWheel, "FXFilter 0", "kParamFreq", 50]],
    }),
    futurepop("Velvet Rope Brass", ["Brass", "Lead"], 0.73, {
      parts: [tab(raw.TRUMPET, 1, 0.7, 0, uni(3, 0.08)), tab(raw.TRUMPET, 1, 0.5, -1)],
      shape: [0.02, 1, 0.85, 0.09],
      fx: [CHORUS],
    }),
    futurepop("Sine of the Times", ["Bass", "Sub", "Glide"], 0.73, {
      parts: [osc(SINE, 0.9, -1, {}, ["kDistSineShaper", 0.25])],
      play: "glide",
      glide: 0.12,
      sub: 0.3,
    }),
    futurepop("Countdown Clock Arp", ["Sequence", "Percussion"], 1.13, {
      parts: [hit(raw.WOODBLOCK, 0.6, 5), tab(raw.KALIMBA, 0.6, 0.6, 1)],
      riffs: ["0 . 7 0 . 12 . 7 0 . 7 0 . 3 . 5"],
      shape: [0.001, 0.4, 0, 0.12],
    }),
  ],
  "Witch house": [
    witch("Wolf at the Rave", ["Effect", "Animal"], 0.59, {
      parts: [shot(raw.WOLF, 0.8), shot(raw.WOLF, 0.4, { pitch: 3 })],
      shape: [0.001, 1, 1, 0.8],
      fx: [room(32, 70)],
    }),
    witch("Purple Codeine Choir", ["Choir", "Slowed"], 0.55, {
      parts: [cycle(raw.CHOIR_OH, 8, 0.9, -1, uni(2, 0.1))],
      filter: ["L24", 0.4, 10, 40],
      shakes: [0.4, 70],
      shape: [0.3, 1, 1, 0.8],
      fx: [crush(20, 35), room(25)],
    }),
    witch("Coffin Lid 808", ["Bass", "808", "Glide"], 0.6, {
      parts: [osc(SINE, 1, -1, {}, ["kDistTapeSat", 0.45]), hit(raw.TAIKO, 0.4)],
      play: "glide",
      falls: [24, 0.05],
      shape: [0.001, 1.8, 0, 0.25],
      fx: [dirt("kTube", 45, 50)],
    }),
    witch("Slow Motion Trap Hats", ["Drum", "Hi-hat"], 1.14, {
      parts: [hit(raw.TIGHT_HAT, 0.7, -9)],
      play: "mono",
      riffs: ["0! 0 0 0x3 0! 0 0x4 0 0! . 0 0 0!x6 _ 0 ."],
      fx: [crush(30, 60)],
    }),
    witch("Ritual Gong", ["Percussion", "Gong"], 0.66, {
      parts: [shot(raw.GONG, 1)],
      shape: [0.001, 1, 1, 2],
    }),
    witch("Burnt Cassette Lullaby", ["Keys", "Lo-fi"], 0.69, {
      parts: [tab(raw.REED_PIANO, 2, 0.8, 0)],
      shape: [0.002, 1.8, 0, 0.3],
      shakes: [0.9, 55],
      hiss: [8, "Pink", true],
      fx: [crush(26, 55), sweep("L12", 0.5, 10)],
    }),
    witch("Throat of the Forest", ["Vocal", "Drone"], 0.58, {
      parts: [cycle(raw.THROAT_SONG, 9, 0.9, -1), osc(SAW, 0.2, -2)],
      shape: [0.2, 1, 1, 0.4],
      sub: 0.3,
    }),
    witch("Chain Letter Curse", ["Texture", "Chain"], 0.74, {
      parts: [shot(raw.CHAIN, 0.5, { pitch: -16 }), shot(raw.HEARTBEAT, 0.9)],
      shape: [0.001, 1, 1, 0.4],
      fx: [room(30, 70)],
    }),
    witch("Upside Down Hoover", ["Lead", "Hoover"], 0.9, {
      parts: [cycle(raw.PWM, 0.8, 0.7, 0, uni(3, 0.25)), cycle(raw.PWM, 1.1, 0.6, -1)],
      play: "glide",
      glide: 0.35,
      filter: ["Phase24P", 0.45, 50],
      fx: [room(18)],
    }),
    witch("Salem Snare", ["Drum", "Snare"], 0.83, {
      parts: [hit(BIG_SNARE, 0.7, -5), hit(raw.CHAIN, 0.25)],
      shape: [0.001, 1, 1, 0.3],
      fx: [crush(35, 60), room(28, 60)],
    }),
    witch("Ouija Flute", ["Lead", "Flute"], 0.84, {
      parts: [cycle(raw.PAN, 1.6, 0.8, 0)],
      play: "glide",
      glide: 0.28,
      hiss: [18, "Pink", true],
      shape: [0.12, 1, 1, 0.3],
      fx: [["FXBode", { kParamShift: -4, kParamWet: 50 }], room(25)],
    }),
    witch("Blackout Rave Stab", ["Stab", "Slowed"], 0.73, {
      parts: [shot(raw.RAVE_STAB, 0.9, { pitch: -5 })],
      play: "mono",
      filter: ["L12", 0.48, 20, 30],
      shape: [0.001, 1, 1, 0.3],
      fx: [room(30, 65)],
    }),
  ],
};
