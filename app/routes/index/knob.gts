import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import { valueLabel } from "#utils/labels.ts";

import { SOURCE_DRAG } from "./drag.ts";

import type PatchService from "#services/patch.ts";
import type { Setting } from "#services/patch.ts";
import type SynthService from "#services/synth.ts";

/** The knob turns from 7 o'clock to 5 o'clock */
const TURN = 270;
const START = 135;
const RADIUS = 15;
const MODULATION_RADIUS = 18.5;

function pointAt(position: number, radius: number) {
  const angle = ((START + position * TURN) * Math.PI) / 180;

  return `${(20 + radius * Math.cos(angle)).toFixed(2)} ${(20 + radius * Math.sin(angle)).toFixed(2)}`;
}

function arc(from: number, to: number, radius: number) {
  const [low, high] = from < to ? [from, to] : [to, from];
  const isLong = (high - low) * TURN > 180 ? 1 : 0;

  return `M ${pointAt(low, radius)} A ${radius} ${radius} 0 ${isLong} 1 ${pointAt(high, radius)}`;
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const PIXELS_FOR_ALL = 180;

export interface Signature {
  Element: HTMLDivElement;
  Args: {
    setting: Setting;
    label?: string;
    isSynced?: boolean;
  };
}

/**
 * Drag up and down to turn it, with Shift for small steps. A double click sets it back.
 * Drop a modulation source on it to connect the two.
 */
export class Knob extends Component<Signature> {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  @tracked isTurning = false;
  @tracked isTarget = false;

  #lastY = 0;
  @tracked isHintBelow = false;

  #position = 0;

  get label() {
    return this.args.label ?? this.args.setting.spec.label;
  }

  get text() {
    const { setting, isSynced } = this.args;

    return valueLabel(setting, setting.value, isSynced);
  }

  get modulations() {
    return this.patch.modulationsOf(this.args.setting);
  }

  /** Where the knob is with its modulations. Only modulated knobs follow the engine. */
  get livePosition() {
    if (this.modulations.length === 0) return undefined;

    const { targets, positions, voices } = this.synth.status;
    const at = targets.indexOf(this.args.setting.index);

    return at < 0 || voices === 0 ? undefined : positions[at];
  }

  get valueArc() {
    const { spec, position } = this.args.setting;
    // a knob with a middle, such as Pan, starts there
    // one that rests at its lowest value starts there, and not in the middle
    const isCentered = spec.min < 0 && spec.max > 0 && spec.initial > spec.min;
    const from = isCentered ? -spec.min / (spec.max - spec.min) : 0;

    return arc(from, position, RADIUS);
  }

  get rangeArc() {
    const [first] = this.modulations;

    if (!first) return "";

    const { position } = this.args.setting;
    const amount = first.amount / 100;
    const from = first.isBipolar ? position - amount / 2 : position;

    return arc(clamp(from), clamp(from + amount), MODULATION_RADIUS);
  }

  get pointer() {
    return `M ${pointAt(this.args.setting.position, 6)} L ${pointAt(this.args.setting.position, 12.5)}`;
  }

  get liveDot() {
    const { livePosition } = this;

    if (livePosition === undefined) return undefined;

    const [x, y] = pointAt(livePosition, MODULATION_RADIUS).split(" ");

    return { x, y };
  }

  start = (event: PointerEvent) => {
    if (event.button !== 0) return;

    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }

    this.isTurning = true;
    this.#lastY = event.clientY;
    this.#position = this.args.setting.position;
  };

  turn = (event: PointerEvent) => {
    if (!this.isTurning) return;

    const pixels = this.#lastY - event.clientY;

    this.#lastY = event.clientY;
    this.#position = clamp(this.#position + (pixels / PIXELS_FOR_ALL) * (event.shiftKey ? 0.1 : 1));
    this.args.setting.setPosition(this.#position);
  };

  stop = () => (this.isTurning = false);

  press = (event: KeyboardEvent) => {
    const { setting } = this.args;
    const { spec } = setting;
    const step = spec.isWhole ? 1 / (spec.max - spec.min) : event.shiftKey ? 0.002 : 0.01;
    const moves: Record<string, () => void> = {
      ArrowUp: () => setting.setPosition(setting.position + step),
      ArrowRight: () => setting.setPosition(setting.position + step),
      ArrowDown: () => setting.setPosition(setting.position - step),
      ArrowLeft: () => setting.setPosition(setting.position - step),
      PageUp: () => setting.setPosition(setting.position + 0.1),
      PageDown: () => setting.setPosition(setting.position - 0.1),
      Home: () => setting.setPosition(0),
      End: () => setting.setPosition(1),
      Delete: setting.reset,
      Backspace: setting.reset,
    };
    const move = moves[event.key];

    if (!move) return;
    event.preventDefault();
    event.stopPropagation();
    move();
  };

  dragOver = (event: DragEvent) => {
    if (!event.dataTransfer?.types.includes(SOURCE_DRAG)) return;
    event.preventDefault();
    this.isTarget = true;
  };

  dragLeave = () => (this.isTarget = false);

  drop = (event: DragEvent) => {
    const source = Number(event.dataTransfer?.getData(SOURCE_DRAG));

    this.isTarget = false;
    if (!source) return;
    event.preventDefault();
    event.stopPropagation();
    this.patch.addModulation(source, this.args.setting);
  };

  /** Above the knob, or below it where the window ends */
  placeHint = ({ currentTarget }: Event) => {
    if (!(currentTarget instanceof HTMLElement)) return;

    const hint = currentTarget.querySelector<HTMLElement>("[data-hint]");

    if (hint) {
      this.isHintBelow = currentTarget.getBoundingClientRect().top < hint.offsetHeight;
    }
  };

  <template>
    <div
      class="knob"
      role="slider"
      tabindex="0"
      aria-label={{this.label}}
      aria-valuemin={{@setting.spec.min}}
      aria-valuemax={{@setting.spec.max}}
      aria-valuenow={{@setting.value}}
      aria-valuetext={{this.text}}
      data-target={{this.isTarget}}
      {{on "pointerenter" this.placeHint}}
      {{on "focus" this.placeHint}}
      {{on "pointerdown" this.start}}
      {{on "pointermove" this.turn}}
      {{on "pointerup" this.stop}}
      {{on "pointercancel" this.stop}}
      {{on "dblclick" @setting.reset}}
      {{on "keydown" this.press}}
      {{on "dragover" this.dragOver}}
      {{on "dragleave" this.dragLeave}}
      {{on "drop" this.drop}}
      ...attributes
    >
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path class="track" d={{arc 0 1 15}} />
        <path class="value" d={{this.valueArc}} />
        <circle class="cap" cx="20" cy="20" r="12" />
        <path class="pointer" d={{this.pointer}} />
        {{#if this.modulations.length}}
          <path class="range" d={{this.rangeArc}} />
        {{/if}}
        {{#if this.liveDot}}
          <circle class="live" cx={{this.liveDot.x}} cy={{this.liveDot.y}} r="1.8" />
        {{/if}}
      </svg>
      <span class="label">{{if this.isTurning this.text this.label}}</span>
      <span class="hint" data-hint data-below={{this.isHintBelow}}>{{this.text}}</span>
    </div>

    <style scoped>
      .knob {
        position: relative;
        display: grid;
        justify-items: center;
        width: 3.4rem;
        cursor: ns-resize;
        touch-action: none;
        user-select: none;
        border-radius: 0.4rem;
        outline-offset: 1px;
      }

      .knob:focus-visible {
        outline: 2px solid var(--app-accent);
      }

      .knob[data-target] {
        background: rgb(255 61 200 / 0.25);
      }

      svg {
        width: 2.5rem;
        height: 2.5rem;
        fill: none;
        stroke-linecap: round;
      }

      .track {
        stroke: #1c2947;
        stroke-width: 2.6;
      }

      .value {
        stroke: var(--app-accent);
        stroke-width: 2.6;
        filter: drop-shadow(0 0 1.5px var(--app-accent));
      }

      .cap {
        fill: #141d35;
        stroke: #2a3a60;
      }

      .pointer {
        stroke: #dbe7ff;
        stroke-width: 2;
      }

      .range {
        stroke: var(--app-accent-2);
        stroke-width: 1.8;
      }

      .live {
        fill: #fff;
        filter: drop-shadow(0 0 2px var(--app-accent-2));
      }

      .label {
        max-width: 100%;
        overflow: hidden;
        font-size: 0.68rem;
        line-height: 1.1;
        color: #9fb2d9;
        text-align: center;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .hint {
        position: absolute;
        bottom: 100%;
        z-index: 5;
        padding: 0.1rem 0.4rem;
        font-size: 0.72rem;
        white-space: nowrap;
        pointer-events: none;
        visibility: hidden;
        background: #1b2746;
        border: 1px solid #33477a;
        border-radius: 0.25rem;
      }

      .hint[data-below] {
        top: 100%;
        bottom: auto;
      }

      .knob:hover .hint,
      .knob:focus-visible .hint {
        visibility: visible;
      }
    </style>
  </template>
}
