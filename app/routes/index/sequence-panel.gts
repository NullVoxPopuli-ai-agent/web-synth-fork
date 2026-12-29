import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import PlaySvg from "@material-symbols/svg-600/outlined/play_arrow.svg";
import StopSvg from "@material-symbols/svg-600/outlined/stop.svg";

import { Icon } from "#components/icon.gts";
import { setClipLength } from "#serum/clips.ts";
import { SHAPES } from "#synth/params.ts";
import { arpStep, clipSpeed } from "#synth/sequence.ts";
import { stepName } from "#utils/labels.ts";

import { Control } from "./control.gts";
import { NoteGrid } from "./note-grid.gts";

import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";
import type { ModuleType } from "#synth/params.ts";

const SLOTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const PATTERN = SHAPES.indexOf("Pattern");
const numberOf = (id: number) => id + 1;

/** Serum's arpeggiator and its clips, with 12 slots each */
export class SequencePanel extends Component {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  @tracked clip = 0;

  #isOn(type: ModuleType, id: number, name: string) {
    return this.patch.setting(type, id, name).isOn;
  }

  get arp() {
    return Math.round(this.patch.setting("Arp", 0, "kParamActiveClipID").value);
  }

  get isPattern() {
    return this.patch.setting("ArpClip", this.arp, "kParamShape").value === PATTERN;
  }

  get step() {
    if (!this.#isOn("ArpClip", this.arp, "kParamBeatSync")) return "Free";

    return stepName(
      arpStep(
        this.patch.setting("ArpClip", this.arp, "kParamRate").value,
        this.#isOn("ArpClip", this.arp, "kParamDotted"),
        this.#isOn("ArpClip", this.arp, "kParamTriplets"),
      ),
    );
  }

  get speed() {
    const speed = clipSpeed(
      this.patch.setting("MidiClip", this.clip, "kParamRate").value,
      this.#isOn("MidiClip", this.clip, "kParamDotted"),
      this.#isOn("MidiClip", this.clip, "kParamTriplets"),
    );

    return `${Number(speed.toPrecision(3))}x`;
  }

  get clipPosition() {
    return this.synth.status.clipPositions[this.clip] ?? -1;
  }

  selectArp = (id: number) => this.patch.setting("Arp", 0, "kParamActiveClipID").set(id);
  selectClip = (id: number) => (this.clip = id);

  hasNotes = (id: number) => this.patch.clip("MidiClip", id).notes.length > 0;

  isPlaying = (id: number) => (this.synth.status.clipPositions[id] ?? -1) >= 0;

  toggleClip = (id: number) => {
    this.clip = id;
    this.synth.toggleClip(id);
  };

  lengthOf = (type: "ArpClip" | "MidiClip", id: number) => {
    const { start, end } = this.patch.clip(type, id);

    return end > start ? end - start : 4;
  };

  setLength = (type: "ArpClip" | "MidiClip", id: number, event: Event) => {
    if (!(event.target instanceof HTMLInputElement)) return;

    const beats = Number(event.target.value);

    if (beats > 0 && beats <= 128)
      this.patch.editClip(type, id, (module) => setClipLength(module, beats));
  };

  <template>
    <div class="sequence">
      <section class="panel" aria-label="Arpeggiator">
        <header>
          <h2>Arpeggiator</h2>
          <Control @type="Arp" @name="kParamEnabled" data-test-arp />
          <Control @type="Global" @name="kParamNoteLatch" />
          <div class="slots" role="group" aria-label="Slot of the arpeggiator">
            {{#each SLOTS as |id|}}
              <button
                type="button"
                aria-pressed="{{eq id this.arp}}"
                {{on "click" (fn this.selectArp id)}}
              >{{numberOf id}}</button>
            {{/each}}
          </div>
        </header>

        <div class="controls">
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamShape" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamRate" />
          <output>{{this.step}}</output>
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamBeatSync" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamDotted" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamTriplets" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamGate" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamChance" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamOffset" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamRepeats" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamThru" />
        </div>
        <div class="controls">
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamTransposeShift" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamTransposeRange" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamTransposeShape" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamTranspose" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamVeloEnabled" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamVeloDecay" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamVeloTarget" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamVeloRetrig" />
        </div>
        <div class="controls">
          <h3>Start again</h3>
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamLaunchRetrig" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamNoteRetrig" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamBeatRetrig" />
          <Control @type="ArpClip" @id={{this.arp}} @name="kParamRetrigRate" />
          <h3>Swing</h3>
          <Control @type="Global" @name="kParamSwing" />
          <Control @type="Global" @name="kParamSwingDiv" />
        </div>

        {{#if this.isPattern}}
          <div class="controls">
            <label>
              Beats
              <input
                type="number"
                min="0.25"
                max="128"
                step="0.25"
                value={{this.lengthOf "ArpClip" this.arp}}
                {{on "change" (fn this.setLength "ArpClip" this.arp)}}
              />
            </label>
            <Control @type="ArpClip" @id={{this.arp}} @name="kParamPlaybackMode" />
            <Control @type="ArpClip" @id={{this.arp}} @name="kParamStepAction" />
            <Control @type="ArpClip" @id={{this.arp}} @name="kParamRangeWrapMode" />
            <Control @type="ArpClip" @id={{this.arp}} @name="kParamWrapTranspose" />
          </div>
          <NoteGrid @type="ArpClip" @id={{this.arp}} @position={{this.synth.status.arpPosition}} />
          <p>Row 1 is the lowest key that you hold, row 2 the next one, and so on.</p>
        {{/if}}
      </section>

      <section class="panel" aria-label="Clips">
        <header>
          <h2>Clips</h2>
          <Control @type="ClipPlayer" @name="kParamEnabled" />
          <Control @type="ClipPlayer" @name="kParamMonoClipTrigger" />
        </header>
        <p>With clips on, the lowest keys (C-1 to B-1) start them. The buttons always work.</p>
        <div class="clips">
          {{#each SLOTS as |id|}}
            <div class="clip" data-has-notes={{this.hasNotes id}}>
              <button
                type="button"
                aria-label="{{if (this.isPlaying id) 'Stop' 'Play'}} clip {{numberOf id}}"
                {{on "click" (fn this.toggleClip id)}}
              ><Icon @svg={{if (this.isPlaying id) StopSvg PlaySvg}} /></button>
              <button
                type="button"
                aria-pressed="{{eq id this.clip}}"
                {{on "click" (fn this.selectClip id)}}
              >{{numberOf id}}</button>
            </div>
          {{/each}}
        </div>
        <div class="controls">
          <label>
            Beats
            <input
              type="number"
              min="0.25"
              max="128"
              step="0.25"
              value={{this.lengthOf "MidiClip" this.clip}}
              {{on "change" (fn this.setLength "MidiClip" this.clip)}}
            />
          </label>
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamRate" />
          <output>{{this.speed}}</output>
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamDotted" />
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamTriplets" />
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamTranspose" />
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamPlaybackMode" />
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamLaunchQuantize" />
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamLaunchRetrig" />
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamVelocityTrigger" />
          <Control @type="MidiClip" @id={{this.clip}} @name="kParamNoteGate" />
        </div>
        <NoteGrid @type="MidiClip" @id={{this.clip}} @position={{this.clipPosition}} />
      </section>
    </div>

    <style scoped>
      .sequence {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 0.5rem;
        min-height: 100%;
      }

      @container sequence (width >= 56rem) {
        .sequence {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      h2,
      h3 {
        margin: 0;
        font-size: 0.85rem;
        color: #9fb2d9;
      }

      h3 {
        font-size: 0.75rem;
        font-weight: 500;
      }

      p {
        margin: 0;
        font-size: 0.75rem;
        color: #7f93bf;
      }

      header,
      .controls,
      .slots,
      .clips {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        align-items: center;
      }

      .slots,
      .clip {
        display: flex;
        gap: 2px;
      }

      .slots button,
      .clip button {
        display: inline-grid;
        place-items: center;
        min-width: 1.6rem;
        height: 1.5rem;
        padding: 0 0.3rem;
        font: inherit;
        font-size: 0.72rem;
        color: #7f93bf;
        cursor: pointer;
        background: #131c33;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }

      .clip[data-has-notes] button {
        color: #dbe7ff;
        border-color: rgb(34 230 255 / 0.5);
      }

      .slots button[aria-pressed="true"],
      .clip button[aria-pressed="true"] {
        color: #041018;
        background: var(--app-accent);
      }

      output {
        min-width: 4rem;
        font-size: 0.75rem;
        color: #dbe7ff;
      }

      label {
        display: flex;
        gap: 0.4rem;
        align-items: center;
        font-size: 0.75rem;
      }

      input {
        width: 4.5rem;
        height: 1.5rem;
        font: inherit;
        color: #dbe7ff;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.3rem;
      }
    </style>
  </template>
}
