import { SOURCES } from "#synth/patch.ts";

import { LONG_KICK } from "./bounce-waves.ts";
import { CLAP, ORCHESTRA } from "./eighties-waves.ts";
import { CHORUS, crush, DEEP_CHORUS, FLANGER, PHASER, sweep, sweeping } from "./kit.ts";
import { dirt, room, squash, wide } from "./moving.ts";
import * as raw from "./palette-waves.ts";
import { tone } from "./phat.ts";
import { HOLLOW, PULSE, type Recipe, SAW, SINE, SQUARE, steps, TRIANGLE } from "./recipe.ts";
import { cycle, hit, kind, osc, shot, tab, uni } from "./sound.ts";
import { line } from "./speech.ts";

const { env, lfo, macro, random1 } = SOURCES;

const house = kind("French house", 123);
const electro = kind("French electro", 122);
const psy = kind("Psy rock", 145);
const liquid = kind("Liquid neuro", 100);

export const ARTIST_SOUNDS: Record<string, Recipe[]> = {
  "French house": [
    house("Clavinet on the Dancefloor", ["Keys", "Clavinet", "Funk"], 0.97, {
      parts: [tab(raw.CLAVINET, 0.8, 0.9, 0)],
      shape: [0.001, 0.7, 0, 0.03],
      fx: [["FXFilter", { kParamType: "B12", kParamFreq: 0.45, kParamReso: 35, kParamWet: 60 }]],
      set: { "Env 1": { kParamAttack: 0.001, kParamDecay: 0.18, kParamSustain: 0 } },
      moves: [[env + 1, "FXFilter 0", "kParamFreq", 30]],
    }),
    house("Studio Guitarist's Right Hand", ["Guitar", "Funk", "Riff"], 0.95, {
      parts: [shot(raw.FUNK_GUITAR, 0.9)],
      play: "mono",
      riffs: ["0! . 0 0? . 0 . 0! 0? . 3! 3 . 5? 3 ."],
      fx: [squash(25), CHORUS],
    }),
    house("Disco Horns Sampled Twice", ["Brass", "Stab"], 0.91, {
      parts: [shot(raw.HORN_STAB, 0.9)],
      play: "mono",
      fx: [crush(12, 45), squash(30), sweep("L12", 0.72, 10)],
      moves: [[macro, "FXFilter 2", "kParamFreq", -40]],
    }),
    house("Rhodes for Lonely Robots", ["Keys", "Electric piano"], 0.66, {
      parts: [tab(raw.EPIANO, 1.8, 0.9, 0)],
      shape: [0.001, 2.2, 0, 0.2],
      gate: [1 / 4, line([0, 1], [0.5, 0.55], [1, 1])],
      fx: [PHASER, dirt("kTube", 18, 40)],
    }),
    house("Talkbox Funkateer", ["Lead", "Talkbox", "Glide"], 1.01, {
      parts: [cycle(raw.YOI, 0.9, 0.7, 0)],
      play: "glide",
      glide: 0.07,
      shakes: [5.6, 24],
      filter: ["LadderMg", 0.66, 10, 30],
    }),
    house("Nine-Oh-Nine Hat Shuffle", ["Drum", "Hi-hat", "Loop"], 1.05, {
      parts: [hit(raw.TIGHT_HAT, 0.8, 4)],
      play: "mono",
      riffs: ["0? . 0! 0? 0? . 0! . 0? 0? 0! 0? 0? . 0! 0x2"],
    }),
    house("Fingered Disco Bass", ["Bass", "Electric", "Mono"], 0.84, {
      parts: [tab(raw.FRETLESS, 0.8, 0.9)],
      play: "mono",
      riffs: ["0! . 12 . 0 12? . 0 5! . 17 . 7 19? . 10"],
      fx: [squash(30), tone(2, 2)],
    }),
    house("Strings From a Scratched LP", ["Strings", "Sample"], 1.13, {
      parts: [
        osc(SAW, 0.5, 1, uni(6, 0.13)),
        osc(TRIANGLE, 0.5, 0, uni(4, 0.1)),
        hit(raw.CRACKLE, 0.3),
      ],
      filter: ["HB12", 0.55, 10],
      falls: [-3, 0.12],
      shape: [0.05, 1, 0.9, 0.12],
    }),
    house("Compressed Conga Break", ["Drum", "Percussion"], 0.65, {
      parts: [hit(raw.CONGA, 0.9)],
      play: "mono",
      riffs: ["0! . 7 0? 0 . 7! 7? 0! 0? . 7 0 7? 7! ."],
      fx: [squash(60), dirt("kTapeSat", 30, 50)],
      shape: [0.001, 1, 1, 0.15],
    }),
    house("Mirror Ball Harp", ["Pluck", "Glissando"], 0.7, {
      parts: [tab(raw.SPARSE, 0.8, 0.5, 0), osc(SINE, 0.7, 1)],
      chords: ["0 1 2 3 4 5 6 7 8 9 10 11 12 11 10 9 8 7 6 5 4 3 2 1"],
      step: 1 / 32,
      shape: [0.001, 0.5, 0, 0.3],
      fx: [CHORUS],
    }),
  ],
  "French electro": [
    electro("Cathedral Pipes Overdriven", ["Organ", "Distorted"], 0.57, {
      parts: [cycle(raw.PIPES, 3, 0.8, -1)],
      shape: [0.01, 1, 1, 0.05],
      fx: [dirt("kTube", 30, 50), room(14, 70)],
    }),
    electro("Slapped by a Preacher", ["Bass", "Slap", "Riff"], 0.61, {
      parts: [tab(raw.CLAVINET, 0.35, 0.8, -1), osc(TRIANGLE, 0.7, -1)],
      riffs: ["0! . 12 0? . 0! 10 12 0! . 3 . 5! 6 7 ."],
      shape: [0.001, 0.3, 0.2, 0.03],
      fx: [dirt("kDiode1", 40), squash(40)],
    }),
    electro("Children's Choir on Trial", ["Choir", "Lead"], 0.63, {
      parts: [cycle(raw.CHOIR_OH, 3, 0.8, 1, uni(3, 0.07))],
      shape: [0.03, 1, 1, 0.06],
      hiss: [6, "White", true],
      fx: [squash(30)],
    }),
    electro("Tape Machine Seizure", ["Stab", "Glitch"], 0.73, {
      parts: [shot(ORCHESTRA, 0.9)],
      play: "mono",
      gate: [1 / 4, steps(1, 0, 1, 0, 0.8, 0.8, 0, 1)],
      set: { "LFO 7": { kParamRate: 18 } },
      curves: { 7: steps(0.5, 1, 0, 0.7) },
      moves: [[lfo + 7, "Oscillator 0", "kParamCoarsePit", 9]],
      fx: [dirt("kTapeSat", 50)],
    }),
    electro("Brick-Walled Drum Kit", ["Drum", "Loop"], 0.58, {
      parts: [hit(LONG_KICK, 0.9, 12), hit(raw.TIGHT_HAT, 0.35), hit(CLAP, 0.3)],
      play: "mono",
      riffs: ["0! . . . 0 . . 0 . . 0! . 0 . . ."],
      fx: [squash(75), dirt("kHardClip", 30, 60)],
      shape: [0.001, 1, 1, 0.08],
    }),
    electro("Motorcycle in the Nave", ["Effect", "Engine"], 0.99, {
      parts: [shot(raw.ENGINE_REV, 0.9)],
      play: "mono",
      shape: [0.001, 1, 1, 0.3],
      fx: [room(22, 65)],
    }),
    electro("Ring Mod Rapture", ["Lead", "Metallic"], 0.71, {
      parts: [osc(SAW, 0.8, 0, {}, ["kRM_OSC", 0.8]), osc(SQUARE, 0, 1, { kParamCoarsePit: 7.1 })],
      play: "glide",
      filter: ["LadderEMS", 0.6, 30, 50],
      opens: [20, 0.3],
    }),
    electro("Piano Through a Guitar Amp", ["Keys", "Distorted"], 0.57, {
      parts: [tab(raw.GRAND, 1.2, 0.9, -1), tab(raw.GRAND, 1, 0.5, 0)],
      shape: [0.001, 1.6, 0, 0.06],
      fx: [dirt("kStompBox", 55, 80), sweep("B12", 0.52, 0), squash(30)],
    }),
    electro("Bitcrushed Harpsi Bass", ["Bass", "Digital", "Mono"], 0.89, {
      parts: [osc(SAW, 0.8, -1, {}, ["kQuantize", 0.72]), osc(PULSE, 0.4, 0)],
      play: "mono",
      sub: 0.4,
      shape: [0.001, 0.5, 0.35, 0.03],
    }),
    electro("Vatican Fire Alarm", ["Lead", "Alarm"], 0.61, {
      parts: [osc(SQUARE, 0.7, 1, {}, ["kSync", 0.55])],
      play: "mono",
      set: { "LFO 7": { kParamRate: 9.5 } },
      curves: { 7: line([0, 0], [1, 1]) },
      moves: [[lfo + 7, "WTOsc 0", "kParamWarp", 40]],
      fx: [dirt("kDiode2", 25, 50)],
    }),
  ],
  "Psy rock": [
    psy("Distorted Oud Solo", ["Lead", "Plucked", "Guitar"], 0.72, {
      parts: [tab(raw.CLAVINET, 0.7, 0.8, 0), tab(raw.MUTED_GUITAR, 0.6, 0.6, -1)],
      play: "glide",
      falls: [-2, 0.05],
      shape: [0.001, 0.9, 0.15, 0.05],
      fx: [dirt("kTube", 45, 60)],
    }),
    psy("Riffing With the Shaman", ["Guitar", "Metal", "Riff"], 0.9, {
      parts: [shot(raw.CHUG, 0.9)],
      play: "mono",
      riffs: ["0! 0 0 1! 0 0 4! 0 0 5! 0 0 4 _ 1 _"],
      shape: [0.001, 1, 1, 0.03],
    }),
    psy("Tabla Machine Gun", ["Drum", "Tabla"], 0.82, {
      parts: [hit(raw.TABLA, 0.9)],
      play: "mono",
      riffs: ["0! . 0x2 7 0 7? 0x3 . 0! 5 0x2 . 7! 0x4 0 ."],
    }),
    psy("Cauldron Bubbles in Key", ["Sequence", "Liquid"], 0.98, {
      parts: [osc(SINE, 0.9, 0)],
      riffs: ["0 . 12 1 . 13 0 4 . 12 5 . 4 1 12 ."],
      falls: [-19, 0.07],
      shape: [0.001, 0.12, 0, 0.05],
      fx: [["FXBode", { kParamShift: 6, kParamWet: 40 }]],
    }),
    psy("Klezmer Clarinet on Mars", ["Lead", "Woodwind", "Riff"], 0.61, {
      parts: [cycle(raw.CLARINET, 0.3, 0.8, 0), osc(SINE, 0.3, 2)],
      riffs: ["0! _ 1 0 4! _ 5 4 7x2 8 7 5 4! 1 0 ."],
      falls: [3, 0.05],
      fx: [FLANGER, dirt("kTube", 45, 60)],
    }),
    psy("Dragon Breath Riser", ["Effect", "Riser"], 0.95, {
      parts: [osc(SAW, 0.4, 0, uni(5, 0.3)), shot(raw.WIND, 0.6)],
      hiss: [40, "White", true],
      play: "mono",
      filter: ["LBH12", 0.15, 45, 30],
      set: { "Env 2": { kParamAttack: 6, kParamDecay: 1, kParamSustain: 1 } },
      moves: [
        [env + 2, "VoiceFilter 0", "kParamFreq", 75],
        [env + 2, "Oscillator 1", "kParamCoarsePit", 18],
      ],
    }),
    psy("Acoustic Intro by the Fire", ["Guitar", "Strum"], 0.99, {
      parts: [shot(raw.ACOUSTIC_STRUM, 0.9)],
      play: "mono",
      riffs: ["0! _ _ 0? 0 _ 0? 0 -4! _ _ -4? -2 _ -2? -2"],
      shape: [0.001, 1, 1, 0.2],
    }),
    psy("Jew's Harp Vortex", ["Lead", "Twang"], 0.89, {
      parts: [cycle(raw.NARROW, 0.55, 0.9, -1)],
      play: "mono",
      riffs: ["0! _ 0 _ 0! 0 0 _ 0! _ 0 0 0! _ 0 0"],
      shape: [0.001, 0.5, 0.2, 0.04],
      hold: 95,
    }),
    psy("Moonlit Desert Pad", ["Pad", "Phaser"], 0.67, {
      parts: [osc(HOLLOW, 0.5, 0, uni(4, 0.14)), cycle(raw.THROAT_SONG, 12, 0.5, 0)],
      filter: ["Phase48P", 0.4, 45],
      wobble: [2, 40],
      shape: [0.6, 1, 1, 0.7],
    }),
    psy("Kick That Ate the Festival", ["Drum", "Kick"], 0.71, {
      parts: [hit(raw.TAIKO, 0.8, -3), osc(SINE, 0.8, -1)],
      falls: [40, 0.035],
      play: "mono",
      shape: [0.001, 0.35, 0, 0.05],
      fx: [dirt("kHardClip", 28, 60)],
    }),
  ],
  "Liquid neuro": [
    liquid("Crystal Flute Growl", ["Bass", "Flute", "Growl"], 0.79, {
      parts: [cycle(raw.PAN, 0.5, 0.7, 1), cycle(raw.YOI, 0.8, 0.8, -1)],
      play: "glide",
      sub: 0.5,
      wobble: [1 / 4, 30],
      filter: ["Comb2", 0.4, 45, 20],
    }),
    liquid("Dewdrop Percussion", ["Percussion", "Water"], 1.01, {
      parts: [osc(SINE, 0.9, 1), hit(raw.WOODBLOCK, 0.3, 8)],
      falls: [-24, 0.05],
      riffs: ["0 . . 7 . 12 . . 5 . 3x2 . . 10 . 0"],
      shape: [0.001, 0.08, 0, 0.03],
    }),
    liquid("Wet Rubber Neuron", ["Bass", "FM", "Glide"], 0.73, {
      parts: [osc(SINE, 0.9, -1, {}, ["kFM_OSC", 0.45]), osc(SINE, 0, -1)],
      play: "glide",
      set: { "LFO 7": { kParamRate: 18 } },
      moves: [[lfo + 7, "WTOsc 0", "kParamWarp", 45]],
      fx: [["FXFilter", { kParamType: "FormantTWO", kParamFreq: 0.4, kParamWet: 55 }], squash(30)],
    }),
    liquid("Broken Rhodes Chord Glitch", ["Keys", "Glitch"], 0.67, {
      parts: [tab(raw.REED_PIANO, 0.9, 0.9, 0)],
      gate: [1 / 2, steps(1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1)],
      set: { "LFO 7": { kParamRate: 9.5 } },
      curves: { 7: steps(0, 0, 0, 1, 0, 0, 1, 0) },
      moves: [[lfo + 7, "Oscillator 0", "kParamCoarsePit", 18.8]],
      shape: [0.001, 2, 0.3, 0.1],
    }),
    liquid("Beetle Shell Snare", ["Drum", "Snare"], 0.81, {
      parts: [hit(raw.TRAP_SNARE, 0.7, 5), hit(raw.WOODBLOCK, 0.6, -6)],
      fx: [["FXFilter", { kParamType: "CombP", kParamFreq: 0.5, kParamReso: 50, kParamWet: 40 }]],
      shape: [0.001, 1, 1, 0.12],
    }),
    liquid("Submarine Funk", ["Bass", "Pluck", "Riff"], 0.7, {
      parts: [tab(raw.FRETLESS, 0.4, 0.9), osc(SINE, 0.4, -1, {}, ["kDistSinFold", 0.35])],
      riffs: ["0! . . 3 _ . 0? 0 . 10! _ . 12 . 7 0?"],
      filter: ["French", 0.42, 40, 40],
      opens: [35, 0.09],
      sub: 0.3,
    }),
    liquid("Mercury Choir", ["Pad", "Vocal"], 0.62, {
      parts: [cycle(raw.CHOIR_OH, 1.4, 0.7, 0, uni(4, 0.16)), cycle(raw.DIGITAL_WIND, 2.2, 0.4, 1)],
      shape: [0.3, 1, 1, 0.5],
      fx: [["FXBode", { kParamShift: 8, kParamRange: 60, kParamWet: 40 }], wide(30)],
    }),
    liquid("Zipline Bass", ["Bass", "Sweep", "Falling"], 0.74, {
      parts: [osc(SINE, 0.8, -1, {}, ["kSyncHalfWindow", 0.6]), cycle(raw.WHISTLE, 1, 0.3, 1)],
      play: "mono",
      falls: [31, 0.45],
      set: { "Env 3": { kParamAttack: 0, kParamDecay: 0.6, kParamSustain: 0.1 } },
      moves: [[env + 3, "WTOsc 0", "kParamWarp", 40]],
      sub: 0.5,
      fx: [FLANGER],
    }),
    liquid("Gelatin Kalimba", ["Pluck", "Kalimba"], 0.66, {
      parts: [tab(raw.KALIMBA, 0.8, 0.9, 0)],
      shape: [0.001, 0.8, 0, 0.25],
      shakes: [3.2, 80],
      fx: [DEEP_CHORUS],
    }),
    liquid("Tectonic Hiccup", ["Bass", "Stutter"], 0.71, {
      parts: [cycle(raw.FIFTHS, 0.6, 0.9, -1)],
      play: "mono",
      gate: [1 / 1, steps(1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0)],
      filter: ["DistComb1LP", 0.45, 35, 40],
      wobble: [1 / 2, 40, steps(0.1, 0.9, 0.3, 0.6)],
      moves: [[random1, "VoiceFilter 0", "kParamFreq", 15], sweeping(lfo + 5, 0, 20)],
      fx: [sweep("N12", 0.4, 30)],
      sub: 0.4,
    }),
  ],
};
