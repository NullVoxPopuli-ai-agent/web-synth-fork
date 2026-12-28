import Component from "@glimmer/component";
import { service } from "@ember/service";

import { COLORS, paint } from "#utils/canvas.ts";

import type ScopesService from "#services/scopes.ts";
import type SynthService from "#services/synth.ts";

/** Below this, a fitted wave gets smaller again, so that noise that nobody hears is not big */
const QUIET = 0.004;
/** How much of its height a fitted wave keeps per view after it was louder */
const FALL = 0.93;
const MARGIN = 0.92;

export interface Signature {
  Args: {
    /** One of the names in `TAPS` */
    name: string;
    label: string;
  };
}

/** The wave at one place in the engine: left in cyan, and right in pink where it is different */
export class ScopeView extends Component<Signature> {
  @service declare scopes: ScopesService;
  @service declare synth: SynthService;

  #top = 0;

  get trace() {
    // the trace itself is not tracked, and gets its sound right before each status
    void this.synth.status;

    return this.synth.traces.get(this.args.name);
  }

  get length() {
    return (this.scopes.milliseconds / 1000) * this.synth.sampleRate;
  }

  get level() {
    const { trace } = this;
    const peak = trace?.peak(trace.left.length - this.length) ?? 0;

    return peak < 1e-4 ? "silent" : `${(20 * Math.log10(peak)).toFixed(1)} dB`;
  }

  draw = (context: CanvasRenderingContext2D, width: number, height: number) => {
    const { trace, length } = this;
    const { isFitted } = this.scopes;
    const middle = height / 2;

    context.fillStyle = COLORS.grid;
    context.fillRect(0, middle, width, 1);
    for (let i = 1; i < 10; i++) context.fillRect((i / 10) * width, 0, 1, height);

    if (!trace) return;

    const start = trace.start(length, this.synth.sampleRate);

    this.#top = Math.max(QUIET, trace.peak(start), this.#top * FALL);

    const scale = (middle * MARGIN) / (isFitted ? this.#top : 1);
    const line = (samples: Float32Array, color: string) => {
      context.beginPath();

      for (let i = Math.floor(start); i <= Math.ceil(start + length); i++)
        context.lineTo(((i - start) / length) * width, middle - samples[i]! * scale);

      context.strokeStyle = color;
      context.stroke();
    };

    context.lineWidth = 1.5;
    context.lineJoin = "round";
    line(trace.right, COLORS.accent2);
    line(trace.left, COLORS.accent);
  };

  <template>
    <figure class="scope" data-test-scope={{@label}}>
      <figcaption>
        {{@label}}
        <span class="level">{{this.level}}</span>
      </figcaption>
      <canvas {{paint this.draw}} role="img" aria-label="The wave of {{@label}}"></canvas>
    </figure>

    <style scoped>
      .scope {
        position: relative;
        min-height: 6rem;
        margin: 0;
        overflow: hidden;
        background: #0a1020;
        border: 1px solid var(--app-line);
        border-radius: 0.4rem;
      }

      figcaption {
        position: absolute;
        inset: 0.25rem 0.5rem auto;
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        line-height: 1rem;
      }

      .level {
        color: #9fb2d9;
        font-variant-numeric: tabular-nums;
      }

      canvas {
        position: absolute;
        inset: 1.4rem 0 0;
        width: 100%;
        height: calc(100% - 1.4rem);
      }
    </style>
  </template>
}
