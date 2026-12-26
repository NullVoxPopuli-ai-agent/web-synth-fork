import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import FolderSvg from "@material-symbols/svg-600/outlined/folder_open.svg";

import { Icon } from "#components/icon.gts";
import { fromFiles, pickFolder } from "#utils/upload.ts";

import type { UploadedFile } from "#services/files.ts";
import type LibraryService from "#services/library.ts";

export interface Signature {
  Element: HTMLInputElement;
  Args: {
    /** Without this, the picker adds the files itself */
    onFiles?: (files: UploadedFile[]) => Promise<void>;
  };
}

/** Takes the user's whole Serum folder, and says where it usually is */
export class FolderPicker extends Component<Signature> {
  @service declare library: LibraryService;

  @tracked isBusy = false;

  add = async (event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) return;

    const uploads = fromFiles(event.target.files ?? []);

    event.target.value = "";
    if (uploads.length === 0) return;
    this.isBusy = true;
    if (this.args.onFiles) await this.args.onFiles(uploads);
    else await this.library.upload(uploads);
    if (!this.isDestroying) this.isBusy = false;
  };

  <template>
    <div class="folder">
      <label class="pick">
        <Icon @svg={{FolderSvg}} />
        {{if this.isBusy "Reading your files" "Add your Serum 2 folder"}}
        <input
          type="file"
          multiple
          data-test-folder
          {{pickFolder}}
          {{on "change" this.add}}
          ...attributes
        />
      </label>
      <p>Presets only have the names of their wavetables and samples. They are usually here:</p>
      <dl>
        <dt>Mac</dt>
        <dd><code>/Library/Audio/Presets/Xfer Records/Serum 2 Presets</code></dd>
        <dt>Windows</dt>
        <dd><code>Documents\Xfer\Serum 2 Presets</code></dd>
      </dl>
      <p>Everything stays in this browser.</p>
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
        color: #041018;
        cursor: pointer;
        background: var(--app-accent);
        border-radius: 0.3rem;
      }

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
