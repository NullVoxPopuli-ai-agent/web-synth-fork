import Component from "@glimmer/component";
import { service } from "@ember/service";

import WarningSvg from "@material-symbols/svg-600/outlined/warning.svg";
import { Dialog } from "nvp.ui/dialog";

import { Icon } from "#components/icon.gts";

import { FolderPicker } from "./folder-picker.gts";

import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";

/** Says what of the preset is missing, or sounds different from Serum */
export class Report extends Component {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  get report() {
    return this.patch.compiled.report;
  }

  get different() {
    const { parts, settings, modulations } = this.report;

    return parts.length + settings.length + modulations.length;
  }

  get text() {
    const missing = this.synth.missing.length;
    const parts = [
      missing > 0 && `${missing} sound ${missing === 1 ? "file is" : "files are"} missing`,
      this.different > 0 &&
        `${this.different} ${this.different === 1 ? "thing" : "things"} not played here`,
      this.patch.beyondSerum.length > 0 && "has extras that Serum lacks",
      this.patch.lostInExport.length > 0 && "an export loses something",
    ];

    return parts.filter(Boolean).join(", ");
  }

  <template>
    {{#if this.text}}
      <Dialog as |d|>
        <button
          type="button"
          class="notice"
          data-test-report
          {{d.focusOnClose}}
          {{on "click" d.open}}
        >
          <Icon @svg={{WarningSvg}} />
          {{this.text}}
        </button>
        <d.Dialog class="report" @title="How this preset differs from Serum">
          {{#if this.synth.missing.length}}
            <h3>Sound files that are not here yet</h3>
            <p>
              Until they are, a basic wavetable plays in place of a missing one, and a missing
              sample is silent.
            </p>
            <FolderPicker />
            <ul>
              {{#each this.synth.missing as |file|}}<li><code>{{file.path}}</code></li>{{/each}}
            </ul>
          {{/if}}
          {{#if this.patch.beyondSerum.length}}
            <h3>Serum does not have this</h3>
            <p>
              The export is off while the preset uses it. You can still save the preset here, or
              share it as a link. Turn these off on the Extras page to export.
            </p>
            <ul data-test-beyond>
              {{#each this.patch.beyondSerum as |feature|}}<li>{{feature}}</li>{{/each}}
            </ul>
          {{/if}}
          {{#if this.patch.lostInExport.length}}
            <h3>Not in an export</h3>
            <p>Serum has this too, but how it writes it to a file is not known yet.</p>
            <ul>
              {{#each this.patch.lostInExport as |setting|}}<li>{{setting}}</li>{{/each}}
            </ul>
          {{/if}}
          {{#if this.different}}
            <h3>Not played or not known here</h3>
            <p>These stay in the preset, and an export still has them.</p>
            <ul>
              {{#each this.report.parts as |part|}}<li>{{part}}</li>{{/each}}
              {{#each this.report.modulations as |modulation|}}
                <li>Modulation: {{modulation}}</li>
              {{/each}}
              {{#each this.report.settings as |setting|}}<li>{{setting}}</li>{{/each}}
            </ul>
          {{/if}}
        </d.Dialog>
      </Dialog>
    {{/if}}

    <style scoped>
      .notice {
        display: inline-flex;
        gap: 0.4rem;
        align-items: center;
        height: 1.7rem;
        padding: 0 0.6rem;
        font: inherit;
        font-size: 0.78rem;
        color: #ffb454;
        white-space: nowrap;
        cursor: pointer;
        background: rgb(255 180 84 / 0.1);
        border: 1px solid rgb(255 180 84 / 0.5);
        border-radius: 0.3rem;
      }

      .report {
        --dialog-width: 40rem;
      }

      h3 {
        margin: 0;
        font-size: 1rem;
      }

      p {
        margin: 0.3rem 0;
      }

      ul {
        padding-left: 1.2rem;
        margin: 0.5rem 0 1rem;
      }
    </style>
  </template>
}
