import Component from "@glimmer/component";
import { service } from "@ember/service";
import { trustHTML } from "@ember/template";

import ScopeSvg from "@material-symbols/svg-600/outlined/airwave.svg";
import LeftSvg from "@material-symbols/svg-600/outlined/chevron_left.svg";
import RightSvg from "@material-symbols/svg-600/outlined/chevron_right.svg";
import DownloadSvg from "@material-symbols/svg-600/outlined/download.svg";
import LibrarySvg from "@material-symbols/svg-600/outlined/library_music.svg";
import PianoSvg from "@material-symbols/svg-600/outlined/piano.svg";
import SequenceSvg from "@material-symbols/svg-600/outlined/queue_music.svg";
import SaveSvg from "@material-symbols/svg-600/outlined/save.svg";
import { Button } from "nvp.ui/button";
import { Dialog } from "nvp.ui/dialog";
import { ToggleButton } from "nvp.ui/toggle-button";

import { Icon } from "#components/icon.gts";
import { saveToDisk } from "#files/folder.ts";
import { asText } from "#serum/cbor.ts";
import { download } from "#utils/pick.ts";

import { Control } from "./control.gts";
import { PresetBrowser } from "./preset-browser.gts";
import { Report } from "./report.gts";
import { Share } from "./share.gts";

import type FilesService from "#services/files.ts";
import type LibraryService from "#services/library.ts";
import type MidiService from "#services/midi.ts";
import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";

export interface Signature {
  Args: {
    showsScopes: boolean;
    toggleScopes: () => void;
    showsSequence: boolean;
    toggleSequence: () => void;
    showsPresets: boolean;
    /** Only where the presets have a tile. Without it, they open in a dialog. */
    togglePresets: (() => void) | undefined;
  };
}

export class TopBar extends Component<Signature> {
  @service declare files: FilesService;
  @service declare library: LibraryService;
  @service declare midi: MidiService;
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  save = async (close: () => void, event: SubmitEvent) => {
    event.preventDefault();

    if (!(event.target instanceof HTMLFormElement)) return;

    const name = asText(new FormData(event.target).get("name")).trim();

    if (!name) return;
    close();
    await this.library.save(name);
  };

  export = async () => {
    const name = this.patch.name.replace(/[\\/:*?"<>|]/g, "-") || "Preset";

    const fileName = `${name}.SerumPreset`;
    const bytes = await this.patch.toSerumBytes();

    try {
      if (!(await saveToDisk(bytes, fileName, this.files.folder))) download(bytes, fileName);
    } catch {
      // the browser does not let the page write there
      download(bytes, fileName);
    }
  };

  get exportProblem() {
    const { beyondSerum } = this.patch;

    return beyondSerum.length === 0
      ? undefined
      : `Serum does not have this: ${beyondSerum.join(", ")}. Turn it off on the Extras page to export.`;
  }

  get midiText() {
    const { status, deviceNames } = this.midi;

    if (status === "unsupported") return "This browser has no MIDI";
    if (status === "denied") return "MIDI is blocked";

    if (deviceNames.length === 0) return "No MIDI controller";

    return deviceNames.join(", ") + (this.midi.isMpe ? " (MPE)" : "");
  }

  get meter() {
    const db = 20 * Math.log10(this.synth.status.peak + 1e-5);

    return trustHTML(`transform: scaleX(${Math.min(1, Math.max(0, (db + 48) / 48)).toFixed(3)})`);
  }

  <template>
    <header class="bar">
      <h1>web<span>synth</span></h1>

      <div class="preset">
        <Button
          @variant="bare"
          aria-label="Previous preset"
          @onClick={{fn this.library.step -1}}
        ><Icon @svg={{LeftSvg}} /></Button>

        <Dialog as |d|>
          <button
            type="button"
            class="name"
            title={{if @showsPresets "Close the preset list" "Open the preset list"}}
            aria-expanded="{{or @showsPresets d.isOpen}}"
            data-test-preset
            {{d.focusOnClose}}
            {{on "click" (or @togglePresets d.open)}}
          >
            <Icon @svg={{LibrarySvg}} />
            <strong>{{this.patch.name}}{{if this.patch.isChanged " *"}}</strong>
            <span>{{this.patch.author}}</span>
          </button>
          <d.Dialog class="presets" @title="Presets">
            {{#if d.isOpen}}<PresetBrowser />{{/if}}
          </d.Dialog>
        </Dialog>

        <Button @variant="bare" aria-label="Next preset" @onClick={{fn this.library.step 1}}><Icon
            @svg={{RightSvg}}
          /></Button>
      </div>

      <Dialog as |d|>
        <Button data-test-save {{d.focusOnClose}} @onClick={{d.open}}>
          <:start><Icon @svg={{SaveSvg}} /></:start>
          <:text>Save</:text>
        </Button>
        <d.Dialog @title="Save preset">
          <form id="save-preset" class="save" {{on "submit" (fn this.save d.close)}}>
            <label>
              Name
              <input name="name" required autocomplete="off" value={{this.patch.name}} />
            </label>
            <Button type="submit" @variant="primary">Save</Button>
          </form>
        </d.Dialog>
      </Dialog>

      <Button
        data-test-export
        @disabled={{this.exportProblem}}
        @tooltip="Save as a .SerumPreset file"
        @onClick={{this.export}}
      >
        <:start><Icon @svg={{DownloadSvg}} /></:start>
        <:text>Export</:text>
      </Button>

      <Share />

      {{#if this.files.lockedFolder}}
        <Button @variant="primary" data-test-unlock @onClick={{this.library.unlockFolder}}>
          Open
          {{this.files.lockedFolder.name}}
          again
        </Button>
      {{/if}}

      <Report />

      <div class="status">
        {{#if (eq this.synth.state "blocked")}}
          <Button @variant="primary" @onClick={{this.synth.resume}}>Turn on the sound</Button>
        {{else if (eq this.synth.state "failed")}}
          <span class="problem" role="alert">{{this.synth.problem}}</span>
        {{/if}}
        {{#if this.library.problem}}
          <span class="problem" role="alert" data-test-problem>{{this.library.problem}}</span>
        {{/if}}
        <span class="midi" data-test-midi title={{this.midiText}}>
          <Icon @svg={{PianoSvg}} />
          {{this.midiText}}
        </span>
        <span class="voices" data-test-voices>{{this.synth.status.voices}} voices</span>
        <div class="meter" aria-hidden="true"><div style={{this.meter}}></div></div>
        <ToggleButton data-test-sequence @pressed={{@showsSequence}} @onClick={{@toggleSequence}}>
          <span class="tile-toggle"><Icon @svg={{SequenceSvg}} /> Arp &amp; clips</span>
        </ToggleButton>
        <ToggleButton data-test-scopes @pressed={{@showsScopes}} @onClick={{@toggleScopes}}>
          <span class="tile-toggle"><Icon @svg={{ScopeSvg}} /> Scopes</span>
        </ToggleButton>
        {{#if this.patch.morphName}}<Control @type="wsMorph" @name="wsPosition" />{{/if}}
        <Control @type="Global" @name="kParamMasterVolume" />
      </div>
    </header>

    <style scoped>
      .bar {
        display: flex;
        gap: 0.6rem;
        align-items: center;
        height: 3.4rem;
      }

      h1 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 300;
        letter-spacing: 0.04em;
      }

      h1 span {
        font-weight: 700;
        color: var(--app-accent);
        text-shadow: 0 0 0.8rem rgb(34 230 255 / 0.6);
      }

      .preset {
        display: flex;
        align-items: center;
        /* it gets smaller before the bar is wider than the window */
        min-width: 13rem;
      }

      .name {
        display: flex;
        gap: 0.6rem;
        align-items: center;
        width: 19rem;
        height: 2.2rem;
        padding: 0 0.8rem;
        overflow: hidden;
        font: inherit;
        color: inherit;
        white-space: nowrap;
        cursor: pointer;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.4rem;
      }

      .name[aria-expanded="true"],
      .name:hover {
        border-color: var(--app-accent);
      }

      .name strong {
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .name span {
        flex-shrink: 100;
        overflow: hidden;
        font-size: 0.78rem;
        color: #7f93bf;
        text-overflow: ellipsis;
      }

      .presets {
        --dialog-width: 60rem;
      }

      .save {
        display: flex;
        gap: 0.75rem;
        align-items: end;
      }

      .save label {
        display: grid;
        flex: 1;
        gap: 0.3rem;
      }

      .save input {
        height: 2.2rem;
        padding: 0 0.6rem;
        font: inherit;
        color: inherit;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .status {
        display: flex;
        gap: 0.75rem;
        align-items: center;
        margin-left: auto;
        font-size: 0.78rem;
        color: #9fb2d9;
      }

      .midi {
        display: flex;
        gap: 0.3rem;
        align-items: center;
        max-width: 13rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .tile-toggle {
        display: flex;
        gap: 0.4rem;
        align-items: center;
      }

      .voices {
        width: 4rem;
        font-variant-numeric: tabular-nums;
      }

      .meter {
        width: 6rem;
        height: 0.4rem;
        overflow: hidden;
        background: #131c33;
        border-radius: 0.2rem;
      }

      .meter div {
        height: 100%;
        background: linear-gradient(to right, var(--app-accent), var(--app-accent-2));
        transform-origin: left;
      }

      .problem {
        color: var(--color-danger);
      }
    </style>
  </template>
}
