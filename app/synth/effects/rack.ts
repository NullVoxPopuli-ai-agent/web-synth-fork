import { Filter, newFilterSettings } from "../filter.ts";
import { TAPS, type Taps } from "../taps.ts";
import { Bode } from "./bode.ts";
import { Delay } from "./delay.ts";
import { Distortion } from "./distortion.ts";
import { Compressor, Crossover, Equalizer, Utility } from "./dynamics.ts";
import {
  type Effect,
  type EffectContext,
  type EffectExtras,
  levelGain,
  type Read,
} from "./effect.ts";
import { Chorus, Flanger, Hyper, Phaser } from "./modulation.ts";
import { Convolution, Reverb } from "./space.ts";

import type { EffectName } from "../params.ts";

const MAX_BLOCK = 128;

class FilterEffect implements Effect {
  #filter: Filter;
  #settings = newFilterSettings();

  constructor(sampleRate: number) {
    this.#filter = new Filter(sampleRate);
  }

  process(left: Float32Array, right: Float32Array, size: number, read: Read) {
    const settings = this.#settings;

    settings.type = Math.round(read("kParamType"));
    settings.cutoff = read("kParamFreq");
    settings.resonance = read("kParamReso") / 100;
    settings.drive = read("kParamDrive") / 100;
    settings.variation = read("kParamVar") / 100;
    settings.mix = read("kParamWet") / 100;
    settings.pan = read("kParamStereo") / 100;
    settings.x = read("kParamX");
    settings.y = read("kParamY");
    settings.isClean = read("kParamPad") > 0.5;
    this.#filter.process(left, right, size, settings);
  }
}

type SplitName = "FXSplit" | "FXSplit3" | "FXSplitMS";

const isSplit = (name: EffectName): name is SplitName => name.startsWith("FXSplit");

function create(name: Exclude<EffectName, SplitName>, sampleRate: number): Effect {
  switch (name) {
    case "FXDistortion":
      return new Distortion();
    case "FXFlanger":
      return new Flanger(sampleRate);
    case "FXPhaser":
      return new Phaser();
    case "FXChorus":
      return new Chorus(sampleRate);
    case "FXDelay":
      return new Delay(sampleRate);
    case "FXComp":
      return new Compressor();
    case "FXReverb":
      return new Reverb(sampleRate);
    case "FXEQ":
      return new Equalizer();
    case "FXFilter":
      return new FilterEffect(sampleRate);
    case "FXHyperD":
      return new Hyper(sampleRate);
    case "FXBode":
      return new Bode(sampleRate);
    case "FXConv":
      return new Convolution(sampleRate);
    case "FXUtils":
      return new Utility();
  }
}

export interface RackItem {
  /** The number of the effect, as in its settings */
  id: number;
  name: EffectName;
  read: Read;
  extras: EffectExtras;
}

interface Slot extends RackItem {
  tap: string;
  effect?: Effect;
  splits: Crossover[];
  /** Left and right, for each part of a split */
  parts: [Float32Array, Float32Array][];
}

/**
 * The effects of the main output or of a bus, from top to bottom.
 *
 * A split says how many of the effects after it work on each of its parts.
 * After those, the parts come together again.
 */
export class Rack {
  #slots: Slot[] = [];
  #taps: Taps;

  constructor(taps: Taps) {
    this.#taps = taps;
  }

  update(items: RackItem[], sampleRate: number) {
    const old = this.#slots;

    this.#slots = items.map((item, index) => {
      const before = old[index];
      const tap = TAPS.effect(item.id);

      // an effect keeps its echoes when only its settings change
      if (before?.name === item.name) return { ...before, ...item, tap };

      const { name } = item;

      if (!isSplit(name))
        return { ...item, tap, effect: create(name, sampleRate), splits: [], parts: [] };

      return {
        ...item,
        tap,
        splits: Array.from({ length: 4 }, () => new Crossover()),
        parts: Array.from({ length: name === "FXSplit3" ? 3 : 2 }, () => [
          new Float32Array(MAX_BLOCK),
          new Float32Array(MAX_BLOCK),
        ]),
      };
    });
  }

  retrigger() {
    for (const { name, effect, read } of this.#slots) {
      if (name === "FXHyperD" || name === "FXBode") {
        if (read("kParamRetrig") > 0.5) effect?.retrigger?.();
      }
    }
  }

  process(left: Float32Array, right: Float32Array, size: number, context: EffectContext) {
    this.#run(0, this.#slots.length, left, right, size, context);
  }

  #run(
    from: number,
    to: number,
    left: Float32Array,
    right: Float32Array,
    size: number,
    context: EffectContext,
  ) {
    let index = from;

    while (index < to) {
      const slot = this.#slots[index++]!;

      if (!slot.effect) {
        index = this.#split(slot, index, to, left, right, size, context);
        this.#taps.add(slot.tap, left, right);
        continue;
      }

      if (slot.read("kParamEnable") < 0.5) {
        // the sound goes past it
        this.#taps.add(slot.tap, left, right);
        continue;
      }

      slot.effect.process(left, right, size, slot.read, context, slot.extras);

      const gain = levelGain(slot.read("kParamLevelOut"));

      if (gain !== 1) {
        for (let i = 0; i < size; i++) {
          left[i]! *= gain;
          right[i]! *= gain;
        }
      }

      this.#taps.add(slot.tap, left, right);
    }
  }

  #split(
    { name, read, splits, parts }: Slot,
    from: number,
    to: number,
    left: Float32Array,
    right: Float32Array,
    size: number,
    context: EffectContext,
  ) {
    const isOff = read("kParamEnable") < 0.5;

    if (isOff) return from;

    const { sampleRate } = context;
    const [first, second, third] = parts;

    if (name === "FXSplitMS") {
      for (let i = 0; i < size; i++) {
        const mid = (left[i]! + right[i]!) / 2;
        const side = (left[i]! - right[i]!) / 2;

        first![0][i] = mid;
        first![1][i] = mid;
        second![0][i] = side;
        second![1][i] = -side;
      }
    } else {
      [left, right].forEach((samples, channel) => {
        const top = (third ?? second)![channel]!;

        top.set(samples.subarray(0, size));
        splits[channel]!.split(top, first![channel]!, size, read("kParamFreq"), sampleRate);

        if (third) {
          const upper = Math.max(read("kParamFreq"), read("kParamFreq2"));

          splits[channel + 2]!.split(top, second![channel]!, size, upper, sampleRate);
        }
      });
    }

    let index = from;

    left.fill(0, 0, size);
    right.fill(0, 0, size);

    parts.forEach(([l, r], part) => {
      const end = Math.min(to, index + Math.round(read(`kParamModuleCount${part + 1}`)));

      this.#run(index, end, l, r, size, context);
      index = end;

      for (let i = 0; i < size; i++) {
        left[i]! += l[i]!;
        right[i]! += r[i]!;
      }
    });

    return index;
  }
}
