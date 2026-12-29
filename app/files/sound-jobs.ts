import { WAVES } from "#presets/all-waves.ts";
import { readSerumFile } from "#serum/container.ts";
import { hasOnlyDefaultShapes } from "#serum/document.ts";
import { buildWavetable, FRAME_SIZE, type Wavetable } from "#synth/wavetable.ts";

import { type Audio, readWav } from "./wav.ts";

/** What takes long enough to stop the page, and what comes back for it */
export interface Jobs {
  /** Computes a wave of a built-in preset, and returns what the preset file has inside */
  samples: { ask: { name: string }; answer: Float32Array<ArrayBuffer> };
  /** Does the same, for the engine */
  wave: { ask: { name: string }; answer: { frames: number; wavetable: Wavetable } };
  table: { ask: { samples: Float32Array; frameSize?: number }; answer: Wavetable };
  /** Returns undefined when the file is not a WAV file */
  wav: { ask: { file: Blob }; answer: Audio | undefined };
  /** Whether a preset file plays only the default shapes. One can have millions of numbers in it. */
  defaultShapes: { ask: { file: Blob }; answer: boolean };
}

export type JobName = keyof Jobs;

function computed(name: string) {
  const wave = WAVES.get(name);

  if (!wave) throw new Error(`There is no wave with the name ${name}`);

  return wave.samples();
}

const JOBS: {
  [Name in JobName]: (
    ask: Jobs[Name]["ask"],
  ) => Jobs[Name]["answer"] | Promise<Jobs[Name]["answer"]>;
} = {
  // a copy, because the wave stays here for the next time
  samples: ({ name }) => new Float32Array(computed(name)),
  wave: ({ name }) => {
    const samples = computed(name);

    return { frames: samples.length, wavetable: buildWavetable(samples) };
  },
  table: ({ samples, frameSize = FRAME_SIZE }) => buildWavetable(samples, frameSize),
  defaultShapes: async ({ file }) =>
    hasOnlyDefaultShapes(readSerumFile(new Uint8Array(await file.arrayBuffer())).state),
  wav: async ({ file }) => readWav(new Uint8Array(await file.arrayBuffer())),
};

export const run = <Name extends JobName>(name: Name, ask: Jobs[Name]["ask"]) => JOBS[name](ask);
