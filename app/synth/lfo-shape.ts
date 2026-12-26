import { type Curve, curveTable, readTable, TABLE_SIZE, valueAt } from "./curve.ts";

/** A line that is drawn freely over a square. It gives two values: how far right, and how far up. */
export interface Path {
  xs: number[];
  /** From 0 at the bottom to 1 at the top */
  ys: number[];
  /** One per point, for the line that leaves it: 0.5 is straight */
  bends: number[];
  /** Without this, the last point goes back to the first */
  isOpen: boolean;
}

/** Which part of a point a bus moves */
export const MOVE_X = 0;
export const MOVE_Y = 1;
export const MOVE_BEND = 2;

export interface PointMove {
  bus: number;
  isPath: boolean;
  point: number;
  part: number;
}

export interface LfoShape {
  curve: Curve;
  table: Float32Array;
  /** Where an envelope starts again, or 1 to stay at the end */
  loopFrom: number;
  path?: Path;
  pathX: Float32Array;
  pathY: Float32Array;
  /** Point modulation */
  moves: PointMove[];
}

// a line with the strongest bend reaches this far to its side, compared with its length
const BULGE = 5 / 6;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** Each line takes the same time, however long it is */
function readPath({ xs, ys, bends, isOpen }: Path, at: number, isVertical: boolean) {
  const count = xs.length;
  const lines = isOpen ? count - 1 : count;

  if (lines < 1) return (isVertical ? ys[0] : xs[0]) ?? 0;

  const along = clamp(at) * lines;
  const from = Math.min(lines - 1, Math.floor(along));
  const to = (from + 1) % count;
  const t = along - from;
  const dx = xs[to]! - xs[from]!;
  const dy = ys[to]! - ys[from]!;
  const side = 2 * t * (1 - t) * BULGE * ((bends[from] ?? 0.5) - 0.5) * 2;

  return clamp(isVertical ? ys[from]! + dy * t + dx * side : xs[from]! + dx * t - dy * side);
}

const pathTable = (path: Path | undefined, isVertical: boolean) =>
  Float32Array.from({ length: path ? TABLE_SIZE + 1 : 0 }, (_, i) =>
    readPath(path!, i / TABLE_SIZE, isVertical),
  );

export const makeShape = (
  curve: Curve,
  loopFrom: number,
  path?: Path,
  moves: PointMove[] = [],
): LfoShape => ({
  curve,
  table: curveTable(curve),
  loopFrom,
  path,
  pathX: pathTable(path, false),
  pathY: pathTable(path, true),
  moves,
});

// the points after the buses moved them. All voices share these, because they take turns.
const movedCurve: Curve = { xs: [], ys: [], bends: [] };
const movedPath: Path = { xs: [], ys: [], bends: [], isOpen: false };

function copy(from: number[], to: number[]) {
  to.length = from.length;
  for (let i = 0; i < from.length; i++) to[i] = from[i]!;
}

function move(
  shape: LfoShape,
  buses: ArrayLike<number>,
  isPath: boolean,
  from: Omit<Path, "isOpen">,
  to: Omit<Path, "isOpen">,
) {
  const last = from.xs.length - 1;

  copy(from.xs, to.xs);
  copy(from.ys, to.ys);
  copy(from.bends, to.bends);

  for (const { bus, isPath: isOfPath, point, part } of shape.moves) {
    if (isOfPath !== isPath || point > last) continue;

    // a full bus is half of the graph
    const by = buses[bus]! / 2;

    if (part === MOVE_BEND) {
      if (point < to.bends.length) to.bends[point] = clamp(from.bends[point]! + by);
    } else if (part === MOVE_Y) {
      to.ys[point] = clamp(from.ys[point]! + by);
      // both ends of a normal LFO are one point
      if (!isPath && point === 0 && from.ys[0] === from.ys[last]) to.ys[last] = to.ys[0]!;
      if (!isPath && point === last && from.ys[0] === from.ys[last]) to.ys[0] = to.ys[last]!;
    } else if (isPath) {
      to.xs[point] = clamp(from.xs[point]! + by);
    } else {
      const lowest = point > 0 ? to.xs[point - 1]! : 0;
      const highest = point < last ? to.xs[point + 1]! : 1;

      to.xs[point] = Math.min(highest, Math.max(lowest, from.xs[point]! + by));
    }
  }
}

const hasMoves = ({ moves }: LfoShape, isPath: boolean) => {
  for (const other of moves) if (other.isPath === isPath) return true;

  return false;
};

export function readShape(shape: LfoShape, at: number, buses: ArrayLike<number>) {
  if (!hasMoves(shape, false)) return readTable(shape.table, at);
  move(shape, buses, false, shape.curve, movedCurve);

  return valueAt(movedCurve, at);
}

/** The first output of a drawn path is how far right it is, and the second is how far up */
export function readShapePath(
  shape: LfoShape,
  at: number,
  buses: ArrayLike<number>,
  isVertical: boolean,
) {
  if (!shape.path) return 0;
  if (!hasMoves(shape, true)) return readTable(isVertical ? shape.pathY : shape.pathX, at);
  movedPath.isOpen = shape.path.isOpen;
  move(shape, buses, true, shape.path, movedPath);

  return readPath(movedPath, at, isVertical);
}
