import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import { soundId } from "#serum/compile.ts";
import { oscillatorFile } from "#serum/document.ts";
import { SOURCES } from "#synth/patch.ts";

import { Control } from "./control.gts";
import { SoundPicker } from "./sound-picker.gts";
import { SoundView } from "./sound-view.gts";
import { SourceChip } from "./source-chip.gts";

import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";
import type { ModuleType } from "#synth/params.ts";

const TYPES: ModuleType[] = ["WTOsc", "MultiSampleOsc", "SampleOsc", "GranularOsc", "SpectralOsc"];

/** The knobs that only one type of oscillator has */
const OWN: Partial<Record<ModuleType, string[]>> = {
  WTOsc: ["kParamUnisonWTPos", "kParamXfadeMode"],
  MultiSampleOsc: [
    "kParamEnvOverride",
    "kParamEnvAttack",
    "kParamEnvHold",
    "kParamEnvDecay",
    "kParamEnvSustain",
    "kParamEnvRelease",
    "kParamVelTrackOverride",
    "kParamVelTrack",
  ],
  GranularOsc: [
    "kParamDensity",
    "kParamGrainLength",
    "kParamWindowShape",
    "kParamWindowParam",
    "kParamWindowSkew",
    "kParamRandomPan",
    "kParamRandomOffset",
    "kParamRandomPitch",
    "kParamRandomDir",
    "kParamRandomGain",
    "kParamRandomGrainLength",
    "kParamUnisonTrigPattern",
  ],
  SpectralOsc: [
    "kParamSpecFltShift",
    "kParamSpecFltWetDry",
    "kParamFreqLo",
    "kParamFreqHi",
    "kParamTransients",
    "kParamPhaseLock",
    "kParamLoHiIsSmooth",
  ],
};

const SAMPLE_KNOBS = [
  "kParamStart",
  "kParamEnd",
  "kParamLoopMode",
  "kParamLoopStart",
  "kParamLoopEnd",
  "kParamLoopCrossfade",
  "kParamReverse",
];
const SCAN_KNOBS = ["kParamScanRate", "kParamManualPositionMode", "kParamPosition"];
const MORE_KNOBS = [
  "kParamCoarsePit",
  "kParamHzOffset",
  "kParamUnisonRange",
  "kParamUnisonStereo",
  "kParamUnisonWarp",
  "kParamUnisonWarp2",
  "kParamUnisonStack",
  "kParamDetuneMode",
  "kParamKeyZoneMin",
  "kParamKeyZoneMax",
  "kParamVelocityZoneMin",
  "kParamVelocityZoneMax",
  "kParamPitchTrack",
  "kParamPitchBendTrack",
];

export class OscillatorPanel extends Component<{ Args: { id: number } }> {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  @tracked showsMore = false;

  toggleMore = () => (this.showsMore = !this.showsMore);

  get title() {
    return `Osc ${"ABC"[this.args.id]}`;
  }

  get type() {
    return TYPES[this.patch.setting("Oscillator", this.args.id, "kParamType").value] ?? "WTOsc";
  }

  get isWavetable() {
    return this.type === "WTOsc";
  }

  get isOn() {
    return this.patch.setting("Oscillator", this.args.id, "kParamEnable").isOn;
  }

  get source() {
    return SOURCES.oscillator + this.args.id;
  }

  get own() {
    return OWN[this.type] ?? [];
  }

  get playback() {
    if (this.isWavetable) return [];

    return this.type === "GranularOsc" || this.type === "SpectralOsc"
      ? [...SAMPLE_KNOBS, ...SCAN_KNOBS]
      : SAMPLE_KNOBS;
  }

  get frames() {
    void this.patch.revision;

    const file = oscillatorFile(this.patch.file.state, this.args.id);
    const sound = file && this.synth.sounds.get(soundId(file))?.sound;

    return sound?.kind === "wavetable" ? sound.wavetable.frames : undefined;
  }

  /** Some waves of the built-in presets take up to a second to compute */
  get isLoading() {
    void this.patch.revision;

    const { missing, sounds } = this.synth;
    const file = this.isOn && oscillatorFile(this.patch.file.state, this.args.id);

    if (!file) return false;

    const id = soundId(file);

    return !sounds.has(id) && !missing.some((other) => soundId(other) === id);
  }

  <template>
    <section class="panel oscillator" aria-label={{this.title}} data-off={{not this.isOn}}>
      <header>
        <Control @type="Oscillator" @id={{@id}} @name="kParamEnable" @label={{this.title}} />
        <Control @type="Oscillator" @id={{@id}} @name="kParamType" />
        <SourceChip @source={{this.source}} @label="Out" />
        <button
          type="button"
          class="more"
          aria-pressed="{{this.showsMore}}"
          {{on "click" this.toggleMore}}
        >More</button>
      </header>

      <SoundPicker @id={{@id}} />

      {{#if this.showsMore}}
        <div class="knobs extra">
          {{#each this.own key="@identity" as |name|}}
            <Control @type={{this.type}} @id={{@id}} @name={{name}} />
          {{/each}}
          {{#each this.playback key="@identity" as |name|}}
            <Control @type="Oscillator" @id={{@id}} @name={{name}} />
          {{/each}}
          {{#each MORE_KNOBS as |name|}}
            <Control @type="Oscillator" @id={{@id}} @name={{name}} />
          {{/each}}
        </div>
      {{else}}
        <div class="view">
          <SoundView @id={{@id}} />
          {{#if this.isLoading}}<span class="loading">Loading the sound</span>{{/if}}
          {{#if this.frames}}<span class="frames" data-test-frames>{{this.frames}}
              frames</span>{{/if}}
        </div>

        <div class="pitch">
          <Control @type="Oscillator" @id={{@id}} @name="kParamOctave" />
          <Control @type="Oscillator" @id={{@id}} @name="kParamPitch" />
          <Control @type="Oscillator" @id={{@id}} @name="kParamFine" />
          {{#if this.isWavetable}}
            <Control @type="WTOsc" @id={{@id}} @name="kParamInitialPhase" />
            <Control @type="WTOsc" @id={{@id}} @name="kParamRandomPhase" />
          {{else}}
            <Control @type="Oscillator" @id={{@id}} @name="kParamStart" />
            <Control @type="Oscillator" @id={{@id}} @name="kParamScanRate" />
          {{/if}}
        </div>
      {{/if}}

      <div class="warps">
        <Control @type={{this.type}} @id={{@id}} @name="kParamWarpMenu" />
        <Control @type={{this.type}} @id={{@id}} @name="kParamWarp" @label="Amount" />
        <Control @type={{this.type}} @id={{@id}} @name="kParamWarpMenu2" />
        <Control @type={{this.type}} @id={{@id}} @name="kParamWarp2" @label="Amount" />
      </div>

      <div class="knobs">
        {{#if this.isWavetable}}
          <Control @type="WTOsc" @id={{@id}} @name="kParamTablePos" />
        {{/if}}
        <Control @type="Oscillator" @id={{@id}} @name="kParamUnison" />
        <Control @type="Oscillator" @id={{@id}} @name="kParamDetune" />
        <Control @type="Oscillator" @id={{@id}} @name="kParamDetuneWid" />
        <Control @type="Oscillator" @id={{@id}} @name="kParamPan" />
        <Control @type="Oscillator" @id={{@id}} @name="kParamVolume" />
      </div>

      <div class="routing">
        <Control @type="RoutingSlot" @id={{@id}} @name="kParamRoutingDest" />
        <Control @type="RoutingSlot" @id={{@id}} @name="kParamFilterBalance" />
        <Control @type="RoutingSlot" @id={{@id}} @name="kParamFXBus1Level" />
        <Control @type="RoutingSlot" @id={{@id}} @name="kParamFXBus2Level" />
      </div>
    </section>

    <style scoped>
      .oscillator[data-off] > :not(header) {
        opacity: 0.45;
      }

      header,
      .routing,
      .warps {
        display: flex;
        gap: 0.35rem;
        align-items: center;
      }

      .more {
        height: 1.5rem;
        margin-left: auto;
        font: inherit;
        font-size: 0.72rem;
        color: #b7c7ea;
        cursor: pointer;
        background: none;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .more[aria-pressed="true"] {
        color: var(--app-accent);
        border-color: var(--app-accent);
      }

      .view {
        position: relative;
        flex: 1;
        min-height: 5rem;
        background: #080d1a;
        border: 1px solid var(--app-line);
        border-radius: 0.35rem;
      }

      .frames {
        position: absolute;
        right: 0.4rem;
        bottom: 0.2rem;
        font-size: 0.65rem;
        color: #7f93bf;
      }

      .loading {
        position: absolute;
        inset: 0;
        display: grid;
        place-content: center;
        font-size: 0.72rem;
        color: #7f93bf;
        animation: appear 0.1s 0.2s backwards;
      }

      /* most sounds are there before anyone could read it */
      @keyframes appear {
        from {
          opacity: 0;
        }
      }

      .knobs,
      .pitch {
        display: flex;
        justify-content: space-between;
      }

      .warps {
        justify-content: space-between;
      }

      .extra {
        flex: 1;
        flex-wrap: wrap;
        gap: 0.5rem 0.3rem;
        place-content: start;
        align-items: center;
        min-height: 5rem;
        max-height: 14.5rem;
        padding-top: 1.2rem;
        overflow-y: auto;
        scrollbar-width: thin;
      }

      .routing {
        justify-content: space-between;
        padding-top: 0.35rem;
        border-top: 1px solid var(--app-line);
      }
    </style>
  </template>
}
