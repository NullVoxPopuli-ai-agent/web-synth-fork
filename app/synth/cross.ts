import { BLOCK } from "./warp.ts";

export const CROSS_MODES = { phase: 0, frequency: 1, ring: 2, sync: 3 };

/** What the other sound sources do to an oscillator. Serum has nothing like it. */
export interface Cross {
  mode: number;
  /** All sources together, each with its own amount. Without any, this is 0 and nothing happens. */
  total: number;
  input: Float32Array;
}

export const newCross = (): Cross => ({ mode: 0, total: 0, input: new Float32Array(BLOCK) });

/** How far a full knob goes, and it is finer near 0 */
export function crossGain(mode: number, amount: number) {
  if (mode === CROSS_MODES.phase) return amount * amount * 2;
  if (mode === CROSS_MODES.frequency) return amount * amount * 12;

  return amount;
}

/** Multiplies the sound with the input */
export function ring({ mode, total, input }: Cross, samples: Float32Array) {
  if (mode !== CROSS_MODES.ring || total === 0) return;

  const dry = Math.max(0, 1 - total);

  for (let i = 0; i < BLOCK; i++) samples[i]! *= dry + input[i]!;
}

/** Finds where a wave starts again, which is where it goes up through 0 */
export class StartFinder {
  /** For each sample: how long ago the wave started, from 0 to 1 sample, or -1 */
  readonly starts = new Float32Array(BLOCK).fill(-1);

  #last = 0;

  find(input: Float32Array) {
    let last = this.#last;

    for (let i = 0; i < BLOCK; i++) {
      const now = input[i]!;

      this.starts[i] = last <= 0 && now > 0 ? now / (now - last) : -1;
      last = now;
    }

    this.#last = last;
  }
}
