import { SOURCES } from "#synth/patch.ts";

import { dirt, type Effect, type Modulations, room, squash } from "./moving.ts";
import { tone } from "./phat.ts";
import {
  bars,
  DRIVEN,
  HOLLOW,
  PULSE,
  type Recipe,
  SAW,
  SINE,
  steps,
  THIN_PULSE,
  TO_DIRECT,
  TO_MAIN,
  TRIANGLE,
  VOCAL,
} from "./recipe.ts";
import { style } from "./styles.ts";
import { OCTAVE, SEMITONE } from "./vocals.ts";

const { env, lfo, macro, modWheel } = SOURCES;

const farm = style("Cyberpunk", 105);
const free = (rate: number) => ({ kParamBeatSync: false, kParamRate: rate, kParamMode: "Free" });

const BLINKS = [0, 0.8, 0.2, 0.2, 1, 0.1, 0.5, 0, 0.9, 0.3, 0, 0.6, 0.2, 1, 0.4, 0.1];
const OTHER_BLINKS = [0.7, 0, 0.4, 1, 0.1, 0.6, 0, 0.3, 0.2, 0.9, 0.5, 0, 1, 0.1, 0.3, 0.8];
const blinking = (rate: number, amount: number, heights = BLINKS) => ({
  rate,
  curve: steps(...heights),
  amount,
  isFree: false,
});
const HALL = ["Open", "Dirt", "Hall"];
const hall = (slot: number): Modulations[number] => [
  macro + 2,
  `FXReverb ${slot}`,
  "kParamWet",
  45,
];
const louder = (id: number): Modulations[number] => [
  modWheel,
  `Oscillator ${id}`,
  "kParamVolume",
  35,
];
const drift = (id: number, cents: number): Modulations[number] => [
  lfo + 7,
  `Oscillator ${id}`,
  "kParamFine",
  cents,
];
const HUGE: Effect = room(16, 75);
const SLOW = [0.15, 1, 1, 0.5] as [number, number, number, number];

export const SERVER_FARMS: Recipe[] = [
  farm("Server Farm at Dawn", ["Drone", "Texture", "Clean", "Chords"], 0.47, {
    voices: [
      [HOLLOW, 0.8, -1, 5, 0.14],
      [THIN_PULSE, 0.55, 0, 3, 0.07],
      [SAW, 0.45, 0, 5, 0.12],
    ],
    isPoly: true,
    sub: 0.7,
    type: "BP12",
    filter: [0.42, 35, 40],
    wobble: blinking(1, 36),
    shape: SLOW,
    settings: { "LFO 7": free(0.21) },
    effects: [dirt("kTube", 30, 60), squash(35), tone(4, 1), HUGE],
    modulations: [drift(0, 9), louder(1), hall(3)],
    macros: HALL,
  }),
  farm("Mainframe Cathedral", ["Drone", "Choir", "Huge", "Chords"], 0.45, {
    voices: [
      [VOCAL, 0.8, -1, 5, 0.12],
      [HOLLOW, 0.65, 0, 4, 0.1],
      [THIN_PULSE, 0.4, 1, 2, 0.05],
    ],
    isPoly: true,
    sub: 0.75,
    type: "BP12",
    filter: [0.4, 30, 35],
    wobble: blinking(2, 34),
    shape: SLOW,
    settings: { "LFO 7": free(0.16) },
    effects: [dirt("kSoftSat", 30, 55), squash(35), tone(4, 1), room(26, 90)],
    modulations: [drift(0, 12), louder(2), hall(3)],
    macros: HALL,
  }),
  farm("Data Center Heartbeat", ["Drone", "Pulsing", "Dark", "Chords"], 0.47, {
    voices: [
      [HOLLOW, 0.8, -1, 5, 0.13],
      [DRIVEN, 0.5, -1, 2, 0.05],
      [THIN_PULSE, 0.4, 0, 2, 0.05],
    ],
    isPoly: true,
    sub: 0,
    type: "BP12",
    filter: [0.38, 38, 50],
    wobble: blinking(1, 36, OTHER_BLINKS),
    shape: SLOW,
    settings: {
      "Oscillator 4": { kParamEnable: true, kParamVolume: 0.25, kParamOctave: -1 },
      "RoutingSlot 4": { kParamRoutingDest: TO_DIRECT },
      "LFO 6": { kParamRate: bars(1), kParamSmooth: 6 },
      "LFO 7": free(0.19),
    },
    curves: { 6: steps(1, 0.2, 0.75, 0, 0, 0, 0, 0, 0, 0, 0, 0) },
    effects: [dirt("kTube", 40, 65), squash(40), tone(4, 1), HUGE],
    modulations: [[lfo + 6, "Oscillator 4", "kParamVolume", 60], drift(0, 9), louder(2), hall(3)],
    macros: HALL,
  }),
  farm("Quantum Cold Storage", ["Drone", "Glassy", "Icy", "Chords"], 0.48, {
    voices: [
      [HOLLOW, 0.75, -1, 5, 0.12],
      [SINE, 0.6, 1],
      [SINE, 0, 2],
    ],
    tune: [0, 0, 7],
    warps: [
      ["kOff", 0],
      ["kFM_OSC", 0.12],
    ],
    isPoly: true,
    sub: 0.65,
    type: "BP12",
    filter: [0.44, 32, 35],
    wobble: blinking(1, 36),
    shape: SLOW,
    settings: {
      "RoutingSlot 1": { kParamRoutingDest: TO_MAIN },
      "Oscillator 1": { kParamVolume: 0.12 },
      "LFO 6": { kParamRate: bars(1), kParamSmooth: 3 },
      "LFO 7": free(0.2),
    },
    curves: { 6: steps(...OTHER_BLINKS) },
    effects: [dirt("kSoftSat", 25, 50), squash(35), tone(4, 1), room(24, 85)],
    modulations: [
      [lfo + 6, "Oscillator 1", "kParamVolume", 32],
      [lfo + 6, "WTOsc 1", "kParamWarp", 16],
      drift(0, 10),
      hall(3),
    ],
    macros: HALL,
  }),
  farm("Crypto Mine Collapse", ["Drone", "Distorted", "Heavy", "Chords"], 0.47, {
    voices: [
      [HOLLOW, 0.8, -1, 5, 0.15],
      [SAW, 0.65, -1, 5, 0.18],
      [DRIVEN, 0.4, 0],
    ],
    isPoly: true,
    sub: 0.8,
    type: "BP12",
    filter: [0.42, 45, 75],
    wobble: blinking(1 / 2, 42),
    shape: [0.03, 1, 1, 0.3],
    settings: { "LFO 7": free(0.27) },
    effects: [dirt("kDiode1", 50, 75), squash(50), tone(4, 1), room(12, 60)],
    modulations: [drift(0, 14), louder(2), hall(3)],
    macros: HALL,
  }),
  farm("Backup Generator", ["Drone", "Engine", "Low", "Chords"], 0.46, {
    voices: [
      [SAW, 0.8, -1, 6, 0.16],
      [HOLLOW, 0.65, -2, 3, 0.1],
      [PULSE, 0.4, 0, 3, 0.08],
    ],
    isPoly: true,
    sub: 0.75,
    type: "LB12",
    filter: [0.34, 40, 55],
    wobble: blinking(1, 38, OTHER_BLINKS),
    shape: SLOW,
    settings: { "LFO 7": free(0.14) },
    effects: [
      dirt("kTube", 45, 70),
      ["FXPhaser", { kParamWet: 45, kParamRate: 0.09, kParamFeedback: 55 }],
      squash(40),
      tone(4, 1),
      room(14, 70),
    ],
    modulations: [drift(0, 10), louder(2), hall(4)],
    macros: HALL,
  }),
  farm("Ten Thousand Blinking Lights", ["Drone", "Sequence", "Melodic", "Chords"], 0.46, {
    voices: [
      [HOLLOW, 0.75, -1, 5, 0.13],
      [THIN_PULSE, 0.6, 0, 2, 0.05],
      [TRIANGLE, 0.5, 0, 2, 0.05],
    ],
    isPoly: true,
    sub: 0.7,
    type: "BP12",
    filter: [0.46, 30, 40],
    wobble: blinking(1, 32),
    shape: SLOW,
    settings: {
      "LFO 6": { kParamRate: bars(1) },
      "LFO 8": { kParamRate: bars(1.5) },
      "LFO 7": free(0.2),
    },
    curves: {
      6: steps(0, 0, 0.5, 0, 1, 0, 0.5, 0.5, 0, 1, 0, 0, 0.5, 0, 1, 0.5),
      8: steps(0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0),
    },
    effects: [dirt("kTube", 30, 60), squash(35), tone(4, 1), HUGE],
    modulations: [
      [lfo + 6, "Oscillator 1", "kParamCoarsePit", 2 * OCTAVE],
      [lfo + 8, "Oscillator 2", "kParamCoarsePit", 7 * SEMITONE],
      drift(0, 9),
      louder(1),
      hall(3),
    ],
    macros: HALL,
  }),
  farm("The Machines Are Dreaming", ["Pad", "Swelling", "Epic", "Chords"], 0.47, {
    voices: [
      [HOLLOW, 0.8, -1, 6, 0.15],
      [SAW, 0.6, 0, 7, 0.16],
      [VOCAL, 0.45, 0, 3, 0.1],
    ],
    isPoly: true,
    sub: 0.75,
    type: "BP12",
    filter: [0.3, 28, 40],
    wobble: blinking(1, 24),
    shape: [0.5, 1, 1, 0.8],
    settings: {
      "Env 2": { kParamAttack: 6, kParamDecay: 1, kParamSustain: 1 },
      "LFO 7": free(0.17),
    },
    effects: [dirt("kSoftSat", 35, 60), squash(40), tone(4, 1), room(24, 90)],
    modulations: [
      [env + 2, "VoiceFilter 0", "kParamFreq", 30],
      drift(0, 11),
      drift(1, -9),
      louder(1),
      hall(3),
    ],
    macros: HALL,
  }),
];
