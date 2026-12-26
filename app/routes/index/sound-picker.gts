import Component from "@glimmer/component";
import { service } from "@ember/service";

import FolderSvg from "@material-symbols/svg-600/outlined/folder_open.svg";

import { Icon } from "#components/icon.gts";
import { loadSound } from "#files/sounds.ts";
import { type FileKind, isDefaultTable, oscillatorFile } from "#serum/document.ts";
import { fromFiles } from "#utils/upload.ts";

import type FilesService from "#services/files.ts";
import type { UploadedFile } from "#services/files.ts";
import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";

const DEFAULT = "S2 Tables/Default Shapes.wav";
const nameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1).replace(/\.\w+$/, "");

export interface Signature {
  Args: {
    /** Of the oscillator: 0 to 2, or 3 for the noise */
    id: number;
  };
}

/** Which wavetable or recording an oscillator plays */
export class SoundPicker extends Component<Signature> {
  @service declare files: FilesService;
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  get current() {
    void this.patch.revision;

    return oscillatorFile(this.patch.file.state, this.args.id);
  }

  get kind(): FileKind {
    if (this.args.id === 3) return "noise";

    return this.patch.setting("Oscillator", this.args.id, "kParamType").value === 0
      ? "wavetable"
      : "sample";
  }

  get isMissing() {
    const path = this.current?.path;

    return this.synth.missing.some((file) => file.path === path);
  }

  get options() {
    const { current, kind } = this;
    const paths = this.files.list(kind);

    if (kind === "wavetable" && !paths.some(isDefaultTable)) paths.unshift(DEFAULT);
    if (current && !paths.includes(current.path)) paths.unshift(current.path);

    return paths;
  }

  isCurrent = (path: string) => path === this.current?.path;

  choose = async (event: Event) => {
    if (event.target instanceof HTMLSelectElement) await this.#use(event.target.value);
  };

  upload = async (event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) return;

    const uploads: UploadedFile[] = fromFiles(event.target.files ?? []);

    event.target.value = "";
    this.files.add(uploads);
    if (uploads[0]) await this.#use(uploads[0].path);
  };

  async #use(path: string) {
    const info = { frames: 9 * 2048, channels: 1, sampleRate: 44100 };
    const file = path ? await this.files.find(path) : undefined;

    if (file) {
      try {
        const loaded = await loadSound(this.kind, path, file, (next) =>
          this.files.findNext(path, next),
        );

        Object.assign(info, loaded.info);
      } catch (error) {
        console.warn(`Could not read ${path}`, error);
      }
    }

    if (!this.isDestroying) this.patch.setOscillatorFile(this.args.id, path, info);
  }

  <template>
    <div class="picker" data-missing={{this.isMissing}}>
      <select
        aria-label="Sound file"
        title={{if this.isMissing "This file is not here yet. Add your Serum 2 folder."}}
        {{on "change" this.choose}}
      >
        {{#unless this.current}}<option value="" selected>No file</option>{{/unless}}
        {{#each this.options key="@identity" as |path|}}
          <option value={{path}} selected={{this.isCurrent path}}>{{nameOf path}}</option>
        {{/each}}
      </select>
      <label class="upload" title="Use a file from your computer">
        <Icon @svg={{FolderSvg}} />
        <input
          type="file"
          aria-label="Use a file from your computer"
          accept=".wav,.aif,.aiff,.flac,.mp3,.ogg"
          {{on "change" this.upload}}
        />
      </label>
    </div>

    <style scoped>
      .picker {
        display: flex;
        gap: 0.3rem;
      }

      select {
        flex: 1;
        min-width: 0;
        height: 1.6rem;
        padding: 0 0.4rem;
        font: inherit;
        font-size: 0.78rem;
        color: var(--app-accent);
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .picker[data-missing] select {
        color: #ffb454;
        border-color: #ffb454;
      }

      .upload {
        display: grid;
        place-items: center;
        width: 1.7rem;
        cursor: pointer;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .upload:focus-within {
        outline: 2px solid var(--app-accent);
      }

      input {
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
      }
    </style>
  </template>
}
