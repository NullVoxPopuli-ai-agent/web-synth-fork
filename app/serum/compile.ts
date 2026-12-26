import { type Curve, curveTable } from "../synth/curve.ts";
import { makeShape, type Path, type PointMove } from "../synth/lfo-shape.ts";
import {
  EFFECT_LABELS,
  EFFECT_NAMES,
  isModuleType,
  Layout,
  MODULES,
  type ModuleType,
} from "../synth/params.ts";
import { type Modulation, type Patch, SOURCE_NAMES } from "../synth/patch.ts";
import { scaleMoves } from "../synth/scales.ts";
import { isUnknownWarp } from "../synth/warp.ts";
import { type CborMap, type CborValue, isMap } from "./cbor.ts";
import { hasNoteCurves, readClip } from "./clips.ts";
import {
  allEffects,
  effectName,
  type FileReference,
  fileReference,
  isEffectName,
  morphState,
  oscillatorFile,
  parseValue,
  RACK_COUNT,
  rackItems,
  readModSlots,
  readScale,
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

/** The app's own, for a preset that never had one: once around */
const DEFAULT_PATH: Path = {
  xs: [0.5, 1, 0.5, 0],
  ys: [1, 0.5, 0, 0.5],
  bends: [0.75, 0.75, 0.75, 0.75],
  isOpen: false,
};

/** Other than in a curve, 0 is the bottom here */
export function lfoPath(state: CborMap, id: number): Path {
  const lfo = state[`LFO${id}`];
  const data = isMap(lfo) && isMap(lfo.pathData) ? lfo.pathData : {};
  const xs = numbers(data.xVals);
  const ys = numbers(data.yVals);
  const count = Math.min(Number(data.numPoints) || xs.length, xs.length, ys.length);

  if (count < 2) return DEFAULT_PATH;

  return {
    xs: xs.slice(0, count),
    ys: ys.slice(0, count),
    bends: Array.from({ length: count }, (_, i) => numbers(data.curveVals)[i] ?? 0.5),
    isOpen: Boolean(data.isOpen),
  };
}

export const writePath = ({ xs, ys, bends, isOpen }: Path): CborMap => ({
  curveVals: [...bends],
  isOpen,
  numPoints: xs.length,
  xVals: [...xs],
  yVals: [...ys],
});

/** Which points of which LFO a bus moves */
function pointMoves(state: CborMap): { lfo: number; move: PointMove }[] {
  const all = state.lfoPointModAssignments;

  return (Array.isArray(all) ? all : []).filter(isMap).map((item) => ({
    lfo: Number(item.lfoID ?? 0),
    move: {
      bus: Math.min(15, Math.max(0, Number(item.busID ?? 0))),
      isPath: Number(item.lfoType ?? 0) === 1,
      point: Number(item.pointID ?? 0),
      part: Number(item.target ?? 0),
    },
  }));
}

const loopPoint = (state: CborMap, id: number) => {
  const lfo = state[`LFO${id}`];
  const data = isMap(lfo) && isMap(lfo.curveData) ? lfo.curveData : {};
  const point = data.loopbackPointNum;

  return point === undefined ? 1 : (numbers(data.xVals)[Number(point)] ?? 1);
};

/** What the synth plays, made from what the preset file says */
export function compile(state: CborMap, isSecond = false): Compiled {
  const racks = Array.from({ length: RACK_COUNT }, (_, rack) =>
    rackItems(state, rack).map(effectName),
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

  const twelve = Array.from({ length: 12 }, (_, id) => id);
  const moves = pointMoves(state);
  const scalars = isMap(state.scalars) ? state.scalars : {};
  const second = isSecond ? undefined : morphState(state);
  const morph = second && compile(second, true);

  for (const file of morph?.files ?? []) use(file);

  return {
    layout,
    report,
    patch: {
      racks,
      values,
      modulations: compileModulations(state, layout, report),
      lfos: Array.from({ length: 10 }, (_, id) =>
        makeShape(
          lfoCurve(state, id),
          loopPoint(state, id),
          lfoPath(state, id),
          moves.filter(({ lfo }) => lfo === id).map(({ move }) => move),
        ),
      ),
      graphs: [0, 1, 2].map(graphOf),
      noteCurve: curveTable(readCurve(scalars.note, STRAIGHT)),
      velocityCurve: curveTable(readCurve(scalars.velo, STRAIGHT)),
      sounds: [0, 1, 2, 3].map((id) => (isOn(id) ? use(oscillatorFile(state, id)) : undefined)),
      impulses: Object.fromEntries(
        effects
          .filter(({ name }) => name === "FXConv")
          .map(({ item, id }) => [
            id,
            use(
              fileReference(isMap(item.FXConv) ? item.FXConv : undefined, "impulse") ??
                fileReference(item, "impulse"),
            ),
          ]),
      ),
      distortionGraphs: Object.fromEntries(
        effects
          .filter(({ name }) => name === "FXDistortion")
          .map(({ item, id }) => [
            id,
            (Array.isArray(item.flex) ? item.flex : []).map((flex) =>
              curveTable(readCurve(flex, STRAIGHT)),
            ),
          ]),
      ),
      arpPatterns: twelve.map((id) => readClip(state[`ArpClip${id}`])),
      clips: twelve.map((id) => readClip(state[`MidiClip${id}`])),
      scale: scaleMoves(readScale(state)),
      mpeBendRange: Number(state.mpePitchBendRange ?? 48) || 48,
      ...(morph && { morph: morph.patch }),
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

    // a full bus is only half of its knob here, because that also goes the other way
    const scale = slot.type === "LFOPointModBus" ? 0.5 : 1;
    const output = readValue(state, "ModSlot", slot.index, "kParamOut") / 100;

    if (readValue(state, "ModSlot", slot.index, "kParamBypass") > 0.5) continue;

    places.set(slot.index, modulations.length);
    modulations.push({
      source: slot.source,
      aux: slot.aux,
      target,
      amount: (slot.amount / 100) * scale * output,
      isBipolar: slot.isBipolar,
    });
  }

  for (const slot of sorted) {
    const modulation = modulations[places.get(slot.index) ?? -1];

    if (slot.type === "ModSlot" && modulation) modulation.ofModulation = places.get(slot.id);
  }

  return modulations;
}

function reportParts(state: CborMap, report: Report) {
  const isUsed = Array.from({ length: 12 }, (_, id) => state[`MidiClip${id}`]).some(hasNoteCurves);

  if (isUsed) report.parts.push("Bends and fades of single notes inside of clips");
  if (state.mpeEnabled === true && Number(state.mpeConfig ?? 0) !== 0)
    report.parts.push("The fingers of an MPE controller as macros");
}

const OSCILLATOR_NAMES = ["Osc A", "Osc B", "Osc C", "Noise", "Sub"];

export function labelOf(type: string, id: number) {
  if (type === "Oscillator" || /Osc$/.test(type)) return OSCILLATOR_NAMES[id] ?? `Osc ${id + 1}`;
  if (type === "RoutingSlot") return `Routing of ${OSCILLATOR_NAMES[id] ?? `Filter ${id - 4}`}`;
  if (type === "Global") return "Global";
  if (type === "VoiceFilter") return `Filter ${id + 1}`;
  if (type === "Arp") return "Arp";
  if (type === "ArpClip") return `Arp ${id + 1}`;
  if (type === "ClipPlayer") return "Clips";
  if (type === "MidiClip") return `Clip ${id + 1}`;
  if (type === "PitchQuantizer") return "Scale";
  if (type === "wsCross") return `Into ${OSCILLATOR_NAMES[id]}`;
  if (type === "wsMorph") return "Morph";
  if (type === "VoicePanel") return "Voice panel";
  if (type === "LFOPointModBus") return `LFO point bus ${id + 1}`;

  if ((EFFECT_NAMES as string[]).includes(type)) {
    const label = EFFECT_LABELS[type as keyof typeof EFFECT_LABELS];

    // the number is the place, which is what Serum's own matrix uses
    return `${["", "Bus 1 ", "Bus 2 "][Math.floor(id / 100)] ?? ""}${label} ${(id % 100) + 1}`;
  }

  return `${type.replace(/([a-z])([A-Z])/g, "$1 $2")} ${id + 1}`;
}
