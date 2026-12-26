import { readTable } from "./curve.ts";
import { distort, DISTORTION_NAMES, type DistortionName } from "./distortion.ts";
import { WARPS } from "./params.ts";

/** Samples per step of the envelopes, LFOs and modulations */
export const BLOCK = 32;

export type ModulatorName = "OSC" | "OSC2" | "SUB" | "NOISE" | "FILT1" | "FILT2";

export type Warp =
  | { kind: "off" }
  /** Changes where in the waveform it reads */
  | { kind: "bend"; name: string }
  /** Another oscillator moves the phase, the frequency or the volume */
  | { kind: "FM" | "FMX" | "PD" | "AM" | "RM"; source: ModulatorName }
  | { kind: "distortion"; name: DistortionName }
  | { kind: "low-pass" | "high-pass" | "self" | "even-odd" }
  | { kind: "spectral"; name: string; source?: ModulatorName };

const off: Warp = { kind: "off" };

/** Warps that we know by name, but not what they do */
const UNKNOWN_WARPS = new Set(["kDLM"]);

export const isUnknownWarp = (name: string) => UNKNOWN_WARPS.has(name);

export function parseWarp(name: string): Warp {
  if (name === "kOff" || UNKNOWN_WARPS.has(name)) return off;
  if (name === "kFilterLPF") return { kind: "low-pass" };
  if (name === "kFilterHPF") return { kind: "high-pass" };
  if (name === "kSelfPD") return { kind: "self" };
  if (name === "kEvenOdd") return { kind: "even-odd" };

  const modulated = /^k(FMP|FMX|FM|PD|AM|RM)_(\w+)$/.exec(name);

  if (modulated) {
    const kind = modulated[1] === "FMP" ? "PD" : modulated[1];

    return { kind, source: modulated[2] } as Warp;
  }

  const spectral = /^k(Vocode|Mask)_(OSC|NOISE)$/.exec(name);

  if (spectral) {
    return { kind: "spectral", name: spectral[1]!, source: spectral[2] as ModulatorName };
  }

  const shape = DISTORTION_NAMES.find((candidate) => name === `kDist${candidate}`);

  if (shape) return { kind: "distortion", name: shape };
  if ((WARPS as readonly string[]).includes(name)) return { kind: "bend", name };

  return { kind: "spectral", name };
}

const wrap = (x: number) => x - Math.floor(x);

/** Pulls the middle of the waveform to the left or the right */
const lean = (phase: number, middle: number) =>
  phase < middle ? (phase / middle) * 0.5 : 0.5 + ((phase - middle) / (1 - middle)) * 0.5;

/** Changes the phases in place. Returns how much steeper the waveform gets at most. */
export function bendPhases(
  name: string,
  phases: Float64Array,
  windows: Float32Array,
  size: number,
  amount: number,
  graph: Float32Array,
): number {
  switch (name) {
    case "kSync":
    case "kSyncWindow":
    case "kSyncHalfWindow": {
      const ratio = 2 ** (amount * 4);

      for (let i = 0; i < size; i++) {
        const phase = phases[i]!;

        if (name === "kSyncWindow") windows[i]! *= Math.sin(Math.PI * phase);
        if (name === "kSyncHalfWindow") windows[i]! *= Math.cos((Math.PI / 2) * phase);
        phases[i] = wrap(phase * ratio);
      }

      return ratio;
    }

    case "kBendPos":
    case "kBendNeg":
    case "kBendPosNeg": {
      const signed =
        name === "kBendPosNeg" ? amount * 2 - 1 : name === "kBendPos" ? amount : -amount;
      const power = 2 ** (signed * 3);

      for (let i = 0; i < size; i++) {
        const phase = phases[i]!;

        phases[i] = phase < 0.5 ? 0.5 * (phase * 2) ** power : 1 - 0.5 * (2 - phase * 2) ** power;
      }

      return Math.max(power, 1 / power, 1);
    }

    case "kPWM": {
      const width = 1 - amount * 0.97;

      for (let i = 0; i < size; i++) {
        const phase = phases[i]! / width;

        if (phase >= 1) windows[i] = 0;
        phases[i] = Math.min(phase, 0.999999);
      }

      return 1 / width;
    }

    case "kASYMPos":
    case "kASYMNeg":
    case "kASYMPosNeg": {
      const signed =
        name === "kASYMPosNeg" ? amount * 2 - 1 : name === "kASYMPos" ? amount : -amount;
      const middle = 0.5 - signed * 0.47;

      for (let i = 0; i < size; i++) phases[i] = lean(phases[i]!, middle);

      return 0.5 / Math.min(middle, 1 - middle);
    }

    case "kFlip":
      for (let i = 0; i < size; i++) if (phases[i]! > 1 - amount) windows[i]! *= -1;

      return 1;

    case "kMirror": {
      const middle = 0.5 + (amount - 0.5) * 0.94;

      for (let i = 0; i < size; i++) {
        const phase = lean(phases[i]!, middle) * 2;

        phases[i] = phase < 1 ? phase : Math.max(0, 1.999999 - phase);
      }

      return 1 / Math.min(middle, 1 - middle);
    }

    case "kRemap_1":
    case "kRemap_2":
    case "kRemap_3":
    case "kRemap_4": {
      // the graph can go over the whole wave, or over halves and quarters of it
      const parts = name === "kRemap_1" ? 1 : name === "kRemap_2" ? 2 : name === "kRemap_3" ? 4 : 8;

      for (let i = 0; i < size; i++) {
        const phase = phases[i]!;
        const part = Math.floor(phase * parts);
        const target = (part + readTable(graph, phase * parts - part)) / parts;

        phases[i] = wrap(phase + (target - phase) * amount);
      }

      return 2;
    }

    case "kQuantize": {
      const steps = 2 ** (1 + (1 - amount) * 8);

      if (amount > 0) {
        for (let i = 0; i < size; i++) phases[i] = Math.floor(phases[i]! * steps) / steps;
      }

      return 1;
    }

    default:
      return 1;
  }
}

/** The warps that change the sound after it is read */
export function shapeSamples(
  warp: Warp,
  samples: Float32Array,
  size: number,
  amount: number,
  modulator: Float32Array | undefined,
) {
  if (warp.kind === "distortion") {
    for (let i = 0; i < size; i++) samples[i] = distort(warp.name, samples[i]!, amount);
  } else if (warp.kind === "AM" && modulator) {
    for (let i = 0; i < size; i++) {
      samples[i]! *= 1 - amount + amount * (0.5 + 0.5 * modulator[i]!);
    }
  } else if (warp.kind === "RM" && modulator) {
    for (let i = 0; i < size; i++) samples[i]! *= 1 - amount + amount * modulator[i]!;
  }
}
