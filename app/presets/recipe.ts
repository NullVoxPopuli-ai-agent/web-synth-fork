import { type CborMap, isMap } from "#serum/cbor.ts";
import { STEP } from "#serum/clips.ts";
import { writeCurve } from "#serum/compile.ts";
import {
  addEffect,
  laterTable,
  MOD_SLOT_COUNT,
  newPreset,
  setOscillatorFile,
  writeModSlot,
  writeScale,
  writeValue,
} from "#serum/document.ts";
import { effectId, type EffectName, MODULES, type ModuleType, type Specs } from "#synth/params.ts";
import { SCALES } from "#synth/scales.ts";

import type { SerumFile } from "#serum/container.ts";
import type { Curve } from "#synth/curve.ts";

export type Values = Record<string, number | string | boolean>;

export const NEXT_SLOT = "the next modulation";

export interface Recipe {
  name: string;
  tags: string[];
  /** By module and number, for example "Oscillator 0" */
  settings: Record<string, Values>;
  effects?: [name: EffectName, values: Values][];
  /** The effects of bus 1. For `kParamFXBus1Level`, and modulations count them from `BUS`. */
  bus?: [name: EffectName, values: Values][];
  /** Source, module and number, setting, amount in percent, and a second source that scales it */
  modulations?: [source: number, target: string, name: string, amount: number, aux?: number][];
  macros?: string[];
  /** The shapes of the LFOs, by their number. Without one, an LFO is a triangle. */
  curves?: Record<number, Curve>;
  /** The wavetables of oscillator A, B and C, which are then inside of the preset */
  waves?: Record<number, { name: string; samples: () => Float32Array }>;
  /** What the arpeggiator plays instead of one of its shapes */
  pattern?: Step[];
  /**
   * What is in the slots of the arpeggiator after the first one: another pattern, or other settings.
   * They start with the settings of the first slot.
   */
  variations?: (Step[] | Values)[];
  /** All notes go to this scale. The key is 1 for C to 12 for B. */
  scale?: [name: string, key: number];
}

/** A note of an arpeggio. Times are in steps. */
interface Step {
  start: number;
  length: number;
  /** The place in the held chord. After the highest key, it goes on an octave higher. */
  row: number;
  semitones: number;
  velocity: number;
  /** How often it plays, from 0 to 1 */
  chance: number;
  /** How often it jumps up an octave, from 0 to 1 */
  jump: number;
}

/** A little further than the number, because the player rounds towards 0 */
const past = (number: number) => number + 0.1 * Math.sign(number);

/** The jump of a riff always happens, which makes it a melody that one key can play */
function toNote({ start, length, row, semitones, velocity, chance, jump }: Step): CborMap {
  // a note only has room for 12 semitones, and the octaves are next to them
  const octaves = Math.abs(semitones) > 12 ? Math.trunc(semitones / 12) : 0;
  const rest = semitones - octaves * 12;

  return {
    attributes: [
      velocity,
      chance,
      octaves === 0 ? jump : 1,
      (past(octaves || Math.ceil(jump)) + 8) / 16,
      rest === 0 ? 0 : 1,
      (past(rest) + 12) / 24,
      0,
      0.5,
    ],
    channel: 0,
    length: length * STEP,
    noteNum: row,
    timeStamp: start * STEP,
  };
}

function toClip(pattern: Step[]): CborMap {
  const end = Math.max(0, ...pattern.map(({ start, length }) => start + length));

  return {
    notes: pattern.filter(({ velocity }) => velocity > 0).map(toNote),
    regionEndBeats: Math.round(end) * STEP,
  };
}

const nextSlot = (modulations: NonNullable<Recipe["modulations"]>, from: number) =>
  modulations.findIndex(([, target], i) => i > from && target !== NEXT_SLOT);

const split = (target: string) => {
  const [type = "", id = "0"] = target.split(" ");

  return { type: type as ModuleType, id: Number(id) };
};

/** With `isLater`, the wavetables are not computed here: see `laterTable` */
export function make(
  {
    name,
    tags,
    settings,
    effects = [],
    bus = [],
    modulations = [],
    macros = [],
    curves = {},
    waves = {},
    pattern,
    variations = [],
    scale,
  }: Recipe,
  isLater = false,
): SerumFile {
  const file = newPreset(name);
  const { state } = file;

  const write = (type: ModuleType, id: number, values: Values) => {
    const specs: Specs = MODULES[type];

    for (const [key, value] of Object.entries(values)) {
      const spec = specs[key];
      const option = typeof value === "string" ? spec?.options?.indexOf(value) : undefined;

      if (!spec || (typeof value === "string" && !(Number(option) >= 0)))
        throw new Error(`${name}: there is no ${type} ${key} ${value}`);

      writeValue(state, type, id, key, option ?? Number(value));
    }
  };

  for (const [target, values] of Object.entries(settings)) {
    const { type, id } = split(target);

    write(type, id, values);
  }

  for (const [id, { name: label, samples }] of Object.entries(waves)) {
    const info = { frames: isLater ? 0 : samples().length, channels: 1, sampleRate: 44100 };

    setOscillatorFile(state, Number(id), `${label}.wav`, info);

    const oscillator = state[`Oscillator${id}`];
    const module = isMap(oscillator) ? oscillator[`WTOsc${id}`] : undefined;

    if (isMap(module)) module.embeddedWTData = isLater ? laterTable(label) : Array.from(samples());
  }

  [effects, bus].forEach((list, rack) => {
    list.forEach(([effect, values], slot) => {
      addEffect(state, rack, effect);
      write(effect, effectId(rack, slot), values);
    });
  });

  if (modulations.length > MOD_SLOT_COUNT)
    throw new Error(`${name} has too many modulations: ${modulations.length}`);

  modulations.forEach(([source, target, setting, amount, aux = 0], index) => {
    writeModSlot(state, {
      ...(target === NEXT_SLOT
        ? { type: "ModSlot", id: nextSlot(modulations, index) }
        : split(target)),
      index,
      source,
      aux,
      name: setting,
      amount,
      isBipolar: false,
    });
  });

  macros.forEach((macro, id) => {
    state[`Macro${id}`] = { name: macro, plainParams: "default" };
  });

  for (const [id, curve] of Object.entries(curves)) {
    const lfo = state[`LFO${id}`];

    state[`LFO${id}`] = { ...(isMap(lfo) ? lfo : {}), curveData: writeCurve(curve) };
  }

  const writePattern = (slot: number, notes: Step[]) => {
    const module = state[`ArpClip${slot}`];

    write("ArpClip", slot, { kParamShape: "Pattern" });
    state[`ArpClip${slot}`] = { ...(isMap(module) ? module : {}), clip: toClip(notes) };
  };

  if (pattern) {
    write("Arp", 0, { kParamEnabled: true });
    writePattern(0, pattern);
  }

  variations.forEach((variation, index) => {
    const slot = index + 1;

    write("ArpClip", slot, settings["ArpClip 0"] ?? {});
    if (Array.isArray(variation)) writePattern(slot, variation);
    else write("ArpClip", slot, variation);
  });

  if (scale) {
    const [scaleName, key] = scale;
    const notes = SCALES[scaleName];

    if (!notes) throw new Error(`${name}: there is no scale ${scaleName}`);

    writeScale(state, scaleName, notes);
    write("PitchQuantizer", 0, { kParamKey: String(key) });
  }

  file.header.tags = tags;
  state.tags = [...tags];

  return file;
}

// where the shapes are in our default table, as Serum counts positions
export const SINE = 1;
export const TRIANGLE = 32.9;
export const SAW = 64.75;
export const SQUARE = 96.6;
export const PULSE = 128.5;
export const THIN_PULSE = 160.4;
export const DRIVEN = 192.25;
export const VOCAL = 224.1;
export const HOLLOW = 256;

/** The number of the first effect of bus 1 */
export const BUS = effectId(1, 0);

/** Past the filters, to the effects. The first oscillator goes to the filter without it. */
export const TO_MAIN = "kRoutingDestMaster";
export const TO_FILTER = "kRoutingDestFilter";
export const TO_DIRECT = "kRoutingDestDirect";

/** The rate of a synced LFO: `bars(1)` is one bar, `bars(1 / 8)` an eighth note */
export const bars = (length: number) => 100 * ((5 - Math.log2(length)) / 14) ** 4;

/** An LFO that jumps from one height to the next, from 0 to 1 */
export const steps = (...heights: number[]): Curve => ({
  xs: heights.flatMap((_, i) => [i / heights.length, (i + 1) / heights.length]),
  ys: heights.flatMap((height) => [height, height]),
  bends: heights.flatMap(() => [0.5, 0.5]).slice(1),
});

/** An LFO that falls from each height to 0 before the next one */
export const hits = (...heights: number[]): Curve => ({
  xs: heights.flatMap((_, i) => [i / heights.length, (i + 1) / heights.length]),
  ys: heights.flatMap((height) => [height, 0]),
  bends: heights.flatMap(() => [0.65, 0.5]).slice(1),
});

/** Quiet on the beat and back up after it, like a compressor that listens to the kick */
export const PUMP: Curve = { xs: [0, 0.15, 0.7, 1], ys: [0, 0.1, 1, 1], bends: [0.5, 0.4, 0.5] };

/** The rate of an arpeggio: `stepsOf(1 / 16)` is a sixteenth note. A drawn step takes as long. */
export const stepsOf = (length: number) => (3 * -Math.log2(length)) / 26;

/** The keys or semitones, and then how they are played */
const WORD = /^(-?\d+(?:\+-?\d+)*)([!?]?)(?:x(\d))?(?:%(\d+))?(\^?)$/;

const VELOCITIES: Record<string, number> = { "!": 0.7, "?": 0.3 };

/**
 * One word per step: a number is a note, "." is a rest and "_" makes the note before it longer.
 * After the number come, in this order:
 * - "+7": one more note at the same time
 * - "!" for a loud note, and "?" for a quiet one
 * - "x3": three quick notes in the time of one
 * - "%40": it only plays 40% of the time
 * - "^": half of the time, it jumps up an octave
 */
function readSteps(text: string, place: (number: number) => Pick<Step, "row" | "semitones">) {
  const found: Step[] = [];
  let last: Step[] = [];

  text
    .trim()
    .split(/\s+/)
    .forEach((word, start) => {
      if (word === "_") {
        for (const step of last) step.length++;

        return;
      }

      const rest = { start, length: 1, velocity: 0, chance: 1, jump: 0, row: 0, semitones: 0 };

      if (word === ".") last = [rest];
      else {
        const [, numbers, accent = "", times = "1", chance = "100", jump] = WORD.exec(word) ?? [];

        if (!numbers) throw new Error(`"${word}" is not a step`);

        const length = 1 / Number(times);

        last = Array.from({ length: Number(times) }, (_, i) =>
          numbers.split("+").map((number) => ({
            ...rest,
            ...place(Number(number)),
            start: start + i * length,
            length,
            // the first one of a roll is the loudest
            velocity: (VELOCITIES[accent] ?? 0.5) * (i === 0 ? 1 : 0.8),
            chance: Number(chance) / 100,
            jump: jump ? 0.5 : 0,
          })),
        ).flat();
      }

      found.push(...last);
    });

  return found;
}

/** The numbers are keys of the held chord, from 0 for the lowest */
export const keys = (text: string) => readSteps(text, (row) => ({ row, semitones: 0 }));

/** The numbers are semitones above the lowest key, so that one key plays a riff */
export const riff = (text: string) => readSteps(text, (semitones) => ({ row: 0, semitones }));

/** Each key of the chord repeats at its own pace, until they all meet again after `length` steps */
export function weave(length: number, ...lines: [every: number, from?: number][]): Step[] {
  return lines.flatMap(([every, from = 0], row) =>
    Array.from({ length: Math.ceil((length - from) / every) }, (_, i) => ({
      start: from + i * every,
      length: Math.min(every, length - from - i * every),
      row,
      semitones: 0,
      velocity: i === 0 ? 0.7 : 0.5,
      chance: 1,
      jump: 0,
    })),
  );
}
