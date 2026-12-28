import { isMap } from "#serum/cbor.ts";
import { writeCurve } from "#serum/compile.ts";
import { addEffect, newPreset, readModSlots, writeModSlot, writeValue } from "#serum/document.ts";
import { type EffectName, MODULES, type ModuleType, type Specs } from "#synth/params.ts";

import type { SerumFile } from "#serum/container.ts";
import type { Curve } from "#synth/curve.ts";

export type Values = Record<string, number | string | boolean>;

export interface Recipe {
  name: string;
  tags: string[];
  /** By module and number, for example "Oscillator 0" */
  settings: Record<string, Values>;
  effects?: [name: EffectName, values: Values][];
  /** Source, module and number, setting, amount in percent */
  modulations?: [source: number, target: string, name: string, amount: number][];
  macros?: string[];
  /** The shapes of the LFOs, by their number. Without one, an LFO is a triangle. */
  curves?: Record<number, Curve>;
}

const split = (target: string) => {
  const [type = "", id = "0"] = target.split(" ");

  return { type: type as ModuleType, id: Number(id) };
};

export function make({
  name,
  tags,
  settings,
  effects = [],
  modulations = [],
  macros = [],
  curves = {},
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

  effects.forEach(([effect, values], slot) => {
    addEffect(state, 0, effect);
    write(effect, slot, values);
  });

  for (const [source, target, setting, amount] of modulations) {
    writeModSlot(state, {
      ...split(target),
      index: readModSlots(state).length,
      source,
      aux: 0,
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
