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
const SUSTAIN = 64;
const ALL_SOUND_OFF = 120;
const ALL_NOTES_OFF = 123;

/** The connected MIDI controllers. It listens to all of them, on all channels. */
export default class MidiService extends Service {
  @service declare synth: SynthService;

  @tracked status: MidiStatus = "waiting";
  @tracked deviceNames: readonly string[] = [];

  #access: MIDIAccess | undefined;
  #connecting: Promise<void> | undefined;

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

    for (const input of inputs) input.onmidimessage = this.#receive;

    this.deviceNames = inputs.map((input) => input.name ?? "Unnamed controller");
  };

  #receive = ({ data }: MIDIMessageEvent) => {
    const [status = 0, first = 0, second = 0] = data ?? [];
    const { synth } = this;

    // the low half of the byte is the channel
    switch (status & 0xf0) {
      case NOTE_ON:
        if (second > 0) synth.press(first, second / 127);
        else synth.release(first);

        break;
      case NOTE_OFF:
        synth.release(first, second / 127);

        break;
      case POLY_PRESSURE:
        synth.send({ type: "pressure", value: second / 127, note: first });

        break;
      case PRESSURE:
        synth.send({ type: "pressure", value: first / 127 });

        break;
      case BEND: {
        const value = ((second << 7) + first - 0x2000) / 0x2000;

        synth.setBend(Math.max(-1, Math.min(1, value)));

        break;
      }
      case CONTROL:
        if (first === MOD_WHEEL) synth.setModWheel(second / 127);
        else if (first === SUSTAIN) synth.send({ type: "sustain", isDown: second >= 64 });
        else if (first === ALL_SOUND_OFF || first === ALL_NOTES_OFF) synth.stop();

        break;
    }
  };
}

declare module "@ember/service" {
  interface Registry {
    midi: MidiService;
  }
}
