const STACKS: number[][] = [
  [0],
  [0, 12],
  [0, 12, 24],
  [0, 12, 24, 36],
  [0, 7, 12],
  [0, 7, 12, 19, 24],
  [0, 7, 12, 19, 24, 31, 36],
];

const CENTER_12 = 7;
const CENTER_24 = 8;
const RANDOM = 4;

export const MAX_UNISON = 16;

export interface UnisonSettings {
  voices: number;
  detune: number;
  /** In semitones, from the lowest to the highest voice */
  range: number;
  blend: number;
  width: number;
  stack: number;
  mode: number;
}

/** How each of the unison voices differs from the note */
export class Unison {
  voices = 1;
  /** -1 to 1, the place of the voice in the row */
  readonly spread = new Float64Array(MAX_UNISON);
  readonly ratio = new Float64Array(MAX_UNISON).fill(1);
  readonly left = new Float64Array(MAX_UNISON).fill(1);
  readonly right = new Float64Array(MAX_UNISON).fill(1);

  #random = new Float64Array(MAX_UNISON);
  #last = "";

  shuffle() {
    for (let i = 0; i < MAX_UNISON; i++) this.#random[i] = Math.random() * 2 - 1;
    this.#last = "";
  }

  update(settings: UnisonSettings) {
    const { voices, detune, range, blend, width, stack, mode } = settings;
    const key = `${voices},${detune},${range},${blend},${width},${stack},${mode}`;

    if (key === this.#last) return;
    this.#last = key;
    this.voices = voices;

    const notes = STACKS[stack] ?? [0];
    const center = stack === CENTER_12 ? -12 : stack === CENTER_24 ? -24 : 0;
    let power = 0;

    for (let i = 0; i < voices; i++) {
      const at = voices === 1 ? 0 : (2 * i) / (voices - 1) - 1;
      const isCenter = Math.abs(at) < 1.01 / Math.max(1, voices - 1);
      const size = Math.abs(at);
      const bent =
        mode === 1 ? size ** 1.4 : mode === 2 ? size ** 2.2 : mode === 3 ? size ** 0.5 : size;
      const offset = mode === RANDOM ? this.#random[i]! : Math.sign(at) * bent;
      const semitones =
        (offset * detune * range) / 2 + notes[i % notes.length]! + (isCenter ? center : 0);
      const gain = isCenter ? 1 : blend;
      // neighbours go to opposite sides, so that low and high detune are on both
      const pan = at * width * (i % 2 ? -1 : 1);

      this.spread[i] = at;
      this.ratio[i] = 2 ** (semitones / 12);
      this.left[i] = gain * Math.cos(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
      this.right[i] = gain * Math.sin(((pan + 1) * Math.PI) / 4) * Math.SQRT2;
      power += gain * gain;
    }

    const scale = 1 / Math.sqrt(Math.max(1, power));

    for (let i = 0; i < voices; i++) {
      this.left[i]! *= scale;
      this.right[i]! *= scale;
    }
  }
}
