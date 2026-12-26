/** Remembers the last samples, and reads between them */
export class DelayLine {
  #data: Float32Array;
  #mask: number;
  #at = 0;

  constructor(longest: number) {
    const size = 2 ** Math.ceil(Math.log2(longest + 4));

    this.#data = new Float32Array(size);
    this.#mask = size - 1;
  }

  get longest() {
    return this.#mask - 3;
  }

  clear() {
    this.#data.fill(0);
  }

  write(value: number) {
    this.#data[this.#at] = value;
    this.#at = (this.#at + 1) & this.#mask;
  }

  /** The sample from `delay` samples ago. 1 is the last one that was written. */
  read(delay: number) {
    const whole = Math.floor(delay);
    const at = this.#at - whole;
    const from = this.#data[at & this.#mask]!;

    return from + (this.#data[(at - 1) & this.#mask]! - from) * (delay - whole);
  }
}
