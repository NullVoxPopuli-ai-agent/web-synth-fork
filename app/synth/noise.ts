export const NOISE_TYPES = { sample: 0, white: 1, pink: 2, brown: 3, geiger: 4 };

/** Noise that is made, not played from a sample */
export class Noise {
  #seed = (Math.random() * 0xffffffff) | 1;
  #a = 0;
  #b = 0;
  #c = 0;
  #brown = 0;
  #click = 0;
  #low = 0;

  #random() {
    this.#seed ^= this.#seed << 13;
    this.#seed ^= this.#seed >>> 17;
    this.#seed ^= this.#seed << 5;

    return this.#seed / 0x80000000;
  }

  /** `color`: 0 is dark, 0.5 leaves the noise as it is, 1 is bright */
  render(out: Float32Array, size: number, type: number, color: number) {
    const tilt = color * 2 - 1;
    const cut = tilt < 0 ? 0.6 * (1 + tilt) ** 2 + 0.004 : 0.02 + tilt * 0.4;

    for (let i = 0; i < size; i++) {
      const white = this.#random();
      let value = white * 0.6;

      if (type === NOISE_TYPES.pink) {
        this.#a = 0.99765 * this.#a + white * 0.099046;
        this.#b = 0.963 * this.#b + white * 0.2965164;
        this.#c = 0.57 * this.#c + white * 1.0526913;
        value = (this.#a + this.#b + this.#c + white * 0.1848) * 0.18;
      } else if (type === NOISE_TYPES.brown) {
        this.#brown = this.#brown * 0.996 + white * 0.06;
        value = this.#brown * 1.2;
      } else if (type === NOISE_TYPES.geiger) {
        if (Math.abs(white) < 0.0004 + color * color * 0.02) this.#click = white > 0 ? 1 : -1;
        value = this.#click;
        this.#click *= -0.3;
      }

      if (type !== NOISE_TYPES.geiger && tilt !== 0) {
        this.#low += (value - this.#low) * cut;
        value = tilt < 0 ? this.#low * (1 - tilt) : value - this.#low * tilt;
      }

      out[i] = value;
    }
  }
}
