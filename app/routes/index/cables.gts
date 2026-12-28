import Component from "@glimmer/component";
import { cached, tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import { modifier } from "ember-modifier";

import { SOURCES } from "#synth/patch.ts";

import { settingKey } from "./setting-key.ts";

import type PatchService from "#services/patch.ts";

interface Point {
  x: number;
  y: number;
}

interface Cable {
  kind: "env" | "lfo" | "other";
  path: string;
  start: Point;
  end: Point;
}

/** What the pointer is on: a source, a bound control, or a row of the matrix */
interface Hovered {
  source?: string;
  setting?: string;
  modSlot?: string;
}

const LFO_COUNT = 10;
const HOVERABLE = "[data-source], [data-setting], [data-mod-slot]";

/** Both outputs of an LFO belong to the same LFO */
const lfoOfY = (source: number) =>
  source >= SOURCES.lfoY && source < SOURCES.lfoY + LFO_COUNT
    ? source - SOURCES.lfoY + SOURCES.lfo
    : undefined;

function kindOf(source: number): Cable["kind"] {
  if (source >= SOURCES.env && source < SOURCES.lfo) return "env";
  if (source >= SOURCES.lfo && source < SOURCES.lfo + LFO_COUNT) return "lfo";

  return lfoOfY(source) === undefined ? "other" : "lfo";
}

const middleOf = ({ left, top, width, height }: DOMRect): Point => ({
  x: left + width / 2,
  y: top + height / 2,
});

/** Not on another page, scrolled away, or behind a dialog. The cables let the pointer through. */
function isVisible(element: Element) {
  const { x, y } = middleOf(element.getBoundingClientRect());

  return element.contains(document.elementFromPoint(x, y));
}

const visible = (selector: string) => [...document.querySelectorAll(selector)].filter(isVisible);

/** Where a line from the middle of the element to the other point leaves the element */
function edge(element: Element, toward: Point): Point {
  // of a knob only the dial counts, and not its label
  const dial = element.matches("[role=slider]") ? element.querySelector("svg") : null;
  const box = (dial ?? element).getBoundingClientRect();
  const { x, y } = middleOf(box);
  const dx = toward.x - x;
  const dy = toward.y - y;
  const part = dial
    ? box.width / 2 / Math.hypot(dx, dy)
    : Math.min(box.width / 2 / Math.abs(dx), box.height / 2 / Math.abs(dy));

  return Number.isFinite(part) ? { x: x + dx * part, y: y + dy * part } : { x, y };
}

const at = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

function cable(kind: Cable["kind"], from: Element, to: Element): Cable {
  const a = middleOf(from.getBoundingClientRect());
  const b = middleOf(to.getBoundingClientRect());
  // it hangs down a little, and a long one more
  const sag = 30 + Math.hypot(b.x - a.x, b.y - a.y) * 0.2;
  const bend = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + sag };
  const start = edge(from, bend);
  const end = edge(to, bend);

  return { kind, start, end, path: `M ${at(start)} Q ${at(bend)} ${at(end)}` };
}

/**
 * Cables from the modulation sources to the controls that they move, for what the pointer is on.
 *
 * It finds both ends by their `data-source` and `data-setting` attributes, wherever they are on the
 * page. The curve needs the real places of both ends, so this can't be done with CSS anchors.
 */
export class Cables extends Component {
  @service declare patch: PatchService;

  @tracked hovered: Hovered | undefined;
  @tracked cables: Cable[] = [];

  @cached
  get slots() {
    const { hovered } = this;

    if (!hovered) return [];

    const { source, setting, modSlot } = hovered;

    return this.patch.modSlots.filter((slot) => {
      if (modSlot !== undefined) return String(slot.index) === modSlot;
      if (setting !== undefined) return settingKey(slot) === setting;

      return String(slot.source) === source || String(lfoOfY(slot.source)) === source;
    });
  }

  watchPointer = modifier(() => {
    const over = ({ target }: PointerEvent) => {
      const element = target instanceof Element ? target.closest<HTMLElement>(HOVERABLE) : null;

      this.hovered = element ? { ...element.dataset } : undefined;
    };
    const leave = () => (this.hovered = undefined);

    document.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leave);

    return () => {
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  });

  /** For each frame, because panels can scroll and change their size under the pointer */
  follow = modifier(() => {
    const { slots } = this;

    if (slots.length === 0) return;

    let last = "";
    let frame = 0;
    const draw = () => {
      const cables = this.#measure();
      const next = JSON.stringify(cables);

      if (next !== last) this.cables = cables;
      last = next;
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      this.cables = [];
    };
  });

  #measure() {
    return this.slots.flatMap((slot) => {
      const lfo = lfoOfY(slot.source);
      const [from] = [
        ...visible(`[data-source="${slot.source}"]`),
        // the Y output has a button only while its LFO is open
        ...(lfo === undefined ? [] : visible(`[data-source="${lfo}"]`)),
      ];

      if (!from) return [];

      return visible(`[data-setting="${CSS.escape(settingKey(slot))}"]`).map((to) =>
        cable(kindOf(slot.source), from, to),
      );
    });
  }

  <template>
    <svg class="cables" aria-hidden="true" {{this.watchPointer}} {{this.follow}}>
      {{#each this.cables key="@index" as |cable|}}
        <g data-kind={{cable.kind}} data-test-cable>
          <path class="outline" d={{cable.path}} />
          <path class="wire" d={{cable.path}} />
          <circle class="plug" cx={{cable.start.x}} cy={{cable.start.y}} r="4" />
          <circle class="plug" cx={{cable.end.x}} cy={{cable.end.y}} r="4" />
        </g>
      {{/each}}
    </svg>

    <style scoped>
      /* under the values of the knobs, which are at 5 */
      .cables {
        position: fixed;
        inset: 0;
        z-index: 4;
        width: 100%;
        height: 100%;
        pointer-events: none;
        fill: none;
        stroke-linecap: round;
      }

      .cables [data-kind="env"] {
        --cable: var(--app-accent);
      }

      .cables [data-kind="lfo"] {
        --cable: var(--app-accent-2);
      }

      .cables [data-kind="other"] {
        --cable: #ffc24a;
      }

      .outline {
        stroke: rgb(4 7 15 / 0.75);
        stroke-width: 7;
      }

      .wire {
        stroke: var(--cable);
        stroke-width: 3;
        filter: drop-shadow(0 0 3px var(--cable));
      }

      .plug {
        fill: var(--app-background);
        stroke: var(--cable);
        stroke-width: 2.5;
      }
    </style>
  </template>
}
