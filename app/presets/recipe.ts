import { type CborMap, isMap } from "#serum/cbor.ts";
import { STEP } from "#serum/clips.ts";
import { writeCurve } from "#serum/compile.ts";
import { addEffect, newPreset, readModSlots, writeModSlot, writeValue } from "#serum/document.ts";
import { effectId, type EffectName, MODULES, type ModuleType, type Specs } from "#synth/params.ts";

import type { SerumFile } from "#serum/container.ts";
import type { Curve } from "#synth/curve.ts";

export type Values = Record<string, number | string | boolean>;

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
  /** What the arpeggiator plays instead of one of its shapes */
  pattern?: Step[];
}

/** A note of an arpeggio. Times are in steps. */
interface Step {
  start: number;
  length: number;
  /** The place in the held chord. After the highest key, it goes on an octave higher. */
  row: number;
  semitones: number;
  velocity: number;
}

/** The jump of a note always happens, which makes it a melody that one key can play */
const toNote = ({ start, length, row, semitones, velocity }: Step): CborMap => ({
  attributes: [
    velocity,
    1,
    0,
    0.5,
    semitones === 0 ? 0 : 1,
    // a little further than the semitone, because the player rounds towards 0
    (semitones + 0.1 * Math.sign(semitones) + 12) / 24,
    0,
    0.5,
  ],
  channel: 0,
  length: length * STEP,
  noteNum: row,
  timeStamp: start * STEP,
});

const split = (target: string) => {
  const [type = "", id = "0"] = target.split(" ");

  return { type: type as ModuleType, id: Number(id) };
};

export function make({
  name,
  tags,
  settings,
  effects = [],
  bus = [],
  modulations = [],
  macros = [],
  curves = {},
  pattern,
}: Recipe): SerumFile {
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

  [effects, bus].forEach((list, rack) => {
    list.forEach(([effect, values], slot) => {
      addEffect(state, rack, effect);
      write(effect, effectId(rack, slot), values);
    });
  });

  for (const [source, target, setting, amount, aux = 0] of modulations) {
    writeModSlot(state, {
      ...split(target),
      index: readModSlots(state).length,
      source,
      aux,
      name: setting,
      amount,
      isBipolar: false,
    });
  }

  macros.forEach((macro, id) => {
    state[`Macro${id}`] = { name: macro, plainParams: "default" };
  });

  for (const [id, curve] of Object.entries(curves)) {
    const lfo = state[`LFO${id}`];

    state[`LFO${id}`] = { ...(isMap(lfo) ? lfo : {}), curveData: writeCurve(curve) };
  }

  if (pattern) {
    const { start = 0, length = 0 } = pattern.at(-1) ?? {};

    write("Arp", 0, { kParamEnabled: true });
    write("ArpClip", 0, { kParamShape: "Pattern" });
    state.ArpClip0 = {
      ...(isMap(state.ArpClip0) ? state.ArpClip0 : {}),
      clip: {
        notes: pattern.filter(({ velocity }) => velocity > 0).map(toNote),
        // whole beats
        regionEndBeats: Math.ceil((start + length) * STEP - 1e-6),
      },
    };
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

/**
 * One word per step: a number is a note, "." is a rest and "_" makes the note before it longer.
 * "!" after a number makes it loud, and "?" makes it quiet.
 */
function readSteps(text: string, place: (number: number) => Pick<Step, "row" | "semitones">) {
  const found: Step[] = [];

  text
    .trim()
    .split(/\s+/)
    .forEach((word, start) => {
      const last = found.at(-1);

      if (word === "_" && last) last.length++;
      else {
        const velocity =
          word === "." ? 0 : word.endsWith("!") ? 0.7 : word.endsWith("?") ? 0.3 : 0.5;

        found.push({ start, length: 1, velocity, ...place(parseInt(word) || 0) });
      }
    });

  return found;
}

/** The numbers are keys of the held chord, from 0 for the lowest */
export const keys = (text: string) => readSteps(text, (row) => ({ row, semitones: 0 }));

/** The numbers are semitones above the lowest key, up to 12, so that one key plays a riff */
export const riff = (text: string) => readSteps(text, (semitones) => ({ row: 0, semitones }));
