import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import AddSvg from "@material-symbols/svg-600/outlined/add.svg";
import DownSvg from "@material-symbols/svg-600/outlined/arrow_downward.svg";
import UpSvg from "@material-symbols/svg-600/outlined/arrow_upward.svg";
import CloseSvg from "@material-symbols/svg-600/outlined/close.svg";
import { Button } from "nvp.ui/button";
import { ButtonGroup } from "nvp.ui/button-group";
import { Menu } from "nvp.ui/menu";
import { ToggleButton } from "nvp.ui/toggle-button";

import { Icon } from "#components/icon.gts";
import { isMap } from "#serum/cbor.ts";
import { labelOf } from "#serum/compile.ts";
import { fileReference } from "#serum/document.ts";
import { EFFECT_LABELS, EFFECT_NAMES, type EffectName, EFFECTS } from "#synth/params.ts";

import { Control } from "./control.gts";

import type FilesService from "#services/files.ts";
import type PatchService from "#services/patch.ts";

const RACKS = [
  { id: 0, label: "Main" },
  { id: 1, label: "Bus 1" },
  { id: 2, label: "Bus 2" },
];

const settingsOf = (name: EffectName) =>
  Object.keys(EFFECTS[name]).filter((setting) => setting !== "kParamEnable");

const effectLabel = (name: EffectName) => EFFECT_LABELS[name];
const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/** The effects of one rack, in the order that the sound goes through them */
export class EffectsPanel extends Component {
  @service declare files: FilesService;
  @service declare patch: PatchService;

  @tracked rack = 0;

  select = (rack: number) => (this.rack = rack);

  get effects() {
    return this.patch.effects
      .filter(({ rack }) => rack === this.rack)
      .map((effect) => ({
        ...effect,
        label: labelOf(effect.name, effect.id),
        settings: settingsOf(effect.name),
      }));
  }

  countOf = (rack: number) => this.patch.effects.filter((effect) => effect.rack === rack).length;

  add = (name: EffectName) => this.patch.addEffect(this.rack, name);

  impulseOf = (id: number) => {
    const effect = this.patch.effects.find((other) => other.name === "FXConv" && other.id === id);
    const module = effect?.item.FXConv;

    return fileReference(isMap(module) ? module : undefined, "impulse")?.path;
  };

  pickImpulse = async (id: number, event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) return;

    const [file] = event.target.files ?? [];

    if (!file) return;
    this.files.add([{ path: file.name, file }]);
    await this.files.find(file.name);
    if (!this.isDestroying) this.patch.setImpulseFile(id, file.name);
  };

  <template>
    <div class="effects">
      <header class="tools">
        <ButtonGroup aria-label="Effect rack">
          {{#each RACKS as |rack|}}
            <ToggleButton @pressed={{eq this.rack rack.id}} @onClick={{fn this.select rack.id}}>
              {{rack.label}}
              {{this.countOf rack.id}}
            </ToggleButton>
          {{/each}}
        </ButtonGroup>
        <Menu @placement="bottom-end" as |menu|>
          <menu.Trigger>
            <Icon @svg={{AddSvg}} />
            Add
          </menu.Trigger>
          <menu.Content as |items|>
            {{#each EFFECT_NAMES as |name|}}
              <items.Item @onSelect={{fn this.add name}}>{{effectLabel name}}</items.Item>
            {{/each}}
          </menu.Content>
        </Menu>
      </header>

      {{#if this.rack}}
        <div class="bus">
          {{#if (eq this.rack 1)}}
            <Control @type="Global" @name="kParamFXBus1Vol" />
            <Control @type="Global" @name="kParamFXBus1Dest" />
          {{else}}
            <Control @type="Global" @name="kParamFXBus2Vol" />
            <Control @type="Global" @name="kParamFXBus2Dest" />
          {{/if}}
        </div>
      {{/if}}

      <ol class="rack">
        {{#each this.effects key="item" as |effect|}}
          <li class="panel effect">
            <header>
              <Control
                @type={{effect.name}}
                @id={{effect.id}}
                @name="kParamEnable"
                @label={{effect.label}}
              />
              <span class="spacer"></span>
              <Button
                @variant="bare"
                aria-label="Move {{effect.label}} up"
                @onClick={{fn this.patch.moveEffect this.rack effect.item -1}}
              ><Icon @svg={{UpSvg}} /></Button>
              <Button
                @variant="bare"
                aria-label="Move {{effect.label}} down"
                @onClick={{fn this.patch.moveEffect this.rack effect.item 1}}
              ><Icon @svg={{DownSvg}} /></Button>
              <Button
                @variant="bare"
                aria-label="Remove {{effect.label}}"
                @onClick={{fn this.patch.removeEffect this.rack effect.item}}
              ><Icon @svg={{CloseSvg}} /></Button>
            </header>
            <div class="controls">
              {{#each effect.settings key="@identity" as |name|}}
                <Control @type={{effect.name}} @id={{effect.id}} @name={{name}} />
              {{/each}}
              {{#if (eq effect.name "FXConv")}}
                {{#let (this.impulseOf effect.id) as |path|}}
                  <label class="impulse">
                    {{if path (nameOf path) "Choose an impulse (WAV)"}}
                    <input
                      type="file"
                      accept="audio/*,.wav"
                      {{on "change" (fn this.pickImpulse effect.id)}}
                    />
                  </label>
                {{/let}}
              {{/if}}
            </div>
          </li>
        {{else}}
          <li class="empty">No effects here yet. Pick one from the Add menu.</li>
        {{/each}}
      </ol>
    </div>

    <style scoped>
      .effects {
        display: grid;
        gap: 0.5rem;
      }

      .tools {
        position: sticky;
        top: 0;
        z-index: 1;
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        justify-content: space-between;
        /* the strip that moves the tile is on the top padding */
        padding-block: var(--padding-3) 0.5rem;
        background: var(--window-background);
      }

      .rack {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 0.5rem;
        padding: 0;
        margin: 0;
        list-style: none;
      }

      .bus {
        display: flex;
        gap: 0.5rem;
        align-items: center;
      }

      .effect header {
        display: flex;
        gap: 0.4rem;
        align-items: center;
      }

      .spacer {
        flex: 1;
      }

      .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem 0.6rem;
        align-items: center;
      }

      .impulse {
        position: relative;
        padding: 0.2rem 0.6rem;
        font-size: 0.75rem;
        color: var(--app-accent);
        cursor: pointer;
        border: 1px dashed var(--app-accent);
        border-radius: 0.3rem;
      }

      .impulse:focus-within {
        outline: 2px solid var(--app-accent);
      }

      .impulse input {
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
      }

      .empty {
        grid-column: 1 / -1;
        padding: 3rem 1rem;
        color: #7f93bf;
        text-align: center;
      }
    </style>
  </template>
}
