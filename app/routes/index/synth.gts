import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import { modifier } from "ember-modifier";
import { ButtonGroup } from "nvp.ui/button-group";
import { Tile, TileTree, type WindowLayout } from "nvp.ui/tile-tree";
import { ToggleButton } from "nvp.ui/toggle-button";

import { fromDrop } from "#utils/pick.ts";

import { EffectsPanel } from "./effects-panel.gts";
import { EnvelopePanel } from "./envelope-panel.gts";
import { ExtrasPage } from "./extras-page.gts";
import { FilterPanel } from "./filter-panel.gts";
import { GlobalPage } from "./global-page.gts";
import { Keyboard } from "./keyboard.gts";
import { LfoPanel } from "./lfo-panel.gts";
import { Macros } from "./macros.gts";
import { MatrixPage } from "./matrix-page.gts";
import { OscillatorPanel } from "./oscillator-panel.gts";
import { ScopesPanel } from "./scopes-panel.gts";
import { SequencePage } from "./sequence-page.gts";
import { SidePanel } from "./side-panel.gts";
import { TopBar } from "./top-bar.gts";

import type LibraryService from "#services/library.ts";

const PAGES = ["Oscillators", "Matrix", "Arp & clips", "Global", "Extras"] as const;

type Page = (typeof PAGES)[number];

/** The saved layout knows a tile by its place in this list, so a new one goes at the end */
const TILES = ["editor", "effects", "scopes"] as const;
const LAYOUT_KEY = "web-synth:layout";

const LAYOUT: WindowLayout = {
  orientation: "horizontal",
  sizes: [76, 24],
  first: TILES.indexOf("editor"),
  second: TILES.indexOf("effects"),
};

const isIn = (layout: WindowLayout | null, tile: number): boolean =>
  typeof layout === "object" && layout !== null
    ? isIn(layout.first, tile) || isIn(layout.second, tile)
    : layout === tile;

/** The scopes come back after a reload when their tile was open, and the layout knows that */
function hadScopes() {
  try {
    const layout = JSON.parse(localStorage.getItem(LAYOUT_KEY) ?? "null") as WindowLayout | null;

    return isIn(layout, TILES.indexOf("scopes"));
  } catch {
    // the storage is blocked, or has something else in it
    return false;
  }
}

export class Synth extends Component {
  @service declare library: LibraryService;

  @tracked page: Page = "Oscillators";
  @tracked isDropping = false;
  @tracked showsScopes = hadScopes();

  #effects: HTMLElement | undefined;

  get tiles() {
    return this.showsScopes ? TILES : TILES.filter((tile) => tile !== "scopes");
  }

  rememberEffects = modifier((element: HTMLElement) => {
    this.#effects = element;
  });

  toggleScopes = () => {
    // A new tile splits the tile that was used last, and there is no other way to say which.
    // This makes it the effects, because the editor needs its width. It does not bubble, so that
    // only the tiles notice it.
    if (!this.showsScopes) this.#effects?.dispatchEvent(new PointerEvent("pointerdown"));
    this.showsScopes = !this.showsScopes;
  };

  open = (page: Page) => (this.page = page);

  dragOver = (event: DragEvent) => {
    if (!event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    this.isDropping = true;
  };

  dragLeave = (event: DragEvent) => {
    // it also fires when the pointer moves on to a child
    if (event.relatedTarget === null) this.isDropping = false;
  };

  drop = async (event: DragEvent) => {
    this.isDropping = false;
    // the preset list takes its own files
    if (event.defaultPrevented || !event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();

    const { presets } = await this.library.add(await fromDrop(event.dataTransfer));

    if (presets[0]) this.library.open(presets[0].id);
  };

  <template>
    <main
      class="synth"
      data-dropping={{this.isDropping}}
      {{on "dragover" this.dragOver}}
      {{on "dragleave" this.dragLeave}}
      {{on "drop" this.drop}}
    >
      <TopBar @showsScopes={{this.showsScopes}} @toggleScopes={{this.toggleScopes}} />

      <TileTree
        class="tiles"
        @tiles={{this.tiles}}
        @defaultLayout={{LAYOUT}}
        @storageKey={{LAYOUT_KEY}}
        @resizeLabel="Resize the tiles"
        as |tile|
      >
        {{#if (eq tile "editor")}}
          <Tile
            class="editor-tile"
            @title="Editor"
            @decorations={{false}}
            @minWidth="960px"
            @minHeight="620px"
          >
            <div class="editor">
              <nav>
                <ButtonGroup aria-label="Pages">
                  {{#each PAGES as |page|}}
                    <ToggleButton @pressed={{eq this.page page}} @onClick={{fn this.open page}}>
                      {{page}}
                    </ToggleButton>
                  {{/each}}
                </ButtonGroup>
              </nav>

              {{#if (eq this.page "Oscillators")}}
                <div class="top">
                  <SidePanel />
                  <OscillatorPanel @id={{0}} />
                  <OscillatorPanel @id={{1}} />
                  <OscillatorPanel @id={{2}} />
                  <div class="filters">
                    <FilterPanel @id={{0}} />
                    <FilterPanel @id={{1}} />
                  </div>
                </div>
              {{else if (eq this.page "Matrix")}}
                <MatrixPage />
              {{else if (eq this.page "Arp & clips")}}
                <SequencePage />
              {{else if (eq this.page "Extras")}}
                <ExtrasPage />
              {{else}}
                <GlobalPage />
              {{/if}}

              <div class="bottom">
                <Macros />
                <EnvelopePanel />
                <LfoPanel />
              </div>
            </div>
          </Tile>
        {{else if (eq tile "scopes")}}
          <Tile
            class="scopes-tile"
            @title="Scopes"
            @size={{45}}
            @minWidth="280px"
            @minHeight="180px"
            @closeLabel="Close the scopes"
            @onClose={{this.toggleScopes}}
          >
            <ScopesPanel />
          </Tile>
        {{else}}
          <Tile
            class="effects-tile"
            @title="Effects"
            @size={{24}}
            @minWidth="280px"
            @minHeight="180px"
            {{this.rememberEffects}}
          >
            <EffectsPanel />
          </Tile>
        {{/if}}
      </TileTree>

      <Keyboard />
    </main>

    <style scoped>
      .synth {
        display: grid;
        grid-template-rows: auto 1fr auto;
        gap: 0.5rem;
        height: 100vh;
        min-height: 60rem;
        padding: 0.3rem 0.75rem 0.6rem;
      }

      .synth[data-dropping] {
        outline: 3px dashed var(--app-accent);
        outline-offset: -6px;
      }

      .synth .tiles {
        --tile-tree-gap: 0.5rem;

        padding: 0;
      }

      /* the panels in it have their own borders, and the effects are the tile to drag */
      .tiles .editor-tile {
        background: none;
        border: 0;
        border-radius: 0;
      }

      .tiles .editor-tile :global(.nvp__window__drag-strip) {
        display: none;
      }

      .tiles .editor-tile :global(.nvp__window__body) {
        padding: 0;
        overflow: hidden;
      }

      .tiles .effects-tile :global(.nvp__window__body),
      .tiles .scopes-tile :global(.nvp__window__body) {
        padding: 0 0.5rem 0.5rem;
        scrollbar-width: thin;
      }

      .editor {
        display: grid;
        grid-template-rows: auto minmax(0, 1fr) 19rem;
        grid-template-columns: minmax(0, 1fr);
        gap: 0.5rem;
        height: 100%;
        container: editor / inline-size;
      }

      .top {
        display: grid;
        grid-template-rows: minmax(27rem, 1fr);
        grid-template-columns: 13rem repeat(3, minmax(0, 1fr)) 17rem;
        gap: 0.5rem;
        min-height: 0;
        overflow-y: auto;
        scrollbar-width: thin;
      }

      .filters {
        display: grid;
        grid-template-rows: 1fr 1fr;
        gap: 0.5rem;
        min-height: 0;
      }

      .bottom {
        display: grid;
        grid-template-columns: 17rem 1fr 1.25fr;
        gap: 0.5rem;
        min-height: 0;
      }

      /* too narrow for five columns: the filters and the small sources go below */
      @container editor (width < 78rem) {
        .top {
          grid-template-rows: minmax(27rem, 1fr) 25rem;
          grid-template-columns: repeat(6, minmax(0, 1fr));
        }

        .top > * {
          grid-column: span 2;
        }

        .top > :first-child {
          grid-row: 2;
        }

        .filters {
          grid-template-rows: auto;
          grid-template-columns: 1fr 1fr;
          grid-column: span 4;
        }
      }
    </style>
  </template>
}
