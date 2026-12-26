import { DelayLine } from "../delay-line.ts";
import {
  delayBeats,
  dryGain,
  type Effect,
  type EffectContext,
  type Read,
  wetGain,
} from "./effect.ts";

const PING_PONG = 1;
const TAP = 2;

export class Delay implements Effect {
  #lines: DelayLine[];
  #times = [0, 0];
  #low = [0, 0];
  #high = [0, 0];

  constructor(sampleRate: number) {
    // 4 dotted bars at 60 BPM
    this.#lines = [new DelayLine(sampleRate * 24), new DelayLine(sampleRate * 24)];
  }

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate, bpm }: EffectContext,
  ) {
    const mode = Math.round(read("kParamMode"));
    const isSynced = read("kParamBeatSync") > 0.5;
    const isLinked = read("kParamLink") > 0.5;
    const feedback = read("kParamFeedback") / 100;
    const mix = read("kParamWet") / 100;
    const center = read("kParamFreq");
    const width = 2 ** (read("kParamBW") / 2);
    const lowPass = 1 - Math.exp((-2 * Math.PI * Math.min(20000, center * width)) / sampleRate);
    const highPass = 1 - Math.exp((-2 * Math.PI * (center / width)) / sampleRate);

    const targets = ["L", "R"].map((side) => {
      const from = isLinked ? "L" : side;
      const stored = read(`kParamTime${from}`);
      const time = isSynced ? (delayBeats(stored) * 60) / bpm : stored;
      const samples = time * read(`kParamOffset${from}`) * sampleRate;

      return Math.min(this.#lines[0]!.longest, Math.max(1, samples));
    });

    const [a, b] = this.#lines as [DelayLine, DelayLine];

    for (let side = 0; side < 2; side++) {
      if (this.#times[side] === 0) this.#times[side] = targets[side]!;
    }

    for (let i = 0; i < size; i++) {
      // the time glides, so a turn of the knob bends the pitch instead of clicking
      this.#times[0]! += (targets[0]! - this.#times[0]!) * 0.0005;
      this.#times[1]! += (targets[1]! - this.#times[1]!) * 0.0005;

      const echoL = this.#filter(a.read(this.#times[0]!), 0, lowPass, highPass);
      const echoR = this.#filter(b.read(this.#times[1]!), 1, lowPass, highPass);
      const l = left[i]!;
      const r = right[i]!;

      if (mode === PING_PONG) {
        a.write((l + r) * 0.5 + echoR * feedback);
        b.write(echoL);
      } else if (mode === TAP) {
        a.write(l);
        b.write((echoL + r) * 0.5 + echoR * feedback);
      } else {
        a.write(l + echoL * feedback);
        b.write(r + echoR * feedback);
      }

      left[i] = l * dryGain(mix) + echoL * wetGain(mix);
      right[i] = r * dryGain(mix) + echoR * wetGain(mix);
    }
  }

  #filter(x: number, side: number, lowPass: number, highPass: number) {
    this.#low[side]! += (x - this.#low[side]!) * lowPass;
    this.#high[side]! += (this.#low[side]! - this.#high[side]!) * highPass;

    return this.#low[side]! - this.#high[side]!;
  }
}
