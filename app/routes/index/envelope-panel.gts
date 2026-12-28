import Component from "@glimmer/component";
import { tracked } from "@glimmer/tracking";
import { service } from "@ember/service";

import { bend } from "#synth/curve.ts";
import { SOURCES } from "#synth/patch.ts";
import { measure, Size } from "#utils/size.ts";

import { Control } from "./control.gts";
import { SourceChip } from "./source-chip.gts";

import type PatchService from "#services/patch.ts";

const STEPS = 24;

const ENVELOPES = [0, 1, 2, 3];
const sourceOf = (id: number) => SOURCES.env + id;

export class EnvelopePanel extends Component {
  @service declare patch: PatchService;

  @tracked id = 0;

  size = new Size(400, 110);

  select = (id: number) => (this.id = id);

  read(name: string) {
    return this.patch.setting("Env", this.id, name).value;
  }

  get path() {
    const { width, height } = this.size;
    const position = (name: string) => this.patch.setting("Env", this.id, name).position;
    // the same curve as the knobs, so that short and long times both show
    const widths = ["kParamAttack", "kParamHold", "kParamDecay", "kParamRelease"].map(
      (name) => position(name) * width * 0.3,
    );
    const sustain = this.read("kParamSustain") ** 2;
    const points: [number, number][] = [];
    let x = 4;
    const segment = (length: number, from: number, to: number, amount: number) => {
      for (let i = 0; i <= STEPS; i++) {
        points.push([x + (length * i) / STEPS, from + (to - from) * bend(i / STEPS, amount)]);
      }

      x += length;
    };

    segment(widths[0]!, this.read("kParamStart"), 1, this.read("kParamCurve1") / 100);
    segment(widths[1]!, 1, 1, 0.5);
    segment(widths[2]!, 1, sustain, this.read("kParamCurve2") / 100);
    segment(width * 0.12, sustain, sustain, 0.5);
    segment(widths[3]!, sustain, this.read("kParamEnd"), this.read("kParamCurve3") / 100);

    return points
      .map(
        ([px, py], i) =>
          `${i ? "L" : "M"} ${px.toFixed(1)} ${(height - 6 - py * (height - 14)).toFixed(1)}`,
      )
      .join(" ");
  }

  get area() {
    return `${this.path} V ${this.size.height} H 4 Z`;
  }

  <template>
    <section class="panel" aria-label="Envelopes">
      <header>
        {{#each ENVELOPES as |id|}}
          <SourceChip
            @source={{sourceOf id}}
            @isActive={{eq id this.id}}
            @onClick={{fn this.select id}}
          />
        {{/each}}
      </header>

      <svg {{measure this.size}} aria-hidden="true">
        <path class="area" d={{this.area}} />
        <path class="line" d={{this.path}} />
      </svg>

      <div class="knobs">
        <Control @type="Env" @id={{this.id}} @name="kParamAttack" />
        <Control @type="Env" @id={{this.id}} @name="kParamHold" />
        <Control @type="Env" @id={{this.id}} @name="kParamDecay" />
        <Control @type="Env" @id={{this.id}} @name="kParamSustain" />
        <Control @type="Env" @id={{this.id}} @name="kParamRelease" />
        <Control @type="Env" @id={{this.id}} @name="kParamCurve1" @label="A curve" />
        <Control @type="Env" @id={{this.id}} @name="kParamCurve2" @label="D curve" />
        <Control @type="Env" @id={{this.id}} @name="kParamCurve3" @label="R curve" />
      </div>
    </section>

    <style scoped>
      header {
        display: flex;
        gap: 0.3rem;
      }

      svg {
        width: 100%;
        flex: 1;
        min-height: 0;
        background: #080d1a;
        border: 1px solid var(--app-line);
        border-radius: 0.35rem;
      }

      .line {
        fill: none;
        stroke: var(--app-accent);
        stroke-width: 2;
      }

      .area {
        fill: rgb(34 230 255 / 0.12);
      }

      .knobs {
        display: flex;
        justify-content: space-between;
      }

      @container editor (width < 78rem) {
        .knobs {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          justify-items: center;
        }
      }
    </style>
  </template>
}
