import type { Effect, EffectContext, Read } from "./effect.ts";

/** Splits the sound in two at a frequency, so that the parts add up to the original again */
export class Crossover {
  #state = new Float64Array(8);

  /** Leaves the low part in `low`, and the rest in `samples` */
  split(samples: Float32Array, low: Float32Array, size: number, hz: number, sampleRate: number) {
    const g = Math.tan(Math.PI * Math.min(0.45, hz / sampleRate));
    const k = Math.SQRT2;
    const scale = 1 / (1 + g * (g + k));
    const s = this.#state;

    for (let i = 0; i < size; i++) {
      const x = samples[i]!;
      const v1 = (s[0]! + g * (x - s[1]!)) * scale;
      const v2 = s[1]! + g * v1;

      s[0] = 2 * v1 - s[0]!;
      s[1] = 2 * v2 - s[1]!;

      // twice the same filter, which is what makes the two parts fit together
      const w1 = (s[2]! + g * (v2 - s[3]!)) * scale;
      const w2 = s[3]! + g * w1;

      s[2] = 2 * w1 - s[2]!;
      s[3] = 2 * w2 - s[3]!;

      const allpass = x - 2 * k * v1;

      low[i] = w2;
      samples[i] = allpass - w2;
    }
  }
}

/** Turns down what is loud, and turns up what is quiet */
class Follower {
  #level = 0;

  gain(
    left: Float32Array,
    right: Float32Array,
    size: number,
    { threshold, ratio, below, attack, release }: Dynamics,
    makeup: number,
  ) {
    for (let i = 0; i < size; i++) {
      const size2 = (left[i]! * left[i]! + right[i]! * right[i]!) / 2;

      this.#level += (size2 - this.#level) * (size2 > this.#level ? attack : release);

      const loudness = 10 * Math.log10(this.#level + 1e-12);
      const over = loudness - threshold;
      let change = 0;

      if (over > 0) change = -over * (1 - 1 / ratio);
      else if (below > 0) change = Math.min(36, -over * below) * Math.min(1, (loudness + 90) / 30);

      const gain = 10 ** ((Math.max(-60, change) + makeup) / 20);

      left[i]! *= gain;
      right[i]! *= gain;
    }
  }
}

interface Dynamics {
  threshold: number;
  ratio: number;
  below: number;
  attack: number;
  release: number;
}

const BANDS = 3;

export class Compressor implements Effect {
  #followers = Array.from({ length: BANDS + 1 }, () => new Follower());
  #lowSplit = [new Crossover(), new Crossover()];
  #highSplit = [new Crossover(), new Crossover()];
  #bands = Array.from({ length: BANDS }, () => [new Float32Array(128), new Float32Array(128)]);

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate }: EffectContext,
  ) {
    const smoothing = (ms: number) => 1 - Math.exp(-1000 / (ms * sampleRate));
    const threshold = Math.max(-120, 60 * Math.log10(1 - read("kParamThresh") + 1e-6));
    const ratio = read("kParamRatio") >= 64 ? 1000 : read("kParamRatio");
    const mix = read("kParamWet") / 100;
    const makeup = 20 * Math.log10(read("kParamMakeup"));
    const isMultiband = read("kParamMultiband") > 0.5;
    const dynamics: Dynamics = {
      threshold,
      ratio,
      below: read("kParamRatioBelow"),
      attack: smoothing(read("kParamAttack")),
      release: smoothing(read("kParamRelease")),
    };

    if (!isMultiband) {
      const [wetL, wetR] = this.#bands[0] as [Float32Array, Float32Array];

      wetL.set(left.subarray(0, size));
      wetR.set(right.subarray(0, size));
      this.#followers[BANDS]!.gain(wetL, wetR, size, dynamics, makeup);
      mixInto(left, wetL, size, mix);
      mixInto(right, wetR, size, mix);

      return;
    }

    const [low, mid, high] = this.#bands as [Float32Array[], Float32Array[], Float32Array[]];

    [left, right].forEach((samples, channel) => {
      high[channel]!.set(samples.subarray(0, size));
      this.#highSplit[channel]!.split(
        high[channel]!,
        mid[channel]!,
        size,
        read("kParamXoverHi"),
        sampleRate,
      );
      this.#lowSplit[channel]!.split(
        mid[channel]!,
        low[channel]!,
        size,
        read("kParamXoverLow"),
        sampleRate,
      );
    });

    this.#bands.forEach(([l, r], band) => {
      const amount = read(`kParamThreshUD${band}`) / 100;

      this.#followers[band]!.gain(
        l!,
        r!,
        size,
        {
          ...dynamics,
          ratio: 1 / Math.max(0.001, 1 - (1 - 1 / ratio) * Math.min(1.3, amount)),
          // the multiband mode always turns up what is quiet
          below: Math.min(0.95, Math.max(dynamics.below, 0.6) * amount),
        },
        makeup + read(`kParamGain${band}`),
      );
    });

    [left, right].forEach((samples, channel) => {
      const sum = low[channel]!;

      for (let i = 0; i < size; i++) sum[i]! += mid[channel]![i]! + high[channel]![i]!;
      mixInto(samples, sum, size, mix);
    });
  }
}

/** The dry and wet sound are in phase here, so a plain mix does not get louder */
function mixInto(dry: Float32Array, wet: Float32Array, size: number, mix: number) {
  for (let i = 0; i < size; i++) dry[i] = dry[i]! + (wet[i]! - dry[i]!) * mix;
}

const SHELF = 0;
const PEAK = 1;

/** A band of an equalizer, with the formulas from the "Audio EQ Cookbook" */
class Band {
  #x1 = [0, 0];
  #x2 = [0, 0];
  #y1 = [0, 0];
  #y2 = [0, 0];

  process(
    channels: Float32Array[],
    size: number,
    type: number,
    isLow: boolean,
    hz: number,
    q: number,
    gain: number,
    sampleRate: number,
  ) {
    if (type !== 2 && Math.abs(gain) < 0.01) return;

    const w = 2 * Math.PI * Math.min(0.49, hz / sampleRate);
    const cos = Math.cos(w);
    const alpha = Math.sin(w) / (2 * q);
    const A = 10 ** (gain / 40);
    let b0: number, b1: number, b2: number, a0: number, a1: number, a2: number;

    if (type === PEAK) {
      b0 = 1 + alpha * A;
      b1 = -2 * cos;
      b2 = 1 - alpha * A;
      a0 = 1 + alpha / A;
      a1 = b1;
      a2 = 1 - alpha / A;
    } else if (type === SHELF) {
      const sign = isLow ? 1 : -1;
      const slope = 2 * Math.sqrt(A) * alpha;

      b0 = A * (A + 1 - sign * (A - 1) * cos + slope);
      b1 = sign * 2 * A * (A - 1 - sign * (A + 1) * cos);
      b2 = A * (A + 1 - sign * (A - 1) * cos - slope);
      a0 = A + 1 + sign * (A - 1) * cos + slope;
      a1 = -sign * 2 * (A - 1 + sign * (A + 1) * cos);
      a2 = A + 1 + sign * (A - 1) * cos - slope;
    } else {
      // the low band cuts lows, and the high band cuts highs
      const sign = isLow ? 1 : -1;

      b0 = (1 + sign * cos) / 2;
      b1 = -sign * (1 + sign * cos);
      b2 = b0;
      a0 = 1 + alpha;
      a1 = -2 * cos;
      a2 = 1 - alpha;
    }

    channels.forEach((samples, channel) => {
      let x1 = this.#x1[channel]!;
      let x2 = this.#x2[channel]!;
      let y1 = this.#y1[channel]!;
      let y2 = this.#y2[channel]!;

      for (let i = 0; i < size; i++) {
        const x = samples[i]!;
        const y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0;

        x2 = x1;
        x1 = x;
        y2 = y1;
        y1 = y;
        samples[i] = y;
      }

      this.#x1[channel] = x1;
      this.#x2[channel] = x2;
      this.#y1[channel] = Number.isFinite(y1) ? y1 : 0;
      this.#y2[channel] = Number.isFinite(y2) ? y2 : 0;
    });
  }
}

export class Equalizer implements Effect {
  #bands = [new Band(), new Band()];

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate }: EffectContext,
  ) {
    this.#bands.forEach((band, index) => {
      const id = index + 1;

      band.process(
        [left, right],
        size,
        Math.round(read(`kParamType${id}`)),
        index === 0,
        read(`kParamFreq${id}`),
        // 43.3% is a flat curve without a bump
        0.3 * 2 ** ((read(`kParamReso${id}`) / 100) * 2.9),
        read(`kParamGain${id}`),
        sampleRate,
      );
    });
  }
}

export class Utility implements Effect {
  #split = new Crossover();
  #low = new Float32Array(128);
  #side = new Float32Array(128);
  #highPass = [0, 0, 0, 0];
  #lowPass = [0, 0, 0, 0];

  process(
    left: Float32Array,
    right: Float32Array,
    size: number,
    read: Read,
    { sampleRate }: EffectContext,
  ) {
    const coefficient = (hz: number) => 1 - Math.exp((-2 * Math.PI * hz) / sampleRate);
    const highPass = read("kParamHPF") > 1.01 ? coefficient(read("kParamHPF")) : 0;
    const lowPass = read("kParamLPF") < 19990 ? coefficient(read("kParamLPF")) : 1;
    const width = read("kParamWidth") / 100;
    const balance = read("kParamBalance") / 100;
    const flipL = read("kParamPolarityL") > 0.5 ? -1 : 1;
    const flipR = read("kParamPolarityR") > 0.5 ? -1 : 1;
    const mix = read("kParamWet") / 100;
    const side = this.#side;

    for (let i = 0; i < size; i++) side[i] = (left[i]! - right[i]!) * 0.5 * width;

    if (read("kParamLFMono") > 0.5) {
      this.#split.split(side, this.#low, size, read("kParamLFXover"), sampleRate);
    }

    const gainL = Math.min(1, 1 - balance) * flipL;
    const gainR = Math.min(1, 1 + balance) * flipR;

    for (let i = 0; i < size; i++) {
      const mid = (left[i]! + right[i]!) * 0.5;
      const l = this.#cut(mid + side[i]!, 0, highPass, lowPass) * gainL;
      const r = this.#cut(mid - side[i]!, 1, highPass, lowPass) * gainR;

      left[i]! += (l - left[i]!) * mix;
      right[i]! += (r - right[i]!) * mix;
    }
  }

  #cut(x: number, channel: number, highPass: number, lowPass: number) {
    let y = x;

    for (let stage = channel; stage < 4; stage += 2) {
      this.#highPass[stage]! += (y - this.#highPass[stage]!) * highPass;
      y -= this.#highPass[stage]!;
      this.#lowPass[stage]! += (y - this.#lowPass[stage]!) * lowPass;
      y = this.#lowPass[stage]!;
    }

    return y;
  }
}
