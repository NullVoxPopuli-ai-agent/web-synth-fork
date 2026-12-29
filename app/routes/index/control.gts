import Component from "@glimmer/component";
import { service } from "@ember/service";

import { FILTER_GROUPS } from "#synth/filter-types.ts";
import { optionLabel } from "#utils/labels.ts";

import { Knob } from "./knob.gts";
import { settingKey } from "./setting-key.ts";

import type PatchService from "#services/patch.ts";
import type { Setting } from "#services/patch.ts";
import type { ModuleType } from "#synth/params.ts";

export interface Signature {
  Element: HTMLElement;
  Args: {
    type: ModuleType;
    id?: number;
    name: string;
    label?: string;
    isSynced?: boolean;
  };
}

interface Option {
  value: number;
  label: string;
}

interface Group {
  label: string;
  options: Option[];
}

/** By type and name. With the same objects each time, a new preset does not rebuild the menus. */
const known = new Map<string, Group[]>();

function groupsOf(setting: Setting) {
  const key = `${setting.type}.${setting.name}`;
  const groups = known.get(key) ?? makeGroups(setting);

  known.set(key, groups);

  return groups;
}

function makeGroups(setting: Setting): Group[] {
  const options = (setting.spec.options ?? []).map((option, value) => ({
    option,
    value,
    label: optionLabel(setting, option, value),
  }));

  if (options.length < 80) return [{ label: "", options }];

  // the filter types are too many for one flat list
  const left = new Set(options);

  return FILTER_GROUPS.map(([label, test]) => {
    const found = [...left].filter(({ option }) => test.test(option));

    for (const option of found) left.delete(option);

    return { label, options: found };
  });
}

/** A knob, a switch or a menu, whichever suits the setting */
export class Control extends Component<Signature> {
  @service declare patch: PatchService;

  get setting() {
    return this.patch.setting(this.args.type, this.args.id ?? 0, this.args.name);
  }

  get label() {
    return this.args.label ?? this.setting.spec.label;
  }

  get groups() {
    return groupsOf(this.setting);
  }

  choose = (event: Event) => {
    if (event.target instanceof HTMLSelectElement) this.setting.set(Number(event.target.value));
  };

  isChosen = (value: number) => value === Math.round(this.setting.value);

  <template>
    {{#if this.setting.spec.isToggle}}
      <button
        type="button"
        class="switch"
        aria-pressed="{{this.setting.isOn}}"
        data-setting={{settingKey this.setting}}
        {{on "click" this.setting.toggle}}
        ...attributes
      >{{this.label}}</button>
    {{else if this.setting.spec.options}}
      <select
        class="menu"
        aria-label={{this.label}}
        data-setting={{settingKey this.setting}}
        {{on "change" this.choose}}
        ...attributes
      >
        {{#each this.groups as |group|}}
          {{#if group.label}}
            <optgroup label={{group.label}}>
              {{#each group.options as |item|}}
                <option value={{item.value}} selected={{this.isChosen item.value}}>
                  {{item.label}}
                </option>
              {{/each}}
            </optgroup>
          {{else}}
            {{#each group.options as |item|}}
              <option value={{item.value}} selected={{this.isChosen item.value}}>
                {{item.label}}
              </option>
            {{/each}}
          {{/if}}
        {{/each}}
      </select>
    {{else}}
      <Knob @setting={{this.setting}} @label={{this.label}} @isSynced={{@isSynced}} ...attributes />
    {{/if}}

    <style scoped>
      .switch,
      .menu {
        height: 1.5rem;
        padding: 0 0.5rem;
        font: inherit;
        font-size: 0.72rem;
        color: #b7c7ea;
        background: #131c33;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
        cursor: pointer;
      }

      .menu {
        min-width: 0;
        max-width: 8.5rem;
        padding-right: 0.2rem;
      }

      .switch[aria-pressed="true"] {
        color: #041018;
        background: var(--app-accent);
        border-color: var(--app-accent);
        box-shadow: 0 0 0.6rem rgb(34 230 255 / 0.35);
      }
    </style>
  </template>
}
