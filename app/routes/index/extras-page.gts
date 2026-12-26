import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import CloseSvg from "@material-symbols/svg-600/outlined/close.svg";
import SwapSvg from "@material-symbols/svg-600/outlined/swap_horiz.svg";
import { Button } from "nvp.ui/button";

import { Icon } from "#components/icon.gts";
import { crossSources } from "#synth/params.ts";
import { SOURCES } from "#synth/patch.ts";

import { Control } from "./control.gts";

import type LibraryService from "#services/library.ts";
import type PatchService from "#services/patch.ts";

const OSCILLATORS = [0, 1, 2];
const MOST = 100;
const POSITION = { type: "wsMorph", id: 0, name: "wsPosition" } as const;

const titleOf = (id: number) => `Into Osc ${"ABC"[id]}`;

/** What Serum does not have */
export class ExtrasPage extends Component {
  @service declare library: LibraryService;
  @service declare patch: PatchService;

  @tracked query = "";
  @tracked problem = "";

  get entries() {
    const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);

    return this.library.entries
      .filter(({ name, author, folder }) => {
        const text = `${name} ${author} ${folder}`.toLowerCase();

        return words.every((word) => text.includes(word));
      })
      .slice(0, MOST);
  }

  /** What to know about the type of the oscillator */
  noteFor = (id: number) => {
    const type = this.patch.setting("Oscillator", id, "kParamType").value;
    const isOn = this.patch.setting("Oscillator", id, "kParamEnable").isOn;

    if (!isOn) return "This oscillator is off.";
    if (type >= 3) return "On granular and spectral oscillators, only Ring works.";
  };

  isOnWheel = () =>
    this.patch.modulationsOf(POSITION).some(({ source }) => source === SOURCES.modWheel);

  search = (event: Event) => {
    if (event.target instanceof HTMLInputElement) this.query = event.target.value;
  };

  choose = async (id: string) => {
    this.problem = "";

    try {
      const file = await this.library.read(id);

      if (file && !this.isDestroying) this.patch.setMorph(file);
    } catch (error) {
      if (!this.isDestroying) this.problem = error instanceof Error ? error.message : String(error);
    }
  };

  useWheel = () => {
    if (!this.patch.addModulation(SOURCES.modWheel, POSITION, 100))
      this.problem = "All 64 rows of the matrix are in use.";
  };

  <template>
    <div class="page">
      <section class="panel extras" aria-label="Oscillator inputs">
        <h2>Oscillators into oscillators</h2>
        <p>
          Any mix of the other sources can move an oscillator. A source only has to be on: turn its
          level down to use it without hearing it. Phase and Frequency make metallic sounds, Ring
          multiplies both, and Sync starts the wave again each time the other one does.
        </p>
        {{#each OSCILLATORS as |id|}}
          <div class="input">
            <h3>{{titleOf id}}</h3>
            <Control @type="wsCross" @id={{id}} @name="wsMode" />
            {{#each (crossSources id) key="@identity" as |name|}}
              <Control @type="wsCross" @id={{id}} @name={{name}} />
            {{/each}}
            <span>{{this.noteFor id}}</span>
          </div>
        {{/each}}
      </section>

      <section class="panel extras" aria-label="Morph">
        <h2>Morph into another preset</h2>
        {{#if this.patch.morphName}}
          <div class="morph">
            <strong>{{this.patch.name}}</strong>
            <Control @type="wsMorph" @name="wsPosition" />
            <strong data-test-morph>{{this.patch.morphName}}</strong>
          </div>
          <div class="buttons">
            {{#unless (this.isOnWheel)}}
              <Button @onClick={{this.useWheel}}>Move it with the mod wheel</Button>
            {{/unless}}
            <Button @onClick={{this.patch.swapMorph}}>
              <:start><Icon @svg={{SwapSvg}} /></:start>
              <:text>Swap, to edit the other one</:text>
            </Button>
            <Button @onClick={{this.patch.removeMorph}}>
              <:start><Icon @svg={{CloseSvg}} /></:start>
              <:text>Remove</:text>
            </Button>
          </div>
          <p>
            Both presets play, so this needs about twice the CPU. Any source of the matrix can move
            the Morph knob, like an LFO or a macro.
          </p>
        {{else}}
          <p>Choose the preset that the open one turns into.</p>
        {{/if}}

        {{#if this.problem}}<p role="alert">{{this.problem}}</p>{{/if}}

        <input
          type="search"
          aria-label="Search the preset to morph into"
          placeholder="Search by name, author or folder"
          value={{this.query}}
          {{on "input" this.search}}
        />
        <ul aria-label="Presets to morph into">
          {{#each this.entries key="id" as |entry|}}
            <li>
              <button type="button" {{on "click" (fn this.choose entry.id)}}>
                {{entry.name}}
                <span>{{entry.folder}}</span>
              </button>
            </li>
          {{/each}}
        </ul>
      </section>
    </div>

    <style scoped>
      .page {
        display: grid;
        grid-template-columns: 1.2fr 1fr;
        gap: 0.5rem;
        min-height: 0;
      }

      .extras {
        min-height: 0;
        overflow-y: auto;
      }

      h2,
      h3 {
        margin: 0;
        font-size: 0.85rem;
        color: #9fb2d9;
      }

      h3 {
        width: 5.5rem;
      }

      p {
        max-width: 60ch;
        margin: 0;
        font-size: 0.8rem;
        color: #7f93bf;
      }

      .input {
        display: flex;
        gap: 0.8rem;
        align-items: center;
        padding-block: 0.7rem;
        border-top: 1px solid var(--app-line);
      }

      .input span {
        font-size: 0.75rem;
        color: #ffb454;
      }

      .morph,
      .buttons {
        display: flex;
        flex-wrap: wrap;
        gap: 0.6rem;
        align-items: center;
      }

      input {
        flex: none;
        height: 2rem;
        padding: 0 0.6rem;
        font: inherit;
        font-size: 0.85rem;
        color: inherit;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      ul {
        flex: 1;
        min-height: 6rem;
        padding: 0;
        margin: 0;
        overflow-y: auto;
        list-style: none;
        scrollbar-width: thin;
      }

      li button {
        display: flex;
        justify-content: space-between;
        width: 100%;
        padding: 0.35rem 0.6rem;
        font: inherit;
        font-size: 0.85rem;
        color: inherit;
        cursor: pointer;
        background: none;
        border: 0;
        border-radius: 0.25rem;
      }

      li button:hover {
        background: #131c33;
      }

      li span {
        color: #7f93bf;
      }
    </style>
  </template>
}
