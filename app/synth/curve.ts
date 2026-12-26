/** A line through points, where each segment can bend. LFOs, envelopes and remap graphs use it. */
export interface Curve {
  /** From 0 to 1, left to right */
  xs: number[];
  /** From 0 at the bottom to 1 at the top */
  ys: number[];
  /** One per segment: 0.5 is straight, more is fast at the start, less is slow at the start */
  bends: number[];
}

const STEEPNESS = 24;

/** The shape of one segment: from 0 to 1, for `t` from 0 to 1 */
export function bend(t: number, amount: number) {
  const k = (amount - 0.5) * STEEPNESS;

  if (Math.abs(k) < 1e-3) return t;

  return (1 - Math.exp(-k * t)) / (1 - Math.exp(-k));
}

export function valueAt({ xs, ys, bends }: Curve, x: number) {
  const last = xs.length - 1;

  if (last < 0) return 0;

  for (let i = 0; i < last; i++) {
    const left = xs[i]!;
    const right = xs[i + 1]!;

    if (x < right && x >= left) {
      const from = ys[i]!;

      return from + (ys[i + 1]! - from) * bend((x - left) / (right - left), bends[i] ?? 0.5);
    }
  }

  return x < xs[0]! ? ys[0]! : ys[last]!;
}

export const TABLE_SIZE = 1024;

/** The curve as a table, with one value more at the end for interpolation */
export function curveTable(curve: Curve) {
  return Float32Array.from({ length: TABLE_SIZE + 1 }, (_, i) => valueAt(curve, i / TABLE_SIZE));
}

export function readTable(table: Float32Array, x: number) {
  const at = Math.min(1, Math.max(0, x)) * TABLE_SIZE;
  const index = Math.min(TABLE_SIZE - 1, Math.floor(at));
  const from = table[index]!;

  return from + (table[index + 1]! - from) * (at - index);
}
