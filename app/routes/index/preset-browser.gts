import Component from "@glimmer/component";
import { cached, tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import DeleteSvg from "@material-symbols/svg-600/outlined/delete.svg";
import FolderSvg from "@material-symbols/svg-600/outlined/folder_open.svg";
import { Button } from "nvp.ui/button";
import { FileDrop } from "nvp.ui/file-drop";
import { StatusBar } from "nvp.ui/status-bar";

import { Icon } from "#components/icon.gts";
import { fromFiles, pickFolder } from "#utils/upload.ts";

import type FilesService from "#services/files.ts";
import type { UploadedFile } from "#services/files.ts";
import type LibraryService from "#services/library.ts";
import type { PresetEntry, UploadResult } from "#services/library.ts";
import type PatchService from "#services/patch.ts";

const count = (number: number, word: string) => `${number} ${word}${number === 1 ? "" : "s"}`;

/** The presets, and the ways to add more */
export class PresetBrowser extends Component {
  @service declare files: FilesService;
  @service declare library: LibraryService;
  @service declare patch: PatchService;

  @tracked query = "";
  @tracked folder: string | undefined;
  @tracked isBusy = false;
  @tracked result: UploadResult | undefined;

  @cached
  get folders() {
    const counts = new Map<string, number>();

    for (const { folder } of this.library.entries)
      counts.set(folder, (counts.get(folder) ?? 0) + 1);

    return [...counts].map(([name, total]) => ({ name, total }));
  }

  get entries() {
    const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);

    return this.library.entries.filter(({ name, author, folder, tags }) => {
      if (this.folder !== undefined && folder !== this.folder) return false;

      const text = [name, author, folder, ...tags].join(" ").toLowerCase();

      return words.every((word) => text.includes(word));
    });
  }

  get resultText() {
    const { result } = this;

    if (!result) return "";

    const parts = [
      result.presets.length > 0 && count(result.presets.length, "preset"),
      result.sounds > 0 && count(result.sounds, "sound file"),
    ].filter(Boolean);

    return parts.length > 0 ? `Added ${parts.join(" and ")}.` : "";
  }

  isOpen = ({ id }: PresetEntry) => id === this.patch.storedId;

  search = (event: Event) => {
    if (event.target instanceof HTMLInputElement) this.query = event.target.value;
  };

  choose = (folder: string | undefined) => (this.folder = folder);

  isFolder = (name: string | undefined) => name === this.folder;

  dismiss = () => (this.result = undefined);

  addFiles = (files: File[]) => this.#add(fromFiles(files));

  addFolder = async (event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) return;

    const uploads = fromFiles(event.target.files ?? []);

    event.target.value = "";
    await this.#add(uploads);
  };

  async #add(uploads: UploadedFile[]) {
    if (uploads.length === 0) return;

    this.isBusy = true;

    const result = await this.library.upload(uploads);

    if (this.isDestroying) return;
    this.isBusy = false;
    this.result = result;

    const [first] = result.presets;

    // one preset is there to be played, but a whole folder is there to be looked through
    if (first && result.presets.length === 1) this.library.open(first.id);
  }

  <template>
    <div class="browser">
      <div class="add">
        <FileDrop @accept=".SerumPreset,.serumpreset" @multiple={{true}} @onFiles={{this.addFiles}}>
          Drop Serum 2 presets here, or click to choose them
        </FileDrop>
        <div class="folder">
          <label class="pick">
            <Icon @svg={{FolderSvg}} />
            Add your Serum 2 folder
            <input
              type="file"
              multiple
              data-test-folder
              {{pickFolder}}
              {{on "change" this.addFolder}}
            />
          </label>
          <p>
            Presets only have the names of their wavetables and samples. They are in the folder
            <code>Xfer Records/Serum 2 Presets</code>. Everything stays in this browser.
          </p>
        </div>
      </div>

      {{#if this.isBusy}}
        <StatusBar @variant="progress">Reading your files</StatusBar>
      {{else if this.result}}
        {{#if this.resultText}}
          <StatusBar @variant="success" @onDismiss={{this.dismiss}}>{{this.resultText}}</StatusBar>
        {{/if}}
        {{#if this.result.problems.length}}
          <StatusBar @variant="error" @onDismiss={{this.dismiss}}>
            {{#each this.result.problems as |problem|}}
              <div>{{problem.name}}: {{problem.reason}}</div>
            {{/each}}
          </StatusBar>
        {{/if}}
      {{/if}}

      <input
        type="search"
        aria-label="Search presets"
        placeholder="Search by name, author, folder or tag"
        value={{this.query}}
        {{on "input" this.search}}
      />

      <div class="lists">
        <ul class="folders" aria-label="Folders">
          <li>
            <button
              type="button"
              aria-pressed="{{this.isFolder undefined}}"
              {{on "click" (fn this.choose undefined)}}
            >All <span>{{this.library.entries.length}}</span></button>
          </li>
          {{#each this.folders key="name" as |folder|}}
            <li>
              <button
                type="button"
                aria-pressed="{{this.isFolder folder.name}}"
                {{on "click" (fn this.choose folder.name)}}
              >{{folder.name}} <span>{{folder.total}}</span></button>
            </li>
          {{/each}}
        </ul>

        <ul class="presets" aria-label="Presets">
          {{#each this.entries key="id" as |entry|}}
            <li>
              <button
                type="button"
                class="preset"
                aria-pressed="{{this.isOpen entry}}"
                {{on "click" (fn this.library.open entry.id)}}
              >
                <strong>{{entry.name}}</strong>
                <span>{{entry.author}}</span>
                <span>{{#each entry.tags as |tag index|}}{{if index ", "}}{{tag}}{{/each}}</span>
              </button>
              {{#unless entry.isStarter}}
                <Button
                  @variant="bare"
                  aria-label="Remove {{entry.name}}"
                  @onClick={{fn this.library.remove entry.id}}
                ><Icon @svg={{DeleteSvg}} /></Button>
              {{/unless}}
            </li>
          {{else}}
            <li class="empty">No preset matches this.</li>
          {{/each}}
        </ul>
      </div>
    </div>

    <style scoped>
      .browser {
        display: grid;
        gap: 0.75rem;
      }

      .add {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
      }

      .folder {
        display: grid;
        gap: 0.4rem;
        align-content: start;
      }

      .folder p {
        margin: 0;
        font-size: 0.8rem;
        color: #9fb2d9;
      }

      .pick {
        position: relative;
        display: inline-flex;
        gap: 0.5rem;
        align-items: center;
        justify-self: start;
        padding: 0.35rem 0.8rem;
        color: #041018;
        cursor: pointer;
        background: var(--app-accent);
        border-radius: 0.3rem;
      }

      .pick:focus-within {
        outline: 2px solid var(--app-accent-2);
        outline-offset: 2px;
      }

      .pick input {
        position: absolute;
        width: 1px;
        height: 1px;
        opacity: 0;
      }

      input[type="search"] {
        height: 2.2rem;
        padding: 0 0.7rem;
        font: inherit;
        color: inherit;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .lists {
        display: grid;
        grid-template-columns: 13rem 1fr;
        gap: 0.75rem;
        height: 22rem;
      }

      ul {
        padding: 0;
        margin: 0;
        overflow-y: auto;
        list-style: none;
        scrollbar-width: thin;
      }

      .folders button,
      .preset {
        width: 100%;
        padding: 0.35rem 0.6rem;
        font: inherit;
        font-size: 0.88rem;
        color: inherit;
        text-align: left;
        cursor: pointer;
        background: none;
        border: 0;
        border-radius: 0.3rem;
      }

      .folders button {
        display: flex;
        justify-content: space-between;
      }

      .preset {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr;
        gap: 0.5rem;
      }

      .presets li {
        display: flex;
      }

      span {
        color: #7f93bf;
      }

      button:hover {
        background: #131c33;
      }

      button[aria-pressed="true"] {
        color: var(--app-accent);
        background: rgb(34 230 255 / 0.1);
      }

      .empty {
        padding: 2rem;
        color: #7f93bf;
      }
    </style>
  </template>
}
