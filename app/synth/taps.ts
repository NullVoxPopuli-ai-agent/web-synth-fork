import { newPair, type Pair } from "./pair.ts";
import { BLOCK } from "./warp.ts";

/** Samples to keep when nobody takes them */
const CAPACITY = 4096;

/** The names of the places in the engine that a scope can listen to */
export const TAPS = {
  /** Oscillator A, B and C, the noise and the sub, in the order of the engine */
  sources: ["source0", "source1", "source2", "source3", "source4"],
  filters: ["filter0", "filter1"],
  buses: ["bus0", "bus1"],
  output: "output",
  effect: (id: number) => `effect${id}`,
} as const;

interface Tap {
  /** What came out in this block, from all voices */
  block: Pair;
  record: Pair;
}

/**
 * Copies the sound at chosen places in the engine, for the scopes.
 * With no place chosen, it costs next to nothing.
 */
export class Taps {
  #taps = new Map<string, Tap>();
  #size = 0;

  /** The places that stay keep what they have */
  choose(names: readonly string[]) {
    const old = this.#taps;

    // all records have the same length, so a new one starts with a silence
    this.#taps = new Map(
      names.map((name) => [
        name,
        old.get(name) ?? {
          block: newPair(),
          record: [new Float32Array(CAPACITY), new Float32Array(CAPACITY)],
        },
      ]),
    );
  }

  /** Goes before each block */
  clear() {
    for (const { block } of this.#taps.values()) for (const samples of block) samples.fill(0);
  }

  /** Voices add up, so this adds to what is there */
  add(name: string, left: Float32Array, right: Float32Array, gain = 1) {
    const tap = this.#taps.get(name);

    if (!tap) return;

    const [outL, outR] = tap.block;

    for (let i = 0; i < BLOCK; i++) {
      outL[i]! += left[i]! * gain;
      outR[i]! += right[i]! * gain;
    }
  }

  /** Goes after each block */
  record() {
    if (this.#taps.size === 0) return;

    if (this.#size + BLOCK > CAPACITY) {
      for (const { record } of this.#taps.values())
        for (const samples of record) samples.copyWithin(0, BLOCK);
      this.#size -= BLOCK;
    }

    for (const { block, record } of this.#taps.values()) {
      record[0].set(block[0], this.#size);
      record[1].set(block[1], this.#size);
    }

    this.#size += BLOCK;
  }

  /** What was recorded since the last time */
  take() {
    const taken: Record<string, Pair> = {};

    for (const [name, { record }] of this.#taps)
      taken[name] = [record[0].slice(0, this.#size), record[1].slice(0, this.#size)];

    this.#size = 0;

    return taken;
  }
}
