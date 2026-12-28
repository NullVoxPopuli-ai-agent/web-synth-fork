import Component from "@glimmer/component";
import { service } from "@ember/service";

import { modifier } from "ember-modifier";
import { ToggleButton } from "nvp.ui/toggle-button";

import { ScopeView } from "./scope-view.gts";

import type ScopesService from "#services/scopes.ts";
import type SynthService from "#services/synth.ts";

const SPANS = [5, 10, 20, 50, 100];

/** A scope for each place in the engine that is chosen, to see what each step does to the sound */
export class ScopesPanel extends Component {
  @service declare scopes: ScopesService;
  @service declare synth: SynthService;

  /** The engine only copies the sound of the places that are on the screen */
  listen = modifier(() => {
    this.synth.listenTo(this.scopes.shown.map(({ name }) => name));
  });

  willDestroy() {
    super.willDestroy();
    this.synth.listenTo([]);
  }

  setSpan = (event: Event) => {
    if (event.target instanceof HTMLSelectElement)
      this.scopes.milliseconds = Number(event.target.value);
  };

  toggleFit = () => (this.scopes.isFitted = !this.scopes.isFitted);

  <template>
    <div class="scopes" {{this.listen}}>
      <header>
        <div class="places" role="group" aria-label="Places to show">
          {{#each this.scopes.places key="key" as |place|}}
            <button
              type="button"
              class="place"
              aria-pressed="{{this.scopes.isChosen place}}"
              data-off={{not place.isOn}}
              title={{unless place.isOn "This is off"}}
              {{on "click" (fn this.scopes.toggle place)}}
            >{{place.label}}</button>
          {{/each}}
        </div>
        <label>
          Time
          <select {{on "change" this.setSpan}}>
            {{#each SPANS as |span|}}
              <option value={{span}} selected={{eq span this.scopes.milliseconds}}>
                {{span}}
                ms
              </option>
            {{/each}}
          </select>
        </label>
        <ToggleButton
          @pressed={{this.scopes.isFitted}}
          @onClick={{this.toggleFit}}
          @tooltip="Make quiet sounds as high as loud ones"
        >Fit height</ToggleButton>
      </header>

      {{#each this.scopes.shown key="key" as |place|}}
        <ScopeView @name={{place.name}} @label={{place.label}} />
      {{else}}
        <p class="empty">Pick what to look at above.</p>
      {{/each}}
    </div>

    <style scoped>
      .scopes {
        display: grid;
        grid-template-rows: auto;
        grid-template-columns: minmax(0, 1fr);
        grid-auto-rows: minmax(6rem, 1fr);
        gap: 0.5rem;
        height: 100%;
      }

      header {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        align-items: center;
        justify-content: space-between;
        padding-top: 0.5rem;
      }

      .places {
        display: flex;
        flex: 1 0 100%;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .place {
        height: 1.6rem;
        padding: 0 0.5rem;
        font: inherit;
        font-size: 0.75rem;
        color: #cbd8f5;
        white-space: nowrap;
        cursor: pointer;
        background: #131c33;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .place[data-off] {
        color: #7f93bf;
        border-style: dashed;
      }

      .place[aria-pressed="true"] {
        color: var(--app-accent);
        border-color: var(--app-accent);
      }

      label {
        display: flex;
        gap: 0.4rem;
        align-items: center;
        font-size: 0.75rem;
      }

      select {
        height: 1.6rem;
        font: inherit;
        color: #b7c7ea;
        background: #131c33;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .empty {
        margin: 0;
        padding: 1rem;
        color: #7f93bf;
        text-align: center;
      }
    </style>
  </template>
}
