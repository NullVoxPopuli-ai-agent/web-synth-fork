import Component from "@glimmer/component";
import { cached } from "@glimmer/tracking";
import { service } from "@ember/service";

import AddSvg from "@material-symbols/svg-600/outlined/add.svg";
import CloseSvg from "@material-symbols/svg-600/outlined/close.svg";
import { Button } from "nvp.ui/button";

import { Icon } from "#components/icon.gts";
import { labelOf } from "#serum/compile.ts";
import { MOD_SLOT_COUNT, type ModSlot } from "#serum/document.ts";
import { crossSources, MODULES, type ModuleType, type Specs } from "#synth/params.ts";
import { SOURCE_NAMES, SOURCES } from "#synth/patch.ts";

import type PatchService from "#services/patch.ts";

const SOURCE_LIST = [...SOURCE_NAMES].map(([id, label]) => ({ id, label }));

interface Target {
  key: string;
  label: string;
}

const keyOf = ({ type, id, name }: Pick<ModSlot, "type" | "id" | "name">) =>
  `${type}.${id}.${name}`;

/** All modulations as a list */
export class MatrixPage extends Component {
  @service declare patch: PatchService;

  @cached
  get targets(): { label: string; targets: Target[] }[] {
    void this.patch.revision;

    const many = (type: ModuleType, ids: number[]) => ids.map((id) => ({ type, id }));
    const modules: { type: ModuleType; id: number }[] = [
      ...[0, 1, 2].flatMap((id) => [
        ...many("Oscillator", [id]),
        ...many("WTOsc", [id]),
        ...many("GranularOsc", [id]),
        ...many("SpectralOsc", [id]),
      ]),
      ...many("Oscillator", [3]),
      ...many("NoiseOsc", [3]),
      ...many("Oscillator", [4]),
      ...many("VoiceFilter", [0, 1]),
      ...many("Env", [0, 1, 2, 3]),
      ...many("LFO", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
      ...many("RoutingSlot", [0, 1, 2, 3, 4, 5, 6]),
      ...many("Macro", [0, 1, 2, 3, 4, 5, 6, 7]),
      ...many("wsCross", [0, 1, 2]),
      ...(this.patch.morphName ? many("wsMorph", [0]) : []),
      ...many("Global", [0]),
      ...many("Arp", [0]),
      ...many("ClipPlayer", [0]),
      ...this.patch.effects.map(({ name, id }) => ({ type: name, id })),
    ];

    return modules.map(({ type, id }) => {
      const specs: Specs = MODULES[type];
      const suffix = { WTOsc: " wavetable", GranularOsc: " granular", SpectralOsc: " spectral" }[
        type as string
      ];

      return {
        label: `${labelOf(type, id)}${suffix ?? ""}`,
        targets: Object.entries(specs)
          .filter(([, spec]) => !spec.options && !spec.isToggle)
          .filter(([name]) => type !== "wsCross" || crossSources(id).includes(name))
          .map(([name, { label }]) => ({ key: keyOf({ type, id, name }), label })),
      };
    });
  }

  get rows() {
    return this.patch.modSlots;
  }

  get isFull() {
    return this.rows.length >= MOD_SLOT_COUNT ? "All 64 rows are in use." : undefined;
  }

  add = () => {
    this.patch.addModulation(SOURCES.lfo, { type: "VoiceFilter", id: 0, name: "kParamFreq" });
  };

  isTarget = (slot: ModSlot, target: Target) => keyOf(slot) === target.key;

  /** A preset can modulate something that is not in our list */
  isListed = (slot: ModSlot) =>
    this.targets.some(({ targets }) => targets.some(({ key }) => key === keyOf(slot)));

  describe = (slot: ModSlot) =>
    `${labelOf(slot.type, slot.id)}: ${slot.name.replace(/^(kParam|ws)/, "")}`;

  #change(event: Event, change: (value: string) => Partial<ModSlot>, slot: ModSlot) {
    const { target } = event;

    if (target instanceof HTMLSelectElement || target instanceof HTMLInputElement) {
      this.patch.changeModulation({ ...slot, ...change(target.value) });
    }
  }

  setSource = (slot: ModSlot, event: Event) =>
    this.#change(event, (value) => ({ source: Number(value) }), slot);

  setAux = (slot: ModSlot, event: Event) =>
    this.#change(event, (value) => ({ aux: Number(value) }), slot);

  setAmount = (slot: ModSlot, event: Event) =>
    this.#change(event, (value) => ({ amount: Number(value) }), slot);

  setTarget = (slot: ModSlot, event: Event) =>
    this.#change(
      event,
      (value) => {
        const [type = "", id = "0", name = ""] = value.split(".");

        return { type, id: Number(id), name };
      },
      slot,
    );

  toggleBipolar = (slot: ModSlot) =>
    this.patch.changeModulation({ ...slot, isBipolar: !slot.isBipolar });

  <template>
    <section class="panel matrix" aria-label="Modulation matrix">
      <table>
        <thead>
          <tr>
            <th>Source</th>
            <th>Amount</th>
            <th>Direction</th>
            <th>Goes to</th>
            <th>Scaled by</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {{#each this.rows key="index" as |slot|}}
            <tr>
              <td>
                <select aria-label="Source" {{on "change" (fn this.setSource slot)}}>
                  {{#each SOURCE_LIST as |source|}}
                    <option value={{source.id}} selected={{eq source.id slot.source}}>
                      {{source.label}}
                    </option>
                  {{/each}}
                </select>
              </td>
              <td><div class="amount">
                  <input
                    type="range"
                    min="-100"
                    max="100"
                    step="0.5"
                    aria-label="Amount"
                    value={{slot.amount}}
                    {{on "input" (fn this.setAmount slot)}}
                  />
                  <output>{{round slot.amount}}%</output>
                </div></td>
              <td>
                <button
                  type="button"
                  class="direction"
                  aria-pressed="{{slot.isBipolar}}"
                  {{on "click" (fn this.toggleBipolar slot)}}
                >{{if slot.isBipolar "Both ways" "One way"}}</button>
              </td>
              <td>
                <select aria-label="Goes to" {{on "change" (fn this.setTarget slot)}}>
                  {{#unless (this.isListed slot)}}
                    <option value="" selected>{{this.describe slot}}</option>
                  {{/unless}}
                  {{#each this.targets as |group|}}
                    <optgroup label={{group.label}}>
                      {{#each group.targets as |target|}}
                        <option value={{target.key}} selected={{this.isTarget slot target}}>
                          {{group.label}}:
                          {{target.label}}
                        </option>
                      {{/each}}
                    </optgroup>
                  {{/each}}
                </select>
              </td>
              <td>
                <select aria-label="Scaled by" {{on "change" (fn this.setAux slot)}}>
                  <option value="0" selected={{eq slot.aux 0}}>Nothing</option>
                  {{#each SOURCE_LIST as |source|}}
                    <option value={{source.id}} selected={{eq source.id slot.aux}}>
                      {{source.label}}
                    </option>
                  {{/each}}
                </select>
              </td>
              <td>
                <Button
                  @variant="bare"
                  aria-label="Remove"
                  @onClick={{fn this.patch.removeModulation slot}}
                ><Icon @svg={{CloseSvg}} /></Button>
              </td>
            </tr>
          {{else}}
            <tr>
              <td colspan="6" class="empty">
                Nothing is modulated. Drag an envelope or LFO onto a knob, or add a row.
              </td>
            </tr>
          {{/each}}
        </tbody>
      </table>
      <Button @disabled={{this.isFull}} @onClick={{this.add}}>
        <:start><Icon @svg={{AddSvg}} /></:start>
        <:text>Add a row</:text>
      </Button>
    </section>

    <style scoped>
      .matrix {
        justify-items: start;
        align-items: start;
        overflow-y: auto;
        scrollbar-width: thin;
      }

      table {
        width: 100%;
        border-collapse: collapse;
      }

      th {
        padding: 0.3rem 0.5rem;
        font-size: 0.75rem;
        font-weight: 500;
        color: #9fb2d9;
        text-align: left;
      }

      td {
        padding: 0.2rem 0.5rem;
        border-top: 1px solid var(--app-line);
      }

      select,
      .direction {
        height: 1.7rem;
        font: inherit;
        font-size: 0.8rem;
        color: #cbd8f5;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .direction {
        width: 6rem;
        cursor: pointer;
      }

      .direction[aria-pressed="true"] {
        color: var(--app-accent-2);
        border-color: var(--app-accent-2);
      }

      .amount {
        display: flex;
        gap: 0.5rem;
        align-items: center;
      }

      input {
        width: 12rem;
        accent-color: var(--app-accent-2);
      }

      output {
        width: 3rem;
        font-size: 0.8rem;
        font-variant-numeric: tabular-nums;
      }

      .empty {
        padding: 3rem;
        color: #7f93bf;
        text-align: center;
      }
    </style>
  </template>
}

function round(value: number) {
  return Math.round(value);
}
