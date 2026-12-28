import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import { LFO_TYPES } from "#synth/lfo.ts";
import { SOURCES } from "#synth/patch.ts";

import { Control } from "./control.gts";
import { LfoEditor } from "./lfo-editor.gts";
import { LFO_SHAPES } from "./lfo-shapes.ts";
import { PathEditor } from "./path-editor.gts";
import { SourceChip } from "./source-chip.gts";

import type PatchService from "#services/patch.ts";

const LFOS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const sourceOf = (id: number) => SOURCES.lfo + id;
const short = (id: number) => String(id + 1);
const lfoName = (id: number) => `LFO ${id + 1}`;
const shapeName = ([name]: (typeof LFO_SHAPES)[number]) => name;

export class LfoPanel extends Component {
  @service declare patch: PatchService;

  @tracked id = 0;

  get second() {
    return SOURCES.lfoY + this.id;
  }

  select = (id: number) => (this.id = id);

  get isSynced() {
    return this.patch.setting("LFO", this.id, "kParamBeatSync").isOn;
  }

  get isPath() {
    return this.patch.setting("LFO", this.id, "kParamType").value === LFO_TYPES.path;
  }

  setShape = (event: Event) => {
    if (!(event.target instanceof HTMLSelectElement)) return;

    const shape = LFO_SHAPES[Number(event.target.value)];

    if (shape) this.patch.setLfoCurve(this.id, structuredClone(shape[1]));
    // it goes back to "Shape", because the curve can be changed after this
    event.target.value = "";
  };

  <template>
    <section class="panel" aria-label="LFOs">
      <header>
        <h2>LFO</h2>
        {{#each LFOS as |id|}}
          <SourceChip
            @source={{sourceOf id}}
            @label={{short id}}
            aria-label={{lfoName id}}
            @isActive={{eq id this.id}}
            @onClick={{fn this.select id}}
          />
        {{/each}}
        {{#if this.isPath}}
          <SourceChip @source={{this.second}} @label="Y" aria-label="{{lfoName this.id}} Y" />
        {{/if}}
      </header>

      {{#if this.isPath}}
        <PathEditor @id={{this.id}} />
      {{else}}
        <LfoEditor @id={{this.id}} />
      {{/if}}

      <div class="controls">
        <Control @type="LFO" @id={{this.id}} @name="kParamRate" @isSynced={{this.isSynced}} />
        <Control @type="LFO" @id={{this.id}} @name="kParamRise" />
        <Control @type="LFO" @id={{this.id}} @name="kParamDelay" />
        <Control @type="LFO" @id={{this.id}} @name="kParamSmooth" />
        <Control @type="LFO" @id={{this.id}} @name="kParamPhase" />

        <div class="menus">
          <Control @type="LFO" @id={{this.id}} @name="kParamBeatSync" />
          <Control @type="LFO" @id={{this.id}} @name="kParamDotted" />
          <Control @type="LFO" @id={{this.id}} @name="kParamTriplets" />
          <Control @type="LFO" @id={{this.id}} @name="kParamRate10x" />
          <Control @type="LFO" @id={{this.id}} @name="kParamMode" />
          <Control @type="LFO" @id={{this.id}} @name="kParamType" />
          <Control @type="LFO" @id={{this.id}} @name="kParamDirection" />
          <select class="shape" aria-label="Shape" {{on "change" this.setShape}}>
            <option value="">Shape</option>
            {{#each LFO_SHAPES as |shape index|}}
              <option value={{index}}>{{shapeName shape}}</option>
            {{/each}}
          </select>
        </div>
      </div>
    </section>

    <style scoped>
      h2 {
        margin: 0 0.3rem 0 0;
        font-size: 0.8rem;
        font-weight: 600;
        color: #9fb2d9;
      }

      header {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.3rem;
      }

      .controls {
        display: flex;
        gap: 0.5rem;
        align-items: center;
      }

      .menus {
        display: flex;
        flex: 1;
        flex-wrap: wrap;
        gap: 0.3rem;
        justify-content: end;
      }

      .shape {
        height: 1.5rem;
        font: inherit;
        font-size: 0.72rem;
        color: #b7c7ea;
        background: #131c33;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      @container editor (width < 78rem) {
        .controls {
          flex-wrap: wrap;
          justify-content: space-between;
        }

        .menus {
          flex-basis: 100%;
          justify-content: start;
        }
      }
    </style>
  </template>
}
