import Component from "@glimmer/component";
import { service } from "@ember/service";

import { soundId } from "#serum/compile.ts";
import { oscillatorFile } from "#serum/document.ts";
import { FRAME_SIZE, FRAME_STRIDE, type Wavetable } from "#synth/wavetable.ts";
import { COLORS, paint } from "#utils/canvas.ts";

import type PatchService from "#services/patch.ts";
import type SynthService from "#services/synth.ts";
import type { Sample } from "#synth/sample.ts";

const FRAMES_SHOWN = 24;
const POINTS = 128;
/** How high the waves are at most, compared with their width */
const TALLEST = 0.7;

function drawTable(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  { frames, data }: Wavetable,
  position?: number,
) {
  const count = Math.min(frames, FRAMES_SHOWN);
  // a tall view does not pull the waves up, and they stay in the middle
  const size = Math.min(height, width * TALLEST);
  const top = (height - size) / 2;
  const depth = size * 0.42;
  const line = (frame: number, back: number) => {
    const from = Math.floor(frame) * FRAME_STRIDE;
    const to = Math.min(frames - 1, Math.floor(frame) + 1) * FRAME_STRIDE;
    const mix = frame - Math.floor(frame);
    const left = width * 0.04 + back * width * 0.16;
    const middle = top + size * 0.72 - back * depth;

    context.beginPath();

    for (let i = 0; i <= POINTS; i++) {
      const at = Math.floor((i / POINTS) * FRAME_SIZE);
      const value = data[from + at]! * (1 - mix) + data[to + at]! * mix;

      context.lineTo(left + (i / POINTS) * width * 0.76, middle - value * size * 0.2);
    }

    context.stroke();
  };

  if (position === undefined) {
    context.lineWidth = 1;
    context.strokeStyle = COLORS.faint;

    // from the back to the front
    for (let i = count - 1; i >= 0; i--) {
      const back = count === 1 ? 0 : i / (count - 1);

      line(back * (frames - 1), back);
    }

    return;
  }

  context.lineWidth = 1.8;
  context.strokeStyle = COLORS.accent;
  context.shadowColor = COLORS.accent;
  context.shadowBlur = 6;
  line(position * (frames - 1), frames === 1 ? 0 : position);
}

function drawSample(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  { left }: Sample,
  start: number,
  end: number,
) {
  const perPixel = left.length / width;

  for (let x = 0; x < width; x++) {
    let peak = 0;
    const from = Math.floor(x * perPixel);
    // enough to see the shape, also for long recordings
    const step = Math.max(1, Math.floor(perPixel / 40));

    for (let i = from; i < from + perPixel; i += step)
      peak = Math.max(peak, Math.abs(left[i] ?? 0));

    const isUsed = x / width >= start && x / width <= end;

    context.fillStyle = isUsed ? COLORS.accent : COLORS.faint;
    context.fillRect(x, height / 2 - (peak * height) / 2.2, 1, Math.max(1, (peak * height) / 1.1));
  }
}

/** The wavetable or the recording of an oscillator */
export class SoundView extends Component<{ Args: { id: number } }> {
  @service declare patch: PatchService;
  @service declare synth: SynthService;

  get sound() {
    const { patch, synth } = this;

    void patch.revision;

    const file = oscillatorFile(patch.file.state, this.args.id);

    return file && synth.sounds.get(soundId(file))?.sound;
  }

  /** 0 to 1, with the modulations when a note plays */
  get position() {
    const setting = this.patch.setting("WTOsc", this.args.id, "kParamTablePos");

    if (this.patch.modulationsOf(setting).length > 0) {
      const { targets, positions, voices } = this.synth.status;
      const at = targets.indexOf(setting.index);

      if (at >= 0 && voices > 0) return positions[at]!;
    }

    return setting.position;
  }

  draw = (context: CanvasRenderingContext2D, width: number, height: number) => {
    const { sound } = this;
    const { id } = this.args;

    if (!sound) return;

    if (sound.kind === "wavetable") {
      drawTable(context, width, height, sound.wavetable);
    } else {
      const sample = sound.kind === "sample" ? sound.sample : sound.zones[0]!;
      const share = (name: string) => this.patch.setting("Oscillator", id, name).value / 100;

      drawSample(context, width, height, sample, share("kParamStart"), share("kParamEnd"));
    }
  };

  drawPosition = (context: CanvasRenderingContext2D, width: number, height: number) => {
    const { sound } = this;

    if (sound?.kind === "wavetable")
      drawTable(context, width, height, sound.wavetable, this.position);
  };

  <template>
    <canvas {{paint this.draw}} aria-hidden="true"></canvas>
    <canvas {{paint this.drawPosition}} aria-hidden="true"></canvas>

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
