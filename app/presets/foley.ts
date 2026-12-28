import { SOURCES } from "#synth/patch.ts";

import { NATURAL_PITCH } from "./foley-render.ts";
import {
  BABY_BURP,
  BIG_BURP,
  CAN,
  CHOIR_BURP,
  DRAWER,
  DROPLET,
  DROPPED,
  FORK_HIT,
  GLASS_DROPLET,
  GLASS_HIT,
  GLASSES_MEET,
  GLUG,
  ICE,
  OTHER_DRAWER,
  PLATE_HIT,
  POLITE_BURP,
  POURING,
  RIM,
  SECOND_DROPLET,
  SODA_BURP,
  STIRRING,
  SUNG_BURP,
  WATER_NOTE,
  type Wave,
} from "./foley-waves.ts";
import { bars, type Recipe, riff, stepsOf, TO_FILTER, TO_MAIN, type Values } from "./recipe.ts";
import { line } from "./speech.ts";
import { SEMITONE } from "./vocals.ts";

const { lfo, macro, note, random1, random2 } = SOURCES;

type Modulations = NonNullable<Recipe["modulations"]>;

/*
 * Each sound is a wavetable that is read from the first to the last wave by an LFO, one wave per
 * turn of the oscillator. So when a sound gets higher, its LFO has to go faster by the same part.
 *
 * The knob of the rate goes from 0 to 1 for 0 to 100 Hz, to the power of 4. So `k` semitones more
 * are 2 ** (k / 48) times the knob. That is almost a line, and a parabola is close enough for all
 * keys of a small keyboard. The source "Note" is 0 to 1 for the keys 0 to 127.
 */
const NATURAL_NOTE = 60 / 127;
const GROWTH = (Math.LN2 * 127) / 48;
const AT_ZERO = 1 - GROWTH * NATURAL_NOTE;

const knobFor = (seconds: number, semitones: number) =>
  (2 ** (semitones / 12) / seconds / 100) ** 0.25;

interface Take {
  wave: Wave;
  volume?: number;
  /** In semitones, from how it was computed */
  pitch?: number;
  /** How many semitones it is higher at most, because no two hits are the same */
  wild?: number;
  settings?: Values;
  route?: string;
}

/** Plays the waves together, on oscillator A, B and C with LFO 1, 2 and 3 */
function play(...takes: Take[]) {
  const settings: Recipe["settings"] = {};
  const modulations: Modulations = [];
  const waves: NonNullable<Recipe["waves"]> = {};
  const curves: NonNullable<Recipe["curves"]> = {};

  takes.forEach(({ wave, volume = 0.85, pitch = 0, wild = 0, route = TO_MAIN, ...take }, id) => {
    const knob = knobFor(wave.seconds, pitch);

    waves[id] = wave;
    curves[id] = line([0, 0], [1, 1]);
    settings[`Oscillator ${id}`] = {
      kParamEnable: true,
      kParamVolume: volume,
      kParamCoarsePit: NATURAL_PITCH + pitch,
      ...take.settings,
    };
    settings[`WTOsc ${id}`] = { kParamTablePos: 1, kParamInitialPhase: 0, kParamRandomPhase: 0 };
    settings[`RoutingSlot ${id}`] = { kParamRoutingDest: route };
    settings[`LFO ${id}`] = {
      kParamBeatSync: false,
      kParamRate: 100 * (knob * (AT_ZERO + (GROWTH * NATURAL_NOTE) ** 2 / 2)) ** 4,
      kParamMode: wave.isLoop ? "Retrig" : "Envelope",
    };
    modulations.push(
      [lfo + id, `WTOsc ${id}`, "kParamTablePos", 100],
      [note, `LFO ${id}`, "kParamRate", 100 * knob * GROWTH * AT_ZERO],
      [note, `LFO ${id}`, "kParamRate", 50 * knob * GROWTH ** 2, note],
    );
    if (wild > 0) modulations.push(...tune(id % 2 === 0 ? random1 : random2, wild, takes, id));
  });

  return { settings, modulations, waves, curves };
}

/** Makes a sound higher or lower, and with that also shorter or longer */
function tune(source: number, semitones: number, takes: Take[], only?: number): Modulations {
  return takes.flatMap(({ wave, pitch = 0 }, id): Modulations => {
    if (only !== undefined && only !== id) return [];

    const more = 100 * knobFor(wave.seconds, pitch) * (2 ** (semitones / 48) - 1);

    return [
      [source, `Oscillator ${id}`, "kParamCoarsePit", semitones * SEMITONE],
      [source, `LFO ${id}`, "kParamRate", more * AT_ZERO],
      [source, `LFO ${id}`, "kParamRate", more * GROWTH, note],
    ];
  });
}

interface Scene extends Omit<Recipe, "waves" | "settings"> {
  takes: Take[];
  volume: number;
  /** In seconds, after the key is up */
  release: number;
  settings?: Recipe["settings"];
  global?: Values;
  /** What the first macro does to the pitch */
  size?: number;
}

function scene({ takes, volume, release, global, size, ...rest }: Scene): Recipe {
  const { settings, modulations, waves, curves } = play(...takes);

  return {
    ...rest,
    waves,
    settings: {
      Global: { kParamMasterVolume: volume, ...global },
      ...settings,
      "Env 0": { kParamAttack: 0.0005, kParamRelease: release },
      ...rest.settings,
    },
    curves: { ...curves, ...rest.curves },
    modulations: [
      ...modulations,
      ...(size === undefined ? [] : tune(macro, size, takes)),
      ...(rest.modulations ?? []),
    ],
  };
}

const MONO = { kParamMonoToggle: true };
const room = (wet: number, size: number, type = "kPlate"): Recipe["effects"] => [
  ["FXReverb", { kParamType: type, kParamWet: wet, kParamSize: size }],
];

/** Sounds from the dinner table. They are computed like the real things work: see foley-render.ts */
export const FOLEY: Recipe[] = [
  scene({
    name: "The Polite Burp",
    tags: ["Foley", "Burp", "Short"],
    volume: 1.0,
    global: MONO,
    release: 0.3,
    takes: [{ wave: POLITE_BURP, wild: 2 }],
    effects: room(6, 20),
    modulations: [[macro + 1, "FXReverb 0", "kParamWet", 45]],
    size: -7,
    macros: ["Less polite", "In church"],
  }),
  scene({
    // two seconds of it
    name: "The Big One",
    tags: ["Foley", "Burp", "Long"],
    volume: 1.0,
    global: MONO,
    release: 0.5,
    takes: [{ wave: BIG_BURP }],
    effects: room(8, 30),
    modulations: [[macro + 1, "FXReverb 0", "kParamWet", 45]],
    size: -7,
    macros: ["Bigger person", "Stairwell"],
  }),
  scene({
    name: "Baby Burp",
    tags: ["Foley", "Burp", "Cute"],
    volume: 1.0,
    global: MONO,
    release: 0.3,
    takes: [{ wave: BABY_BURP, wild: 2 }],
    effects: room(6, 20),
    size: -12,
    macros: ["Grows up"],
  }),
  scene({
    // first the can, and then what is in it
    name: "Soda Burp",
    tags: ["Foley", "Burp", "Fizz"],
    volume: 1.0,
    global: MONO,
    release: 0.8,
    takes: [
      { wave: SODA_BURP, volume: 0.75 },
      { wave: CAN, volume: 0.35 },
    ],
    effects: room(6, 20),
    modulations: [[macro, "Oscillator 1", "kParamVolume", 45]],
    macros: ["Shake the can"],
  }),
  scene({
    // a melody, for people with good manners
    name: "Burp Concerto",
    tags: ["Foley", "Burp", "Arp", "Hold one key"],
    volume: 0.97,
    global: MONO,
    release: 0.12,
    takes: [{ wave: SUNG_BURP }],
    settings: { "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 95 } },
    pattern: riff("0! 0 7 7 9 9 7! . 5! 5 4 4 2 2 0! ."),
    variations: [
      riff("0! 4 7 12! 7 4 0! . -5! 2 5 11! 5 2 0!x2 0!x4"),
      riff("0! . 0x2 0 3! . 0 . 5!x3 . 3 0 -2! . 0!x4 ."),
      riff("12! 11 12 11 12! 7 10 8 5! _ . 0! 5 7! _ ."),
    ],
    effects: room(20, 70, "kHall"),
    modulations: [
      [macro, "Arp 0", "kParamRate", 5.8],
      [macro + 1, "FXReverb 0", "kParamWet", 35],
    ],
    macros: ["Allegro", "Opera house"],
  }),
  scene({
    // hold a chord, and do not invite them again
    name: "Choir After Lunch",
    tags: ["Foley", "Burp", "Choir"],
    volume: 0.96,
    release: 0.6,
    takes: [
      { wave: CHOIR_BURP, volume: 0.6, wild: 1, settings: { kParamPan: -30 } },
      { wave: BIG_BURP, volume: 0.4, wild: 2, settings: { kParamPan: 40 } },
    ],
    effects: room(34, 85, "kHall"),
    size: 8,
    macros: ["Kids' table"],
  }),
  scene({
    name: "Fork on a Plate",
    tags: ["Foley", "Silverware", "Clank"],
    volume: 1.0,
    release: 0.8,
    takes: [
      { wave: FORK_HIT, volume: 0.6, wild: 2 },
      { wave: PLATE_HIT, volume: 0.6, wild: 2 },
    ],
    effects: room(8, 25),
    modulations: [
      [macro, "Oscillator 1", "kParamVolume", -60],
      [macro + 1, "FXReverb 0", "kParamWet", 40],
    ],
    macros: ["Without the plate", "Empty room"],
  }),
  scene({
    name: "Spoon on a Glass",
    tags: ["Foley", "Glass", "Bell"],
    volume: 0.83,
    release: 1.5,
    takes: [{ wave: GLASS_HIT, wild: 0.3 }],
    effects: room(10, 35),
    // a glass with less wine sounds higher
    size: 7,
    macros: ["Drink"],
  }),
  scene({
    // ding ding ding, and then somebody has to say something
    name: "Speech, Speech!",
    tags: ["Foley", "Glass", "Arp", "Hold one key"],
    volume: 0.78,
    release: 1.2,
    takes: [{ wave: GLASS_HIT, wild: 0.3 }],
    settings: { "ArpClip 0": { kParamRate: stepsOf(1 / 8), kParamGate: 60 } },
    pattern: riff("0! 0 0! 0 0! 0x2 0! . . . 0! 0x2 0!x3 0! . ."),
    variations: [
      riff("0! 0 0 0 0!x2 0x2 0!x3 0!x4 . . . ."),
      riff("0! 5%70 0 3%60 0!x2 7%50 0! 12%40 0 5%60 0!x3 ."),
      riff("0! 4 7 12! 7 4 0!x2 0!x4"),
    ],
    effects: room(12, 45),
    modulations: [
      [macro, "Arp 0", "kParamRate", 5.8],
      [macro + 1, "FXReverb 0", "kParamWet", 35],
    ],
    macros: ["Impatient", "Ballroom"],
  }),
  scene({
    // it all lands at once, and then the last fork does not want to lie down
    name: "Dropped the Cutlery",
    tags: ["Foley", "Silverware", "Clatter"],
    volume: 0.93,
    release: 2,
    takes: [{ wave: DROPPED, volume: 0.95, wild: 1.5 }],
    effects: room(10, 35),
    modulations: [[macro + 1, "FXReverb 0", "kParamWet", 40]],
    size: -7,
    macros: ["Bigger spoons", "Marble floor"],
  }),
  scene({
    // everybody is looking for the one good knife
    name: "Rummaging in the Drawer",
    tags: ["Foley", "Silverware", "Hold one key"],
    volume: 0.98,
    release: 0.25,
    // the two are not as long as each other, so it takes a while until it repeats
    takes: [
      { wave: DRAWER, volume: 0.9, settings: { kParamPan: -20 } },
      { wave: OTHER_DRAWER, volume: 0.65, settings: { kParamPan: 25 } },
    ],
    effects: room(6, 15),
    modulations: [[macro, "Oscillator 1", "kParamVolume", 40]],
    macros: ["Two people"],
  }),
  scene({
    name: "Cheers",
    tags: ["Foley", "Glass", "Clink"],
    volume: 0.95,
    release: 1.6,
    takes: [{ wave: GLASSES_MEET, wild: 1.5 }],
    effects: room(10, 40),
    size: 6,
    macros: ["Small glasses"],
  }),
  scene({
    // a wet finger, going around the rim
    name: "Singing Wine Glasses",
    tags: ["Foley", "Glass", "Pad"],
    volume: 0.71,
    release: 1.8,
    takes: [{ wave: RIM, volume: 0.6 }],
    settings: { "Env 0": { kParamAttack: 0.9, kParamRelease: 1.8 } },
    effects: room(35, 80, "kHall"),
    modulations: [[macro, "FXReverb 0", "kParamWet", 40]],
    macros: ["Cathedral"],
  }),
  scene({
    name: "Teaspoon in the Tea",
    tags: ["Foley", "Glass", "Hold one key"],
    volume: 0.98,
    release: 0.25,
    takes: [{ wave: STIRRING, volume: 0.95 }],
    effects: room(8, 20),
    size: 5,
    macros: ["Too much coffee"],
  }),
  scene({
    name: "Droplet in a Glass",
    tags: ["Foley", "Water", "Pluck"],
    volume: 0.92,
    release: 0.7,
    takes: [{ wave: GLASS_DROPLET, wild: 3 }],
    effects: room(10, 30),
    modulations: [[macro + 1, "FXReverb 0", "kParamWet", 50]],
    size: -9,
    macros: ["Bigger drop", "Cave"],
  }),
  scene({
    // it is three in the morning
    name: "Leaky Tap",
    tags: ["Foley", "Water", "Arp", "Hold one key"],
    volume: 0.83,
    release: 0.4,
    takes: [
      { wave: DROPLET, volume: 0.95, wild: 4 },
      { wave: SECOND_DROPLET, volume: 0, wild: 5 },
    ],
    settings: { "ArpClip 0": { kParamRate: stepsOf(1 / 16), kParamGate: 80 } },
    pattern: riff(`
      0! . 9? . . . . . -2! . 10? . . . . .
      1! . 8? 14?%50 . . . . 0! . . 12?%60 . . 3?%40 .
    `),
    variations: [
      riff("0! 9? . 2 . 11? 0! . 5? . 1! 12? . 3 . 14?"),
      riff("0! . . . . . . . . . . . . . . . 0! . . . . . . . 0! . . . 0! . 0! 0!"),
      riff(
        "0!%70^ 5?%40 9%50 2%60^ 0!%60 12?%50 7%40 3%50^ 1!%70 10?%40 4%50 14?%30 0!x2%50 6%40^ 2%50 9?x3%40",
      ),
    ],
    effects: room(18, 40),
    modulations: [
      [random1, "Oscillator 1", "kParamVolume", 80],
      [random2, "Oscillator 0", "kParamPan", 30],
      [macro, "Arp 0", "kParamRate", 5.8],
      [macro + 1, "FXReverb 0", "kParamWet", 45],
    ],
    macros: ["Call the plumber", "Basement"],
  }),
  scene({
    // the air in the glass gets shorter, so its pitch goes up, over four bars
    name: "Filling a Glass",
    tags: ["Foley", "Water", "Riser"],
    volume: 1.0,
    global: MONO,
    release: 0.25,
    takes: [
      { wave: POURING, volume: 0.95, route: TO_FILTER },
      { wave: GLUG, volume: 0.45 },
    ],
    settings: {
      "VoiceFilter 0": {
        kParamEnable: true,
        kParamType: "B12",
        kParamFreq: 0.4,
        kParamReso: 30,
        kParamWet: 75,
      },
      "RoutingSlot 5": { kParamRoutingDest: TO_MAIN },
      "Env 0": { kParamAttack: 0.05, kParamRelease: 0.25 },
      "LFO 3": { kParamRate: bars(4), kParamMode: "Envelope" },
    },
    curves: { 3: line([0, 0], [0.7, 0.55], [1, 1]) },
    effects: room(6, 20),
    modulations: [
      [lfo + 3, "VoiceFilter 0", "kParamFreq", 28],
      [lfo + 3, "Oscillator 1", "kParamVolume", -40],
      [macro, "LFO 3", "kParamRate", 10],
    ],
    macros: ["Thirsty"],
  }),
  scene({
    name: "Water Marimba",
    tags: ["Foley", "Water", "Keys"],
    volume: 0.77,
    release: 0.6,
    takes: [{ wave: WATER_NOTE }],
    effects: [
      ["FXDelay", { kParamWet: 18, kParamFeedback: 40 }],
      ["FXReverb", { kParamType: "kHall", kParamWet: 26, kParamSize: 60 }],
    ],
    modulations: [
      [random1, "Oscillator 0", "kParamPan", 35],
      [macro, "FXReverb 1", "kParamWet", 40],
    ],
    macros: ["Cave"],
  }),
  scene({
    // hold a chord: drops from the ceiling, far apart
    name: "Cave of a Thousand Drips",
    tags: ["Foley", "Water", "Arp", "Hold a chord"],
    volume: 0.96,
    release: 0.4,
    takes: [
      { wave: DROPLET, volume: 0.95, wild: 2 },
      { wave: SECOND_DROPLET, volume: 0, wild: 3 },
    ],
    settings: {
      "RoutingSlot 0": { kParamRoutingDest: TO_MAIN, kParamFXBus1Level: 35 },
      "ArpClip 0": {
        kParamShape: "RandNoDup",
        kParamRate: stepsOf(1 / 16),
        kParamTransposeRange: 2,
        kParamTransposeShape: "Rand",
        kParamChance: 45,
      },
      "Arp 0": { kParamEnabled: true },
    },
    variations: [
      { kParamChance: 85, kParamRate: stepsOf(1 / 32) },
      { kParamShape: "RandDrift", kParamRate: stepsOf(1 / 8), kParamChance: 60 },
      { kParamShape: "RandOnce", kParamChance: 70 },
    ],
    effects: room(38, 90, "kHall"),
    bus: [
      ["FXDelay", { kParamWet: 100, kParamFeedback: 60, kParamOffsetR: 1.25 }],
      ["FXReverb", { kParamType: "kAbyss", kParamWet: 60, kParamSize: 95 }],
    ],
    modulations: [
      [random1, "Oscillator 1", "kParamVolume", 80],
      [random2, "Oscillator 0", "kParamPan", 80],
      [macro, "Arp 0", "kParamChance", 25],
      [macro + 1, "RoutingSlot 0", "kParamFXBus1Level", 55],
    ],
    macros: ["Rain season", "Deeper"],
  }),
  scene({
    // ice in a glass: some clinks, and the water that moves around it
    name: "Ice Cubes",
    tags: ["Foley", "Glass", "Water"],
    volume: 0.86,
    release: 1.4,
    takes: [{ wave: ICE, wild: 2 }],
    effects: room(8, 20),
    size: 6,
    macros: ["Crystal glass"],
  }),
];
