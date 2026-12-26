import type { Curve } from "#synth/curve.ts";

const line = (xs: number[], ys: number[], bend = 0.5): Curve => ({
  xs,
  ys,
  bends: xs.slice(1).map(() => bend),
});

/** Values that jump, one per step */
function steps(values: number[]): Curve {
  const xs: number[] = [];
  const ys: number[] = [];

  values.forEach((value, i) => {
    xs.push(i / values.length, (i + 1) / values.length);
    ys.push(value, value);
  });

  return line(xs, ys);
}

export const LFO_SHAPES: [name: string, curve: Curve][] = [
  ["Triangle", line([0, 0.5, 1], [0, 1, 0])],
  ["Saw down", line([0, 1], [1, 0])],
  ["Saw up", line([0, 1], [0, 1])],
  ["Square", steps([1, 0])],
  ["Pluck", line([0, 1], [1, 0], 0.7)],
  ["Swell", line([0, 1], [0, 1], 0.35)],
  ["Stairs", steps([1, 0.75, 0.5, 0.25])],
  ["Gate", steps([1, 0, 1, 1, 0, 1, 0, 1])],
];
