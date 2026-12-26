import { fft } from "./fft.ts";

export const FRAME_SIZE = 2048;

const HARMONICS = FRAME_SIZE / 2;

/** Each level has half the harmonics of the one before */
export const LEVELS = 11;

const levelSize = (level: number) => Math.min(FRAME_SIZE, Math.max(256, (HARMONICS >> level) * 4));

/** Per level: its size, and where it starts in the data of a frame */
export const LEVEL_SIZES = Int32Array.from({ length: LEVELS }, (_, level) => levelSize(level));
export const LEVEL_STARTS = new Int32Array(LEVELS);

let total = 0;

for (let level = 0; level < LEVELS; level++) {
  LEVEL_STARTS[level] = total;
  // one sample more, so that interpolation can read past the end
  total += LEVEL_SIZES[level]! + 1;
}

export const FRAME_STRIDE = total;

export interface Wavetable {
  frames: number;
  /**
   * For each frame, the same waveform with fewer and fewer harmonics.
   * High notes play the levels with few harmonics, so nothing folds back as noise.
   */
  data: Float32Array<ArrayBuffer>;
}

export function buildWavetable(samples: Float32Array, frameSize = FRAME_SIZE): Wavetable {
  const frames = Math.max(1, Math.min(256, Math.floor(samples.length / frameSize)));
  const data = new Float32Array(frames * FRAME_STRIDE);
  const re = new Float64Array(FRAME_SIZE);
  const im = new Float64Array(FRAME_SIZE);
  const transform = fft(FRAME_SIZE);

  for (let frame = 0; frame < frames; frame++) {
    im.fill(0);

    for (let i = 0; i < FRAME_SIZE; i++) {
      // tables with another frame size are stretched to ours
      const at = (i * frameSize) / FRAME_SIZE;
      const index = Math.floor(at);
      const a = samples[frame * frameSize + index] ?? 0;
      const b = samples[frame * frameSize + ((index + 1) % frameSize)] ?? 0;

      re[i] = a + (b - a) * (at - index);
    }

    transform.forward(re, im);
    // a constant offset only makes clicks
    re[0] = 0;
    im[0] = 0;

    for (let level = 0; level < LEVELS; level++) {
      const size = LEVEL_SIZES[level]!;
      const harmonics = Math.max(1, HARMONICS >> level);
      const levelRe = new Float64Array(size);
      const levelIm = new Float64Array(size);
      const scale = size / FRAME_SIZE;

      for (let h = 1; h <= harmonics && h < size / 2; h++) {
        levelRe[h] = re[h]! * scale;
        levelIm[h] = im[h]! * scale;
        levelRe[size - h] = re[h]! * scale;
        levelIm[size - h] = -im[h]! * scale;
      }

      fft(size).inverse(levelRe, levelIm);

      const start = frame * FRAME_STRIDE + LEVEL_STARTS[level]!;

      data.set(levelRe, start);
      data[start + size] = levelRe[0]!;
    }
  }

  return { frames, data };
}

/** The level that has no harmonics above half the sample rate. `step` is the phase per sample. */
export function levelFor(step: number) {
  const harmonics = 0.5 / Math.max(1e-9, Math.abs(step));

  if (harmonics >= HARMONICS) return 0;

  return Math.min(LEVELS - 1, Math.ceil(Math.log2(HARMONICS / harmonics) - 0.15));
}

/** The table of a new preset, made here because Serum's own is not ours to ship */
export function defaultShapes(): Float32Array<ArrayBuffer> {
  const shapes: ((phase: number) => number)[] = [
    (p) => Math.sin(2 * Math.PI * p),
    (p) => 1 - 4 * Math.abs(((p + 0.25) % 1) - 0.5),
    (p) => 1 - 2 * ((p + 0.5) % 1),
    (p) => (p < 0.5 ? 1 : -1),
    (p) => (p < 0.25 ? 1 : -1),
    (p) => (p < 0.125 ? 1 : -1),
    (p) => Math.tanh(4 * Math.sin(2 * Math.PI * p)),
    (p) => Math.sin(2 * Math.PI * p + 2.2 * Math.sin(4 * Math.PI * p)),
    (p) => Math.sin(2 * Math.PI * p) * 0.6 + Math.sin(6 * Math.PI * p) * 0.4,
  ];
  const samples = new Float32Array(shapes.length * FRAME_SIZE);

  shapes.forEach((shape, frame) => {
    for (let i = 0; i < FRAME_SIZE; i++) samples[frame * FRAME_SIZE + i] = shape(i / FRAME_SIZE);
  });

  return samples;
}
