import type { Sample } from "../sample.ts";

/** What an effect gets to know, besides its sound */
export interface EffectContext {
  sampleRate: number;
  bpm: number;
}

/** The settings of one effect by name, with the modulations already added */
export type Read = (name: string) => number;

/** Curves and recordings that belong to an effect, and that are not a single number */
export interface EffectExtras {
  graphs?: Float32Array[];
  impulse?: Sample;
}

export interface Effect {
  /** Changes the samples in place */
  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    context: EffectContext,
    extras: EffectExtras,
  ): void;
  /** A note started, and it is the first one after silence */
  retrigger?(): void;
}

/** The Mix knob fades the wet and dry sound at different speeds, as in Serum */
export const wetGain = (mix: number) => Math.sin((mix * Math.PI) / 2) ** 2;
export const dryGain = (mix: number) => 1 - mix * mix;

/** The level knobs of effects and filters: 0.5 is 0 dB, 1 is +12 dB */
export const levelGain = (level: number) => (level * 2) ** 2;

/**
 * The synced Rate knob of the chorus, flanger and phaser: 30 steps from 24 bars to 1/32,
 * where each division has a dotted, a triplet and a plain step.
 */
export function effectRate(stored: number, isSynced: boolean, bpm: number) {
  if (!isSynced) return stored;

  const step = Math.round((stored / 20) ** 0.25 * 30);

  if (step === 0) return 0;

  const group = Math.floor((step - 1) / 3);
  const bars = (16 / 2 ** group) * ([1.5, 4 / 3, 1][(step - 1) % 3] ?? 1);

  return bpm / 60 / (bars * 4);
}

const DELAY_LIMITS = [0.007, 0.014, 0.0295, 0.065, 0.11, 0.1795, 0.27, 0.41];

/** The number of beats of a synced delay time: the file has the seconds that the knob has without sync */
export function delayBeats(stored: number) {
  const index = DELAY_LIMITS.findIndex((limit) => stored < limit);

  // from 1/64 to 4 bars
  return 2 ** ((index < 0 ? DELAY_LIMITS.length : index) - 4);
}
