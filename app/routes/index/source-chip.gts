import Component from "@glimmer/component";
import { service } from "@ember/service";

import DragSvg from "@material-symbols/svg-600/outlined/drag_indicator.svg";

import { Icon } from "#components/icon.gts";
import { SOURCE_NAMES } from "#synth/patch.ts";

import { SOURCE_DRAG } from "./drag.ts";

import type PatchService from "#services/patch.ts";

export interface Signature {
  Element: HTMLButtonElement;
  Args: {
    source: number;
    label?: string;
    isActive?: boolean;
    onClick?: () => void;
  };
}

/** A modulation source. Drag it onto a knob. */
export class SourceChip extends Component<Signature> {
  @service declare patch: PatchService;

  get label() {
    return this.args.label ?? SOURCE_NAMES.get(this.args.source);
  }

  get uses() {
    return this.patch.modSlots.filter(({ source }) => source === this.args.source).length;
  }

  drag = (event: DragEvent) => {
    event.dataTransfer?.setData(SOURCE_DRAG, String(this.args.source));
  };

  click = () => this.args.onClick?.();

  <template>
    <button
      type="button"
      class="chip"
      draggable="true"
      data-source={{@source}}
      title="Drag onto a knob to modulate it"
      aria-pressed="{{if @isActive true false}}"
      {{on "dragstart" this.drag}}
      {{on "click" this.click}}
      ...attributes
    >
      <Icon @svg={{DragSvg}} class="grip" />
      {{this.label}}
      {{#if this.uses}}<span class="uses">{{this.uses}}</span>{{/if}}
    </button>

    <style scoped>
      .chip {
        display: inline-flex;
        gap: 0.25rem;
        align-items: center;
        height: 1.6rem;
        padding: 0 0.5rem 0 0.15rem;
        font: inherit;
        font-size: 0.75rem;
        color: #cbd8f5;
        white-space: nowrap;
        cursor: grab;
        background: #131c33;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .chip[aria-pressed="true"] {
        color: #fff;
        border-color: var(--app-accent-2);
        background: rgb(255 61 200 / 0.16);
      }

      .grip {
        color: var(--app-accent-2);
      }

      .uses {
        min-width: 1rem;
        font-size: 0.65rem;
        color: #ffb3e8;
        text-align: center;
        background: rgb(255 61 200 / 0.25);
        border-radius: 0.5rem;
      }
    </style>
  </template>
}
