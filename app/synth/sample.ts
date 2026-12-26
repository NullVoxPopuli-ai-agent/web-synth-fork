/** Recorded sound. A mono sample has the same channel twice. */
export interface Sample {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
  /** The MIDI note that was recorded */
  root: number;
  /** In samples, when the file has a loop */
  loop?: { start: number; end: number };
}

/** One recording of a multisampled instrument, and the keys that play it */
export interface Zone extends Sample {
  lowKey: number;
  highKey: number;
  lowVelocity: number;
  highVelocity: number;
  /** In semitones */
  tune: number;
  gain: number;
  pan: number;
  /** 0 to 1, how much the pitch follows the keys */
  keyTrack: number;
}

/** Reads between samples with a smooth curve through 4 of them */
export function readSample(data: Float32Array, at: number) {
  const index = Math.floor(at);
  const t = at - index;
  const b = data[index] ?? 0;
  const c = data[index + 1] ?? 0;
  const a = data[index - 1] ?? b;
  const d = data[index + 2] ?? c;
  const slope = (c - a) / 2;
  const curve = a - 2.5 * b + 2 * c - 0.5 * d;
  const rest = (d - a) / 2 + 1.5 * (b - c);

  return ((rest * t + curve) * t + slope) * t + b;
}
