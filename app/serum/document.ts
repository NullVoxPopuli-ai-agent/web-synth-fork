import {
  EFFECT_NAMES,
  effectId,
  type EffectName,
  initialValue,
  isModuleType,
  MODULES,
  type ModuleType,
  type ParamSpec,
  type Specs,
} from "../synth/params.ts";
import { asText, type CborMap, type CborValue, decodeCbor, encodeCbor, isMap } from "./cbor.ts";
import { SETTING_NUMBERS } from "./setting-numbers.ts";

import type { SerumFile } from "./container.ts";

/** Oscillator settings that sit inside of the oscillator's own module */
const NESTED = new Set<string>([
  "WTOsc",
  "MultiSampleOsc",
  "SampleOsc",
  "GranularOsc",
  "SpectralOsc",
  "NoiseOsc",
  "SubOsc",
]);

export const RACK_COUNT = 3;
export const MOD_SLOT_COUNT = 64;

export const isEffectName = (name: string): name is EffectName =>
  (EFFECT_NAMES as string[]).includes(name);

const childOf = (parent: CborMap, key: string): CborMap | undefined => {
  const child = parent[key];

  return isMap(child) ? child : undefined;
};

const ensureChild = (parent: CborMap, key: string): CborMap =>
  childOf(parent, key) ?? (parent[key] = {});

/** The effects of a rack, as they are in the file */
export function rackItems(state: CborMap, rack: number): CborMap[] {
  const items = childOf(state, `FXRack${rack}`)?.FX;

  return Array.isArray(items) ? items.filter(isMap) : [];
}

export function effectName(item: CborMap): EffectName | undefined {
  const byKey = Object.keys(item).find(isEffectName);

  return byKey ?? EFFECT_NAMES[Number(item.type)];
}

/** Every effect with the number that modulations use for it, which is its place */
export function allEffects(state: CborMap) {
  return Array.from({ length: RACK_COUNT }, (_, rack) =>
    rackItems(state, rack).flatMap((item, slot) => {
      const name = effectName(item);

      return name ? [{ rack, item, name, id: effectId(rack, slot) }] : [];
    }),
  ).flat();
}

export function findModule(state: CborMap, type: ModuleType, id: number): CborMap | undefined {
  if (isEffectName(type)) {
    const effect = allEffects(state).find((other) => other.name === type && other.id === id);

    return effect && childOf(effect.item, type);
  }

  if (NESTED.has(type)) {
    const parent = childOf(state, `Oscillator${id}`);

    return parent && childOf(parent, `${type}${id}`);
  }

  return childOf(state, `${type}${id}`);
}

function ensureModule(state: CborMap, type: ModuleType, id: number): CborMap {
  if (isEffectName(type)) {
    const effect = allEffects(state).find((other) => other.name === type && other.id === id);

    if (!effect) throw new Error(`There is no ${type} ${id}`);

    return ensureChild(effect.item, type);
  }

  if (NESTED.has(type)) {
    return ensureChild(ensureChild(state, `Oscillator${id}`), `${type}${id}`);
  }

  return ensureChild(state, `${type}${id}`);
}

/** From the number or name in the file to our number, or undefined when it means nothing to us */
export function parseValue(spec: ParamSpec, stored: unknown): number | undefined {
  if (typeof stored === "boolean") return stored ? 1 : 0;
  if (typeof stored === "bigint") return Number(stored);

  if (typeof stored === "string") {
    const index = spec.options?.indexOf(stored) ?? -1;

    return index < 0 ? undefined : index;
  }

  return typeof stored === "number" && Number.isFinite(stored) ? stored : undefined;
}

export function readValue(state: CborMap, type: ModuleType, id: number, name: string): number {
  const specs: Specs = MODULES[type];
  const spec = specs[name];
  const module = findModule(state, type, id);
  const stored = module && childOf(module, "plainParams")?.[name];

  return (spec && parseValue(spec, stored)) ?? initialValue(type, id, name);
}

export function writeValue(
  state: CborMap,
  type: ModuleType,
  id: number,
  name: string,
  value: number,
) {
  const specs: Specs = MODULES[type];
  const option = specs[name]?.options?.[Math.round(value)];
  const module = ensureModule(state, type, id);
  const params = ensureChild(module, "plainParams");

  if (value === initialValue(type, id, name)) {
    // Serum leaves out what has its default value
    delete params[name];
    if (Object.keys(params).length === 0) module.plainParams = "default";
  } else {
    // some choices are only known as numbers
    params[name] = option === undefined || /^\d+$/.test(option) ? value : option;
  }
}

/* Modulations */

export interface ModSlot {
  index: number;
  source: number;
  aux: number;
  type: string;
  id: number;
  name: string;
  /** -100 to 100 */
  amount: number;
  isBipolar: boolean;
}

/** Each opened preset adds the ones that it uses */
const settingNumbers = new Map<string, number>(
  Object.entries(SETTING_NUMBERS).flatMap(([type, numbers]) =>
    Object.entries(numbers).map(([name, number]): [string, number] => [`${type}.${name}`, number]),
  ),
);

export function learnSettingNumbers(state: CborMap) {
  for (let i = 0; i < MOD_SLOT_COUNT; i++) {
    const slot = childOf(state, `ModSlot${i}`);
    const number = Number(slot?.destModuleParamID);

    if (typeof slot?.destModuleTypeString !== "string" || !Number.isInteger(number)) continue;
    settingNumbers.set(`${slot.destModuleTypeString}.${asText(slot.destModuleParamName)}`, number);
  }
}

export function readModSlot(state: CborMap, index: number): ModSlot | undefined {
  const slot = childOf(state, `ModSlot${index}`);
  const { source, destModuleTypeString: type, destModuleParamName: name } = slot ?? {};

  if (!Array.isArray(source) || typeof type !== "string" || typeof name !== "string") return;

  const [first, aux] = source.map(Number);

  return {
    index,
    source: first ?? 0,
    aux: aux ?? 0,
    type,
    id: Number(slot?.destModuleID ?? 0),
    name,
    amount: readValue(state, "ModSlot", index, "kParamAmount"),
    isBipolar: readValue(state, "ModSlot", index, "kParamBipolar") > 0.5,
  };
}

export const readModSlots = (state: CborMap) =>
  Array.from({ length: MOD_SLOT_COUNT }, (_, i) => readModSlot(state, i)).filter(
    (slot) => slot !== undefined,
  );

export function writeModSlot(state: CborMap, slot: ModSlot) {
  const module = ensureChild(state, `ModSlot${slot.index}`);
  const number = settingNumbers.get(`${slot.type}.${slot.name}`);

  module.source = [slot.source, slot.aux];
  module.destModuleTypeString = slot.type;
  module.destModuleID = slot.id;
  module.destModuleParamName = slot.name;
  if (number === undefined) delete module.destModuleParamID;
  else module.destModuleParamID = number;
  writeValue(state, "ModSlot", slot.index, "kParamAmount", slot.amount);
  writeValue(state, "ModSlot", slot.index, "kParamBipolar", slot.isBipolar ? 1 : 0);
}

export function clearModSlot(state: CborMap, index: number) {
  state[`ModSlot${index}`] = { plainParams: "default" };
}

export function freeModSlot(state: CborMap) {
  for (let i = 0; i < MOD_SLOT_COUNT; i++) if (!readModSlot(state, i)) return i;

  return undefined;
}

/* Effects */

/** Changes the racks, and keeps every modulation on the effect that it was on */
function changeRacks(state: CborMap, change: () => void) {
  const before = allEffects(state);

  change();

  const after = allEffects(state);

  for (const slot of readModSlots(state)) {
    const old = before.find(({ name, id }) => name === slot.type && id === slot.id);

    if (!old) continue;

    const now = after.find(({ item }) => item === old.item);

    if (!now) clearModSlot(state, slot.index);
    else if (now.id !== slot.id) writeModSlot(state, { ...slot, id: now.id });
  }
}

function rackList(state: CborMap, rack: number) {
  const module = ensureChild(state, `FXRack${rack}`);

  if (!Array.isArray(module.FX)) module.FX = [];
  module.plainParams ??= "default";

  return module.FX;
}

export function addEffect(state: CborMap, rack: number, name: EffectName) {
  changeRacks(state, () => {
    rackList(state, rack).push({
      type: EFFECT_NAMES.indexOf(name),
      kUIParamMixOrGain: 0,
      [name]: { plainParams: "default" },
    });
  });
}

export function removeEffect(state: CborMap, rack: number, item: CborMap) {
  changeRacks(state, () => {
    const list = rackList(state, rack);
    const index = list.indexOf(item);

    if (index >= 0) list.splice(index, 1);
  });
}

export function moveEffect(state: CborMap, rack: number, item: CborMap, by: number) {
  changeRacks(state, () => {
    const list = rackList(state, rack);
    const index = list.indexOf(item);
    const target = index + by;

    if (index < 0 || target < 0 || target >= list.length) return;
    list.splice(index, 1);
    list.splice(target, 0, item);
  });
}

/* Files that a preset uses */

export type FileKind = "wavetable" | "sample" | "noise" | "impulse";

export interface FileReference {
  kind: FileKind;
  /** The path inside of the Serum 2 folder */
  path: string;
  /** For a wavetable that is in the preset itself */
  samples?: Float32Array;
  /** For a wavetable of our own that is not computed yet: its name */
  wave?: string;
  /** For an instrument that is in the preset itself. Its recordings still are in the folder. */
  sfz?: string;
}

const isPathKey = (key: string) => /^relativePath|PathRelative$/.test(key);

/** Presets name their files in keys such as `relativePathToWT` or `samplePathRelative` */
export function fileReference(module: CborMap | undefined, kind: FileKind) {
  const found = Object.entries(module ?? {}).find(
    ([key, value]) => isPathKey(key) && typeof value === "string" && value !== "",
  );

  return found && { kind, path: asText(found[1]) };
}

/** The same samples always get the same name */
function nameOfSamples(samples: Float32Array, label = "") {
  let hash = 0;

  for (const word of new Uint32Array(samples.buffer)) hash = (Math.imul(hash, 31) + word) | 0;

  return `Inside of the preset/${label && `${label} `}${samples.length}-${(hash >>> 0).toString(16)}`;
}

const nameOfText = (text: string) =>
  nameOfSamples(Float32Array.from(text, (letter) => letter.charCodeAt(0)));

/** These are large, and the app asks for them often */
const embeddedTables = new WeakMap<CborValue[], FileReference>();

function embeddedTable(module: CborMap | undefined): FileReference | undefined {
  const data = module?.embeddedWTData;

  if (!Array.isArray(data)) return;

  const known = embeddedTables.get(data);

  if (known) return known;
  if (data.length < 2048) return;

  const samples = Float32Array.from(data, Number);
  const label = fileReference(module, "wavetable")?.path.split("/").at(-1);
  const found: FileReference = {
    kind: "wavetable",
    path: nameOfSamples(samples, label?.replace(/\.wav$/i, "")),
    samples,
  };

  embeddedTables.set(data, found);

  return found;
}

/**
 * Stands in for the samples of one of our own waves, which take up to a second to compute.
 * It is empty, and `fillTables` puts the samples in before the preset goes into a file.
 */
export function laterTable(wave: string): CborValue[] {
  const list: CborValue[] = [];

  embeddedTables.set(list, { kind: "wavetable", path: `Inside of the preset/${wave}`, wave });

  return list;
}

/** The name of the wave that `laterTable` was made for */
export const laterWave = (data: CborValue | undefined) =>
  Array.isArray(data) ? embeddedTables.get(data)?.wave : undefined;

/** All places that can have a wavetable inside, also in the preset that this one morphs to */
export function tablesOf(state: CborMap): CborMap[] {
  const second = morphState(state);
  const own = [0, 1, 2].flatMap((id) => {
    const table = childOf(childOf(state, `Oscillator${id}`) ?? {}, `WTOsc${id}`);

    return table ? [table] : [];
  });

  return second ? [...own, ...tablesOf(second)] : own;
}

export function copyState(state: CborMap): CborMap {
  const decoded = decodeCbor(encodeCbor(state));
  const copy = isMap(decoded) ? decoded : {};
  const tables = tablesOf(copy);

  tablesOf(state).forEach(({ embeddedWTData }, i) => {
    const wave = laterWave(embeddedWTData);
    const table = tables[i];

    if (wave !== undefined && table) table.embeddedWTData = laterTable(wave);
  });

  return copy;
}

/** Puts the samples of our own waves into the preset, in place */
export async function fillTables(state: CborMap, compute: (wave: string) => Promise<Float32Array>) {
  for (const table of tablesOf(state)) {
    const wave = laterWave(table.embeddedWTData);

    if (wave === undefined) continue;

    const samples = await compute(wave);

    table.embeddedWTData = Array.from(samples);
    table.numFrames = samples.length;
  }
}

const SOUND_MODULES = [
  "WTOsc",
  "MultiSampleOsc",
  "SampleOsc",
  "GranularOsc",
  "SpectralOsc",
] as const;

/** The file of oscillator A, B, C (0 to 2) or of the noise (3) */
export function oscillatorFile(state: CborMap, id: number): FileReference | undefined {
  if (id === 3) return fileReference(findModule(state, "NoiseOsc", 3), "noise");

  const type = SOUND_MODULES[readValue(state, "Oscillator", id, "kParamType")] ?? "WTOsc";

  const module = findModule(state, type, id);

  if (type === "WTOsc") return embeddedTable(module) ?? fileReference(module, "wavetable");

  const file = fileReference(module, "sample");
  const sfz = asText(module?.embedded_sfz);

  return sfz ? { kind: "sample", path: file?.path ?? `${nameOfText(sfz)}.sfz`, sfz } : file;
}

export function setOscillatorFile(
  state: CborMap,
  id: number,
  path: string,
  info: { frames: number; channels: number; sampleRate: number },
) {
  const type =
    id === 3
      ? "NoiseOsc"
      : (SOUND_MODULES[readValue(state, "Oscillator", id, "kParamType")] ?? "WTOsc");
  const module = ensureModule(state, type, id);
  const known = Object.keys(module).find(isPathKey);
  const fallback = {
    WTOsc: "relativePathToWT",
    NoiseOsc: "relativePathToNoiseSample",
    MultiSampleOsc: "sfzPathRelative",
    SampleOsc: "samplePathRelative",
    GranularOsc: "samplePathRelative",
    SpectralOsc: "samplePathRelative",
  }[type];

  module.plainParams ??= "default";
  module[known ?? fallback] = path;
  // or else these would win over the new file
  for (const key of ["embeddedWTData", "embedded_sfz", "files"]) delete module[key];
  module.numFrames = info.frames;
  module.numChannels = info.channels;
  module.sampleRate = info.sampleRate;
}

export function setImpulseFile(state: CborMap, id: number, path: string) {
  ensureModule(state, "FXConv", id).relativePathToIR = path;
}

/* The scale */

/** In the file, a 0 is a note of the scale */
export function readScale(state: CborMap) {
  const { scale } = childOf(state, "PitchQuantizer0") ?? {};

  if (!Array.isArray(scale) || scale.length !== 12) return [...Array(12).keys()];

  return [...scale.keys()].filter((note) => Number(scale[note]) === 0);
}

export const readScaleName = (state: CborMap) =>
  asText(childOf(state, "PitchQuantizer0")?.scaleName);

export function writeScale(state: CborMap, name: string, steps: readonly number[]) {
  const module = ensureChild(state, "PitchQuantizer0");

  module.scale = Array.from({ length: 12 }, (_, note) => (steps.includes(note) ? 0 : 2));
  module.scaleName = name;
  // it is the place in Serum's own list, which we do not know
  if (isMap(module.plainParams)) delete module.plainParams.kParamScale;
}

/* Whole presets */

const DEFAULT_TABLE = "S2 Tables/Default Shapes.wav";

export function newPreset(name = "Init"): SerumFile {
  const plain = (): CborMap => ({ plainParams: "default" });
  const state: CborMap = {};
  const many = (type: string, count: number, make: (id: number) => CborMap = plain) => {
    for (let id = 0; id < count; id++) state[`${type}${id}`] = make(id);
  };

  many("Arp", 1, () => ({ activeClip: -1, plainParams: "default" }));
  many("ArpClip", 12, () => ({ clip: {}, plainParams: "default" }));
  many("ClipPlayer", 1);
  many("Env", 4);
  many("FXRack", RACK_COUNT, () => ({ FX: [], displayName: "", plainParams: "default" }));
  many("Global", 1);
  many("LFO", 10, () => ({ curveData: {}, pathData: {}, plainParams: "default" }));
  many("LFOPointModBus", 16);
  many("Macro", 8);
  many("MidiClip", 12, () => ({ clip: {}, plainParams: "default" }));
  many("ModSlot", MOD_SLOT_COUNT);
  many("Oscillator", 5, (id): CborMap => {
    if (id === 3) return { NoiseOsc3: plain(), plainParams: "default" };
    if (id === 4) return { SubOsc4: plain(), plainParams: "default" };

    return {
      [`WTOsc${id}`]: {
        flex: {},
        numChannels: 1,
        numFrames: 9 * 2048,
        plainParams: "default",
        relativePathToWT: DEFAULT_TABLE,
        sampleRate: 44100,
      },
      [`MultiSampleOsc${id}`]: plain(),
      [`SampleOsc${id}`]: plain(),
      [`GranularOsc${id}`]: plain(),
      [`SpectralOsc${id}`]: plain(),
      plainParams: "default",
    };
  });
  many("PitchQuantizer", 1, () => ({
    plainParams: "default",
    scale: [0, 2, 0, 2, 0, 0, 2, 0, 2, 0, 2, 0],
    scaleName: "Major",
  }));
  many("RetriggerState", 1);
  many("RoutingSlot", 7);
  many("VoiceFilter", 2);
  many("VoicePanel", 1, () => ({ displayName: "", plainParams: "default" }));
  state.lfoPointModAssignments = [];
  state.scalars = { note: {}, velo: {} };

  const about = {
    fileType: "SerumPreset",
    presetAuthor: "",
    presetDescription: "",
    presetName: name,
    product: "Serum2",
    productVersion: "2.0.24",
    url: "https://xferrecords.com/",
    vendor: "Xfer Records",
    version: 9,
  };

  return {
    header: { ...about, hash: "", tags: [] },
    state: { ...state, ...about, tags: [] },
  };
}

export const isDefaultTable = (path: string) => /(^|\/)Default Shapes\.wav$/i.test(path);

/** Whether an oscillator that is on plays the default table, or our own noise without a file */
function playsDefaultShape(state: CborMap, id: number) {
  if (id === 3)
    return (
      readValue(state, "NoiseOsc", 3, "kParamNoiseType") !== 0 || !oscillatorFile(state, id)?.path
    );

  if (readValue(state, "Oscillator", id, "kParamType") !== 0) return false;

  const module = findModule(state, "WTOsc", id);
  const inside = module?.embeddedWTData;

  // not with `oscillatorFile`, which reads all samples of a table that is inside of the preset
  if (laterWave(inside) !== undefined || (Array.isArray(inside) && inside.length > 0)) return false;

  const path = fileReference(module, "wavetable")?.path;

  return path === undefined || isDefaultTable(path);
}

/** Whether all oscillators that are on play the default shapes, also after a morph */
export function hasOnlyDefaultShapes(state: CborMap): boolean {
  const second = morphState(state);

  return (
    [0, 1, 2, 3].every(
      (id) =>
        readValue(state, "Oscillator", id, "kParamEnable") <= 0.5 || playsDefaultShape(state, id),
    ) &&
    (second === undefined || hasOnlyDefaultShapes(second))
  );
}

/* What only this app has */

/** The preset that this one morphs into, which is inside of it */
export function morphState(state: CborMap) {
  const morph = childOf(state, "wsMorph0");

  return morph && childOf(morph, "state");
}

/** Takes out what only this app knows, so that Serum gets a file with nothing strange in it */
export function forSerum(value: CborMap): CborMap {
  for (const [key, child] of Object.entries(value)) {
    if (key.startsWith("ws") || (typeof child === "string" && child.startsWith("ws"))) {
      delete value[key];
    } else if (isMap(child)) {
      forSerum(child);
    } else if (Array.isArray(child)) {
      for (const item of child) if (isMap(item)) forSerum(item);
    }
  }

  return value;
}

/** Whether the document has a module that this app can show */
export const isKnownModule = isModuleType;
