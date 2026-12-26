import { Arp } from "./arp.ts";
import { Rack } from "./effects/rack.ts";
import { syncedRate } from "./lfo.ts";
import { Layout, toKnob } from "./params.ts";
import { newPair, type Pair, type Performance, Program, Voice } from "./voice.ts";
import { BLOCK } from "./warp.ts";

import type { EffectContext } from "./effects/effect.ts";
import type { EngineStatus, Patch, Sound, ToEngine } from "./patch.ts";

const MAX_VOICES = 32;
/** For the notes that fade out to make room */
const SPARE_VOICES = 8;

const TO_OTHER_BUS = 1;
const TO_DIRECT = 2;

interface Key {
  note: number;
  velocity: number;
}

/** Leaves normal levels alone, and rounds off what the speakers would clip */
function limit(x: number) {
  const size = Math.abs(x);

  if (size < 0.9) return x;

  return Math.sign(x) * (0.9 + 0.1 * Math.tanh((size - 0.9) / 0.1));
}

/** The whole synth: notes go in, sound comes out. It knows nothing about the browser. */
export class Engine {
  readonly sampleRate: number;

  #program: Program | undefined;
  #layoutKey = "";
  #layout: Layout | undefined;
  #voices: Voice[];
  #racks = [new Rack(), new Rack(), new Rack()];
  #context: EffectContext;
  #performance: Performance;
  #arp: Arp;

  /** The keys that are down, oldest first */
  #keys: Key[] = [];
  #isPedalDown = false;
  #lastNote: number | undefined;
  #started = 0;
  /** The effects follow the modulations of the newest note */
  #leader: Voice;

  #output: Pair = newPair();
  #left = 0;
  #peak = 0;

  constructor(sampleRate: number) {
    this.sampleRate = sampleRate;
    this.#voices = Array.from({ length: MAX_VOICES + SPARE_VOICES }, () => new Voice(sampleRate));
    this.#voices.forEach((voice, index) => (voice.index = index % MAX_VOICES));
    this.#leader = this.#voices[0]!;
    this.#context = { sampleRate, bpm: 120 };
    this.#performance = {
      sampleRate,
      bpm: 120,
      bend: 0,
      modWheel: 0,
      pressure: 0,
      notePressure: new Float32Array(128),
      activeVoices: 0,
      freePhases: new Float64Array(10),
      sounds: new Map<string, Sound>(),
      main: newPair(),
      buses: [newPair(), newPair()],
      direct: newPair(),
    };
    this.#arp = new Arp({ press: this.#press, release: (note) => this.#release(note, 0.5) });
  }

  handle(message: ToEngine) {
    switch (message.type) {
      case "patch":
        this.#load(message.patch, message.isNew);

        break;
      case "value":
        this.#change(message.index, message.value);

        break;
      case "sound":
        this.#performance.sounds.set(message.id, message.sound);
        this.#updateRacks();

        break;
      case "forget":
        for (const id of message.ids) this.#performance.sounds.delete(id);

        break;
      case "note-on":
        this.noteOn(message.note, message.velocity);

        break;
      case "note-off":
        this.noteOff(message.note, message.velocity);

        break;
      case "sustain":
        this.#sustain(message.isDown);

        break;
      case "bend":
        this.#performance.bend = message.value;

        break;
      case "mod-wheel":
        this.#performance.modWheel = message.value;

        break;
      case "pressure":
        if (message.note === undefined) this.#performance.pressure = message.value;
        else this.#performance.notePressure[message.note] = message.value;

        break;
      case "tempo":
        this.#context.bpm = message.bpm;
        this.#performance.bpm = message.bpm;

        break;
      case "stop":
        this.stop();

        break;
    }
  }

  #load(patch: Patch, isNew: boolean) {
    const key = JSON.stringify(patch.racks);

    if (!this.#layout || key !== this.#layoutKey) this.#layout = new Layout(patch.racks);
    this.#layoutKey = key;

    if (patch.values.length !== this.#layout.size) throw new Error("The patch does not fit");

    this.#program = new Program(this.#layout, patch);
    for (const voice of this.#voices) voice.load(this.#program);
    if (isNew) this.#performance.modWheel = this.#read("kParamModWheel") / 100;
    this.#updateRacks();
  }

  #change(index: number, value: number) {
    this.#program?.change(index, value);
    for (const voice of this.#voices) voice.values[index] = value;
  }

  #updateRacks() {
    const program = this.#program;

    if (!program) return;

    const { layout, patch } = program;
    const counts = new Map<string, number>();

    patch.racks.forEach((names, rack) => {
      const items = names.map((name) => {
        const id = counts.get(name) ?? 0;
        const settings = layout.module(name, id);
        const impulseId = name === "FXConv" ? patch.impulses[id] : undefined;
        const impulse =
          impulseId === undefined ? undefined : this.#performance.sounds.get(impulseId);

        counts.set(name, id + 1);

        return {
          name,
          read: (setting: string) => this.#leader.values[settings[setting]!]!,
          extras: {
            impulse: impulse?.kind === "sample" ? impulse.sample : undefined,
            graphs: name === "FXDistortion" ? patch.distortionGraphs[id] : undefined,
          },
        };
      });

      this.#racks[rack]?.update(items, this.sampleRate);
    });
  }

  /** A setting of the whole synth */
  #read(name: string) {
    return this.#leader.values[this.#program!.ids.global[name]!]!;
  }

  #readArp(name: string) {
    return this.#leader.values[this.#layout!.at("wsArp", 0, name)]!;
  }

  noteOn(note: number, velocity: number) {
    if (!this.#program) return;

    if (this.#readArp("kParamEnable") > 0.5) {
      this.#arp.press(note, velocity, this.#readArp("hold") > 0.5);
    } else {
      this.#press(note, velocity);
    }
  }

  noteOff(note: number, velocity = 0.5) {
    if (!this.#program) return;
    this.#arp.release(note, this.#readArp("hold") > 0.5);
    this.#release(note, velocity);
  }

  #press = (note: number, velocity: number) => {
    const program = this.#program!;
    const isMono = this.#read("kParamMonoToggle") > 0.5;
    const isOverlapping = this.#keys.length > 0;
    const glides =
      this.#read("kParamPortamentoTime") > 0 &&
      (isOverlapping || this.#read("kParamPortaAlways") > 0.5);
    const from = glides ? this.#lastNote : undefined;

    this.#keys = [...this.#keys.filter((key) => key.note !== note), { note, velocity }];
    this.#lastNote = note;

    if (!this.#voices.some(({ isActive }) => isActive)) {
      for (const rack of this.#racks) rack.retrigger();
    }

    if (isMono) {
      const current = this.#voices.find(({ isActive, isHeld }) => isActive && isHeld);

      if (current && isOverlapping && this.#read("kParamLegato") > 0.5) {
        current.glideTo(program, note, velocity);

        return;
      }

      for (const voice of this.#voices) if (voice.isActive) voice.choke();
    } else {
      this.#makeRoom(note);
    }

    this.#start(note, velocity, from);
  };

  #makeRoom(note: number) {
    const isLimited = this.#read("kParamLimitSameNotePolyphony") > 0.5;
    const sounding = this.#voices.filter(({ isActive }) => isActive);

    for (const voice of sounding) {
      if (voice.note === note && (isLimited || voice.isHeld)) voice.choke();
    }

    const left = sounding.filter((voice) => voice.isHeld || voice.isSustained || voice.level > 0);
    const extra = left.length + 1 - Math.round(this.#read("kParamPolyCount"));

    if (extra <= 0) return;

    // released notes go first, and then the oldest
    left.sort((a, b) => Number(a.isHeld) - Number(b.isHeld) || a.startedAt - b.startedAt);
    for (const voice of left.slice(0, extra)) voice.choke();
  }

  #start(note: number, velocity: number, from?: number) {
    const free = this.#voices.find(({ isActive }) => !isActive);
    const voice =
      free ?? this.#voices.reduce((oldest, v) => (v.startedAt < oldest.startedAt ? v : oldest));

    voice.stop();
    // the last note left its modulations behind
    voice.load(this.#program!);
    voice.startedAt = ++this.#started;
    this.#leader = voice;
    voice.start(this.#program!, this.#performance, note, velocity, from);
  }

  #release(note: number, velocity: number) {
    const wasLast = this.#keys.at(-1)?.note === note;

    this.#keys = this.#keys.filter((key) => key.note !== note);

    const next = this.#keys.at(-1);

    if (this.#read("kParamMonoToggle") > 0.5 && next) {
      if (!wasLast) return;

      // back to the key that is still down
      const current = this.#voices.find(({ isActive, isHeld }) => isActive && isHeld);

      this.#lastNote = next.note;

      if (current && this.#read("kParamLegato") > 0.5) {
        current.glideTo(this.#program!, next.note, next.velocity);
      } else {
        for (const voice of this.#voices) if (voice.isActive) voice.choke();
        this.#start(next.note, next.velocity, note);
      }

      return;
    }

    for (const voice of this.#voices) {
      if (!voice.isActive || !voice.isHeld || voice.note !== note) continue;

      if (this.#isPedalDown) {
        voice.isHeld = false;
        voice.isSustained = true;
      } else {
        voice.release(velocity);
      }
    }
  }

  #sustain(isDown: boolean) {
    this.#isPedalDown = isDown;
    if (isDown) return;
    for (const voice of this.#voices) if (voice.isSustained) voice.release(0.5);
  }

  stop() {
    this.#keys = [];
    this.#isPedalDown = false;
    this.#arp.stop();
    for (const voice of this.#voices) if (voice.isActive) voice.choke();
  }

  process(left: Float32Array, right: Float32Array) {
    let at = 0;

    while (at < left.length) {
      if (this.#left === 0) {
        this.#renderBlock();
        this.#left = BLOCK;
      }

      const count = Math.min(this.#left, left.length - at);
      const from = BLOCK - this.#left;

      left.set(this.#output[0].subarray(from, from + count), at);
      right.set(this.#output[1].subarray(from, from + count), at);
      at += count;
      this.#left -= count;
    }
  }

  #renderBlock() {
    const program = this.#program;
    const performance = this.#performance;
    const [outL, outR] = this.#output;

    if (!program) {
      outL.fill(0);
      outR.fill(0);

      return;
    }

    const { main, buses, direct } = performance;
    const seconds = BLOCK / this.sampleRate;

    for (const pair of [main, ...buses, direct]) for (const samples of pair) samples.fill(0);

    if (this.#readArp("kParamEnable") > 0.5) {
      this.#arp.advance(seconds, performance.bpm, program.layout, this.#leader.values);
    }

    this.#moveFreeLfos(program, seconds);
    performance.activeVoices = 0;
    for (const voice of this.#voices) if (voice.isActive) performance.activeVoices++;
    for (const voice of this.#voices) voice.render(program, performance);
    if (!this.#leader.isActive) this.#leader.idle(program, performance);

    this.#mixBuses();
    this.#racks[0]!.process(main[0], main[1], BLOCK, this.#context);

    // 70% is -9.3 dB
    const master = this.#read("kParamMasterVolume") ** 3;
    const directGain = this.#read("kParamDirectVol");

    for (let i = 0; i < BLOCK; i++) {
      const l = (main[0][i]! + direct[0][i]! * directGain) * master;
      const r = (main[1][i]! + direct[1][i]! * directGain) * master;

      outL[i] = Number.isFinite(l) ? limit(l) : 0;
      outR[i] = Number.isFinite(r) ? limit(r) : 0;
      this.#peak = Math.max(this.#peak, Math.abs(outL[i]!), Math.abs(outR[i]!));
    }
  }

  #mixBuses() {
    const { main, buses, direct } = this.#performance;

    buses.forEach((bus, index) => {
      this.#racks[index + 1]!.process(bus[0], bus[1], BLOCK, this.#context);

      const volume = this.#read(`kParamFXBus${index + 1}Vol`);
      const target = this.#read(`kParamFXBus${index + 1}Dest`);
      // the first bus can feed the second, but not the other way around
      const next =
        target === TO_OTHER_BUS && index === 0 ? buses[1] : target === TO_DIRECT ? direct : main;

      bus.forEach((samples, channel) => {
        const out = next[channel]!;

        for (let i = 0; i < BLOCK; i++) out[i]! += samples[i]! * volume;
      });
    });
  }

  #moveFreeLfos({ ids, patch }: Program, seconds: number) {
    const { freePhases, bpm } = this.#performance;

    ids.lfos.forEach((id, i) => {
      const stored = patch.values[id.kParamRate!]!;
      const isOn = (name: string) => patch.values[id[name]!]! > 0.5;
      const rate = isOn("kParamBeatSync")
        ? syncedRate(stored, bpm, isOn("kParamDotted"), isOn("kParamTriplets"))
        : stored * (isOn("kParamRate10x") ? 10 : 1);

      freePhases[i] = (freePhases[i]! + rate * seconds) % 1;
    });
  }

  status(): EngineStatus {
    const program = this.#program;
    const targets = program?.targets ?? new Int32Array(0);
    const peak = this.#peak;

    this.#peak = 0;

    return {
      voices: this.#performance.activeVoices,
      lfoPhases: Float32Array.from(this.#leader.lfos, ({ phase }) => phase),
      targets: targets.slice(),
      positions: Float32Array.from(targets, (target) =>
        toKnob(program!.layout.specs[target]!, this.#leader.values[target]!),
      ),
      peak,
    };
  }
}
