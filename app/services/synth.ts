import { tracked } from "@glimmer/tracking";
import { registerDestructor } from "@ember/destroyable";
import Service, { service } from "@ember/service";

import { buffersOf } from "#files/buffers.ts";
import {
  computedTable,
  defaultTable,
  embeddedTable,
  type LoadedSound,
  loadInstrument,
  loadSound,
} from "#files/sounds.ts";
import { soundId } from "#serum/compile.ts";
import { type FileReference, isDefaultTable } from "#serum/document.ts";
import processorUrl from "#synth/processor.ts?worker&url";
import { Trace } from "#synth/trace.ts";

import type FilesService from "./files.ts";
import type { EngineStatus, Patch, ToEngine } from "#synth/patch.ts";

export type SoundState = "loading" | "blocked" | "on" | "failed";

const idle: EngineStatus = {
  voices: 0,
  lfoPhases: new Float32Array(10),
  targets: new Int32Array(0),
  positions: new Float32Array(0),
  peak: 0,
  arpPosition: -1,
  clipPositions: new Float32Array(12).fill(-1),
  taps: {},
};

/** The audio engine, which runs on its own thread, and the sound files that it uses */
export default class SynthService extends Service {
  @service declare files: FilesService;

  @tracked state: SoundState = "loading";
  @tracked problem = "";
  @tracked status = idle;
  /** The notes that are down, on the screen or on a controller */
  @tracked held: ReadonlySet<number> = new Set();
  @tracked bend = 0;
  @tracked modWheel = 0;
  @tracked bpm = 120;
  /** The sounds of the current preset, by id */
  @tracked sounds: ReadonlyMap<string, LoadedSound> = new Map();
  @tracked missing: readonly FileReference[] = [];

  /** What the scopes show. It changes with each `status`. */
  readonly traces = new Map<string, Trace>();

  #context: AudioContext | undefined;
  #node: AudioWorkletNode | undefined;
  #waiting: ToEngine[] = [];
  #starting: Promise<void> | undefined;
  /** Ends when another preset opens, so that nothing is computed for one that is gone */
  #loading: AbortController | undefined;
  /** What the engine has, by id. It keeps the sounds of the last preset until all new ones are there. */
  #loaded = new Map<string, LoadedSound>();
  /** The ids of the files that were not found */
  #missing = new Set<string>();

  start() {
    this.#starting ??= this.#start().catch((error: unknown) => {
      if (this.isDestroying) return;
      this.state = "failed";
      this.problem = error instanceof Error ? error.message : String(error);
    });

    return this.#starting;
  }

  async #start() {
    const context = new AudioContext({ latencyHint: "interactive" });

    this.#context = context;
    registerDestructor(this, () => void context.close());

    const update = () => {
      if (!this.isDestroying) this.state = context.state === "running" ? "on" : "blocked";
    };

    await context.audioWorklet.addModule(processorUrl);
    if (this.isDestroying) return;

    const node = new AudioWorkletNode(context, "web-synth", {
      numberOfInputs: 0,
      outputChannelCount: [2],
    });

    node.port.onmessage = ({ data }: MessageEvent<EngineStatus>) => {
      if (this.isDestroying) return;
      for (const [name, sound] of Object.entries(data.taps)) this.traces.get(name)?.push(sound);
      this.status = data;
    };

    node.onprocessorerror = () => {
      this.state = "failed";
      this.problem = "The audio engine stopped. Reload the page to start it again.";
    };

    node.connect(context.destination);
    this.#node = node;
    for (const message of this.#waiting) this.send(message);
    this.#waiting = [];

    context.addEventListener("statechange", update);
    update();

    // browsers only allow sound after a click or a key
    window.addEventListener("pointerdown", this.resume);
    window.addEventListener("keydown", this.resume);
    registerDestructor(this, () => {
      window.removeEventListener("pointerdown", this.resume);
      window.removeEventListener("keydown", this.resume);
    });
  }

  resume = () => {
    if (this.#context?.state === "suspended") void this.#context.resume();
  };

  get latency() {
    const { baseLatency = 0, outputLatency = 0 } = this.#context ?? {};

    return Math.round((baseLatency + outputLatency) * 1000);
  }

  get sampleRate() {
    return this.#context?.sampleRate ?? 48000;
  }

  send(message: ToEngine) {
    if (!this.#node) this.#waiting.push(message);
    else if (message.type === "sound") {
      // a copy for the engine to keep, so that the audio thread does not stop to make its own
      const copy = structuredClone(message);

      this.#node.port.postMessage(copy, buffersOf(copy));
    } else this.#node.port.postMessage(message);
  }

  /** The preset plays at once, and its files follow when they are read */
  async play(patch: Patch, files: FileReference[], isNew: boolean) {
    this.send({ type: "patch", patch, isNew });

    this.#loading?.abort();
    this.#loading = new AbortController();

    const { signal } = this.#loading;

    for (const file of files) {
      const id = soundId(file);

      if (this.#loaded.has(id)) continue;

      const loaded = await this.#load(file, signal);

      if (this.isDestroying || signal.aborted) return;
      if (!loaded) continue;
      this.#loaded.set(id, loaded);
      this.sounds = new Map(this.#loaded);
      this.send({ type: "sound", id, sound: loaded.sound });
    }

    const used = new Set(files.map(soundId));
    const old = [...this.#loaded.keys()].filter((id) => !used.has(id));

    for (const id of old) this.#loaded.delete(id);
    for (const id of this.#missing) if (!used.has(id)) this.#missing.delete(id);
    this.send({ type: "forget", ids: old });
    this.sounds = new Map(this.#loaded);
    this.missing = files.filter((file) => this.#missing.has(soundId(file)));
  }

  async #load(file: FileReference, signal: AbortSignal) {
    this.#missing.delete(soundId(file));

    try {
      if (file.wave) return await computedTable(file.wave, signal);
      if (file.samples) return await embeddedTable(file.samples, signal);

      const findNext = (path: string) => this.files.findNext(file.path, path);

      if (file.sfz) return await loadInstrument(file.sfz, findNext, signal);

      const found = await this.files.find(file.path);

      if (found) return await loadSound(file.kind, file.path, found, findNext, signal);
    } catch (error) {
      if (signal.aborted) return;
      console.warn(`Could not read ${file.path}`, error);
    }

    if (signal.aborted) return;
    if (!isDefaultTable(file.path)) this.#missing.add(soundId(file));
    if (file.kind === "wavetable") return defaultTable();
  }

  /** After new files came in: forgets what was missing, so that it is looked for again */
  retryMissing() {
    for (const id of this.#missing) this.#loaded.delete(id);

    this.#missing.clear();
    this.sounds = new Map(this.#loaded);
  }

  /** `channel` is only there for a note of an MPE controller */
  press = (note: number, velocity = 0.8, channel = 0) => {
    this.resume();
    this.held = new Set([...this.held, note]);
    this.send({ type: "note-on", note, velocity, channel });
  };

  release = (note: number, velocity = 0.5, channel = 0) => {
    this.held = new Set([...this.held].filter((other) => other !== note));
    this.send({ type: "note-off", note, velocity, channel });
  };

  toggleClip = (id: number) => {
    this.resume();
    this.send({ type: "clip", id });
  };

  /** Lets the scopes hear these places in the engine, by their names in `TAPS` */
  listenTo(names: string[]) {
    for (const name of this.traces.keys()) if (!names.includes(name)) this.traces.delete(name);

    for (const name of names) if (!this.traces.has(name)) this.traces.set(name, new Trace());

    this.send({ type: "taps", names });
  }

  setBend = (value: number) => {
    this.bend = value;
    this.send({ type: "bend", value });
  };

  setModWheel = (value: number) => {
    this.modWheel = value;
    this.send({ type: "mod-wheel", value });
  };

  setTempo = (bpm: number) => {
    this.bpm = bpm;
    this.send({ type: "tempo", bpm });
  };

  stop = () => {
    this.held = new Set();
    this.send({ type: "stop" });
  };
}
