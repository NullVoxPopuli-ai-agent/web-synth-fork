import { Arp, type ArpSettings, type Player } from "./arp.ts";
import { ClipPlayer, type ClipSettings } from "./clips.ts";
import { Rack } from "./effects/rack.ts";
import { syncedRate } from "./lfo.ts";
import { newPair, type Pair } from "./pair.ts";
import { effectId, Layout, toKnob } from "./params.ts";
import { toScale } from "./scales.ts";
import { swingBeat } from "./sequence.ts";
import { TAPS, Taps } from "./taps.ts";
import { type Performance, Program, Voice } from "./voice.ts";
import { BLOCK } from "./warp.ts";

import type { EffectContext } from "./effects/effect.ts";
import type { EngineStatus, Patch, Sound, ToEngine } from "./patch.ts";
import type { ClipLane } from "./sequence.ts";

const MAX_VOICES = 32;
/** For the notes that fade out to make room */
const SPARE_VOICES = 8;

const TO_OTHER_BUS = 1;
const TO_DIRECT = 2;

/** Octave -2, in which the keys start clips or choose the arpeggiator, has the notes 0 to 11 */
const LOWEST_OCTAVE = -2;

interface Key {
  note: number;
  velocity: number;
  channel: number;
}

/** Where a key went that is down, so that its end goes to the same place */
type Input =
  | { to: "voices" | "arp" | "both"; note: number }
  | { to: "clip"; note: number }
  | { to: "nothing" };

/** Leaves normal levels alone, and rounds off what the speakers would clip */
export function limit(x: number) {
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
  #taps = new Taps();
  #racks = [new Rack(this.#taps), new Rack(this.#taps), new Rack(this.#taps)];
  #context: EffectContext;
  #performance: Performance;
  #arp: Arp;
  #arpSettings: ArpSettings | undefined;
  #clips: ClipPlayer;
  #clipSettings: ClipSettings | undefined;
  /** By channel and note, as they came in */
  #inputs = new Map<number, Input>();
  /** Beats since the first note after a silence. There is no song, so this is the clock. */
  #beat = 0;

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
      expressions: Array.from({ length: 17 }, () => ({ bend: 0, x: 0, y: 0, z: 0 })),
      macros: new Float32Array(8).fill(-1),
      noteCount: 0,
      freePhases: new Float64Array(10),
      sounds: new Map<string, Sound>(),
      main: newPair(),
      buses: [newPair(), newPair()],
      direct: newPair(),
      taps: this.#taps,
    };
    this.#arp = new Arp({
      press: (note, velocity) => {
        const played = this.#toScale(note);

        this.#press(played, velocity);

        return played;
      },
      release: (note) => this.#release(note, 0.5),
    });

    const forClips: Player = {
      press: (note, velocity) => {
        const played = this.#toScale(note);

        this.#pressArpOrVoice(played, velocity);

        return played;
      },
      release: (note) => {
        this.#arp.release(note);
        this.#release(note, 0.5);
      },
    };

    this.#clips = new ClipPlayer(forClips, this.#moveControl);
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
        this.noteOn(message.note, message.velocity, message.channel);

        break;
      case "note-off":
        this.noteOff(message.note, message.velocity, message.channel);

        break;
      case "expression": {
        const expression = this.#performance.expressions[message.channel];

        if (expression) expression[message.axis] = message.value;

        break;
      }
      case "clip":
        if (!this.#clipSettings) break;
        this.#wake();
        this.#clips.toggle(message.id, this.#songBeat(), this.#clipSettings);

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
      case "taps":
        this.#taps.choose(message.names);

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

    if (isNew) this.stop();
    this.#program = new Program(this.#layout, patch);

    const { ids } = this.#program;

    this.#arpSettings = {
      values: this.#leader.values,
      shared: ids.arp,
      slot: ids.arpSlots[0]!,
      pattern: patch.arpPatterns[0],
      isLatched: false,
      bpm: this.#performance.bpm,
    };
    this.#clipSettings = {
      values: this.#leader.values,
      shared: ids.clipPlayer,
      slots: ids.clips,
      clips: patch.clips,
    };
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

    patch.racks.forEach((names, rack) => {
      const items = names.flatMap((name, slot) => {
        if (!name) return [];

        const id = effectId(rack, slot);
        const settings = layout.module(name, id);
        const impulseId = name === "FXConv" ? patch.impulses[id] : undefined;
        const impulse =
          impulseId === undefined ? undefined : this.#performance.sounds.get(impulseId);

        return {
          id,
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

  /** Where a setting of the whole synth is now, with its modulations */
  valueAt(index: number) {
    return this.#leader.values[index] ?? 0;
  }

  /** A setting of the whole synth */
  #read(name: string) {
    return this.#leader.values[this.#program!.ids.global[name]!]!;
  }

  #isOn(ids: Record<string, number>, name: string) {
    return this.#leader.values[ids[name]!]! > 0.5;
  }

  #toScale(note: number) {
    const { ids, patch } = this.#program!;
    const key = Math.round(this.#leader.values[ids.quantizer.kParamKey!]!);

    return toScale(note, key, patch.scale);
  }

  /** What the arpeggiator needs to know now: the settings of its slot, with their modulations */
  #readArp() {
    const { ids, patch } = this.#program!;
    const settings = this.#arpSettings!;
    const { values } = this.#leader;
    const slot = Math.round(values[ids.arp.kParamActiveClipID!]!);

    settings.values = values;
    settings.slot = ids.arpSlots[slot]!;
    settings.pattern = patch.arpPatterns[slot];
    settings.isLatched = this.#read("kParamNoteLatch") > 0.5;
    settings.bpm = this.#performance.bpm;

    return settings;
  }

  #readClips() {
    const settings = this.#clipSettings!;

    settings.values = this.#leader.values;

    return settings;
  }

  /** In a silence, the next note is the first beat */
  #wake() {
    if (!this.#arp.isActive && !this.#clips.isActive) this.#beat = 0;
  }

  /** The beat, with the swing */
  #songBeat() {
    const swing = this.#read("kParamSwing");

    return swingBeat(this.#beat, swing, 2 ** (1 - Math.round(this.#read("kParamSwingDiv"))));
  }

  /** The keys of one octave are the buttons of the clips, or of the arpeggiator */
  #slotAt(note: number, ids: Record<string, number>) {
    const octave = this.#leader.values[ids.kParamMidiSelectOctave!]!;
    const slot = note - (octave - LOWEST_OCTAVE) * 12;

    return slot >= 0 && slot < 12 ? slot : undefined;
  }

  noteOn(note: number, velocity: number, channel = 0) {
    const program = this.#program;

    if (!program) return;

    this.#wake();
    this.#inputs.set(channel * 128 + note, this.#route(program, note, velocity, channel));
  }

  #route({ ids }: Program, note: number, velocity: number, channel: number): Input {
    const { values } = this.#leader;

    if (this.#isOn(ids.clipPlayer, "kParamEnabled")) {
      const slot = this.#slotAt(note, ids.clipPlayer);
      const clips = this.#readClips();
      const beat = this.#songBeat();

      if (slot !== undefined) {
        this.#clips.launch({ id: slot, beat, velocity, key: note }, clips);

        return { to: "clip", note };
      }

      const id = Math.round(values[ids.clipPlayer.kParamSpanKeyboardClip!]!);
      const spanned = ids.clips[id];

      if (spanned && values[spanned.kParamSpanKeyboardMode!]! > 0.5) {
        this.#clips.launch({ id, beat, velocity, key: note }, clips);

        return { to: "clip", note };
      }
    }

    if (this.#isOn(ids.arp, "kParamEnabled")) {
      const slot = this.#slotAt(note, ids.arp);

      if (slot !== undefined) {
        this.#change(ids.arp.kParamActiveClipID!, slot);
        if (this.#isOn(ids.arpSlots[slot]!, "kParamLaunchRetrig")) this.#arp.restart();

        return { to: "nothing" };
      }
    }

    const played = this.#toScale(note);

    return { to: this.#pressArpOrVoice(played, velocity, channel), note: played };
  }

  #pressArpOrVoice(note: number, velocity: number, channel = 0) {
    const { ids } = this.#program!;
    const { values } = this.#leader;
    const isForArp =
      this.#isOn(ids.arp, "kParamEnabled") &&
      note >= values[ids.arp.kParamKeyZoneMin!]! &&
      note <= values[ids.arp.kParamKeyZoneMax!]!;

    if (!isForArp) {
      this.#press(note, velocity, channel);

      return "voices";
    }

    const settings = this.#readArp();

    this.#arp.press(note, velocity, settings);
    if (!this.#isOn(settings.slot, "kParamThru")) return "arp";
    this.#press(note, velocity, channel);

    return "both";
  }

  noteOff(note: number, velocity = 0.5, channel = 0) {
    const key = channel * 128 + note;
    const input = this.#inputs.get(key);

    if (!this.#program || !input) return;
    this.#inputs.delete(key);

    if (input.to === "nothing") return;

    if (input.to === "clip") {
      this.#clips.release(input.note, this.#readClips());

      return;
    }

    // the scale can put two keys on one note, and that goes on until both are up
    for (const other of this.#inputs.values()) {
      if (other.to === input.to && other.note === input.note) return;
    }

    if (input.to !== "voices") this.#arp.release(input.note);
    if (input.to !== "arp") this.#release(input.note, velocity);
  }

  /** What a clip does to a control, or undefined when it lets go */
  #moveControl = ({ target, id }: ClipLane, value: number | undefined) => {
    const performance = this.#performance;

    switch (target) {
      case "macro":
        performance.macros[id] = value ?? -1;

        break;
      case "mod-wheel":
        if (value !== undefined) performance.modWheel = value;

        break;
      case "bend":
        performance.bend = value === undefined ? 0 : value * 2 - 1;

        break;
      case "pressure":
        performance.pressure = value ?? 0;

        break;
    }
  };

  #press = (note: number, velocity: number, channel = 0) => {
    const program = this.#program!;
    const isMono = this.#read("kParamMonoToggle") > 0.5;
    const isOverlapping = this.#keys.length > 0;
    const glides =
      this.#read("kParamPortamentoTime") > 0 &&
      (isOverlapping || this.#read("kParamPortaAlways") > 0.5);
    const from = glides ? this.#lastNote : undefined;

    this.#keys = [...this.#keys.filter((key) => key.note !== note), { note, velocity, channel }];
    this.#lastNote = note;

    if (!this.#voices.some(({ isActive }) => isActive)) {
      for (const rack of this.#racks) rack.retrigger();
    }

    if (isMono) {
      const current = this.#voices.find(({ isActive, isHeld }) => isActive && isHeld);

      if (current && isOverlapping && this.#read("kParamLegato") > 0.5) {
        current.channel = channel;
        current.glideTo(program, note, velocity);

        return;
      }

      for (const voice of this.#voices) if (voice.isActive) voice.choke();
    } else {
      this.#makeRoom(note);
    }

    this.#start(note, velocity, channel, from);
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

  #start(note: number, velocity: number, channel: number, from?: number) {
    const free = this.#voices.find(({ isActive }) => !isActive);
    const voice =
      free ?? this.#voices.reduce((oldest, v) => (v.startedAt < oldest.startedAt ? v : oldest));

    voice.stop();
    // the last note left its modulations behind
    voice.load(this.#program!);
    voice.startedAt = ++this.#started;
    voice.channel = channel;
    this.#performance.noteCount++;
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
        current.channel = next.channel;
        current.glideTo(this.#program!, next.note, next.velocity);
      } else {
        for (const voice of this.#voices) if (voice.isActive) voice.choke();
        this.#start(next.note, next.velocity, next.channel, note);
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
    const { arp } = this.#program?.ids ?? {};

    this.#arp.sustain(isDown);

    // with the arpeggiator on, the pedal is only for its latch
    if (isDown && arp && this.#isOn(arp, "kParamEnabled")) return;

    this.#isPedalDown = isDown;
    if (isDown) return;
    for (const voice of this.#voices) if (voice.isSustained) voice.release(0.5);
  }

  stop() {
    if (this.#clipSettings) this.#clips.stop(this.#clipSettings);
    this.#arp.stop();
    this.#arp.sustain(false);
    this.#inputs.clear();
    this.#keys = [];
    this.#isPedalDown = false;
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
    this.#taps.clear();

    this.#playSequences(program, seconds);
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

    this.#taps.add(TAPS.output, outL, outR);
    this.#taps.record();
  }

  #playSequences({ ids }: Program, seconds: number) {
    const { bpm } = this.#performance;
    const before = this.#songBeat();

    this.#beat += (seconds * bpm) / 60;

    const beats = Math.max(0, this.#songBeat() - before);

    this.#clips.advance(beats, bpm, this.#readClips());
    if (this.#isOn(ids.arp, "kParamEnabled")) this.#arp.advance(beats, this.#readArp());
    else this.#arp.stop();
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

      this.#taps.add(TAPS.buses[index]!, bus[0], bus[1], volume);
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
      arpPosition: this.#arp.position,
      clipPositions: this.#clips.positions(),
      taps: this.#taps.take(),
    };
  }
}
