import { tracked } from "@glimmer/tracking";
import { registerDestructor } from "@ember/destroyable";
import Service, { service } from "@ember/service";

import {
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
  #loading = 0;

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
    for (const message of this.#waiting) node.port.postMessage(message);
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
    if (this.#node) this.#node.port.postMessage(message);
    else this.#waiting.push(message);
  }

  /** The preset plays at once, and its files follow when they are read */
  async play(patch: Patch, files: FileReference[], isNew: boolean) {
    this.send({ type: "patch", patch, isNew });

    const turn = ++this.#loading;
    const old = this.sounds;
    const sounds = new Map<string, LoadedSound>();
    const missing: FileReference[] = [];

    for (const file of files) {
      const id = soundId(file);
      const known = old.get(id);
      const loaded = known ?? (await this.#load(file, missing));

      if (this.isDestroying || turn !== this.#loading) return;
      if (!loaded) continue;
      sounds.set(id, loaded);
      if (!known) this.send({ type: "sound", id, sound: loaded.sound });
      else if (this.missing.some((other) => soundId(other) === id)) missing.push(file);
    }

    this.send({ type: "forget", ids: [...old.keys()].filter((id) => !sounds.has(id)) });
    this.sounds = sounds;
    this.missing = missing;
  }

  async #load(file: FileReference, missing: FileReference[]) {
    try {
      if (file.samples) return embeddedTable(file.samples);

      if (file.sfz) {
        return await loadInstrument(file.sfz, (path) => this.files.findNext(file.path, path));
      }

      const found = await this.files.find(file.path);

      if (found) {
        return await loadSound(file.kind, file.path, found, (path) =>
          this.files.findNext(file.path, path),
        );
      }
    } catch (error) {
      console.warn(`Could not read ${file.path}`, error);
    }

    if (!isDefaultTable(file.path)) missing.push(file);
    if (file.kind === "wavetable") return defaultTable();
  }

  /** After new files came in: forgets what was missing, so that it is looked for again */
  retryMissing() {
    const ids = new Set(this.missing.map(soundId));

    this.sounds = new Map([...this.sounds].filter(([id]) => !ids.has(id)));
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
