import Component from "@glimmer/component";
import { service } from "@ember/service";

import { Control } from "./control.gts";

import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";

const MACROS = [0, 1, 2, 3, 4, 5, 6, 7];
const macroLabel = (id: number) => `Macro ${id + 1}`;

export class GlobalPage extends Component {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  setTempo = (event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) return;

    const bpm = Number(event.target.value);

    if (bpm >= 20 && bpm <= 400) this.synth.setTempo(bpm);
  };

  nameOf = (id: number) => this.patch.macroName(id);

  rename = (id: number, event: Event) => {
    if (event.target instanceof HTMLInputElement) this.patch.setMacroName(id, event.target.value);
  };

  <template>
    <div class="page">
      <section class="panel">
        <h2>Voices</h2>
        <div class="controls">
          <Control @type="Global" @name="kParamPolyCount" />
          <Control @type="Global" @name="kParamMonoToggle" />
          <Control @type="Global" @name="kParamLegato" />
          <Control @type="Global" @name="kParamLimitSameNotePolyphony" />
        </div>
        <h2>Glide</h2>
        <div class="controls">
          <Control @type="Global" @name="kParamPortamentoTime" @label="Time" />
          <Control @type="Global" @name="kParamPortamentoCurve" @label="Curve" />
          <Control @type="Global" @name="kParamPortaAlways" />
          <Control @type="Global" @name="kParamPortaScaled" />
        </div>
      </section>

      <section class="panel">
        <h2>Tuning</h2>
        <div class="controls">
          <Control @type="Global" @name="kParamTranspose" />
          <Control @type="Global" @name="kParamMasterTuning" />
          <Control @type="Global" @name="kParamGlobalTuning" />
          <Control @type="Global" @name="kParamBendRangeUp" />
          <Control @type="Global" @name="kParamBendRangeDn" />
        </div>
        <h2>Outputs</h2>
        <div class="controls">
          <Control @type="Global" @name="kParamMasterVolume" />
          <Control @type="Global" @name="kParamDirectVol" />
          <Control @type="Global" @name="kParamFXBus1Vol" />
          <Control @type="Global" @name="kParamFXBus1Dest" />
          <Control @type="Global" @name="kParamFXBus2Vol" />
          <Control @type="Global" @name="kParamFXBus2Dest" />
        </div>
      </section>

      <section class="panel">
        <h2>Arpeggiator</h2>
        <p>
          This one belongs to this app. Serum's own arpeggiator patterns stay in your presets, but
          they do not play here yet.
        </p>
        <div class="controls">
          <Control @type="wsArp" @name="kParamEnable" />
          <Control @type="wsArp" @name="hold" />
          <Control @type="wsArp" @name="shape" />
          <Control @type="wsArp" @name="rate" />
          <Control @type="wsArp" @name="feel" />
        </div>
        <div class="controls">
          <Control @type="wsArp" @name="octaves" />
          <Control @type="wsArp" @name="gate" />
          <Control @type="wsArp" @name="repeats" />
          <Control @type="wsArp" @name="chance" />
          <Control @type="wsArp" @name="swing" />
        </div>
      </section>

      <section class="panel">
        <h2>Tempo and macros</h2>
        <label class="field">
          BPM
          <input
            type="number"
            min="20"
            max="400"
            value={{this.synth.bpm}}
            {{on "change" this.setTempo}}
          />
        </label>
        <div class="names">
          {{#each MACROS as |id|}}
            <label class="field">
              {{macroLabel id}}
              <input type="text" value={{this.nameOf id}} {{on "change" (fn this.rename id)}} />
            </label>
          {{/each}}
        </div>
      </section>
    </div>

    <style scoped>
      .page {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.5rem;
        align-content: start;
        overflow-y: auto;
      }

      h2 {
        margin: 0;
        font-size: 0.85rem;
        color: #9fb2d9;
      }

      p {
        margin: 0;
        font-size: 0.8rem;
        color: #7f93bf;
      }

      .controls {
        display: flex;
        flex-wrap: wrap;
        gap: 0.6rem;
        align-items: center;
        padding-block: 0.4rem;
      }

      .names {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.4rem 1rem;
      }

      .field {
        display: flex;
        gap: 0.6rem;
        align-items: center;
        font-size: 0.8rem;
        white-space: nowrap;
      }

      input {
        width: 100%;
        max-width: 12rem;
        height: 1.7rem;
        padding: 0 0.4rem;
        font: inherit;
        color: #dbe7ff;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }
    </style>
  </template>
}
