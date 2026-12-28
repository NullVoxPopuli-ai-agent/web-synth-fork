import { Control } from "./control.gts";
import { FilterView } from "./filter-view.gts";

import type { TOC } from "@ember/component/template-only";

const label = (id: number) => `Filter ${id + 1}`;
const routing = (id: number) => id + 5;

export const FilterPanel: TOC<{ Args: { id: number } }> = <template>
  <section class="panel" aria-label={{label @id}}>
    <header>
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamEnable" @label={{label @id}} />
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamType" />
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamKeyTrack" @label="Key" />
    </header>
    <div class="view"><FilterView @id={{@id}} /></div>
    <div class="knobs">
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamFreq" />
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamReso" />
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamDrive" />
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamVar" />
    </div>
    <div class="knobs">
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamStereo" />
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamWet" />
      <Control @type="VoiceFilter" @id={{@id}} @name="kParamLevelOut" />
      <Control @type="RoutingSlot" @id={{routing @id}} @name="kParamRoutingDest" @label="To" />
    </div>
  </section>

  <style scoped>
    header,
    .knobs {
      display: flex;
      gap: 0.3rem;
      align-items: center;
      justify-content: space-between;
    }

    .view {
      position: relative;
      flex: 1;
      min-height: 2.5rem;
      background: #080d1a;
      border: 1px solid var(--app-line);
      border-radius: 0.35rem;
    }
  </style>
</template>;
