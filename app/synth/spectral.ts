import { fft } from "./fft.ts";

import type { Sample } from "./sample.ts";

const SIZE = 2048;
const HOP = 512;
const BINS = SIZE / 2 + 1;
const TWO_PI = 2 * Math.PI;

const WINDOW = Float32Array.from(
  { length: SIZE },
  (_, i) => 0.5 - 0.5 * Math.cos((TWO_PI * i) / SIZE),
);

// two Hann windows that overlap 4 times add up to 1.5
const OUTPUT_GAIN = 1 / 1.5;

const wrapPhase = (x: number) => x - TWO_PI * Math.round(x / TWO_PI);

export interface SpectralWarp {
  name: string;
  amount: number;
  variation: number;
}

export interface SpectralSettings {
  pitch: number;
  /** -1 to 1, up to an octave up or down */
  formant: number;
  formantMix: number;
  lowCut: number;
  highCut: number;
  isSmooth: boolean;
  keepsTransients: boolean;
  isLocked: boolean;
  warps: SpectralWarp[];
}

// shared, because only one voice uses them at a time
const re = new Float64Array(SIZE);
const im = new Float64Array(SIZE);
const re2 = new Float64Array(SIZE);
const im2 = new Float64Array(SIZE);
const magnitudes = new Float64Array(BINS);
const frequencies = new Float64Array(BINS);
const outMagnitudes = new Float64Array(BINS);
const outFrequencies = new Float64Array(BINS);
const envelope = new Float64Array(BINS);

/** Plays a sample from its spectrum, so that pitch, speed and tone are separate */
export class SpectralPlayer {
  #sampleRate: number;
  #phases = new Float64Array(BINS);
  #memory = new Float64Array(BINS);
  #output = new Float32Array(SIZE);
  #at = HOP;
  #isFirst = true;
  #lastEnergy = 0;

  constructor(sampleRate: number) {
    this.#sampleRate = sampleRate;
  }

  start() {
    this.#output.fill(0);
    this.#memory.fill(0);
    this.#at = HOP;
    this.#isFirst = true;
    this.#lastEnergy = 0;
  }

  /** `modulator` has the last 2048 samples of another oscillator */
  render(
    out: Float32Array,
    size: number,
    sample: Sample,
    channel: Float32Array,
    position: number,
    settings: SpectralSettings,
    modulator: Float32Array | undefined,
  ) {
    for (let i = 0; i < size; i++) {
      if (this.#at >= HOP) {
        this.#output.copyWithin(0, HOP);
        this.#output.fill(0, SIZE - HOP);
        this.#at = 0;
        this.#frame(sample, channel, position, settings, modulator);
      }

      out[i] = this.#output[this.#at++]!;
    }
  }

  #frame(
    sample: Sample,
    channel: Float32Array,
    position: number,
    settings: SpectralSettings,
    modulator: Float32Array | undefined,
  ) {
    const transform = fft(SIZE);
    const start = Math.floor(position) - SIZE / 2;

    // the same place twice, a little apart: the change of phase is the exact frequency
    for (let i = 0; i < SIZE; i++) {
      re[i] = (channel[start + i] ?? 0) * WINDOW[i]!;
      im[i] = 0;
      re2[i] = (channel[start + i - HOP] ?? 0) * WINDOW[i]!;
      im2[i] = 0;
    }

    transform.forward(re, im);
    transform.forward(re2, im2);

    const rate = sample.sampleRate / this.#sampleRate;
    let energy = 0;

    for (let bin = 0; bin < BINS; bin++) {
      const expected = (TWO_PI * HOP * bin) / SIZE;
      const change = Math.atan2(im[bin]!, re[bin]!) - Math.atan2(im2[bin]!, re2[bin]!) - expected;

      magnitudes[bin] = Math.hypot(re[bin]!, im[bin]!);
      // in bins of the output
      frequencies[bin] = (bin + (wrapPhase(change) * SIZE) / (TWO_PI * HOP)) * rate;
      energy += magnitudes[bin]! ** 2;
    }

    this.#move(settings, rate);
    for (const warp of settings.warps) this.#warp(warp, modulator);
    this.#cut(settings);

    const isHit = settings.keepsTransients && energy > this.#lastEnergy * 4 + 1e-6;

    this.#lastEnergy = energy;
    this.#write(this.#isFirst || isHit || settings.isLocked);
    this.#isFirst = false;
  }

  /** Changes the pitch, and moves the overall tone back or somewhere else */
  #move({ pitch, formant, formantMix }: SpectralSettings, rate: number) {
    const ratio = pitch * rate;

    outMagnitudes.fill(0);
    outFrequencies.fill(0);

    const hasFormant = formant !== 0 && formantMix > 0;

    if (hasFormant) {
      let level = magnitudes[0]!;

      for (let bin = 0; bin < BINS; bin++) {
        level += (magnitudes[bin]! - level) * 0.08;
        envelope[bin] = level + 1e-9;
      }
    }

    for (let bin = 1; bin < BINS; bin++) {
      const target = Math.round(bin * ratio);

      if (target >= BINS) break;

      let magnitude = magnitudes[bin]!;

      if (hasFormant) {
        const from = Math.round(bin / 2 ** formant);
        const shaped = (magnitude / envelope[bin]!) * (envelope[from] ?? 0);

        magnitude += (Math.min(shaped, magnitude * 30) - magnitude) * formantMix;
      }

      if (magnitude > outMagnitudes[target]!) outFrequencies[target] = frequencies[bin]! * pitch;
      outMagnitudes[target]! += magnitude;
    }
  }

  #warp({ name, amount, variation }: SpectralWarp, modulator: Float32Array | undefined) {
    const size = BINS;

    switch (name) {
      case "kSpectralShift":
        this.#remap((bin) => bin + amount * 200);

        break;
      case "kSpectralPitchShift":
        this.#remap((bin) => bin * 2 ** (amount * 2));

        break;
      case "kSpread":
        this.#remap((bin) => bin ** (1 + amount * 0.3));

        break;
      case "kDetune":
        for (let bin = 1; bin < size; bin++) {
          outFrequencies[bin]! *= 1 + (Math.random() - 0.5) * amount * 0.1;
        }

        break;
      case "kSmear": {
        const keep = amount ** 0.3 * 0.995;

        for (let bin = 0; bin < size; bin++) {
          this.#memory[bin] = Math.max(outMagnitudes[bin]!, this.#memory[bin]! * keep);
          outMagnitudes[bin] = this.#memory[bin]!;
          if (outFrequencies[bin] === 0) outFrequencies[bin] = bin;
        }

        break;
      }
      case "kGate": {
        const threshold = Math.max(...outMagnitudes) * amount ** 2;

        for (let bin = 0; bin < size; bin++) {
          if (outMagnitudes[bin]! < threshold) outMagnitudes[bin] = 0;
        }

        break;
      }
      case "kSpectralComb": {
        const teeth = 4 + variation * 60;

        for (let bin = 0; bin < size; bin++) {
          const tooth = 0.5 + 0.5 * Math.cos((TWO_PI * bin) / teeth);

          outMagnitudes[bin]! *= 1 - amount + amount * tooth ** 4;
        }

        break;
      }
      case "kShepardFilter":
      case "kShepardNarrow": {
        const power = name === "kShepardNarrow" ? 12 : 3;

        for (let bin = 1; bin < size; bin++) {
          const wave = 0.5 + 0.5 * Math.cos(TWO_PI * (Math.log2(bin) - amount));

          outMagnitudes[bin]! *= wave ** power * 1.5;
        }

        break;
      }
      case "kPeakOctaveUp":
        this.#addCopies([2], amount, true);

        break;
      case "kPeakOctaveDown":
        this.#addCopies([0.5], amount, true);

        break;
      case "kAddharmonics":
        this.#addCopies([2, 3, 4], amount * 0.6, false);

        break;
      case "kAddsubharmonics":
        this.#addCopies([1 / 2, 1 / 3, 1 / 4], amount * 0.6, false);

        break;
      case "Vocode":
      case "Mask":
        if (modulator) this.#useModulator(name, amount, modulator);

        break;
    }
  }

  #remap(move: (bin: number) => number) {
    magnitudes.set(outMagnitudes);
    frequencies.set(outFrequencies);
    outMagnitudes.fill(0);
    outFrequencies.fill(0);

    for (let bin = 1; bin < BINS; bin++) {
      const exact = move(bin);
      const target = Math.round(exact);

      if (target < 1 || target >= BINS) continue;

      if (magnitudes[bin]! > outMagnitudes[target]!) {
        outFrequencies[target] = frequencies[bin]! + exact - bin;
      }

      outMagnitudes[target]! += magnitudes[bin]!;
    }
  }

  #addCopies(ratios: number[], amount: number, onlyPeaks: boolean) {
    magnitudes.set(outMagnitudes);
    frequencies.set(outFrequencies);

    for (let bin = 2; bin < BINS - 1; bin++) {
      const magnitude = magnitudes[bin]!;
      const isPeak = magnitude > magnitudes[bin - 1]! && magnitude > magnitudes[bin + 1]!;

      if (onlyPeaks && !isPeak) continue;

      for (const ratio of ratios) {
        const target = Math.round(bin * ratio);

        if (target < 1 || target >= BINS) continue;

        const added = magnitude * amount;

        if (added > outMagnitudes[target]!) outFrequencies[target] = frequencies[bin]! * ratio;
        outMagnitudes[target]! += added;
      }
    }
  }

  #useModulator(name: "Vocode" | "Mask", amount: number, modulator: Float32Array) {
    let largest = 1e-9;

    for (let i = 0; i < SIZE; i++) {
      re2[i] = modulator[i]! * WINDOW[i]!;
      im2[i] = 0;
    }

    fft(SIZE).forward(re2, im2);

    for (let bin = 0; bin < BINS; bin++) {
      magnitudes[bin] = Math.hypot(re2[bin]!, im2[bin]!);
      largest = Math.max(largest, magnitudes[bin]!);
    }

    for (let bin = 0; bin < BINS; bin++) {
      const loudness = magnitudes[bin]! / largest;
      const passed = name === "Vocode" ? Math.min(1, loudness * 4) : loudness > 0.05 ? 1 : 0;

      outMagnitudes[bin]! *= 1 - amount + amount * passed;
    }
  }

  #cut({ lowCut, highCut, isSmooth }: SpectralSettings) {
    const hzPerBin = this.#sampleRate / SIZE;

    for (let bin = 0; bin < BINS; bin++) {
      const hz = bin * hzPerBin;

      if (hz < lowCut) outMagnitudes[bin]! *= isSmooth ? (hz / lowCut) ** 2 : 0;
      if (hz > highCut) outMagnitudes[bin]! *= isSmooth ? (highCut / hz) ** 2 : 0;
    }
  }

  #write(usesOriginalPhases: boolean) {
    re2.fill(0);
    im2.fill(0);

    for (let bin = 1; bin < BINS - 1; bin++) {
      const magnitude = outMagnitudes[bin]!;

      if (usesOriginalPhases) this.#phases[bin] = Math.atan2(im[bin]!, re[bin]!);
      else
        this.#phases[bin] =
          (this.#phases[bin]! + (TWO_PI * HOP * outFrequencies[bin]!) / SIZE) % TWO_PI;

      if (magnitude === 0) continue;
      re2[bin] = magnitude * Math.cos(this.#phases[bin]!);
      im2[bin] = magnitude * Math.sin(this.#phases[bin]!);
      re2[SIZE - bin] = re2[bin]!;
      im2[SIZE - bin] = -im2[bin]!;
    }

    fft(SIZE).inverse(re2, im2);

    for (let i = 0; i < SIZE; i++) this.#output[i]! += re2[i]! * WINDOW[i]! * OUTPUT_GAIN;
  }
}
