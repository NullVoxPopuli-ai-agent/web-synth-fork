import Component from "@glimmer/component";
import { service } from "@ember/service";

import { makeShape, type Path, readShapePath } from "#synth/lfo-shape.ts";

import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";

const SIZE = 120;
const PADDING = 6;
const INNER = SIZE - PADDING * 2;
const LINE_STEPS = 16;

const toX = (value: number) => PADDING + value * INNER;
const toY = (value: number) => PADDING + (1 - value) * INNER;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/**
 * The path of an LFO that moves freely over a square. How far right it is, is the LFO itself, and
 * how far up is its Y output. A double click adds a point, or removes the one under it.
 */
export class PathEditor extends Component<{ Args: { id: number } }> {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  #grabbed: number | undefined;

  get path() {
    return this.patch.lfoPath(this.args.id);
  }

  #placeOn(path: Path, at: number) {
    const shape = makeShape({ xs: [], ys: [], bends: [] }, 1, path);

    return {
      x: toX(readShapePath(shape, at, [], false)),
      y: toY(readShapePath(shape, at, [], true)),
    };
  }

  get line() {
    const { path } = this;
    const count = (path.xs.length - (path.isOpen ? 1 : 0)) * LINE_STEPS;
    const shape = makeShape({ xs: [], ys: [], bends: [] }, 1, path);
    const places = Array.from({ length: count + 1 }, (_, i) => {
      const x = toX(readShapePath(shape, i / count, [], false));
      const y = toY(readShapePath(shape, i / count, [], true));

      return `${x.toFixed(1)} ${y.toFixed(1)}`;
    });

    return `M ${places.join(" L ")}`;
  }

  get points() {
    const { xs, ys } = this.path;

    return xs.map((x, index) => ({ index, x: toX(x), y: toY(ys[index]!) }));
  }

  get dot() {
    const { voices, lfoPhases } = this.synth.status;

    return voices > 0 ? this.#placeOn(this.path, lfoPhases[this.args.id] ?? 0) : undefined;
  }

  #place(event: MouseEvent) {
    const { left, top, width, height } = (
      event.currentTarget as SVGSVGElement
    ).getBoundingClientRect();
    // the square is in the middle of the drawing
    const scale = Math.min(width, height) / SIZE;
    const x = (event.clientX - left - width / 2) / scale + SIZE / 2;
    const y = (event.clientY - top - height / 2) / scale + SIZE / 2;

    return { x: clamp((x - PADDING) / INNER), y: clamp(1 - (y - PADDING) / INNER) };
  }

  start = (event: PointerEvent) => {
    const { target, currentTarget } = event;

    if (!(target instanceof SVGElement) || !(currentTarget instanceof SVGElement)) return;
    if (target.dataset.point === undefined) return;

    this.#grabbed = Number(target.dataset.point);
    currentTarget.setPointerCapture(event.pointerId);
  };

  move = (event: PointerEvent) => {
    if (this.#grabbed === undefined) return;

    const { path } = this;
    const { x, y } = this.#place(event);

    this.patch.setLfoPath(this.args.id, {
      ...path,
      xs: path.xs.with(this.#grabbed, x),
      ys: path.ys.with(this.#grabbed, y),
    });
  };

  stop = () => (this.#grabbed = undefined);

  addOrRemove = (event: MouseEvent) => {
    const { path } = this;
    const { xs, ys, bends } = path;
    const point = event.target instanceof SVGElement ? event.target.dataset.point : undefined;

    if (point !== undefined) {
      if (xs.length <= 2) return;

      const index = Number(point);

      this.patch.setLfoPath(this.args.id, {
        ...path,
        xs: xs.toSpliced(index, 1),
        ys: ys.toSpliced(index, 1),
        bends: bends.toSpliced(index, 1),
      });

      return;
    }

    const { x, y } = this.#place(event);
    const lines = xs.length - (path.isOpen ? 1 : 0);
    let nearest = 0;
    let least = Infinity;

    // it goes into the line that is the smallest detour
    for (let i = 0; i < lines; i++) {
      const to = (i + 1) % xs.length;
      const far =
        Math.hypot(x - xs[i]!, y - ys[i]!) +
        Math.hypot(x - xs[to]!, y - ys[to]!) -
        Math.hypot(xs[to]! - xs[i]!, ys[to]! - ys[i]!);

      if (far < least) {
        least = far;
        nearest = i;
      }
    }

    this.patch.setLfoPath(this.args.id, {
      ...path,
      xs: xs.toSpliced(nearest + 1, 0, x),
      ys: ys.toSpliced(nearest + 1, 0, y),
      bends: bends.toSpliced(nearest + 1, 0, 0.5),
    });
  };

  <template>
    <svg
      viewBox="0 0 {{SIZE}} {{SIZE}}"
      role="img"
      aria-label="Path of the LFO"
      {{on "pointerdown" this.start}}
      {{on "pointermove" this.move}}
      {{on "pointerup" this.stop}}
      {{on "pointercancel" this.stop}}
      {{on "dblclick" this.addOrRemove}}
    >
      <rect x={{PADDING}} y={{PADDING}} width={{INNER}} height={{INNER}} />
      <path d={{this.line}} />
      {{#if this.dot}}<circle class="dot" cx={{this.dot.x}} cy={{this.dot.y}} r="2.5" />{{/if}}
      {{#each this.points key="index" as |point|}}
        <circle class="point" data-point={{point.index}} cx={{point.x}} cy={{point.y}} r="3" />
      {{/each}}
    </svg>

    <style scoped>
      svg {
        flex: 1;
        width: 100%;
        min-height: 0;
        touch-action: none;
        user-select: none;
        background: #080d1a;
        border: 1px solid var(--app-line);
        border-radius: 0.35rem;
      }

      rect {
        fill: rgb(120 150 210 / 0.05);
        stroke: rgb(120 150 210 / 0.25);
        stroke-width: 0.5;
      }

      path {
        fill: none;
        stroke: var(--app-accent-2);
        stroke-width: 1.2;
        pointer-events: none;
      }

      .dot {
        fill: #fff;
        pointer-events: none;
      }

      .point {
        cursor: grab;
        fill: #0a1020;
        stroke: var(--app-accent-2);
        stroke-width: 1.2;
      }

      .point:hover {
        fill: var(--app-accent-2);
      }
    </style>
  </template>
}
