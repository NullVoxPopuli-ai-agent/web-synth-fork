import Component from "@glimmer/component";
import { service } from "@ember/service";

import { SOURCES } from "#synth/patch.ts";

import { Control } from "./control.gts";
import { SourceChip } from "./source-chip.gts";

import type PatchService from "#services/patch.ts";

const MACROS = [0, 1, 2, 3, 4, 5, 6, 7];
const OTHERS = [
  SOURCES.velocity,
  SOURCES.note,
  SOURCES.modWheel,
  SOURCES.pitchBend,
  SOURCES.aftertouch,
  SOURCES.random1,
  SOURCES.alternate1,
];
const short = (id: number) => `M${id + 1}`;
const sourceOf = (id: number) => SOURCES.macro + id;

export class Macros extends Component {
  @service declare patch: PatchService;

  nameOf = (id: number) => this.patch.macroName(id) || `Macro ${id + 1}`;

  <template>
    <section class="panel" aria-label="Macros and other sources">
      <div class="macros">
        {{#each MACROS as |id|}}
          <div class="macro">
            <Control @type="Macro" @id={{id}} @name="kParamValue" @label={{this.nameOf id}} />
            <SourceChip @source={{sourceOf id}} @label={{short id}} />
          </div>
        {{/each}}
      </div>
      <div class="others">
        {{#each OTHERS as |source|}}
          <SourceChip @source={{source}} />
        {{/each}}
      </div>
    </section>

    <style scoped>
      .macros {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 0.6rem 0;
      }

      .macro {
        display: grid;
        gap: 0.15rem;
        justify-items: center;
      }

      .others {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        padding-top: 0.4rem;
        margin-top: auto;
        border-top: 1px solid var(--app-line);
      }
    </style>
  </template>
}
