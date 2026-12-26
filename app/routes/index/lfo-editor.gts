import Component from "@glimmer/component";
import { service } from "@ember/service";

import { type Curve, valueAt } from "#synth/curve.ts";

import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";

const WIDTH = 400;
const HEIGHT = 120;
const PADDING = 6;
const INNER = HEIGHT - PADDING * 2;

const toY = (value: number) => PADDING + (1 - value) * INNER;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

type Grab = { kind: "point"; index: number } | { kind: "bend"; index: number; y: number };

/**
 * Drag the points, and drag the small dots between them to bend a line.
 * A double click adds a point, or removes the one under it. Alt turns the grid off.
 */
export class LfoEditor extends Component<{ Args: { id: number } }> {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  #grab: Grab | undefined;

  get curve() {
    return this.patch.lfoCurve(this.args.id);
  }

  get columns() {
    return this.patch.setting("LFO", this.args.id, "kParamGridX").value;
  }

  get rows() {
    return this.patch.setting("LFO", this.args.id, "kParamGridY").value;
  }

  get gridPath() {
    const { columns, rows } = this;
    const vertical = Array.from(
      { length: columns - 1 },
      (_, i) => `M ${((i + 1) * WIDTH) / columns} 0 V ${HEIGHT}`,
    );
    const horizontal = Array.from(
      { length: rows + 1 },
      (_, i) => `M 0 ${toY(i / rows)} H ${WIDTH}`,
    );

    return [...vertical, ...horizontal].join(" ");
  }

  get path() {
    const { curve } = this;
    const { xs, ys } = curve;
    const parts = [`M ${xs[0]! * WIDTH} ${toY(ys[0]!)}`];

    for (let i = 0; i < xs.length - 1; i++) {
      const from = xs[i]!;
      const to = xs[i + 1]!;

      for (let step = 1; step < 20; step++) {
        const x = from + ((to - from) * step) / 20;

        if (to > from)
          parts.push(`L ${(x * WIDTH).toFixed(1)} ${toY(valueAt(curve, x)).toFixed(1)}`);
      }

      parts.push(`L ${(to * WIDTH).toFixed(1)} ${toY(ys[i + 1]!).toFixed(1)}`);
    }

    return parts.join(" ");
  }

  get area() {
    return `${this.path} L ${WIDTH} ${HEIGHT} L 0 ${HEIGHT} Z`;
  }

  get points() {
    const { xs, ys } = this.curve;

    return xs.map((x, index) => ({ index, x: x * WIDTH, y: toY(ys[index]!) }));
  }

  /** The dots that bend a line. A line that goes straight up or stays level has none. */
  get handles() {
    const { curve } = this;
    const { xs, ys } = curve;

    return xs.slice(0, -1).flatMap((from, index) => {
      const to = xs[index + 1]!;

      if (to - from < 0.02 || Math.abs(ys[index + 1]! - ys[index]!) < 0.02) return [];

      const x = (from + to) / 2;

      return [{ index, x: x * WIDTH, y: toY(valueAt(curve, x)) }];
    });
  }

  get playhead() {
    const { voices, lfoPhases } = this.synth.status;

    return voices > 0 ? (lfoPhases[this.args.id] ?? 0) * WIDTH : undefined;
  }

  #place(event: MouseEvent) {
    const { left, top, width, height } = (
      event.currentTarget as SVGSVGElement
    ).getBoundingClientRect();
    let x = clamp((event.clientX - left) / width);
    let y = clamp(1 - (((event.clientY - top) / height) * HEIGHT - PADDING) / INNER);

    if (!event.altKey) {
      x = Math.round(x * this.columns) / this.columns;
      y = Math.round(y * this.rows) / this.rows;
    }

    return { x, y };
  }

  start = (event: PointerEvent) => {
    const { target, currentTarget } = event;

    if (!(target instanceof SVGElement) || !(currentTarget instanceof SVGElement)) return;

    const { point, bend } = target.dataset;

    if (point !== undefined) this.#grab = { kind: "point", index: Number(point) };
    else if (bend !== undefined)
      this.#grab = { kind: "bend", index: Number(bend), y: event.clientY };
    else return;

    currentTarget.setPointerCapture(event.pointerId);
  };

  move = (event: PointerEvent) => {
    const grab = this.#grab;

    if (!grab) return;

    const { xs, ys, bends } = this.curve;
    const next: Curve = { xs: [...xs], ys: [...ys], bends: [...bends] };

    if (grab.kind === "point") {
      const { index } = grab;
      const { x, y } = this.#place(event);
      const last = xs.length - 1;

      next.ys[index] = y;

      // the first and the last point stay at the ends
      if (index > 0 && index < last) {
        next.xs[index] = Math.min(xs[index + 1]!, Math.max(xs[index - 1]!, x));
      }
    } else {
      const isRising = ys[grab.index + 1]! > ys[grab.index]!;
      const moved = ((grab.y - event.clientY) / 200) * (isRising ? 1 : -1);

      grab.y = event.clientY;
      next.bends[grab.index] = clamp((bends[grab.index] ?? 0.5) + moved);
    }

    this.patch.setLfoCurve(this.args.id, next);
  };

  stop = () => (this.#grab = undefined);

  addOrRemove = (event: MouseEvent) => {
    const { xs, ys, bends } = this.curve;
    const point = event.target instanceof SVGElement ? event.target.dataset.point : undefined;

    if (point !== undefined) {
      const index = Number(point);

      if (index === 0 || index === xs.length - 1) return;

      this.patch.setLfoCurve(this.args.id, {
        xs: xs.toSpliced(index, 1),
        ys: ys.toSpliced(index, 1),
        bends: bends.toSpliced(index, 1),
      });

      return;
    }

    const { x, y } = this.#place(event);
    const after = xs.findIndex((other) => other > x);
    const index = after < 1 ? xs.length - 1 : after;

    this.patch.setLfoCurve(this.args.id, {
      xs: xs.toSpliced(index, 0, x),
      ys: ys.toSpliced(index, 0, y),
      bends: bends.toSpliced(index, 0, 0.5),
    });
  };

  <template>
    <svg
      viewBox="0 0 {{WIDTH}} {{HEIGHT}}"
      preserveAspectRatio="none"
      role="img"
      aria-label="Shape of the LFO"
      {{on "pointerdown" this.start}}
      {{on "pointermove" this.move}}
      {{on "pointerup" this.stop}}
      {{on "pointercancel" this.stop}}
      {{on "dblclick" this.addOrRemove}}
    >
      <path class="grid" d={{this.gridPath}} />
      <path class="area" d={{this.area}} />
      <path class="line" d={{this.path}} />
      {{#if this.playhead}}
        <path class="playhead" d="M {{this.playhead}} 0 V {{HEIGHT}}" />
      {{/if}}
      {{#each this.handles key="index" as |handle|}}
        <ellipse
          class="bend"
          data-bend={{handle.index}}
          cx={{handle.x}}
          cy={{handle.y}}
          rx="3"
          ry="3"
        />
      {{/each}}
      {{#each this.points key="index" as |point|}}
        <ellipse
          class="point"
          data-point={{point.index}}
          cx={{point.x}}
          cy={{point.y}}
          rx="4.5"
          ry="4.5"
        />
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

      path {
        fill: none;
        pointer-events: none;
        vector-effect: non-scaling-stroke;
      }

      .grid {
        stroke: rgb(120 150 210 / 0.13);
      }

      .area {
        fill: rgb(255 61 200 / 0.1);
      }

      .line {
        stroke: var(--app-accent-2);
        stroke-width: 2;
      }

      .playhead {
        stroke: #fff;
        opacity: 0.6;
      }

      .point {
        cursor: grab;
        fill: #0a1020;
        stroke: var(--app-accent-2);
        stroke-width: 2;
        vector-effect: non-scaling-stroke;
      }

      .point:hover {
        fill: var(--app-accent-2);
      }

      .bend {
        cursor: ns-resize;
        fill: rgb(255 61 200 / 0.55);
      }
    </style>
  </template>
}
