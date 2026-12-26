import { tracked } from "@glimmer/tracking";
import { registerDestructor } from "@ember/destroyable";
import Service, { service } from "@ember/service";

import type SynthService from "./synth.ts";

export type MidiStatus =
  /** Nothing asked for access yet, or the browser is asking the user */
  | "waiting"
  /** This browser has no Web MIDI */
  | "unsupported"
  /** The user, or the browser, said no */
  | "denied"
  | "ready";

const NOTE_OFF = 0x80;
const NOTE_ON = 0x90;
const POLY_PRESSURE = 0xa0;
const CONTROL = 0xb0;
const PRESSURE = 0xd0;
const BEND = 0xe0;

const MOD_WHEEL = 1;
const DATA_ENTRY = 6;
const EXPRESSION_X = 10;
const EXPRESSION_Y = 74;
const PARAMETER_LOW = 100;
const PARAMETER_HIGH = 101;
/** The registered parameter with which a controller says that it uses MPE */
const MPE_ZONE = 6;
const SUSTAIN = 64;
const ALL_SOUND_OFF = 120;
const ALL_NOTES_OFF = 123;

/**
 * With MPE, each note has a channel for itself, so that each finger can bend and press its own note.
 * Some controllers announce it. For the others, two notes at a time on channels of their own do.
 */
class MpeDetector {
  isOn = false;

  /** Which notes are down on each channel */
  #notes = new Map<number, Set<number>>();
  /** Two notes on one channel are something that MPE avoids */
  #isShared = false;
  #parameter = -1;

  noteOn(channel: number, note: number) {
    const notes = this.#notes.get(channel) ?? new Set();

    notes.add(note);
    this.#notes.set(channel, notes);
    if (this.isOn || channel === 1 || channel === 16) return;
    if (notes.size > 1) this.#isShared = true;

    const channels = [...this.#notes].filter(([id, { size }]) => id > 1 && id < 16 && size > 0);

    if (!this.#isShared && channels.length > 1) this.isOn = true;
  }

  noteOff(channel: number, note: number) {
    this.#notes.get(channel)?.delete(note);
  }

  control(channel: number, number: number, value: number) {
    if (number === PARAMETER_HIGH) this.#parameter = value << 7;
    else if (number === PARAMETER_LOW) this.#parameter = (this.#parameter & ~127) | value;
    else if (number === DATA_ENTRY && this.#parameter === MPE_ZONE) {
      // the first channel leads the channels above it, and the last one those below it
      if (channel === 1 || channel === 16) this.isOn = value > 0;
    }
  }

  /** The channel that has a note for itself, or 0 */
  noteChannel(channel: number) {
    return this.isOn && channel > 1 && channel < 16 ? channel : 0;
  }
}

/** The connected MIDI controllers. It listens to all of them, on all channels. */
export default class MidiService extends Service {
  @service declare synth: SynthService;

  @tracked status: MidiStatus = "waiting";
  @tracked deviceNames: readonly string[] = [];
  /** Whether a controller sends every finger on its own channel */
  @tracked isMpe = false;

  #access: MIDIAccess | undefined;
  #connecting: Promise<void> | undefined;
  #detectors = new Map<string, MpeDetector>();

  /** The browser asks the user for permission. After a "no", it can be called again. */
  connect = () => {
    this.#connecting ??= this.#connect().finally(() => (this.#connecting = undefined));

    return this.#connecting;
  };

  async #connect() {
    if (this.#access) return;

    if (!("requestMIDIAccess" in navigator)) {
      this.status = "unsupported";

      return;
    }

    let access: MIDIAccess;

    try {
      access = await navigator.requestMIDIAccess();
    } catch {
      if (!this.isDestroying) this.status = "denied";

      return;
    }

    if (this.isDestroying) return;

    this.#access = access;
    this.status = "ready";
    this.#updateInputs();

    // a controller was plugged in or unplugged
    access.addEventListener("statechange", this.#updateInputs);

    registerDestructor(this, () => {
      access.removeEventListener("statechange", this.#updateInputs);
      for (const input of access.inputs.values()) input.onmidimessage = null;
    });
  }

  #updateInputs = () => {
    const inputs = [...(this.#access?.inputs.values() ?? [])].filter(
      (input) => input.state === "connected",
    );

    for (const input of inputs) {
      const detector = this.#detectors.get(input.id) ?? new MpeDetector();

      this.#detectors.set(input.id, detector);
      input.onmidimessage = (event) => this.#receive(event, detector);
    }

    this.deviceNames = inputs.map((input) => input.name ?? "Unnamed controller");
  };

  #receive({ data }: MIDIMessageEvent, detector: MpeDetector) {
    const [status = 0, first = 0, second = 0] = data ?? [];
    const { synth } = this;
    const kind = status & 0xf0;
    // the low half of the byte
    const midiChannel = (status & 0x0f) + 1;
    const wasMpe = detector.isOn;

    if (kind === NOTE_ON && second > 0) detector.noteOn(midiChannel, first);
    else if (kind === NOTE_ON || kind === NOTE_OFF) detector.noteOff(midiChannel, first);
    else if (kind === CONTROL) detector.control(midiChannel, first, second);

    if (detector.isOn && !wasMpe) {
      this.isMpe = true;
      // until now, one finger moved all notes
      synth.setBend(0);
      synth.send({ type: "pressure", value: 0 });
    }

    const channel = detector.noteChannel(midiChannel);

    switch (kind) {
      case NOTE_ON:
        if (second > 0) synth.press(first, second / 127, channel);
        else synth.release(first, 0.5, channel);

        break;
      case NOTE_OFF:
        synth.release(first, second / 127, channel);

        break;
      case POLY_PRESSURE:
        synth.send({ type: "pressure", value: second / 127, note: first });

        break;
      case PRESSURE:
        if (channel) synth.send({ type: "expression", channel, axis: "z", value: first / 127 });
        else synth.send({ type: "pressure", value: first / 127 });

        break;
      case BEND: {
        const value = ((second << 7) + first - 0x2000) / 0x2000;

        if (channel) synth.send({ type: "expression", channel, axis: "bend", value });
        else synth.setBend(Math.max(-1, Math.min(1, value)));

        break;
      }
      case CONTROL:
        if (first === EXPRESSION_X || first === EXPRESSION_Y) {
          const axis = first === EXPRESSION_X ? "x" : "y";

          synth.send({ type: "expression", channel, axis, value: second / 127 });
        } else if (first === MOD_WHEEL) synth.setModWheel(second / 127);
        else if (first === SUSTAIN) synth.send({ type: "sustain", isDown: second >= 64 });
        else if (first === ALL_SOUND_OFF || first === ALL_NOTES_OFF) synth.stop();

        break;
    }
  }
}

declare module "@ember/service" {
  interface Registry {
    midi: MidiService;
  }
}
