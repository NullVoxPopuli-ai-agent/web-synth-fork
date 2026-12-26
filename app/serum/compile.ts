import { type Curve, curveTable } from "../synth/curve.ts";
import {
  EFFECT_LABELS,
  EFFECT_NAMES,
  isModuleType,
  Layout,
  MODULES,
  type ModuleType,
} from "../synth/params.ts";
import { type Modulation, type Patch, SOURCE_NAMES } from "../synth/patch.ts";
import { isUnknownWarp } from "../synth/warp.ts";
import { type CborMap, type CborValue, isMap } from "./cbor.ts";
import {
  allEffects,
  effectName,
  type FileReference,
  fileReference,
  isEffectName,
  oscillatorFile,
  parseValue,
  RACK_COUNT,
  rackItems,
  readModSlots,
  readValue,
} from "./document.ts";

/** What of a preset does not sound here, or not like it does in Serum */
export interface Report {
  /** Settings that this app does not know */
  settings: string[];
  modulations: string[];
  /** Larger parts that stay in the file, but that this app does not play */
  parts: string[];
}

export interface Compiled {
  layout: Layout;
  patch: Patch;
  files: FileReference[];
  report: Report;
}

const DEFAULT_LFO: Curve = { xs: [0, 0.5, 1], ys: [0, 1, 0], bends: [0.5, 0.5] };
const STRAIGHT: Curve = { xs: [0, 1], ys: [0, 1], bends: [0.5] };

const numbers = (value: CborValue | undefined) =>
  Array.isArray(value) ? value.map(Number).map((x) => (Number.isFinite(x) ? x : 0)) : [];

/** In the file, 0 is the top of a graph */
export function readCurve(value: CborValue | undefined, fallback: Curve): Curve {
  if (!isMap(value)) return fallback;

  const xs = numbers(value.xVals);
  const ys = numbers(value.yVals);
  const count = Math.min(Number(value.numPoints) + 1 || xs.length, xs.length, ys.length);

  if (count < 2) return fallback;

  return {
    xs: xs.slice(0, count),
    ys: ys.slice(0, count).map((y) => 1 - y),
    bends: Array.from({ length: count - 1 }, (_, i) => numbers(value.curveVals)[i] ?? 0.5),
  };
}

export function writeCurve({ xs, ys, bends }: Curve): CborMap {
  return {
    curveVals: [...bends, 0.5],
    numPoints: xs.length - 1,
    xVals: [...xs],
    yVals: ys.map((y) => 1 - y),
  };
}

export const lfoCurve = (state: CborMap, id: number) => {
  const lfo = state[`LFO${id}`];

  return readCurve(isMap(lfo) ? lfo.curveData : undefined, DEFAULT_LFO);
};

const loopPoint = (state: CborMap, id: number) => {
  const lfo = state[`LFO${id}`];
  const data = isMap(lfo) && isMap(lfo.curveData) ? lfo.curveData : {};
  const point = data.loopbackPointNum;

  return point === undefined ? 1 : (numbers(data.xVals)[Number(point)] ?? 1);
};

/** What the synth plays, made from what the preset file says */
export function compile(state: CborMap): Compiled {
  const racks = Array.from({ length: RACK_COUNT }, (_, rack) =>
    rackItems(state, rack)
      .map(effectName)
      .filter((name) => name !== undefined),
  );
  const layout = new Layout(racks);
  const values = Float32Array.from(layout.initial);
  const report: Report = { settings: [], modulations: [], parts: [] };
  const effects = allEffects(state);

  const readModule = (type: ModuleType, id: number, module: CborMap, label: string) => {
    if (!isMap(module.plainParams)) return;

    for (const [name, stored] of Object.entries(module.plainParams)) {
      const index = layout.find(type, id, name);
      const spec = index === undefined ? undefined : layout.specs[index];
      const value = spec && parseValue(spec, stored);
      const setting = `${label}: ${name.replace(/^kParam/, "")}`;

      if (index === undefined || value === undefined) {
        report.settings.push(typeof stored === "string" ? `${setting} "${stored}"` : setting);
      } else {
        values[index] = value;

        if (spec?.options && isUnknownWarp(spec.options[value] ?? "")) {
          report.settings.push(`${setting} "${spec.options[value]}"`);
        }
      }
    }
  };

  const readModules = (parent: CborMap, prefix = "") => {
    for (const [key, module] of Object.entries(parent)) {
      const [, type, id] = /^([A-Za-z]+?)(\d+)$/.exec(key) ?? [];

      if (!type || !isMap(module)) continue;

      if (type === "ModSlot") continue;

      if (isModuleType(type) && !isEffectName(type)) {
        // the other oscillator types keep their settings, but do not play
        const isHidden = type.endsWith("Osc") && !isCurrentType(state, type, Number(id));

        if (layout.find(type, Number(id), Object.keys(MODULES[type])[0] ?? "") === undefined)
          continue;
        if (!isHidden)
          readModule(type, Number(id), module, `${prefix}${labelOf(type, Number(id))}`);
      }

      if (type === "Oscillator") readModules(module);
    }
  };

  readModules(state);

  for (const { item, name, id } of effects) {
    const module = item[name];

    if (isMap(module)) readModule(name, id, module, labelOf(name, id));
  }

  for (let rack = 0; rack < RACK_COUNT; rack++) {
    for (const item of rackItems(state, rack)) {
      if (!effectName(item))
        report.parts.push(`An effect of a type that is not known (${Number(item.type)})`);
    }
  }

  reportParts(state, report);

  const files = new Map<string, FileReference>();
  const use = (file: FileReference | undefined) => {
    if (!file) return;
    files.set(soundId(file), file);

    return soundId(file);
  };
  const isOn = (id: number) => readValue(state, "Oscillator", id, "kParamEnable") > 0.5;

  const graphOf = (id: number) => {
    const oscillator = state[`Oscillator${id}`];
    const table = isMap(oscillator) ? oscillator[`WTOsc${id}`] : undefined;

    return curveTable(readCurve(isMap(table) ? table.flex : undefined, STRAIGHT));
  };

  const scalars = isMap(state.scalars) ? state.scalars : {};

  return {
    layout,
    report,
    patch: {
      racks,
      values,
      modulations: compileModulations(state, layout, report),
      lfos: Array.from({ length: 10 }, (_, id) => ({
        table: curveTable(lfoCurve(state, id)),
        loopFrom: loopPoint(state, id),
      })),
      graphs: [0, 1, 2].map(graphOf),
      noteCurve: curveTable(readCurve(scalars.note, STRAIGHT)),
      velocityCurve: curveTable(readCurve(scalars.velo, STRAIGHT)),
      sounds: [0, 1, 2, 3].map((id) => (isOn(id) ? use(oscillatorFile(state, id)) : undefined)),
      impulses: effects
        .filter(({ name }) => name === "FXConv")
        .map(({ item }) =>
          use(
            fileReference(isMap(item.FXConv) ? item.FXConv : undefined, "impulse") ??
              fileReference(item, "impulse"),
          ),
        ),
      distortionGraphs: effects
        .filter(({ name }) => name === "FXDistortion")
        .map(({ item }) =>
          (Array.isArray(item.flex) ? item.flex : []).map((flex) =>
            curveTable(readCurve(flex, STRAIGHT)),
          ),
        ),
    },
    files: [...files.values()],
  };
}

export const soundId = ({ kind, path }: FileReference) =>
  `${kind === "wavetable" ? "wavetable" : "sample"}:${path}`;

function isCurrentType(state: CborMap, type: string, id: number) {
  if (type === "NoiseOsc" || type === "SubOsc") return true;

  const types = ["WTOsc", "MultiSampleOsc", "SampleOsc", "GranularOsc", "SpectralOsc"];

  return types[readValue(state, "Oscillator", id, "kParamType")] === type;
}

function compileModulations(state: CborMap, layout: Layout, report: Report) {
  const slots = readModSlots(state);
  const places = new Map<number, number>();
  const modulations: Modulation[] = [];
  // modulations of modulations go first, so that the others can use their result
  const sorted = [...slots].sort(
    (a, b) => Number(b.type === "ModSlot") - Number(a.type === "ModSlot"),
  );

  for (const slot of sorted) {
    const isOfSlot = slot.type === "ModSlot" && slot.name === "kParamAmount";
    const target = isOfSlot ? -1 : layout.find(slot.type, slot.id, slot.name);
    const label = `${SOURCE_NAMES.get(slot.source) ?? `Source ${slot.source}`} to ${labelOf(slot.type, slot.id)} ${slot.name.replace(/^kParam/, "")}`;

    if (
      target === undefined ||
      !SOURCE_NAMES.has(slot.source) ||
      (slot.aux && !SOURCE_NAMES.has(slot.aux))
    ) {
      report.modulations.push(label);
      continue;
    }

    places.set(slot.index, modulations.length);
    modulations.push({
      source: slot.source,
      aux: slot.aux,
      target,
      amount: slot.amount / 100,
      isBipolar: slot.isBipolar,
    });
  }

  for (const slot of sorted) {
    const modulation = modulations[places.get(slot.index) ?? -1];

    if (slot.type === "ModSlot" && modulation) modulation.ofModulation = places.get(slot.id);
  }

  return modulations;
}

const PART_NAMES: Record<string, string> = {
  ArpClip: "Serum's arpeggiator patterns",
  MidiClip: "Serum's clips",
};

function reportParts(state: CborMap, report: Report) {
  const found = new Set<string>();

  for (const [key, module] of Object.entries(state)) {
    if (!isMap(module)) continue;

    const type = key.replace(/\d+$/, "");

    const part = PART_NAMES[type];

    if (part && isMap(module.clip) && Object.keys(module.clip).length > 0) found.add(part);

    if (
      type === "PitchQuantizer" &&
      isMap(module.plainParams) &&
      Object.keys(module.plainParams).length > 0
    ) {
      found.add("The pitch quantizer");
    }

    if (type === "LFO" && isMap(module.pathData) && Object.keys(module.pathData).length > 0) {
      const id = Number(key.slice(3));

      if (readValue(state, "LFO", id, "kParamType") === 1)
        found.add("LFOs that follow a drawn path");
    }
  }

  report.parts.push(...found);
}

const OSCILLATOR_NAMES = ["Osc A", "Osc B", "Osc C", "Noise", "Sub"];

export function labelOf(type: string, id: number) {
  if (type === "Oscillator" || /Osc$/.test(type)) return OSCILLATOR_NAMES[id] ?? `Osc ${id + 1}`;
  if (type === "RoutingSlot") return `Routing of ${OSCILLATOR_NAMES[id] ?? `Filter ${id - 4}`}`;
  if (type === "Global") return "Global";
  if (type === "VoiceFilter") return `Filter ${id + 1}`;
  if (type === "wsArp") return "Arp";

  if ((EFFECT_NAMES as string[]).includes(type)) {
    const label = EFFECT_LABELS[type as keyof typeof EFFECT_LABELS];

    return id > 0 ? `${label} ${id + 1}` : label;
  }

  return `${type.replace(/([a-z])([A-Z])/g, "$1 $2")} ${id + 1}`;
}
