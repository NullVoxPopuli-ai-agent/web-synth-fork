import Component from "@glimmer/component";
import { cached, tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import DeleteSvg from "@material-symbols/svg-600/outlined/delete.svg";
import { Button } from "nvp.ui/button";
import { FileDrop } from "nvp.ui/file-drop";
import { StatusBar } from "nvp.ui/status-bar";

import { Icon } from "#components/icon.gts";
import { fromFiles } from "#utils/pick.ts";

import { FolderPicker } from "./folder-picker.gts";

import type FilesService from "#services/files.ts";
import type { PickedFile } from "#services/files.ts";
import type LibraryService from "#services/library.ts";
import type { AddResult, PresetEntry } from "#services/library.ts";
import type PatchService from "#services/patch.ts";

const count = (number: number, word: string) => `${number} ${word}${number === 1 ? "" : "s"}`;

export interface Signature {
  Args: {
    /** Fills the height of a tile, with the list first */
    isTile?: boolean;
  };
}

/** The presets, and the ways to add more */
export class PresetBrowser extends Component<Signature> {
  @service declare files: FilesService;
  @service declare library: LibraryService;
  @service declare patch: PatchService;

  @tracked query = "";
  @tracked folder: string | undefined;
  @tracked isBusy = false;
  @tracked result: AddResult | undefined;

  /** Before the search, and with the presets of all folders */
  @cached
  get shown() {
    const { entries, onlyDefaultShapes, withDefaultShapes } = this.library;

    return onlyDefaultShapes ? entries.filter(({ id }) => withDefaultShapes.has(id)) : entries;
  }

  @cached
  get folders() {
    const counts = new Map<string, number>();

    // a folder stays in the list when the filter leaves nothing in it
    for (const { folder } of this.library.entries) counts.set(folder, 0);

    for (const { folder, alsoIn } of this.shown) {
      counts.set(folder, (counts.get(folder) ?? 0) + 1);
      if (alsoIn !== undefined) counts.set(alsoIn, (counts.get(alsoIn) ?? 0) + 1);
    }

    return [...counts].map(([name, total]) => ({ name, total }));
  }

  get entries() {
    const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);

    return this.shown.filter(({ name, author, folder, alsoIn, tags }) => {
      if (this.folder !== undefined && folder !== this.folder && alsoIn !== this.folder)
        return false;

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

  addFolder = (files: PickedFile[]) => this.#add(files);

  async #add(picked: PickedFile[]) {
    if (picked.length === 0) return;

    this.isBusy = true;

    const result = await this.library.add(picked);

    if (this.isDestroying) return;
    this.isBusy = false;
    this.result = result;

    const [first] = result.presets;

    // one preset is there to be played, but a whole folder is there to be looked through
    if (first && result.presets.length === 1) this.library.open(first.id);
  }

  <template>
    <div class="browser" data-tile={{@isTile}}>
      <details class="add" open={{not @isTile}}>
        <summary>Add presets</summary>
        <div class="ways">
          <FileDrop
            @accept=".SerumPreset,.serumpreset"
            @multiple={{true}}
            @onFiles={{this.addFiles}}
          >
            Drop Serum 2 presets here, or click to choose them
          </FileDrop>
          <FolderPicker @onFiles={{this.addFolder}} />
        </div>
      </details>

      {{#if this.isBusy}}
        <StatusBar @variant="progress">Reading your files</StatusBar>
      {{else if this.library.problem}}
        <StatusBar @variant="error">{{this.library.problem}}</StatusBar>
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

      <label class="shapes" title="Hides presets with other wavetables, samples or our own waves">
        <input
          type="checkbox"
          data-test-default-shapes
          checked={{this.library.onlyDefaultShapes}}
          {{on "change" this.library.toggleDefaultShapes}}
        />
        Only default shapes
        {{#if this.library.isCheckingShapes}}<span role="status">Reading the presets</span>{{/if}}
      </label>

      <div class="lists">
        <ul class="folders" aria-label="Folders">
          <li>
            <button
              type="button"
              aria-pressed="{{this.isFolder undefined}}"
              {{on "click" (fn this.choose undefined)}}
            >All <span>{{this.shown.length}}</span></button>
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
              {{#unless (or entry.isStarter entry.isOnDisk)}}
                <Button
                  @variant="bare"
                  aria-label="Remove {{entry.name}}"
                  @onClick={{fn this.library.remove entry.id}}
                ><Icon @svg={{DeleteSvg}} /></Button>
              {{/unless}}
            </li>
          {{else}}
            {{#unless this.library.isCheckingShapes}}
              <li class="empty">No preset matches this.</li>
            {{/unless}}
          {{/each}}
        </ul>
      </div>
    </div>

    <style scoped>
      .browser {
        display: grid;
        gap: 0.75rem;
      }

      /* the dialog has room for it, so there is nothing to fold */
      .browser:not([data-tile]) summary {
        display: none;
      }

      summary {
        font-size: 0.88rem;
        color: #9fb2d9;
        cursor: pointer;
      }

      .ways {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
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

      .shapes {
        display: flex;
        gap: 0.4rem;
        align-items: center;
        justify-self: start;
        font-size: 0.88rem;
        cursor: pointer;
      }

      .shapes input {
        margin: 0;
        accent-color: var(--app-accent);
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

      .browser[data-tile] {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        height: 100%;
        container: presets / inline-size;
      }

      .browser[data-tile] input[type="search"] {
        flex: none;
        margin-top: 0.5rem;
      }

      .browser[data-tile] .lists {
        flex: 1;
        height: auto;
        min-height: 10rem;
      }

      .browser[data-tile] .add {
        flex: none;
        order: 1;
      }

      /* the folders go above the list, and wrap */
      @container presets (width < 38rem) {
        .ways {
          grid-template-columns: 1fr;
        }

        .lists {
          grid-template-rows: auto minmax(0, 1fr);
          grid-template-columns: 1fr;
        }

        .folders {
          display: flex;
          flex-wrap: wrap;
          gap: 0.15rem;
          max-height: 6.5rem;
        }

        .folders button {
          gap: 0.4rem;
          padding: 0.2rem 0.5rem;
        }

        .preset {
          grid-template-columns: 1fr auto;
        }

        .preset span:last-child {
          display: none;
        }
      }

      .empty {
        padding: 2rem;
        color: #7f93bf;
      }
    </style>
  </template>
}
