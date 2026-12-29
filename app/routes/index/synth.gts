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
import { PresetBrowser } from "./preset-browser.gts";
import { ScopesPanel } from "./scopes-panel.gts";
import { SequencePanel } from "./sequence-panel.gts";
import { SidePanel } from "./side-panel.gts";
import { TopBar } from "./top-bar.gts";

import type Owner from "@ember/owner";
import type LibraryService from "#services/library.ts";

const PAGES = ["Oscillators", "Matrix", "Global", "Extras"] as const;

type Page = (typeof PAGES)[number];

/** A saved layout has the places in this list, so a new tile goes at the end */
const TILES = ["editor", "effects", "keyboard", "scopes", "presets", "sequence"] as const;

/** The tiles that can be closed */
const EXTRAS = ["scopes", "presets", "sequence"] as const;

type Extra = (typeof EXTRAS)[number];

const OPEN_KEY = "web-synth:open-tiles";

/** The keyboard asks for less than its `@minHeight`, so it starts at that height */
const LAYOUT: WindowLayout = {
  orientation: "vertical",
  sizes: [95, 5],
  first: {
    orientation: "horizontal",
    sizes: [76, 24],
    first: TILES.indexOf("editor"),
    second: TILES.indexOf("effects"),
  },
  second: TILES.indexOf("keyboard"),
};

/** Below this, the editor and a list beside it do not fit, so the presets open in a dialog */
const LARGE = "(width >= 80rem)";

/** The tiles that were open on the last visit */
function readOpen(): ReadonlySet<Extra> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(OPEN_KEY) ?? "[]");

    return new Set(EXTRAS.filter((t) => (saved as Extra[]).includes(t)));
  } catch {
    // the storage is blocked, or has something else in it
    return new Set();
  }
}

function writeOpen(open: ReadonlySet<Extra>) {
  try {
    localStorage.setItem(OPEN_KEY, JSON.stringify([...open]));
  } catch {
    // the storage is blocked, and the tiles still work
  }
}

export class Synth extends Component {
  @service declare library: LibraryService;

  @tracked page: Page = "Oscillators";
  @tracked isDropping = false;
  @tracked openTiles = readOpen();
  @tracked isLarge: boolean;

  #effects: HTMLElement | undefined;
  #large = window.matchMedia(LARGE);

  constructor(owner: Owner, args: object) {
    super(owner, args);

    this.isLarge = this.#large.matches;
    this.#large.addEventListener("change", this.resized);
  }

  willDestroy() {
    super.willDestroy();
    this.#large.removeEventListener("change", this.resized);
  }

  resized = (event: MediaQueryListEvent) => {
    if (event.matches && this.openTiles.has("presets")) this.splitEffectsNext();
    this.isLarge = event.matches;
  };

  get showsScopes() {
    return this.openTiles.has("scopes");
  }

  get showsSequence() {
    return this.openTiles.has("sequence");
  }

  /** The tile stays open in the saved list on a small screen, and comes back on a large one */
  get showsPresets() {
    return this.isLarge && this.openTiles.has("presets");
  }

  get tiles() {
    return TILES.filter(
      (tile) =>
        (tile !== "scopes" || this.showsScopes) &&
        (tile !== "presets" || this.showsPresets) &&
        (tile !== "sequence" || this.showsSequence),
    );
  }

  /** A saved layout knows a tile by its place in the list, so each list has a layout of its own */
  get layoutKey() {
    return `web-synth:layout:${this.tiles.join("+")}`;
  }

  rememberEffects = modifier((element: HTMLElement) => {
    this.#effects = element;
  });

  /**
   * A new tile splits the tile that was used last, and there is no other way to say which.
   * This makes it the effects, because the editor needs its width. It does not bubble, so that
   * only the tiles notice it.
   */
  splitEffectsNext() {
    this.#effects?.dispatchEvent(new PointerEvent("pointerdown"));
  }

  toggle = (tile: Extra) => {
    const open = new Set(this.openTiles);

    if (!open.delete(tile)) {
      this.splitEffectsNext();
      open.add(tile);
    }

    this.openTiles = open;
    writeOpen(open);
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
      <TopBar
        @showsScopes={{this.showsScopes}}
        @toggleScopes={{fn this.toggle "scopes"}}
        @showsSequence={{this.showsSequence}}
        @toggleSequence={{fn this.toggle "sequence"}}
        @showsPresets={{this.showsPresets}}
        @togglePresets={{if this.isLarge (fn this.toggle "presets")}}
      />

      <TileTree
        class="tiles"
        @tiles={{this.tiles}}
        @defaultLayout={{LAYOUT}}
        @storageKey={{this.layoutKey}}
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
            @decorations={{false}}
            @size={{45}}
            @minWidth="280px"
            @minHeight="180px"
            @onClose={{fn this.toggle "scopes"}}
          >
            <ScopesPanel />
          </Tile>
        {{else if (eq tile "presets")}}
          <Tile
            class="presets-tile"
            @title="Presets"
            @decorations={{false}}
            @size={{50}}
            @minWidth="280px"
            @minHeight="240px"
            @onClose={{fn this.toggle "presets"}}
          >
            <PresetBrowser @isTile={{true}} />
          </Tile>
        {{else if (eq tile "sequence")}}
          <Tile
            class="sequence-tile"
            @title="Arp & clips"
            @decorations={{false}}
            @size={{50}}
            @minWidth="280px"
            @minHeight="240px"
            @onClose={{fn this.toggle "sequence"}}
          >
            <SequencePanel />
          </Tile>
        {{else if (eq tile "keyboard")}}
          <Tile
            class="keyboard-tile"
            @title="Keyboard"
            @decorations={{false}}
            @size={{12}}
            @minWidth="480px"
            @minHeight="110px"
          >
            <Keyboard />
          </Tile>
        {{else}}
          <Tile
            class="effects-tile"
            @title="Effects"
            @decorations={{false}}
            @size={{24}}
            @minWidth="280px"
            @minHeight="180px"
            {{this.rememberEffects}}
          >
            <EffectsPanel />
          </Tile>
        {{/if}}
      </TileTree>
    </main>

    <style scoped>
      .synth {
        display: grid;
        grid-template-rows: auto 1fr;
        grid-template-columns: minmax(0, 1fr);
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
      .tiles .scopes-tile :global(.nvp__window__body),
      .tiles .presets-tile :global(.nvp__window__body),
      .tiles .sequence-tile :global(.nvp__window__body) {
        /* the strip that moves the tile is on the top padding */
        padding: var(--padding-3) 0.5rem 0.5rem;
        scrollbar-width: thin;
      }

      /* the arpeggiator and the clips are side by side where they fit */
      .tiles .sequence-tile :global(.nvp__window__body) {
        container: sequence / inline-size;
      }

      /* its toolbar sticks to the top, and has the padding instead */
      .tiles .effects-tile :global(.nvp__window__body) {
        padding-top: 0;
      }

      .tiles .keyboard-tile :global(.nvp__window__body) {
        padding: var(--padding-3) 0.4rem 0.4rem;
        overflow: hidden;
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
