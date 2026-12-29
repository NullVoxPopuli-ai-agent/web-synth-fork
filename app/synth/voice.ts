import { crossGain, newCross } from "./cross.ts";
import { readTable } from "./curve.ts";
import { levelGain } from "./effects/effect.ts";
import { Envelope, type EnvelopeSettings, newEnvelopeSettings } from "./envelope.ts";
import { Filter, newFilterSettings } from "./filter.ts";
import { Lfo, LFO_MODES, type LfoSettings, syncedRate, syncedSeconds } from "./lfo.ts";
import { makeShape } from "./lfo-shape.ts";
import { Noise, NOISE_TYPES } from "./noise.ts";
import {
  type Modulators,
  Oscillator,
  OSCILLATOR_TYPES,
  type OscillatorSettings,
} from "./oscillator.ts";
import { newPair, type Pair } from "./pair.ts";
import { fromKnob, type Layout, MODULES, type ModuleType, toKnob } from "./params.ts";
import { type Modulation, type Patch, type Sound, SOURCE_COUNT, SOURCES } from "./patch.ts";
import { LOOP_FORWARD, LOOP_OFF, Playhead } from "./playhead.ts";
import { readSample, type Zone } from "./sample.ts";
import { TAPS, type Taps } from "./taps.ts";
import { Unison } from "./unison.ts";
import { BLOCK, parseWarp, type Warp } from "./warp.ts";

const OSCILLATORS = 3;
const NOISE = 3;
const SUB = 4;
const SOUND_SOURCES = 5;
const FILTERS = 2;
const HISTORY = 2048;
const POINT_BUSES = 16;

const TO_FILTER = 1;
const TO_DIRECT = 2;
const TO_NOTHING = 3;

const CHOKE_BLOCKS = 5;

/** What all voices of a patch share, looked up once when the patch loads */
export class Program {
  readonly layout: Layout;
  readonly patch: Patch;
  readonly targets: Int32Array;
  /** Per modulation: its place in `targets` */
  readonly slots: Int32Array;
  /** Where the knob of each setting is without modulation, 0 to 1 */
  readonly knobs: Float32Array;
  readonly ids;

  constructor(layout: Layout, patch: Patch) {
    this.layout = layout;
    this.patch = patch;
    this.targets = new Int32Array(
      new Set(patch.modulations.map(({ target }) => target).filter((target) => target >= 0)),
    );
    this.slots = new Int32Array(
      patch.modulations.map(({ target }) => this.targets.indexOf(target)),
    );

    this.knobs = Float32Array.from(patch.values, (value, i) => toKnob(layout.specs[i]!, value));

    const many = (type: ModuleType, count: number) =>
      Array.from({ length: count }, (_, id) => layout.module(type, id));

    this.ids = {
      oscillators: many("Oscillator", SOUND_SOURCES),
      wavetables: many("WTOsc", OSCILLATORS),
      multisamples: many("MultiSampleOsc", OSCILLATORS),
      samples: many("SampleOsc", OSCILLATORS),
      grains: many("GranularOsc", OSCILLATORS),
      spectral: many("SpectralOsc", OSCILLATORS),
      noise: layout.module("NoiseOsc", NOISE),
      sub: layout.module("SubOsc", SUB),
      filters: many("VoiceFilter", FILTERS),
      envelopes: many("Env", 4),
      lfos: many("LFO", 10),
      macros: many("Macro", 8),
      routing: many("RoutingSlot", SOUND_SOURCES + FILTERS),
      global: layout.module("Global", 0),
      pointBuses: many("LFOPointModBus", POINT_BUSES),
      voicePanel: layout.module("VoicePanel", 0),
      arp: layout.module("Arp", 0),
      arpSlots: many("ArpClip", 12),
      clipPlayer: layout.module("ClipPlayer", 0),
      clips: many("MidiClip", 12),
      cross: many("wsCross", OSCILLATORS),
      quantizer: layout.module("PitchQuantizer", 0),
    };
  }

  change(index: number, value: number) {
    this.patch.values[index] = value;
    this.knobs[index] = toKnob(this.layout.specs[index]!, value);
  }
}

const clearPair = ([left, right]: Pair) => {
  left.fill(0);
  right.fill(0);
};

function addInto(out: Pair, [left, right]: Pair, gain: number) {
  if (gain === 0) return;

  for (let i = 0; i < BLOCK; i++) {
    out[0][i]! += left[i]! * gain;
    out[1][i]! += right[i]! * gain;
  }
}

/** What the finger on a key does. Without an MPE controller, all notes share the first one. */
export interface Expression {
  bend: number;
  x: number;
  y: number;
  z: number;
}

/** What a voice gets from the engine */
export interface Performance {
  sampleRate: number;
  bpm: number;
  bend: number;
  modWheel: number;
  pressure: number;
  notePressure: Float32Array;
  activeVoices: number;
  /** By MIDI channel, from 1. The one at 0 is for notes without a channel of their own. */
  expressions: Expression[];
  /** What clips do to the macros, 0 to 1, or -1 */
  macros: Float32Array;
  /** Counts the notes */
  noteCount: number;
  /** The phase of each LFO in free mode, which runs on without notes */
  freePhases: Float64Array;
  sounds: Map<string, Sound>;
  main: Pair;
  buses: [Pair, Pair];
  direct: Pair;
  /** For the scopes */
  taps: Taps;
}

/** The warps by module type and option. Making them for each block would be slow. */
const WARPS = new Map<string, Warp[]>(
  (["WTOsc", "MultiSampleOsc", "SampleOsc", "GranularOsc", "SpectralOsc"] as const).map((type) => [
    type,
    (MODULES[type].kParamWarpMenu?.options ?? []).map(parseWarp),
  ]),
);

const MODULE_BY_TYPE = [
  "WTOsc",
  "MultiSampleOsc",
  "SampleOsc",
  "GranularOsc",
  "SpectralOsc",
] as const;

// shared by all voices, because they render one after the other
const filterInput: [Pair, Pair] = [newPair(), newPair()];
const scaled = newPair();
const envelopeSettings = newEnvelopeSettings();
const filterSettings = newFilterSettings();
const silent = new Float32Array(BLOCK);
const lfoSettings: LfoSettings = {
  mode: 0,
  type: 0,
  rate: 1,
  delay: 0,
  rise: 0,
  smooth: 0,
  phase: 0,
  direction: 0,
  shape: makeShape({ xs: [0, 1], ys: [0, 0], bends: [0.5] }, 1),
  buses: [],
};

const newOscillatorSettings = (unison: Unison): OscillatorSettings => ({
  type: 0,
  hz: 440,
  note: 60,
  unison,
  frame: 0,
  hasSteps: false,
  unisonFrame: 0,
  warps: [{ kind: "off" }, { kind: "off" }],
  amounts: [0, 0],
  variations: [0, 0],
  unisonWarps: [0, 0],
  graph: silent,
  cross: newCross(),
  playhead: {
    start: 0,
    end: 1,
    loopStart: 0,
    loopEnd: 1,
    loop: 0,
    crossfade: 0,
    isReversed: false,
    endsAtRelease: false,
  },
  scan: 1,
  position: -1,
  grains: {
    density: 20,
    length: 0.1,
    window: 0,
    windowAmount: 0.5,
    skew: 0,
    randomPan: 0,
    randomLength: 0,
    randomDirection: 0,
    randomOffset: 0,
    randomPitch: 0,
    randomGain: 0,
    randomSkew: 0,
    randomWindow: 0,
    isRandomlyTimed: false,
  },
  formant: 0,
  formantMix: 1,
  lowCut: 15,
  highCut: 20000,
  isSmooth: false,
  keepsTransients: false,
  isLocked: false,
  isReleased: false,
});

/** The settings of the sources, and the names of their sounds */
const CROSS_NAMES = ["wsOscA", "wsOscB", "wsOscC", "wsSub", "wsNoise"];
const CROSS_SOUNDS = ["0", "1", "2", "sub", "noise"];

const randomStep = () => Math.floor(Math.random() * 8) / 7;

/** One note: its oscillators, filters, envelopes and LFOs */
export class Voice {
  note = 60;
  velocity = 1;
  isHeld = false;
  /** The key is up, but the pedal is down */
  isSustained = false;
  isActive = false;
  /** Counts up with each note, so the engine can find the oldest */
  startedAt = 0;
  index = 0;
  /** The MIDI channel, for a note of an MPE controller, or 0 */
  channel = 0;

  /** All settings, with the modulations of this note */
  values = new Float32Array(0);

  readonly lfos = Array.from({ length: 10 }, () => new Lfo());

  #sampleRate: number;
  #sources = new Float32Array(SOURCE_COUNT);
  #expression: Expression = { bend: 0, x: 0, y: 0, z: 0 };
  #pointBuses = new Float32Array(POINT_BUSES);
  /** For the source that is another random number for each modulation */
  #randoms = new Float32Array(0);
  #sums = new Float64Array(0);
  /** What modulations add to the amounts of other modulations */
  #extra = new Float64Array(0);
  #envelopes = Array.from({ length: 4 }, () => new Envelope());
  #sampleEnvelopes = Array.from({ length: OSCILLATORS }, () => new Envelope());
  #oscillators: Oscillator[];
  #unisons = Array.from({ length: OSCILLATORS }, () => new Unison());
  #settings: OscillatorSettings[];
  #zones: (Zone | undefined)[] = [];
  #noise = new Noise();
  #noiseHead = new Playhead();
  #noisePair = newPair();
  #subPhase = 0;
  #subPair = newPair();
  #filters: [Filter, Filter];
  #gains = new Float64Array(SOUND_SOURCES);
  #amplitude = 0;
  #choke = 0;
  #pitch = 60;
  #glideFrom = 60;
  #glideProgress = 1;
  #order = [0, 1, 2];
  #mpeBendRange = 48;

  /** The last output of each source, for the oscillators that use it as a modulator */
  #raw: Record<string, Float32Array> = {
    "0": new Float32Array(BLOCK),
    "1": new Float32Array(BLOCK),
    "2": new Float32Array(BLOCK),
    noise: new Float32Array(BLOCK),
    sub: new Float32Array(BLOCK),
    filter0: new Float32Array(BLOCK),
    filter1: new Float32Array(BLOCK),
  };
  #histories: Record<string, Float32Array> = {};
  #modulators: Modulators[];

  constructor(sampleRate: number) {
    this.#sampleRate = sampleRate;
    this.#oscillators = Array.from({ length: OSCILLATORS }, () => new Oscillator(sampleRate));
    this.#settings = this.#unisons.map(newOscillatorSettings);
    this.#filters = [new Filter(sampleRate), new Filter(sampleRate)];

    const raw = this.#raw;
    const others = [
      ["1", "2"],
      ["0", "2"],
      ["0", "1"],
    ] as const;

    this.#modulators = others.map(([first, second]) => ({
      OSC: raw[first]!,
      OSC2: raw[second]!,
      SUB: raw.sub!,
      NOISE: raw.noise!,
      FILT1: raw.filter0!,
      FILT2: raw.filter1!,
    }));
  }

  get isReleased() {
    return this.#envelopes[0]!.isReleased;
  }

  get level() {
    return this.#amplitude;
  }

  /** Moves the modulations on when no note plays, for the effects that they change */
  idle(program: Program, performance: Performance) {
    this.#modulate(program, performance);
  }

  load(program: Program) {
    this.values = Float32Array.from(program.patch.values);
    this.#mpeBendRange = program.patch.mpeBendRange;
    this.#sums = new Float64Array(program.targets.length);
    this.#extra = new Float64Array(program.patch.modulations.length);

    if (this.#randoms.length !== program.patch.modulations.length)
      this.#randoms = Float32Array.from(program.patch.modulations, randomStep);
  }

  /** Keeps the envelopes going, for the next note of a legato line */
  glideTo(program: Program, note: number, velocity: number) {
    this.#startGlide(program, this.#pitch, note);
    this.note = note;
    this.velocity = velocity;
    this.#sources[SOURCES.note] = readTable(program.patch.noteCurve, note / 127);
    this.isHeld = true;
  }

  start(program: Program, performance: Performance, note: number, velocity: number, from?: number) {
    const { values } = this;
    const { ids, patch } = program;
    const sources = this.#sources;
    const isFresh = !this.isActive;

    this.note = note;
    this.velocity = velocity;
    this.isHeld = true;
    this.isSustained = false;
    this.isActive = true;
    this.#choke = 0;
    this.#startGlide(program, from ?? note, note);

    const { noteCount } = performance;
    const steps = Math.max(1, Math.round(values[ids.voicePanel.kParamVoiceCount!]!));
    const step = noteCount % steps;

    for (let i = 0; i < this.#randoms.length; i++) this.#randoms[i] = randomStep();
    sources[SOURCES.velocity] = readTable(patch.velocityCurve, velocity);
    sources[SOURCES.note] = readTable(patch.noteCurve, note / 127);
    sources[SOURCES.random1] = Math.random();
    sources[SOURCES.random2] = Math.random();
    sources[SOURCES.alternate1] = noteCount % 2;
    sources[SOURCES.alternate2] = 1 - (noteCount % 2);
    for (let i = 0; i < 2; i++)
      sources[SOURCES.voiceMod + i] =
        values[ids.voicePanel[`kParamVoice${step + 1}Mod${i + 1}`]!]! / 100;
    sources[SOURCES.releaseVelocity] = 0;
    sources[SOURCES.fixed] = 1;
    sources[SOURCES.voiceIndex] = step / steps;

    this.#envelopes.forEach((envelope, i) => {
      envelope.start(isFresh ? values[ids.envelopes[i]!.kParamStart!]! : envelope.value);
    });
    for (const envelope of this.#sampleEnvelopes) envelope.start(0);

    this.lfos.forEach((lfo, i) => {
      const isFree = values[ids.lfos[i]!.kParamMode!] === LFO_MODES.free;

      lfo.start(isFree ? performance.freePhases[i]! : 0);
    });

    if (isFresh) {
      this.#amplitude = 0;
      this.#gains.fill(-1);
      for (const filter of this.#filters) filter.reset();
      for (const raw of Object.values(this.#raw)) raw.fill(0);
    }

    // the first block moves the LFOs on, so that they stay in step with the oscillators
    this.#modulate(program, performance, 0);
    this.#sortOscillators(program);

    for (let i = 0; i < OSCILLATORS; i++) this.#startOscillator(program, performance, i);
    this.#startNoise(program, performance);
    this.#subPhase = values[ids.sub.kParamInitialPhase!]! / 360;
  }

  release(velocity: number) {
    this.isHeld = false;
    this.isSustained = false;
    this.#sources[SOURCES.releaseVelocity] = velocity;
    for (const envelope of [...this.#envelopes, ...this.#sampleEnvelopes]) envelope.release();
  }

  /** Ends in a few milliseconds, to make room for another note without a click */
  choke() {
    this.isHeld = false;
    this.isSustained = false;
    if (this.#choke === 0) this.#choke = CHOKE_BLOCKS;
  }

  stop() {
    this.isActive = false;
    this.isHeld = false;
    this.isSustained = false;
    for (const envelope of this.#envelopes) envelope.stop();
  }

  #startGlide({ ids }: Program, from: number, to: number) {
    const time = this.values[ids.global.kParamPortamentoTime!]!;

    this.#glideFrom = from;
    this.#glideProgress = time > 0 && from !== to ? 0 : 1;
    this.#pitch = this.#glideProgress === 1 ? to : from;
  }

  #glide({ ids }: Program, seconds: number) {
    if (this.#glideProgress >= 1) {
      this.#pitch = this.note;

      return;
    }

    const { values } = this;
    const distance = this.note - this.#glideFrom;
    const isScaled = values[ids.global.kParamPortaScaled!]! > 0.5;
    const time =
      values[ids.global.kParamPortamentoTime!]! * (isScaled ? Math.abs(distance) / 12 : 1);
    const curve = 2 ** ((values[ids.global.kParamPortamentoCurve!]! - 50) / 25);

    this.#glideProgress = Math.min(1, this.#glideProgress + seconds / Math.max(1e-4, time));
    this.#pitch = this.#glideFrom + distance * this.#glideProgress ** curve;
  }

  /** Oscillators that modulate another one go first, so there is no delay between them */
  #sortOscillators(program: Program) {
    const needs = [0, 1, 2].map((i) => {
      const needed = new Set<number>();

      for (const warp of this.#warps(program, i)) {
        if (!("source" in warp)) continue;
        if (warp.source === "OSC") needed.add(i === 0 ? 1 : 0);
        if (warp.source === "OSC2") needed.add(i === 2 ? 1 : 2);
      }

      const cross = program.ids.cross[i]!;

      for (let other = 0; other < OSCILLATORS; other++) {
        if (other !== i && this.values[cross[CROSS_NAMES[other]!]!]! > 0) needed.add(other);
      }

      return needed;
    });
    const order: number[] = [];
    const visit = (i: number, path: number[]) => {
      if (order.includes(i) || path.includes(i)) return;
      for (const other of needs[i]!) visit(other, [...path, i]);
      order.push(i);
    };

    [0, 1, 2].forEach((i) => visit(i, []));
    this.#order = order;
  }

  #oscillatorIds({ ids }: Program, i: number) {
    const type = Math.round(this.values[ids.oscillators[i]!.kParamType!]!);
    const own = [ids.wavetables, ids.multisamples, ids.samples, ids.grains, ids.spectral][type]!;

    return { type, own: own[i]! };
  }

  #warps(program: Program, i: number): [Warp, Warp] {
    const { type, own } = this.#oscillatorIds(program, i);
    const options = WARPS.get(MODULE_BY_TYPE[type]!)!;
    const pick = (id: number) => options[Math.round(this.values[id]!)] ?? { kind: "off" as const };

    return [pick(own.kParamWarpMenu!), pick(own.kParamWarpMenu2!)];
  }

  #sound(program: Program, performance: Performance, i: number) {
    const id = program.patch.sounds[i];

    return id === undefined ? undefined : performance.sounds.get(id);
  }

  #startOscillator(program: Program, performance: Performance, i: number) {
    const oscillator = this.#oscillators[i]!;
    const settings = this.#settings[i]!;
    const sound = this.#sound(program, performance, i);

    this.#unisons[i]!.shuffle();
    this.#zones[i] = undefined;
    oscillator.clear();
    if (!this.#isPlaying(program, i)) return;
    this.#readOscillator(program, i);

    const { own } = this.#oscillatorIds(program, i);
    const { values } = this;
    const common = program.ids.oscillators[i]!;

    oscillator.start(
      own.kParamInitialPhase === undefined ? 0 : values[own.kParamInitialPhase]! / 360,
      own.kParamRandomPhase === undefined ? 0 : values[own.kParamRandomPhase]! / 100,
    );

    if (sound?.kind === "sample") {
      const random = values[common.kParamRandomStart!]! / 100;

      oscillator.startSample(sound.sample, settings.playhead, random);
    } else if (sound?.kind === "zones") {
      const velocity = this.velocity * 127;
      const zone = sound.zones.find(
        (candidate) =>
          this.note >= candidate.lowKey &&
          this.note <= candidate.highKey &&
          velocity >= candidate.lowVelocity &&
          velocity <= candidate.highVelocity,
      );

      this.#zones[i] = zone;

      if (zone) {
        this.#useZoneLoop(zone, settings);
        oscillator.startSample(zone, settings.playhead, 0);
      }
    }
  }

  #useZoneLoop(zone: Zone, { playhead }: OscillatorSettings) {
    if (!zone.loop) return;
    playhead.loop = LOOP_FORWARD;
    playhead.loopStart = zone.loop.start / zone.left.length;
    playhead.loopEnd = zone.loop.end / zone.left.length;
  }

  #startNoise(program: Program, performance: Performance) {
    const { noise } = program.ids;
    const { values } = this;
    const sound = this.#sound(program, performance, NOISE);

    if (sound?.kind !== "sample") return;

    const phase = values[noise.kParamInitialPhase!]! / 100;
    const random = (values[noise.kParamRandomPhase!]! / 100) * Math.random();

    this.#noiseHead.start(sound.sample, this.#noiseSettings(program), (phase + random) % 1);
  }

  #noiseSettings({ ids }: Program) {
    const isOneShot = this.values[ids.noise.kParamOneShot!]! > 0.5;

    return {
      start: 0,
      end: 1,
      loopStart: 0,
      loopEnd: 1,
      loop: isOneShot ? LOOP_OFF : LOOP_FORWARD,
      crossfade: 0,
      isReversed: false,
      endsAtRelease: false,
    };
  }

  /** On, and the note is in the zone of the oscillator */
  #isPlaying({ ids }: Program, i: number) {
    const { values } = this;
    const id = ids.oscillators[i]!;
    const velocity = this.velocity * 127;

    return (
      values[id.kParamEnable!]! > 0.5 &&
      this.note >= values[id.kParamKeyZoneMin!]! &&
      this.note <= values[id.kParamKeyZoneMax!]! &&
      velocity >= values[id.kParamVelocityZoneMin!]! &&
      velocity <= values[id.kParamVelocityZoneMax!]!
    );
  }

  /** Moves the envelopes and LFOs on, and works out all settings that something modulates */
  #modulate(program: Program, performance: Performance, lfoSeconds = BLOCK / this.#sampleRate) {
    const { ids, patch, targets, slots, layout } = program;
    const { values } = this;
    const sources = this.#sources;
    const seconds = BLOCK / this.#sampleRate;

    this.#envelopes.forEach((envelope, i) => {
      sources[SOURCES.env + i] = envelope.advance(
        seconds,
        this.#readEnvelope(ids.envelopes[i]!, "kParam"),
      );
    });

    // these are from the block before, because the LFOs come first
    ids.pointBuses.forEach((id, i) => (this.#pointBuses[i] = values[id.kParamValue!]!));

    this.lfos.forEach((lfo, i) => {
      const id = ids.lfos[i]!;
      const stored = values[id.kParamRate!]!;
      const isSynced = values[id.kParamBeatSync!]! > 0.5;

      lfoSettings.mode = values[id.kParamMode!]!;
      lfoSettings.type = values[id.kParamType!]!;
      lfoSettings.rate = isSynced
        ? syncedRate(
            stored,
            performance.bpm,
            values[id.kParamDotted!]! > 0.5,
            values[id.kParamTriplets!]! > 0.5,
          )
        : stored * (values[id.kParamRate10x!]! > 0.5 ? 10 : 1);
      lfoSettings.delay = values[id.kParamDelay!]!;
      lfoSettings.rise = values[id.kParamRise!]!;

      if (isSynced) {
        lfoSettings.delay = syncedSeconds(lfoSettings.delay, performance.bpm);
        lfoSettings.rise = syncedSeconds(lfoSettings.rise, performance.bpm);
      }

      lfoSettings.smooth = values[id.kParamSmooth!]! / 100;
      lfoSettings.phase = values[id.kParamPhase!]! / 360;
      lfoSettings.direction = values[id.kParamDirection!]!;
      lfoSettings.shape = patch.lfos[i]!;
      lfoSettings.buses = this.#pointBuses;
      sources[SOURCES.lfo + i] = lfo.advance(lfoSeconds, lfoSettings);
      sources[SOURCES.lfoY + i] = lfo.second;
    });

    for (let i = 0; i < 8; i++) {
      const moved = performance.macros[i]!;

      sources[SOURCES.macro + i] = moved >= 0 ? moved : values[ids.macros[i]!.kParamValue!]! / 100;
    }

    sources[SOURCES.modWheel] = performance.modWheel;
    sources[SOURCES.pitchBend] = performance.bend;
    sources[SOURCES.aftertouch] = performance.pressure;
    sources[SOURCES.polyAftertouch] = performance.notePressure[this.note]!;

    const expression = this.#expression;

    // a finger that is off the key does not change the note that fades out
    if (this.isHeld || this.isSustained || !this.isActive)
      Object.assign(expression, performance.expressions[this.channel]);

    sources[SOURCES.expressionX] = expression.x;
    sources[SOURCES.expressionY] = expression.y;
    sources[SOURCES.expressionZ] = Math.max(
      expression.z,
      performance.pressure,
      performance.notePressure[this.note]!,
    );
    if (this.channel > 0) sources[SOURCES.aftertouch] = sources[SOURCES.expressionZ]!;
    sources[SOURCES.activeVoices] =
      performance.activeVoices / Math.max(1, values[ids.global.kParamPolyCount!]!);
    sources[SOURCES.noise] = this.#raw.noise![BLOCK - 1]!;
    for (let i = 0; i < 3; i++) sources[SOURCES.oscillator + i] = this.#raw[i]![BLOCK - 1]!;
    sources[SOURCES.sub] = this.#raw.sub![BLOCK - 1]!;
    sources[SOURCES.filter] = this.#raw.filter0![BLOCK - 1]!;
    sources[SOURCES.filter + 1] = this.#raw.filter1![BLOCK - 1]!;

    this.#sums.fill(0);
    this.#extra.fill(0);

    for (let i = 0; i < patch.modulations.length; i++) {
      const modulation = patch.modulations[i]!;
      const value = this.#valueOf(modulation, modulation.amount + this.#extra[i]!, i);

      if (modulation.target >= 0) this.#sums[slots[i]!]! += value;
      // the amount goes from -1 to 1, so its knob covers 2
      else if (modulation.ofModulation !== undefined)
        this.#extra[modulation.ofModulation]! += value * 2;
    }

    for (let i = 0; i < targets.length; i++) {
      const target = targets[i]!;

      values[target] = fromKnob(layout.specs[target]!, program.knobs[target]! + this.#sums[i]!);
    }
  }

  #valueOf({ source, aux, isBipolar }: Modulation, amount: number, place: number) {
    const value =
      source === SOURCES.randomSteps ? this.#randoms[place]! : (this.#sources[source] ?? 0);
    const scale = aux ? (this.#sources[aux] ?? 0) : 1;
    // these go below 0 by themselves
    const isCentered =
      source === SOURCES.pitchBend ||
      source === SOURCES.noise ||
      source === SOURCES.voiceMod ||
      source === SOURCES.voiceMod + 1 ||
      (source >= SOURCES.oscillator && source < SOURCES.activeVoices);

    return amount * scale * (isBipolar ? (isCentered ? value / 2 : value - 0.5) : value);
  }

  #readEnvelope(id: Record<string, number>, prefix: string): EnvelopeSettings {
    const { values } = this;
    const read = (name: string, fallback: number) => {
      const index = id[prefix + name];

      return index === undefined ? fallback : values[index]!;
    };

    envelopeSettings.attack = read("Attack", 0);
    envelopeSettings.hold = read("Hold", 0);
    envelopeSettings.decay = read("Decay", 1);
    // 50% of the knob is -12 dB
    envelopeSettings.sustain = read("Sustain", 1) ** 2;
    envelopeSettings.release = Math.max(0.001, read("Release", 0.05));
    envelopeSettings.attackBend = read("Curve1", 50) / 100;
    envelopeSettings.decayBend = read("Curve2", 66.6) / 100;
    envelopeSettings.releaseBend = read("Curve3", 66.6) / 100;
    envelopeSettings.start = read("Start", 0);
    envelopeSettings.end = read("End", 0);

    return envelopeSettings;
  }

  #readOscillator(program: Program, i: number) {
    const { values } = this;
    const id = program.ids.oscillators[i]!;
    const settings = this.#settings[i]!;
    const { type, own } = this.#oscillatorIds(program, i);
    const read = (name: string) => values[own[name]!]!;
    const share = (name: string) => values[id[name]!]! / 100;

    settings.type = type;
    settings.warps = this.#warps(program, i);
    settings.amounts[0] = read("kParamWarp");
    settings.amounts[1] = read("kParamWarp2");
    settings.variations[0] = read("kParamWarpVar");
    settings.variations[1] = read("kParamWarpVar2");
    settings.unisonWarps[0] = share("kParamUnisonWarp");
    settings.unisonWarps[1] = share("kParamUnisonWarp2");
    settings.graph = program.patch.graphs[i]!;
    settings.isReleased = this.isReleased;

    settings.unison.update({
      voices: values[id.kParamUnison!]!,
      detune: values[id.kParamDetune!]!,
      range: values[id.kParamUnisonRange!]!,
      blend: share("kParamDetuneWid"),
      width: share("kParamUnisonStereo"),
      stack: values[id.kParamUnisonStack!]!,
      mode: values[id.kParamDetuneMode!]!,
    });

    if (type === OSCILLATOR_TYPES.wavetable) {
      settings.frame = (read("kParamTablePos") - 1) / 255;
      settings.unisonFrame = read("kParamUnisonWTPos") / 100;
      settings.hasSteps = read("kParamXfadeMode") > 0.5;

      return;
    }

    const { playhead } = settings;

    playhead.start = share("kParamStart");
    playhead.end = Math.max(playhead.start + 0.0001, share("kParamEnd"));
    playhead.loopStart = share("kParamLoopStart");
    playhead.loopEnd = share("kParamLoopEnd");
    playhead.loop = values[id.kParamLoopMode!]!;
    playhead.crossfade = share("kParamLoopCrossfade");
    playhead.isReversed = values[id.kParamReverse!]! > 0.5;
    playhead.endsAtRelease = values[id.kParamLoopEndsAtRelease!]! > 0.5;
    settings.scan = share("kParamScanRate");
    settings.position = -1;

    if (type === OSCILLATOR_TYPES.granular || type === OSCILLATOR_TYPES.spectral) {
      if (values[id.kParamManualPositionMode!]! > 0.5) settings.position = share("kParamPosition");
    }

    if (type === OSCILLATOR_TYPES.granular) this.#readGrains(settings, read);

    if (type === OSCILLATOR_TYPES.spectral) {
      settings.formant = read("kParamSpecFltShift") / 50;
      settings.formantMix = read("kParamSpecFltWetDry") / 100;
      settings.lowCut = read("kParamFreqLo");
      settings.highCut = read("kParamFreqHi");
      settings.isSmooth = read("kParamLoHiIsSmooth") > 0.5;
      settings.keepsTransients = read("kParamTransients") > 0.5;
      settings.isLocked = read("kParamPhaseLock") > 0.5;
    }
  }

  #readGrains({ grains }: OscillatorSettings, read: (name: string) => number) {
    const random = (name: string) => read(`kParamRandom${name}`) / 100;

    grains.density = read("kParamDensity");
    grains.length = Math.max(0.001, read("kParamGrainLength"));
    grains.window = read("kParamWindowShape");
    grains.windowAmount = read("kParamWindowParam") / 100;
    grains.skew = read("kParamWindowSkew") / 100;
    grains.randomPan = random("Pan");
    grains.randomLength = random("GrainLength");
    grains.randomDirection = random("Dir");
    grains.randomOffset = random("Offset");
    grains.randomPitch = read("kParamRandomPitch");
    grains.randomGain = random("Gain");
    grains.randomSkew = random("WindowSkew");
    grains.randomWindow = random("WindowAmount");
    grains.isRandomlyTimed = read("kParamUnisonTrigPattern") === 1;
  }

  /** The MIDI note that a source plays, with all its pitch settings */
  #sourcePitch({ ids }: Program, performance: Performance, i: number) {
    const { values } = this;
    const id = ids.oscillators[i]!;
    const { global } = ids;
    const { bend } = performance;
    const range = values[(bend > 0 ? global.kParamBendRangeUp : global.kParamBendRangeDn)!]!;

    return (
      (values[id.kParamPitchTrack!]! > 0.5 ? this.#pitch : 60) +
      values[id.kParamOctave!]! * 12 +
      values[id.kParamPitch!]! +
      values[id.kParamCoarsePit!]! +
      values[id.kParamFine!]! / 100 +
      (values[global.kParamMasterTuning!]! - 0.5) * 128 +
      values[global.kParamTranspose!]! +
      (values[id.kParamPitchBendTrack!]! > 0.5
        ? Math.abs(bend) * range + this.#expression.bend * this.#mpeBendRange
        : 0)
    );
  }

  #hz({ ids }: Program, pitch: number, i: number) {
    const { values } = this;

    return (
      values[ids.global.kParamGlobalTuning!]! * 2 ** ((pitch - 69) / 12) +
      values[ids.oscillators[i]!.kParamHzOffset!]!
    );
  }

  /** Adds one block of this note to the outputs */
  render(program: Program, performance: Performance) {
    if (!this.isActive) return;

    this.#glide(program, BLOCK / this.#sampleRate);
    this.#modulate(program, performance);
    for (const input of filterInput) clearPair(input);

    const target =
      this.#choke > 0
        ? ((this.#choke - 1) / CHOKE_BLOCKS) * this.#envelopes[0]!.value
        : this.#envelopes[0]!.value;
    const from = this.#amplitude;

    this.#amplitude = target;

    this.#renderSub(program, performance);
    this.#route(program, performance, SUB, this.#subPair, from, target);
    this.#renderNoise(program, performance);
    this.#route(program, performance, NOISE, this.#noisePair, from, target);

    for (const i of this.#order) {
      if (!this.#isPlaying(program, i)) {
        // so that the others do not keep hearing its last block
        this.#raw[i]!.fill(0);
        continue;
      }

      this.#renderOscillator(program, performance, i);

      const { left, right, raw } = this.#oscillators[i]!;

      this.#raw[i]!.set(raw);
      this.#remember(program, String(i), raw);
      this.#route(program, performance, i, [left, right], from, target);
    }

    this.#renderFilters(program, performance);

    if (this.#choke > 0) {
      if (--this.#choke === 0) this.stop();
    } else if (this.#envelopes[0]!.isDone && this.#amplitude < 1e-5) {
      this.stop();
    }
  }

  /** The spectral warps need more of the past than one block */
  #remember({ ids }: Program, name: string, raw: Float32Array) {
    const isNeeded = ids.oscillators
      .slice(0, OSCILLATORS)
      .some((id) => this.values[id.kParamType!] === OSCILLATOR_TYPES.spectral);

    if (!isNeeded) return;

    const history = (this.#histories[name] ??= new Float32Array(HISTORY));

    history.copyWithin(0, BLOCK);
    history.set(raw, HISTORY - BLOCK);
  }

  /** Mixes what the other sources do to an oscillator */
  #readCross({ ids }: Program, i: number) {
    const { cross } = this.#settings[i]!;
    const id = ids.cross[i]!;

    cross.mode = Math.round(this.values[id.wsMode!]!);
    cross.total = 0;
    cross.input.fill(0);

    for (let source = 0; source < CROSS_NAMES.length; source++) {
      const amount = this.values[id[CROSS_NAMES[source]!]!]! / 100;

      if (source === i || amount <= 0) continue;

      const gain = crossGain(cross.mode, amount);
      const sound = this.#raw[CROSS_SOUNDS[source]!]!;

      cross.total += amount;
      for (let n = 0; n < BLOCK; n++) cross.input[n]! += sound[n]! * gain;
    }
  }

  #renderOscillator(program: Program, performance: Performance, i: number) {
    const oscillator = this.#oscillators[i]!;
    const settings = this.#settings[i]!;
    const modulators = this.#modulators[i]!;
    const sound = this.#sound(program, performance, i);
    const pitch = this.#sourcePitch(program, performance, i);

    this.#readOscillator(program, i);
    this.#readCross(program, i);
    settings.note = pitch;
    settings.hz = this.#hz(program, pitch, i);

    if (sound?.kind === "wavetable" && settings.type === OSCILLATOR_TYPES.wavetable) {
      oscillator.renderWavetable(sound.wavetable, settings, modulators);
    } else if (sound?.kind === "zones") {
      this.#renderZone(program, i, settings, modulators);
    } else if (sound?.kind === "sample") {
      const { sample } = sound;

      if (settings.type === OSCILLATOR_TYPES.granular) {
        oscillator.renderGrains(sample, settings, modulators);
      } else if (settings.type === OSCILLATOR_TYPES.spectral) {
        oscillator.renderSpectral(sample, settings, modulators, {
          OSC: this.#histories[i === 0 ? "1" : "0"],
          OSC2: this.#histories[i === 2 ? "1" : "2"],
          NOISE: this.#histories.noise,
        });
      } else {
        oscillator.renderSample(sample, settings, modulators);
      }
    } else {
      oscillator.clear();
    }
  }

  #renderZone(program: Program, i: number, settings: OscillatorSettings, modulators: Modulators) {
    const zone = this.#zones[i];
    const oscillator = this.#oscillators[i]!;
    const id = program.ids.multisamples[i]!;
    const { values } = this;

    if (!zone) {
      oscillator.clear();

      return;
    }

    this.#useZoneLoop(zone, settings);
    settings.note = zone.root + (settings.note - zone.root) * zone.keyTrack + zone.tune;
    oscillator.renderZone(zone, settings, modulators);

    let gain = 1;

    if (values[id.kParamEnvOverride!]! > 0.5) {
      const envelope = this.#sampleEnvelopes[i]!;

      gain = envelope.advance(BLOCK / this.#sampleRate, this.#readEnvelope(id, "kParamEnv"));
    }

    const tracking =
      values[id.kParamVelTrackOverride!]! > 0.5 ? values[id.kParamVelTrack!]! / 100 : 1;

    gain *= 1 - tracking + tracking * this.velocity ** 2;

    for (let n = 0; n < BLOCK; n++) {
      oscillator.left[n]! *= gain;
      oscillator.right[n]! *= gain;
    }
  }

  #renderNoise(program: Program, performance: Performance) {
    const [left, right] = this.#noisePair;
    const raw = this.#raw.noise!;

    if (!this.#isPlaying(program, NOISE)) {
      clearPair(this.#noisePair);
      raw.fill(0);

      return;
    }

    const { values } = this;
    const id = program.ids.noise;
    const type = values[id.kParamNoiseType!]!;
    const color = values[id.kParamColor!]!;
    const sound = this.#sound(program, performance, NOISE);

    if (type !== NOISE_TYPES.sample || sound?.kind !== "sample") {
      this.#noise.render(
        left,
        BLOCK,
        type === NOISE_TYPES.sample ? NOISE_TYPES.white : type,
        color,
      );
      right.set(left);
    } else {
      const { sample } = sound;
      const settings = this.#noiseSettings(program);
      const isTracking = values[id.kParamPitchTrack!]! > 0.5;
      const pitch = isTracking ? this.#sourcePitch(program, performance, NOISE) - 60 : 0;
      // for a sample, the color knob is its speed
      const step =
        (sample.sampleRate / this.#sampleRate) *
        2 ** ((color - 0.5) * (isTracking ? 8 : 4) + pitch / 12);

      for (let i = 0; i < BLOCK; i++) {
        const { position, isDone } = this.#noiseHead;

        left[i] = isDone ? 0 : readSample(sample.left, position);
        right[i] = isDone ? 0 : readSample(sample.right, position);
        this.#noiseHead.move(step, sample, settings, this.isReleased);
      }
    }

    raw.set(left);
    this.#remember(program, "noise", raw);
  }

  #renderSub(program: Program, performance: Performance) {
    const [left, right] = this.#subPair;
    const raw = this.#raw.sub!;

    if (!this.#isPlaying(program, SUB)) {
      clearPair(this.#subPair);
      raw.fill(0);

      return;
    }

    const shape = Math.round(this.values[program.ids.sub.kParamShape!]!);
    const hz = this.#hz(program, this.#sourcePitch(program, performance, SUB), SUB);
    const step = hz / this.#sampleRate;
    let phase = this.#subPhase;

    for (let i = 0; i < BLOCK; i++) {
      left[i] = subWave(shape, phase, step);
      phase += step;
      if (phase >= 1) phase -= Math.floor(phase);
    }

    this.#subPhase = phase;
    right.set(left);
    raw.set(left);
  }

  /** Sends a sound source to a filter, to the effects, and to the buses */
  #route(
    { ids }: Program,
    { main, buses, direct, taps }: Performance,
    i: number,
    sound: Pair,
    from: number,
    to: number,
  ) {
    const { values } = this;
    const id = ids.oscillators[i]!;
    const routing = ids.routing[i]!;
    const goal = values[id.kParamVolume!]! ** 2;
    const start = this.#gains[i]! < 0 ? goal : this.#gains[i]!;

    this.#gains[i] = goal;
    if (!(values[id.kParamEnable!]! > 0.5)) return;

    const pan = values[id.kParamPan!]! / 50;
    const [left, right] = scaled;

    for (let n = 0; n < BLOCK; n++) {
      const at = (n + 1) / BLOCK;
      const gain = (start + (goal - start) * at) * (from + (to - from) * at);

      left[n] = sound[0][n]! * gain * Math.min(1, 1 - pan);
      right[n] = sound[1][n]! * gain * Math.min(1, 1 + pan);
    }

    taps.add(TAPS.sources[i]!, left, right);

    const target = values[routing.kParamRoutingDest!]!;

    if (target === TO_FILTER) {
      const hasFirst = values[ids.filters[0]!.kParamEnable!]! > 0.5;
      const hasSecond = values[ids.filters[1]!.kParamEnable!]! > 0.5;
      // from only the first filter at -100% to only the second at 100%
      const balance = (values[routing.kParamFilterBalance!]! + 100) / 200;
      const second = hasSecond ? (hasFirst ? balance : 1) : 0;

      addInto(filterInput[0], scaled, 1 - second);
      addInto(filterInput[1], scaled, second);
    } else if (target === TO_DIRECT) {
      addInto(direct, scaled, 1);
    } else if (target !== TO_NOTHING) {
      addInto(main, scaled, 1);
    }

    addInto(buses[0], scaled, values[routing.kParamFXBus1Level!]! / 100);
    addInto(buses[1], scaled, values[routing.kParamFXBus2Level!]! / 100);
  }

  #renderFilters({ ids }: Program, { main, buses, direct, taps }: Performance) {
    const { values } = this;

    for (let i = 0; i < FILTERS; i++) {
      const id = ids.filters[i]!;
      const sound = filterInput[i]!;
      const isOn = values[id.kParamEnable!]! > 0.5;

      if (isOn) {
        // the knob covers 11.43 octaves
        const tracking = values[id.kParamKeyTrack!]! > 0.5 ? (this.#pitch - 60) / 12 / 11.43 : 0;

        filterSettings.type = Math.round(values[id.kParamType!]!);
        filterSettings.cutoff = values[id.kParamFreq!]! + tracking;
        filterSettings.resonance = values[id.kParamReso!]! / 100;
        filterSettings.drive = values[id.kParamDrive!]! / 100;
        filterSettings.variation = values[id.kParamVar!]! / 100;
        filterSettings.mix = values[id.kParamWet!]! / 100;
        filterSettings.pan = values[id.kParamStereo!]! / 100;
        filterSettings.x = values[id.kParamX!]!;
        filterSettings.y = values[id.kParamY!]!;
        filterSettings.isClean = values[id.kParamPad!]! > 0.5;
        this.#filters[i]!.process(sound[0], sound[1], BLOCK, filterSettings);

        const gain = levelGain(values[id.kParamLevelOut!]!);

        if (gain !== 1) {
          for (let n = 0; n < BLOCK; n++) {
            sound[0][n]! *= gain;
            sound[1][n]! *= gain;
          }
        }
      }

      this.#raw[`filter${i}`]!.set(sound[0]);
      taps.add(TAPS.filters[i]!, sound[0], sound[1]);

      const routing = ids.routing[SOUND_SOURCES + i]!;
      const target = values[routing.kParamRoutingDest!]!;

      if (target === TO_FILTER && i === 0) addInto(filterInput[1], sound, 1);
      else if (target === TO_DIRECT) addInto(direct, sound, 1);
      else if (target !== TO_NOTHING) addInto(main, sound, 1);

      addInto(buses[0], sound, values[routing.kParamFXBus1Level!]! / 100);
      addInto(buses[1], sound, values[routing.kParamFXBus2Level!]! / 100);
    }
  }
}

/** Rounds off the corner of a jump, so that it has fewer harmonics that fold back */
function smoothJump(phase: number, step: number) {
  if (phase < step) {
    const t = phase / step;

    return t + t - t * t - 1;
  }

  if (phase > 1 - step) {
    const t = (phase - 1) / step;

    return t * t + t + t + 1;
  }

  return 0;
}

function subWave(shape: number, phase: number, step: number) {
  const pulse = (width: number) => {
    const back = (phase + 1 - width) % 1;

    return (phase < width ? 1 : -1) + smoothJump(phase, step) - smoothJump(back, step);
  };

  switch (shape) {
    case 1:
      return Math.tanh(3 * Math.sin(2 * Math.PI * phase)) * 0.95;
    case 2:
      return 1 - 4 * Math.abs(((phase + 0.25) % 1) - 0.5);
    case 3:
      return 1 - 2 * phase + smoothJump(phase, step);
    case 4:
      return pulse(0.5);
    case 5:
      return pulse(0.25);
    default:
      return Math.sin(2 * Math.PI * phase);
  }
}
