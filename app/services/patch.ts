import { cached, tracked } from "@glimmer/tracking";
import Service, { service } from "@ember/service";

import { onSoundThread } from "#files/sound-thread.ts";
import { asText, type CborMap, isMap } from "#serum/cbor.ts";
import {
  compile,
  type Compiled,
  labelOf,
  lfoCurve,
  lfoPath,
  writeCurve,
  writePath,
} from "#serum/compile.ts";
import { type SerumFile, writeSerumFile } from "#serum/container.ts";
import {
  addEffect,
  allEffects,
  clearModSlot,
  copyState,
  fillTables,
  forSerum,
  freeModSlot,
  type ModSlot,
  morphState,
  moveEffect,
  newPreset,
  readModSlots,
  readScaleName,
  readValue,
  removeEffect,
  setImpulseFile,
  setOscillatorFile,
  writeModSlot,
  writeScale,
  writeValue,
} from "#serum/document.ts";
import {
  crossSources,
  type EffectName,
  fromKnob,
  initialValue,
  MODULES,
  type ModuleType,
  type ParamSpec,
  type Specs,
  toKnob,
} from "#synth/params.ts";

import type SynthService from "./synth.ts";
import type { SoundInfo } from "#files/sounds.ts";
import type { Curve } from "#synth/curve.ts";
import type { Path } from "#synth/lfo-shape.ts";
import type { NoteClip } from "#synth/sequence.ts";

/** One setting of the preset, for a knob, a switch or a menu */
export class Setting {
  readonly type: ModuleType;
  readonly id: number;
  readonly name: string;
  readonly spec: ParamSpec;
  /** The number of the setting in the audio engine */
  readonly index: number;

  @tracked value: number;

  #change: (setting: Setting) => void;

  constructor(
    type: ModuleType,
    id: number,
    name: string,
    value: number,
    index: number,
    change: (setting: Setting) => void,
  ) {
    const specs: Specs = MODULES[type];
    const spec = specs[name];

    if (!spec) throw new Error(`No setting ${type} ${name}`);

    this.type = type;
    this.id = id;
    this.name = name;
    this.spec = spec;
    this.index = index;
    this.value = value;
    this.#change = change;
  }

  /** 0 to 1 */
  get position() {
    return toKnob(this.spec, this.value);
  }

  get isOn() {
    return this.value > 0.5;
  }

  get initial() {
    return initialValue(this.type, this.id, this.name);
  }

  set = (value: number) => {
    if (value === this.value) return;
    this.value = value;
    this.#change(this);
  };

  setPosition = (position: number) => this.set(fromKnob(this.spec, position));

  toggle = () => this.set(this.isOn ? 0 : 1);

  reset = () => this.set(this.initial);
}

const moduleOf = (state: CborMap, key: string): CborMap => {
  const module = state[key];

  return isMap(module) ? module : (state[key] = { plainParams: "default" });
};

/** A copy with everything in it that a file needs */
async function completeCopy(state: CborMap) {
  const copy = copyState(state);

  await fillTables(copy, (name) => onSoundThread("samples", { name }));

  return copy;
}

const clearMorphSlots = (state: CborMap) => {
  for (const { type, index } of readModSlots(state))
    if (type === "wsMorph") clearModSlot(state, index);
};

/** These change which sound files the preset needs */
const changesFiles = ({ type, name }: Setting) =>
  type === "Oscillator" && (name === "kParamType" || name === "kParamEnable");

/**
 * The preset that is open.
 *
 * The document from the file is what counts. Changes go into it, so that everything this app
 * does not know stays as it was, and an export has it too.
 */
export default class PatchService extends Service {
  @service declare synth: SynthService;

  @tracked file: SerumFile = newPreset();
  /** Goes up when a part of the preset changed that is not a single setting */
  @tracked revision = 0;
  @tracked isChanged = false;
  /** Of the stored preset, or undefined when it is not stored */
  @tracked storedId: string | undefined;
  @tracked compiled: Compiled = compile(this.file.state);

  #settings = new Map<string, Setting>();

  get name() {
    void this.revision;

    return asText(this.file.header.presetName);
  }

  get author() {
    return asText(this.file.header.presetAuthor);
  }

  open(file: SerumFile, storedId?: string) {
    this.file = file;
    this.storedId = storedId;
    this.isChanged = false;
    this.#settings.clear();
    this.synth.stop();
    this.#compile(true);
    this.synth.modWheel = readValue(file.state, "Global", 0, "kParamModWheel") / 100;
  }

  /** Reads the files again, for example after the user picked their Serum folder */
  reload() {
    this.synth.retryMissing();
    this.#compile(false);
  }

  #compile(isNew: boolean) {
    this.compiled = compile(this.file.state);
    this.revision++;
    void this.synth.play(this.compiled.patch, this.compiled.files, isNew);
  }

  #edit(change: (state: CborMap) => void) {
    change(this.file.state);
    this.isChanged = true;
    this.#compile(false);
  }

  /** With other effects, the settings get other numbers in the engine */
  #editRacks(change: (state: CborMap) => void) {
    this.#settings.clear();
    this.#edit(change);
  }

  setting(type: ModuleType, id: number, name: string): Setting {
    void this.revision;

    const key = `${type}.${id}.${name}`;
    const known = this.#settings.get(key);

    if (known) return known;

    const setting = new Setting(
      type,
      id,
      name,
      readValue(this.file.state, type, id, name),
      this.compiled.layout.at(type, id, name),
      this.#change,
    );

    this.#settings.set(key, setting);

    return setting;
  }

  #change = (setting: Setting) => {
    const { type, id, name, value, index } = setting;

    writeValue(this.file.state, type, id, name, value);
    this.isChanged = true;

    if (changesFiles(setting)) {
      this.#compile(false);
    } else {
      this.compiled.patch.values[index] = value;
      this.synth.send({ type: "value", index, value });
    }
  };

  @cached
  get modSlots(): ModSlot[] {
    void this.revision;

    return readModSlots(this.file.state);
  }

  modulationsOf({ type, id, name }: Pick<ModSlot, "type" | "id" | "name">) {
    return this.modSlots.filter(
      (slot) => slot.type === type && slot.id === id && slot.name === name,
    );
  }

  /** Returns false when all 64 slots are in use */
  addModulation = (source: number, target: Pick<ModSlot, "type" | "id" | "name">, amount = 25) => {
    const index = freeModSlot(this.file.state);

    if (index === undefined) return false;

    this.changeModulation({ ...target, index, source, aux: 0, amount, isBipolar: false });

    return true;
  };

  changeModulation = (slot: ModSlot) => this.#edit((state) => writeModSlot(state, slot));

  removeModulation = (slot: ModSlot) => this.#edit((state) => clearModSlot(state, slot.index));

  get effects() {
    void this.revision;

    return allEffects(this.file.state);
  }

  addEffect = (rack: number, name: EffectName) =>
    this.#editRacks((state) => addEffect(state, rack, name));

  removeEffect = (rack: number, item: CborMap) =>
    this.#editRacks((state) => removeEffect(state, rack, item));

  moveEffect = (rack: number, item: CborMap, by: number) =>
    this.#editRacks((state) => moveEffect(state, rack, item, by));

  lfoCurve(id: number): Curve {
    void this.revision;

    return lfoCurve(this.file.state, id);
  }

  setLfoCurve = (id: number, curve: Curve) =>
    this.#edit((state) => {
      const module = moduleOf(state, `LFO${id}`);
      const old = isMap(module.curveData) ? module.curveData : {};

      module.curveData = { ...old, ...writeCurve(curve) };
    });

  lfoPath(id: number): Path {
    void this.revision;

    return lfoPath(this.file.state, id);
  }

  setLfoPath = (id: number, path: Path) =>
    this.#edit((state) => {
      const module = moduleOf(state, `LFO${id}`);
      const old = isMap(module.pathData) ? module.pathData : {};

      module.pathData = { ...old, ...writePath(path) };
    });

  /** A drawn pattern of the arpeggiator, or a clip */
  clip(type: "ArpClip" | "MidiClip", id: number): NoteClip {
    const { arpPatterns, clips } = this.compiled.patch;

    const clip = (type === "ArpClip" ? arpPatterns : clips)[id];

    if (!clip) throw new Error(`No ${type} ${id}`);

    return clip;
  }

  editClip = (type: "ArpClip" | "MidiClip", id: number, change: (module: CborMap) => void) =>
    this.#edit((state) => change(moduleOf(state, `${type}${id}`)));

  get scaleName() {
    void this.revision;

    return readScaleName(this.file.state);
  }

  setScale = (name: string, steps: readonly number[]) =>
    this.#edit((state) => writeScale(state, name, steps));

  macroName(id: number) {
    void this.revision;

    const macro = this.file.state[`Macro${id}`];

    return isMap(macro) && typeof macro.name === "string" ? macro.name : "";
  }

  setMacroName = (id: number, name: string) =>
    this.#edit((state) => {
      const macro = state[`Macro${id}`];

      if (isMap(macro)) macro.name = name;
      else state[`Macro${id}`] = { name, plainParams: "default" };
    });

  setOscillatorFile = (id: number, path: string, info: SoundInfo) =>
    this.#edit((state) => setOscillatorFile(state, id, path, info));

  setImpulseFile = (id: number, path: string) =>
    this.#edit((state) => setImpulseFile(state, id, path));

  rename(name: string) {
    this.file.header.presetName = name;
    this.file.state.presetName = name;
    this.revision++;
  }

  /** The name of the preset that this one morphs into */
  get morphName() {
    void this.revision;

    const morph = this.file.state.wsMorph0;

    return morphState(this.file.state) && isMap(morph) ? asText(morph.name) || "Untitled" : "";
  }

  setMorph = (other: SerumFile) => {
    const second = copyState(other.state);

    // the settings of the first one stay, so another preset can be tried at the same place
    delete second.wsMorph0;
    clearMorphSlots(second);
    this.#edit((state) => {
      const module = moduleOf(state, "wsMorph0");

      module.name = asText(other.header.presetName);
      module.state = second;
    });
  };

  removeMorph = () =>
    this.#editRacks((state) => {
      delete state.wsMorph0;
      clearMorphSlots(state);
    });

  /** The second preset becomes the one that is open. It sounds the same. */
  swapMorph = () => {
    const first = copyState(this.file.state);
    const morph = first.wsMorph0;
    const second = morphState(first);

    if (!isMap(morph) || !second) return;

    const position = readValue(first, "wsMorph", 0, "wsPosition");
    const slots = readModSlots(first).filter(({ type }) => type === "wsMorph");
    const name = asText(morph.name);

    delete first.wsMorph0;
    clearMorphSlots(first);
    second.wsMorph0 = { name: this.name, plainParams: {}, state: first };
    writeValue(second, "wsMorph", 0, "wsPosition", 100 - position);

    // what moved it one way moves it the other way now
    for (const slot of slots) {
      const index = freeModSlot(second);

      if (index !== undefined) writeModSlot(second, { ...slot, index, amount: -slot.amount });
    }

    const { header } = this.file;

    this.open({
      header: {
        ...header,
        presetName: name,
        presetAuthor: asText(second.presetAuthor),
        tags: Array.isArray(second.tags) ? second.tags.map(String) : [],
      },
      state: second,
    });
    this.isChanged = true;
  };

  /** What the preset uses that Serum does not have. With any of it, there is no export. */
  @cached
  get beyondSerum() {
    const features = [0, 1, 2].flatMap((id) =>
      crossSources(id)
        .filter(
          (name) =>
            this.setting("wsCross", id, name).value > 0 ||
            this.modulationsOf({ type: "wsCross", id, name }).length > 0,
        )
        .map((name) => `${this.setting("wsCross", id, name).spec.label} into Osc ${"ABC"[id]}`),
    );

    if (this.morphName) features.push(`Morph into ${this.morphName}`);

    return features;
  }

  /** What Serum has too, but under a name that is not known here */
  get lostInExport() {
    return [0, 1, 2]
      .filter(
        (id) =>
          this.setting("Oscillator", id, "kParamType").value > 0 &&
          this.setting("Oscillator", id, "kParamLoopMode").value > 0,
      )
      .map((id) => `${labelOf("Oscillator", id)}: loop`);
  }

  async toBytes() {
    const { header, state } = this.file;

    return writeSerumFile({ header: { ...header }, state: await completeCopy(state) });
  }

  /** Without the settings that only this app has */
  async toSerumBytes() {
    const { header, state } = this.file;

    return writeSerumFile({ header: { ...header }, state: forSerum(await completeCopy(state)) });
  }
}
