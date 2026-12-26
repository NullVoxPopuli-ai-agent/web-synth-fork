import { Control } from "./control.gts";
import { SoundPicker } from "./sound-picker.gts";

import type { TOC } from "@ember/component/template-only";

const NOISE = 3;
const SUB = 4;

/** The sub oscillator and the noise */
export const SidePanel: TOC<object> = <template>
  <div class="side">
    <section class="panel" aria-label="Sub">
      <header>
        <Control @type="Oscillator" @id={{SUB}} @name="kParamEnable" @label="Sub" />
        <Control @type="SubOsc" @id={{SUB}} @name="kParamShape" />
      </header>
      <div class="knobs">
        <Control @type="Oscillator" @id={{SUB}} @name="kParamOctave" />
        <Control @type="Oscillator" @id={{SUB}} @name="kParamPan" />
        <Control @type="Oscillator" @id={{SUB}} @name="kParamVolume" />
      </div>
      <Control @type="RoutingSlot" @id={{SUB}} @name="kParamRoutingDest" />
    </section>

    <section class="panel" aria-label="Noise">
      <header>
        <Control @type="Oscillator" @id={{NOISE}} @name="kParamEnable" @label="Noise" />
        <Control @type="NoiseOsc" @id={{NOISE}} @name="kParamNoiseType" />
      </header>
      <SoundPicker @id={{NOISE}} />
      <div class="knobs">
        <Control @type="NoiseOsc" @id={{NOISE}} @name="kParamInitialPhase" />
        <Control @type="NoiseOsc" @id={{NOISE}} @name="kParamRandomPhase" />
        <Control @type="NoiseOsc" @id={{NOISE}} @name="kParamColor" />
      </div>
      <div class="knobs">
        <Control @type="Oscillator" @id={{NOISE}} @name="kParamPan" />
        <Control @type="Oscillator" @id={{NOISE}} @name="kParamVolume" />
      </div>
      <header>
        <Control @type="NoiseOsc" @id={{NOISE}} @name="kParamOneShot" />
        <Control @type="NoiseOsc" @id={{NOISE}} @name="kParamPitchTrack" />
      </header>
      <Control @type="RoutingSlot" @id={{NOISE}} @name="kParamRoutingDest" />
    </section>
  </div>

  <style scoped>
    .side {
      display: grid;
      grid-template-rows: auto 1fr;
      gap: 0.5rem;
    }

    header {
      display: flex;
      gap: 0.3rem;
      justify-content: space-between;
    }

    .knobs {
      display: flex;
      justify-content: space-around;
    }
  </style>
</template>;
