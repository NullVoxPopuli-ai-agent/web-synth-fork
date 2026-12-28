import type { Pair } from "./pair.ts";

/** Enough for the longest view and the search before it, also at 192 kHz */
const SIZE = 32768;
/** How far back to look for a place to start, in seconds. A low E has 25 ms per wave. */
const SEARCH = 0.04;
/** Points of the last view to compare with */
const POINTS = 128;

/** The last sound of one place in the engine */
export class Trace {
  readonly left = new Float32Array(SIZE);
  readonly right = new Float32Array(SIZE);

  #seen = new Float32Array(POINTS);

  push([left, right]: Pair) {
    const count = Math.min(SIZE, left.length);

    for (const [samples, more] of [
      [this.left, left],
      [this.right, right],
    ] as const) {
      samples.copyWithin(0, count);
      samples.set(more.subarray(more.length - count), SIZE - count);
    }
  }

  peak(from: number) {
    let peak = 0;

    for (let i = Math.max(0, Math.floor(from)); i < SIZE; i++)
      peak = Math.max(peak, Math.abs(this.left[i]!), Math.abs(this.right[i]!));

    return peak;
  }

  /**
   * Where to start a view of this many samples, so that a steady note stands still.
   *
   * The view starts where the wave goes up through 0. Most sounds do that more than once per wave, so
   * it takes the place where the wave looks most like it did in the last view.
   */
  start(length: number, sampleRate: number) {
    const last = SIZE - Math.ceil(length) - 1;
    const first = Math.max(1, last - Math.round(SEARCH * sampleRate));
    const step = length / POINTS;
    const samples = this.left.some((x) => x !== 0) ? this.left : this.right;
    let start = last;
    let best = -Infinity;

    for (let i = first; i <= last; i++) {
      const before = samples[i - 1]!;
      const after = samples[i]!;

      if (!(before < 0 && after >= 0)) continue;

      let likeness = 0;

      for (let point = 0; point < POINTS; point++)
        likeness += samples[i + Math.floor(point * step)]! * this.#seen[point]!;

      if (likeness <= best) continue;
      best = likeness;
      start = i - 1 + before / (before - after);
    }

    for (let point = 0; point < POINTS; point++)
      this.#seen[point] = samples[Math.ceil(start) + Math.floor(point * step)]!;

    return start;
  }
}
