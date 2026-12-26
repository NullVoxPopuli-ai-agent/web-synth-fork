import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import FolderSvg from "@material-symbols/svg-600/outlined/folder_open.svg";

import { Icon } from "#components/icon.gts";
import { canOpenFolders } from "#files/folder.ts";
import { fromFiles, wholeFolder } from "#utils/pick.ts";

import type FilesService from "#services/files.ts";
import type { PickedFile } from "#services/files.ts";
import type LibraryService from "#services/library.ts";

export interface Signature {
  Args: {
    /** Without this, the picker adds the files itself */
    onFiles?: (files: PickedFile[]) => Promise<void>;
  };
}

/** Opens the user's Serum folder, and says where it usually is */
export class FolderPicker extends Component<Signature> {
  @service declare files: FilesService;
  @service declare library: LibraryService;

  @tracked isBusy = false;
  @tracked problem = "";

  canOpen = canOpenFolders();

  get count() {
    return this.library.onDisk.length;
  }

  open = async () => {
    this.isBusy = true;
    this.problem = "";

    try {
      await this.library.pickFolder();
    } catch (error) {
      if (!this.isDestroying) this.problem = error instanceof Error ? error.message : String(error);
    }

    if (!this.isDestroying) this.isBusy = false;
  };

  /** For browsers that cannot open a folder on the disk */
  read = async (event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) return;

    const picked = fromFiles(event.target.files ?? []);

    event.target.value = "";
    if (picked.length === 0) return;
    this.isBusy = true;
    if (this.args.onFiles) await this.args.onFiles(picked);
    else await this.library.add(picked);
    if (!this.isDestroying) this.isBusy = false;
  };

  <template>
    <div class="folder">
      {{#if this.canOpen}}
        <button type="button" class="pick" data-test-open-folder {{on "click" this.open}}>
          <Icon @svg={{FolderSvg}} />
          {{if this.isBusy "Reading the folder" "Open your Serum 2 folder"}}
        </button>
        {{#if this.files.folder}}
          <p data-test-folder-name>
            Reading from
            <code>{{this.files.folder.name}}</code>,
            {{this.count}}
            presets
          </p>
        {{/if}}
        {{#if this.problem}}<p role="alert">{{this.problem}}</p>{{/if}}
      {{/if}}
      <p>Presets only have the names of their wavetables and samples. They are usually here:</p>
      <dl>
        <dt>Mac</dt>
        <dd><code>/Library/Audio/Presets/Xfer Records/Serum 2 Presets</code></dd>
        <dt>Windows</dt>
        <dd><code>Documents\Xfer\Serum 2 Presets</code></dd>
      </dl>
      <label class={{if this.canOpen "once" "pick"}}>
        {{if
          this.canOpen
          "The browser does not allow the folder? Read it once instead."
          "Read your Serum 2 folder"
        }}
        <input type="file" multiple data-test-folder {{wholeFolder}} {{on "change" this.read}} />
      </label>
      {{#unless this.canOpen}}
        <p>
          This browser calls it an upload, but the files only go to this page. You can also close
          this and drop the folder on the synth.
        </p>
      {{/unless}}
      <p>Everything stays on this computer. There is no server.</p>
    </div>

    <style scoped>
      .folder {
        display: grid;
        gap: 0.4rem;
        align-content: start;
      }

      p,
      dl {
        margin: 0;
        font-size: 0.8rem;
        color: #9fb2d9;
      }

      dl {
        display: grid;
        grid-template-columns: auto 1fr;
        gap: 0.15rem 0.6rem;
      }

      dd {
        margin: 0;
        overflow-wrap: anywhere;
      }

      .pick {
        position: relative;
        display: inline-flex;
        gap: 0.4rem;
        align-items: center;
        justify-self: start;
        padding: 0.35rem 0.8rem;
        font: inherit;
        color: #041018;
        cursor: pointer;
        background: var(--app-accent);
        border: 0;
        border-radius: 0.3rem;
      }

      .once {
        position: relative;
        justify-self: start;
        font-size: 0.8rem;
        text-decoration: underline;
      }

      .once:focus-within,
      .pick:focus-within {
        outline: 2px solid var(--app-accent);
      }

      input {
        position: absolute;
        inset: 0;
        width: 100%;
        cursor: pointer;
        opacity: 0;
      }
    </style>
  </template>
}
