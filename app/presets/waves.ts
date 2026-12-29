import { fft } from "#synth/fft.ts";
import { FRAME_SIZE } from "#synth/wavetable.ts";

import {
  add,
  normalize,
  type Random,
  randomFrom,
  RATE,
  silence,
  type Sound,
  toWaves,
  wrap,
} from "./foley-render.ts";

/** A computed sound, as the waves of a wavetable */
export interface Wave {
  name: string;
  /** How long it takes from the first to the last wave */
  seconds: number;
  isLoop: boolean;
  samples: () => Sound;
}

/** All of them by name, so that a link to a sound only needs the name */
export const WAVES = new Map<string, Wave>();

/** Makes waves. Each file has its own, so that a new sound does not change the chance in the others. */
export function newWaves() {
  let seeds = 0;

  return function wave(
    name: string,
    seconds: number,
    render: (random: Random) => Sound,
    isLoop = false,
  ) {
    const seed = ++seeds;
    const turns = Math.ceil((seconds * RATE) / FRAME_SIZE);
    // the last wave of a sound that ends is silence
    const last = isLoop ? turns : turns + 1;
    let samples: Sound | undefined;

    const made: Wave = {
      name,
      seconds: (last * FRAME_SIZE) / RATE,
      isLoop,
      samples: () => {
        if (samples) return samples;

        const sound = render(randomFrom(seed));
        const whole = isLoop
          ? wrap(sound, (turns * FRAME_SIZE) / RATE)
          : fadeOut(sound.slice(0, turns * FRAME_SIZE));

        samples = toWaves(normalize(whole, 0.9), isLoop);

        return samples;
      },
    };

    WAVES.set(name, made);

    return made;
  };
}

function fadeOut(sound: Sound) {
  const length = Math.min(sound.length, 0.03 * RATE);

  for (let i = 0; i < length; i++) sound[sound.length - 1 - i]! *= i / length;

  return sound;
}

export const mix = (
  seconds: number,
  ...parts: [Sound, at: number, gain?: number, speed?: number][]
) => {
  const out = silence(seconds);

  for (const [sound, at, gain, speed] of parts) add(out, sound, at, gain, speed);

  return out;
};

/** Turns the levels of the overtones into one wave */
export function paint(out: Sound, levels: number[], phases: number[]) {
  const re = new Float64Array(FRAME_SIZE);
  const im = new Float64Array(FRAME_SIZE);

  levels.forEach((level, i) => {
    const phase = phases[i] ?? 0;

    re[i + 1] = level * FRAME_SIZE * Math.sin(phase);
    im[i + 1] = -level * FRAME_SIZE * Math.cos(phase);
  });
  fft(FRAME_SIZE).inverse(re, im);
  out.set(re);
}

export const waveOf = (sound: Sound, frame: number) =>
  sound.subarray(frame * FRAME_SIZE, (frame + 1) * FRAME_SIZE);
