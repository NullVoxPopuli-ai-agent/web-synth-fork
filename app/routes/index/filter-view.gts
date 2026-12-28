import Component from "@glimmer/component";
import { service } from "@ember/service";

import { fft } from "#synth/fft.ts";
import { Filter, newFilterSettings } from "#synth/filter.ts";
import { fromKnob } from "#synth/params.ts";
import { BLOCK } from "#synth/warp.ts";
import { COLORS, paint } from "#utils/canvas.ts";

import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";

const SIZE = 4096;
const SAMPLE_RATE = 48000;
/** Quiet, so that the filters that distort still show their curve */
const CLICK = 0.02;
const LOWEST = 20;
const HIGHEST = 20000;
const TOP = 24;
const BOTTOM = -48;

/** Sends a click through the real filter, and draws which frequencies are in what comes out */
export class FilterView extends Component<{ Args: { id: number } }> {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  read(name: string) {
    const setting = this.patch.setting("VoiceFilter", this.args.id, name);

    if (this.patch.modulationsOf(setting).length > 0) {
      const { targets, positions, voices } = this.synth.status;
      const at = targets.indexOf(setting.index);

      if (at >= 0 && voices > 0) return fromKnob(setting.spec, positions[at]!);
    }

    return setting.value;
  }

  get response() {
    const settings = newFilterSettings();
    const left = new Float32Array(SIZE);
    const right = new Float32Array(SIZE);

    settings.type = this.read("kParamType");
    settings.cutoff = this.read("kParamFreq");
    settings.resonance = this.read("kParamReso") / 100;
    settings.variation = this.read("kParamVar") / 100;
    settings.mix = this.read("kParamWet") / 100;
    settings.x = this.read("kParamX");
    settings.y = this.read("kParamY");
    left[0] = CLICK;
    right[0] = CLICK;

    const filter = new Filter(SAMPLE_RATE);

    for (let at = 0; at < SIZE; at += BLOCK) {
      filter.process(
        left.subarray(at, at + BLOCK),
        right.subarray(at, at + BLOCK),
        BLOCK,
        settings,
      );
    }

    const im = new Float32Array(SIZE);

    fft(SIZE).forward(left, im);

    return (hz: number) => {
      const bin = Math.min(SIZE / 2, (hz / SAMPLE_RATE) * SIZE);
      const low = Math.floor(bin);
      const size = (i: number) => Math.hypot(left[i]!, im[i]!) / CLICK;

      return 20 * Math.log10(size(low) + (size(low + 1) - size(low)) * (bin - low) + 1e-6);
    };
  }

  draw = (context: CanvasRenderingContext2D, width: number, height: number) => {
    const { response } = this;
    const y = (db: number) => ((TOP - Math.max(BOTTOM, db)) / (TOP - BOTTOM)) * height;

    context.fillStyle = COLORS.grid;

    for (const hz of [100, 1000, 10000]) {
      context.fillRect((Math.log(hz / LOWEST) / Math.log(HIGHEST / LOWEST)) * width, 0, 1, height);
    }

    context.fillRect(0, y(0), width, 1);
    context.beginPath();
    context.moveTo(0, height);

    for (let x = 0; x <= width; x += 1.5) {
      context.lineTo(x, y(response(LOWEST * (HIGHEST / LOWEST) ** (x / width))));
    }

    context.lineTo(width, height);
    context.fillStyle = COLORS.faint;
    context.fill();
    context.lineWidth = 1.6;
    context.strokeStyle = COLORS.accent;
    context.stroke();
  };

  <template>
    <canvas {{paint this.draw}} aria-hidden="true"></canvas>

    <style scoped>
      canvas {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
    </style>
  </template>
}
