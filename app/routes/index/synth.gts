import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import { ButtonGroup } from "nvp.ui/button-group";
import { ToggleButton } from "nvp.ui/toggle-button";

import { fromDrop } from "#utils/pick.ts";

import { Cables } from "./cables.gts";
import { EffectsPage } from "./effects-page.gts";
import { EnvelopePanel } from "./envelope-panel.gts";
import { ExtrasPage } from "./extras-page.gts";
import { FilterPanel } from "./filter-panel.gts";
import { GlobalPage } from "./global-page.gts";
import { Keyboard } from "./keyboard.gts";
import { LfoPanel } from "./lfo-panel.gts";
import { Macros } from "./macros.gts";
import { MatrixPage } from "./matrix-page.gts";
import { OscillatorPanel } from "./oscillator-panel.gts";
import { SequencePage } from "./sequence-page.gts";
import { SidePanel } from "./side-panel.gts";
import { TopBar } from "./top-bar.gts";

import type LibraryService from "#services/library.ts";

const PAGES = ["Oscillators", "Effects", "Matrix", "Arp & clips", "Global", "Extras"] as const;

type Page = (typeof PAGES)[number];

export class Synth extends Component {
  @service declare library: LibraryService;

  @tracked page: Page = "Oscillators";
  @tracked isDropping = false;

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
      <TopBar />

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
      {{else if (eq this.page "Effects")}}
        <EffectsPage />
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

      <Keyboard />
      <Cables />
    </main>

    <style scoped>
      .synth {
        display: grid;
        grid-template-rows: auto auto minmax(27rem, 1fr) 19rem auto;
        gap: 0.5rem;
        height: 100vh;
        min-height: 60rem;
        padding: 0.3rem 0.75rem 0.6rem;
      }

      .synth[data-dropping] {
        outline: 3px dashed var(--app-accent);
        outline-offset: -6px;
      }

      .top {
        display: grid;
        grid-template-columns: 13rem repeat(3, minmax(0, 1fr)) 17rem;
        gap: 0.5rem;
        min-height: 0;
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
    </style>
  </template>
}
