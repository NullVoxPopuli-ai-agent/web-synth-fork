/** An in-place FFT for sizes that are a power of 2 */
export class FFT {
  readonly size: number;
  #cos: Float64Array;
  #sin: Float64Array;
  #reversed: Uint32Array;

  constructor(size: number) {
    const bits = Math.log2(size);

    if (!Number.isInteger(bits)) throw new Error(`${size} is not a power of 2`);

    this.size = size;
    this.#cos = Float64Array.from({ length: size / 2 }, (_, i) =>
      Math.cos((2 * Math.PI * i) / size),
    );
    this.#sin = Float64Array.from({ length: size / 2 }, (_, i) =>
      Math.sin((2 * Math.PI * i) / size),
    );
    this.#reversed = new Uint32Array(size);

    for (let i = 0; i < size; i++) {
      this.#reversed[i] = (this.#reversed[i >> 1]! >> 1) | (i & 1 ? size >> 1 : 0);
    }
  }

  forward(re: Float32Array | Float64Array, im: Float32Array | Float64Array) {
    this.#transform(re, im, -1);
  }

  /** Scaled, so that `inverse` after `forward` gives the same numbers back */
  inverse(re: Float32Array | Float64Array, im: Float32Array | Float64Array) {
    this.#transform(re, im, 1);

    for (let i = 0; i < this.size; i++) {
      re[i]! /= this.size;
      im[i]! /= this.size;
    }
  }

  #transform(re: Float32Array | Float64Array, im: Float32Array | Float64Array, direction: 1 | -1) {
    const { size } = this;
    const cos = this.#cos;
    const sin = this.#sin;
    const reversed = this.#reversed;

    for (let i = 0; i < size; i++) {
      const j = reversed[i]!;

      if (j > i) {
        const r = re[i]!;
        const m = im[i]!;

        re[i] = re[j]!;
        im[i] = im[j]!;
        re[j] = r;
        im[j] = m;
      }
    }

    for (let half = 1; half < size; half *= 2) {
      const step = size / (half * 2);

      for (let start = 0; start < size; start += half * 2) {
        for (let k = 0; k < half; k++) {
          const wr = cos[k * step]!;
          const wi = direction * sin[k * step]!;
          const a = start + k;
          const b = a + half;
          const r = re[b]! * wr - im[b]! * wi;
          const m = re[b]! * wi + im[b]! * wr;

          re[b] = re[a]! - r;
          im[b] = im[a]! - m;
          re[a]! += r;
          im[a]! += m;
        }
      }
    }
  }
}

const cache = new Map<number, FFT>();

export function fft(size: number) {
  let result = cache.get(size);

  if (!result) {
    result = new FFT(size);
    cache.set(size, result);
  }

  return result;
}
