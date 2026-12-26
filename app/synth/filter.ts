import { DelayLine } from "./delay-line.ts";
import { FILTER_TYPES } from "./filter-types.ts";

/** Low, high, band, peak, notch */
type Shape = "L" | "H" | "B" | "P" | "N";
type Cut = "" | "L6" | "H6" | "HL6";

type Design =
  | { kind: "ladder"; poles: number; drive: number; resonance: number }
  | { kind: "svf"; shapes: Shape[]; slope: number; isDirty?: boolean }
  | { kind: "two"; shapes: [Shape, Shape]; slope: number }
  | { kind: "comb"; sign: number; cut: Cut; isFlange: boolean; isDirty?: boolean }
  | { kind: "phase"; stages: number; sign: number; cut: Cut }
  | { kind: "eq"; band: "L" | "B" | "H"; slope: number }
  | { kind: "ring"; isTriangle: boolean }
  | { kind: "hold"; isInverted: boolean }
  | { kind: "delays"; style: "combs" | "allpasses" | "reverb" }
  | { kind: "formant"; variant: number }
  | { kind: "bass" }
  | { kind: "dj" };

const isShape = (letter: string | undefined): letter is Shape =>
  letter !== undefined && "LHBPN".includes(letter);

const ladder = (poles: number, drive = 1, resonance = 1): Design => ({
  kind: "ladder",
  poles,
  drive,
  resonance,
});

const SPECIAL: Record<string, Design> = {
  LadderMg: ladder(4),
  LadderAcid: ladder(3, 2, 1.1),
  LadderEMS: ladder(4, 1.5, 1.05),
  DirtyMg: ladder(4, 4),
  ZDF_A: ladder(4, 0.5),
  French: ladder(2, 3, 1.05),
  German: ladder(4, 2),
  Comb2: { kind: "comb", sign: -1, cut: "HL6", isFlange: false },
  RM: { kind: "ring", isTriangle: false },
  RMT: { kind: "ring", isTriangle: true },
  SampHold: { kind: "hold", isInverted: false },
  SampHoldN: { kind: "hold", isInverted: true },
  Combs: { kind: "delays", style: "combs" },
  Allpasses: { kind: "delays", style: "allpasses" },
  Diffuser: { kind: "delays", style: "allpasses" },
  Reverb1: { kind: "delays", style: "reverb" },
  FormantONE: { kind: "formant", variant: 0 },
  FormantTWO: { kind: "formant", variant: 1 },
  FormantTWB: { kind: "formant", variant: 2 },
  BandReject: { kind: "svf", shapes: ["N"], slope: 24 },
  ADD_BASS: { kind: "bass" },
  DJMixer: { kind: "dj" },
  PZ_SVF: { kind: "svf", shapes: ["L", "N", "H"], slope: 12 },
  DistComb1LP: { kind: "comb", sign: 1, cut: "L6", isFlange: false, isDirty: true },
  DistComb1BP: { kind: "comb", sign: 1, cut: "HL6", isFlange: false, isDirty: true },
  DistComb2LP: { kind: "comb", sign: -1, cut: "L6", isFlange: false, isDirty: true },
  DistComb2BP: { kind: "comb", sign: -1, cut: "HL6", isFlange: false, isDirty: true },
  Scream: { kind: "svf", shapes: ["L"], slope: 12, isDirty: true },
  Scream3LP: { kind: "svf", shapes: ["L"], slope: 18, isDirty: true },
  ScreamBP: { kind: "svf", shapes: ["B"], slope: 12, isDirty: true },
  Wsp: { kind: "svf", shapes: ["L", "N", "H"], slope: 12, isDirty: true },
  Exp: { kind: "svf", shapes: ["L"], slope: 24 },
  ExpBPF: { kind: "svf", shapes: ["B"], slope: 24 },
};

/** The names say what a filter does: "LBH12" goes from low to band to high, at 12 dB per octave */
function designFor(name: string): Design {
  const special = SPECIAL[name];

  if (special) return special;

  const mg = /^MgL(\d+)$/.exec(name);

  if (mg) return ladder(Number(mg[1]) / 6);

  const svf = /^([LHBPN]{1,3})(\d+)$/.exec(name);

  if (svf) {
    const shapes = [...svf[1]!].filter(isShape);
    const slope = Number(svf[2]);
    const [first, second] = shapes;

    if (shapes.length === 2 && first && second) {
      return { kind: "two", shapes: [first, second], slope };
    }

    return { kind: "svf", shapes, slope };
  }

  const comb = /^(Comb|Flange)(L6|H6|HL6)?([PN])$/.exec(name);

  if (comb) {
    return {
      kind: "comb",
      isFlange: comb[1] === "Flange",
      cut: (comb[2] ?? "") as Cut,
      sign: comb[3] === "P" ? 1 : -1,
    };
  }

  const phase = /Phase(\d\d)(L6|H6|HL6)?([PN])$/.exec(name);

  if (phase) {
    return {
      kind: "phase",
      stages: Number(phase[1]) / 6,
      cut: (phase[2] ?? "") as Cut,
      sign: phase[3] === "P" ? 1 : -1,
    };
  }

  const eq = /^([LBH])EQ(\d+)$/.exec(name);

  if (eq) return { kind: "eq", band: eq[1] as "L" | "B" | "H", slope: Number(eq[2]) };

  return ladder(2);
}

const DESIGNS = FILTER_TYPES.map(designFor);

/** The cutoff knob goes from 8 Hz to 22050 Hz */
export const cutoffHz = (knob: number) => 8 * (22050 / 8) ** knob;
export const cutoffKnob = (hz: number) => Math.log(hz / 8) / Math.log(22050 / 8);

const dampingFor = (resonance: number) => 1.6 * (1 - resonance) ** 1.5 + 0.02;

const VOWELS: [number, number, number][][] = [
  [
    [730, 1090, 2440],
    [530, 1840, 2480],
    [270, 2290, 3010],
    [570, 840, 2410],
    [300, 870, 2240],
  ],
  [
    [660, 1720, 2410],
    [490, 1350, 1690],
    [440, 1020, 2240],
    [640, 1190, 2390],
    [390, 1990, 2550],
  ],
  [
    [800, 1150, 2900],
    [350, 2000, 2800],
    [270, 2140, 2950],
    [450, 800, 2830],
    [325, 700, 2700],
  ],
];

const DELAY_RATIOS = [1, 0.79, 0.61, 0.43];

/** One second-order stage. Its output is a mix of the input and what the filter splits off. */
class Stage {
  g = 0;
  k = 1;
  /** How much of the input, the band and the low part comes out */
  input = 0;
  band = 0;
  low = 1;

  #a = new Float64Array(2);
  #b = new Float64Array(2);

  reset() {
    this.#a.fill(0);
    this.#b.fill(0);
  }

  tune(g: number, k: number) {
    this.g = g;
    this.k = k;
  }

  shape(shape: Shape, amount = 1) {
    const { k } = this;

    switch (shape) {
      case "L":
        this.low += amount;

        break;
      case "H":
        this.input += amount;
        this.band -= k * amount;
        this.low -= amount;

        break;
      case "B":
        this.band += Math.max(k, 0.35) * amount;

        break;
      case "P":
        this.input += amount;
        this.band += Math.sqrt(k) * 0.8 * amount;

        break;
      case "N":
        this.input += amount;
        this.band -= k * amount;

        break;
    }
  }

  clear() {
    this.input = 0;
    this.band = 0;
    this.low = 0;
  }

  process(samples: Float32Array, size: number, channel: number, isDirty: boolean) {
    const { g, k, input, band, low } = this;
    const scale = 1 / (1 + g * (g + k));
    let a = this.#a[channel]!;
    let b = this.#b[channel]!;

    for (let i = 0; i < size; i++) {
      const x = samples[i]!;
      const v1 = (a + g * (x - b)) * scale;
      const v2 = b + g * v1;

      a = 2 * v1 - a;
      b = 2 * v2 - b;
      if (isDirty) a = Math.tanh(a * 1.2) / 1.1;
      samples[i] = input * x + band * v1 + low * v2;
    }

    this.#a[channel] = Number.isFinite(a) ? a : 0;
    this.#b[channel] = Number.isFinite(b) ? b : 0;
  }
}

/** A gentle filter of 6 dB per octave */
export class OnePole {
  #state = new Float64Array(2);

  reset() {
    this.#state.fill(0);
  }

  low(samples: Float32Array, size: number, channel: number, g: number) {
    const G = g / (1 + g);
    let state = this.#state[channel]!;

    for (let i = 0; i < size; i++) {
      const v = (samples[i]! - state) * G;
      const y = v + state;

      state = y + v;
      samples[i] = y;
    }

    this.#state[channel] = state;
  }

  high(samples: Float32Array, size: number, channel: number, g: number) {
    const G = g / (1 + g);
    let state = this.#state[channel]!;

    for (let i = 0; i < size; i++) {
      const x = samples[i]!;
      const v = (x - state) * G;
      const y = v + state;

      state = y + v;
      samples[i] = x - y;
    }

    this.#state[channel] = state;
  }
}

export interface FilterSettings {
  type: number;
  /** The position of the knob, 0 to 1 */
  cutoff: number;
  /** 0 to 1 */
  resonance: number;
  drive: number;
  variation: number;
  mix: number;
  /** 0 to 1, 0.5 is the same cutoff left and right */
  pan: number;
  gain: number;
  x: number;
  y: number;
  isClean: boolean;
}

export const newFilterSettings = (): FilterSettings => ({
  type: 1,
  cutoff: 0.5,
  resonance: 0.1,
  drive: 0,
  variation: 0.5,
  mix: 1,
  pan: 0.5,
  gain: 1,
  x: 0.5,
  y: 0.5,
  isClean: false,
});

/** All the filter types, for a left and a right channel */
export class Filter {
  #sampleRate: number;
  #type = -1;
  #design: Design = ladder(2);

  #stages = [new Stage(), new Stage(), new Stage()];
  #pole = new OnePole();
  #ladder = [new Float64Array(4), new Float64Array(4)];
  #allpass = [new Float64Array(8), new Float64Array(8)];
  #feedback = new Float64Array(2);
  #damping = new Float64Array(2);
  #thinning = new Float64Array(2);
  #hold = new Float64Array(2);
  #phase = new Float64Array(2);
  #delays: DelayLine[] = [];
  #dry = new Float32Array(128);
  #part = new Float32Array(128);
  #start = new Float32Array(128);

  constructor(sampleRate: number) {
    this.#sampleRate = sampleRate;
  }

  reset() {
    for (const stage of this.#stages) stage.reset();
    for (const state of [...this.#ladder, ...this.#allpass]) state.fill(0);
    for (const state of [this.#feedback, this.#damping, this.#thinning, this.#hold]) state.fill(0);
    for (const delay of this.#delays) delay.clear();
    this.#pole.reset();
    this.#phase.fill(0);
  }

  process(left: Float32Array, right: Float32Array, size: number, settings: FilterSettings) {
    if (settings.type !== this.#type) {
      this.#type = settings.type;
      this.#design = DESIGNS[settings.type] ?? ladder(2);
      this.reset();
    }

    const spread = (settings.pan - 0.5) * 0.5;

    this.#channel(left, size, 0, settings, settings.cutoff + spread);
    this.#channel(right, size, 1, settings, settings.cutoff - spread);
  }

  #g(hz: number) {
    return Math.tan(Math.PI * Math.min(0.48, Math.max(1, hz) / this.#sampleRate));
  }

  #delay(index: number) {
    return (this.#delays[index] ??= new DelayLine(this.#sampleRate / 8 + 4));
  }

  #channel(
    samples: Float32Array,
    size: number,
    channel: number,
    settings: FilterSettings,
    cutoff: number,
  ) {
    const dry = this.#dry;
    const { mix, drive, gain, isClean } = settings;

    dry.set(samples.subarray(0, size));

    if (drive > 0) {
      const push = 1 + drive * drive * 15;
      const back = isClean ? 1 / Math.sqrt(push) : 1;

      for (let i = 0; i < size; i++) samples[i] = Math.tanh(samples[i]! * push) * back;
    }

    this.#run(samples, size, channel, settings, Math.min(1, Math.max(0, cutoff)));

    if (mix < 1 || gain !== 1) {
      const wet = mix * gain;

      for (let i = 0; i < size; i++) samples[i] = samples[i]! * wet + dry[i]! * (1 - mix);
    }
  }

  #run(
    samples: Float32Array,
    size: number,
    channel: number,
    settings: FilterSettings,
    cutoff: number,
  ) {
    const design = this.#design;
    const { resonance, variation } = settings;
    const hz = cutoffHz(cutoff);

    switch (design.kind) {
      case "ladder":
        this.#runLadder(samples, size, channel, this.#g(hz), resonance, design);

        break;
      case "svf": {
        const at = this.#type === FILTER_TYPES.indexOf("PZ_SVF") ? settings.x : variation;

        this.#runStages(samples, size, channel, design, this.#g(hz), resonance, at);

        break;
      }
      case "two": {
        const [first, second] = design.shapes;
        const k = dampingFor(resonance);

        this.#single(0, first, this.#g(hz), k).process(samples, size, channel, false);
        // the variation knob is the cutoff of the second filter
        this.#single(1, second, this.#g(cutoffHz(variation)), k).process(
          samples,
          size,
          channel,
          false,
        );

        break;
      }
      case "comb":
        this.#runComb(samples, size, channel, hz, resonance, variation, design);

        break;
      case "phase":
        this.#runPhase(samples, size, channel, hz, resonance, variation, design);

        break;
      case "eq": {
        const stage = this.#stages[0]!;
        const boost = 10 ** (((variation - 0.5) * 48) / 20) - 1;
        const k = design.band === "B" ? 2 * (1 - resonance) + 0.05 : 1.4;

        stage.tune(this.#g(hz), k);
        stage.clear();
        stage.input = 1;
        if (design.band === "L") stage.low = boost;
        if (design.band === "B") stage.band = boost * k;
        if (design.band === "H") stage.shape("H", boost);
        stage.process(samples, size, channel, false);

        break;
      }
      case "ring": {
        let phase = this.#phase[channel]!;

        for (let i = 0; i < size; i++) {
          phase = (phase + hz / this.#sampleRate) % 1;

          const carrier = design.isTriangle
            ? 1 - 4 * Math.abs(phase - 0.5)
            : Math.sin(2 * Math.PI * phase);

          samples[i]! *= 1 - resonance + resonance * carrier;
        }

        this.#phase[channel] = phase;

        break;
      }
      case "hold": {
        let phase = this.#phase[channel]!;
        let held = this.#hold[channel]!;

        for (let i = 0; i < size; i++) {
          phase += hz / this.#sampleRate;

          if (phase >= 1) {
            phase %= 1;
            held = samples[i]!;
          }

          samples[i] = design.isInverted ? samples[i]! - held : held;
        }

        this.#phase[channel] = phase;
        this.#hold[channel] = held;

        break;
      }
      case "delays":
        this.#runDelays(samples, size, channel, hz, resonance, variation, design.style);

        break;
      case "formant":
        this.#runFormant(samples, size, channel, cutoff, resonance, variation, design.variant);

        break;
      case "bass": {
        const stage = this.#single(0, "L", this.#g(hz), dampingFor(resonance));

        stage.input = 1;
        stage.low = 1 + variation * 2;
        stage.process(samples, size, channel, false);
        for (let i = 0; i < size; i++) samples[i]! /= stage.low;

        break;
      }
      case "dj": {
        // the middle does nothing, left takes away highs, right takes away lows
        const distance = Math.min(1, Math.abs(cutoff - 0.5) * 2);
        const isLow = cutoff < 0.5;
        const g = this.#g(cutoffHz(isLow ? 1 - distance * 0.85 : distance * 0.85));
        const k = dampingFor(resonance);

        this.#single(0, isLow ? "L" : "H", g, k).process(samples, size, channel, false);

        break;
      }
    }
  }

  #single(index: number, shape: Shape, g: number, k: number) {
    const stage = this.#stages[index]!;

    stage.tune(g, k);
    stage.clear();
    stage.shape(shape);

    return stage;
  }

  #runStages(
    samples: Float32Array,
    size: number,
    channel: number,
    design: Extract<Design, { kind: "svf" }>,
    g: number,
    resonance: number,
    variation: number,
  ) {
    const { shapes, slope, isDirty = false } = design;
    const [first = "L"] = shapes;

    if (slope === 6 || slope === 18) {
      if (first === "H") this.#pole.high(samples, size, channel, g);
      else this.#pole.low(samples, size, channel, g);
    }

    if (slope === 6) return;

    const position = variation * (shapes.length - 1);
    const from = Math.min(shapes.length - 1, Math.floor(position));
    const next = shapes[from + 1];

    for (let i = 0; i < Math.floor(slope / 12); i++) {
      const stage = this.#stages[i]!;

      // only the first stage rings, or two of them would ring twice as loud
      stage.tune(g, i === 0 ? dampingFor(resonance) : 1.4);
      stage.clear();
      stage.shape(shapes[from]!, next ? 1 - (position - from) : 1);
      if (next) stage.shape(next, position - from);
      stage.process(samples, size, channel, isDirty);
    }
  }

  #runLadder(
    samples: Float32Array,
    size: number,
    channel: number,
    g: number,
    resonance: number,
    design: Extract<Design, { kind: "ladder" }>,
  ) {
    const state = this.#ladder[channel]!;
    const { poles, drive } = design;
    const G = g / (1 + g);
    const fall = 1 / (1 + g);
    const k = 4.1 * resonance * design.resonance;
    const solve = 1 / (1 + k * G * G * G * G);
    const makeup = (1 + k * 0.35) * drive;
    const down = 1 / Math.max(1, drive ** 0.7);

    for (let i = 0; i < size; i++) {
      const s = fall * (G * (G * (G * state[0]! + state[1]!) + state[2]!) + state[3]!);
      let y = Math.tanh((samples[i]! * makeup - k * s) * solve * 0.5) * 2;
      let out = 0;

      for (let pole = 0; pole < 4; pole++) {
        const v = (y - state[pole]!) * G;

        y = v + state[pole]!;
        state[pole] = y + v;
        if (pole === poles - 1) out = y;
      }

      samples[i] = out * down;
    }
  }

  #runComb(
    samples: Float32Array,
    size: number,
    channel: number,
    hz: number,
    resonance: number,
    variation: number,
    { sign, cut, isFlange, isDirty }: Extract<Design, { kind: "comb" }>,
  ) {
    const delay = this.#delay(channel);
    const time = Math.max(2, this.#sampleRate / Math.max(8, hz) - (cut ? 1 : 0));
    const feedback = sign * (isFlange ? resonance * 0.95 : 0.3 + resonance * 0.69);
    const damp = cut === "L6" || cut === "HL6" ? 0.05 + 0.95 * variation ** 2 : 1;
    const thin = cut === "H6" || cut === "HL6" ? 0.3 * (1 - variation) ** 2 : 0;
    let low = this.#damping[channel]!;
    let rumble = this.#thinning[channel]!;

    for (let i = 0; i < size; i++) {
      let echo = delay.read(time);

      low += (echo - low) * damp;
      echo = low;
      rumble += (echo - rumble) * thin;
      echo -= rumble;
      if (isDirty) echo = Math.tanh(echo * 2.5) * 0.8;

      const x = samples[i]!;
      const fed = x + echo * feedback;

      delay.write(isFlange ? fed : Math.max(-4, Math.min(4, fed)));
      samples[i] = isFlange ? (x + sign * echo) * 0.7 : fed * 0.7;
    }

    this.#damping[channel] = low;
    this.#thinning[channel] = rumble;
  }

  #runPhase(
    samples: Float32Array,
    size: number,
    channel: number,
    hz: number,
    resonance: number,
    variation: number,
    { stages, sign, cut }: Extract<Design, { kind: "phase" }>,
  ) {
    const state = this.#allpass[channel]!;
    const g = this.#g(hz);
    const G = g / (1 + g);
    const damp = cut.includes("L") ? 0.05 + 0.95 * variation ** 2 : 1;
    let last = this.#feedback[channel]!;

    for (let i = 0; i < size; i++) {
      const x = samples[i]!;
      let y = x + last * resonance * 0.95 * sign;

      for (let n = 0; n < stages; n++) {
        const v = (y - state[n]!) * G;
        const low = v + state[n]!;

        state[n] = low + v;
        y = 2 * low - y;
      }

      last += (y - last) * damp;
      samples[i] = (x + sign * last) * 0.6;
    }

    this.#feedback[channel] = Number.isFinite(last) ? last : 0;
  }

  #runDelays(
    samples: Float32Array,
    size: number,
    channel: number,
    hz: number,
    resonance: number,
    variation: number,
    style: "combs" | "allpasses" | "reverb",
  ) {
    const base = Math.min(this.#sampleRate / 9, (this.#sampleRate / Math.max(9, hz)) * 4);
    const feedback = 0.2 + resonance * 0.75;
    const damp = 0.1 + 0.9 * variation;

    for (let i = 0; i < size; i++) {
      const x = samples[i]!;

      if (style === "combs") {
        let sum = 0;

        for (let n = 0; n < 4; n++) {
          const line = this.#delay(channel * 4 + n);
          const echo = line.read(Math.max(2, base * DELAY_RATIOS[n]!));

          line.write(x + echo * feedback);
          sum += echo;
        }

        samples[i] = (x + sum) * 0.4;
        continue;
      }

      let y = style === "reverb" ? x + this.#feedback[channel]! * feedback * 0.7 : x;
      const spread = style === "reverb" ? 0.6 : feedback * 0.8;

      for (let n = 0; n < 4; n++) {
        const line = this.#delay(channel * 4 + n);
        const echo = line.read(Math.max(2, base * DELAY_RATIOS[n]! * (channel ? 1.03 : 1)));
        const fed = y + echo * spread;

        line.write(fed);
        y = echo - fed * spread;
      }

      this.#feedback[channel]! += (y - this.#feedback[channel]!) * damp;
      samples[i] = y;
    }
  }

  #runFormant(
    samples: Float32Array,
    size: number,
    channel: number,
    cutoff: number,
    resonance: number,
    variation: number,
    variant: number,
  ) {
    const vowels = VOWELS[variant]!;
    const position = cutoff * (vowels.length - 1);
    const from = Math.min(vowels.length - 2, Math.floor(position));
    const shift = 2 ** ((variation - 0.5) * 2);
    const input = this.#part;
    const k = 0.35 - resonance * 0.3;

    // the drive already changed the samples, and each band starts from them
    const start = this.#start;

    start.set(samples.subarray(0, size));
    samples.fill(0, 0, size);

    for (let n = 0; n < 3; n++) {
      const a = vowels[from]![n]!;
      const hz = (a + (vowels[from + 1]![n]! - a) * (position - from)) * shift;
      const stage = this.#stages[n]!;

      input.set(start);
      stage.tune(this.#g(hz), k);
      stage.clear();
      stage.band = [1, 0.7, 0.45][n]!;
      stage.process(input, size, channel, false);
      // these bands are narrow and high, so they are turned down to the level of the other types
      for (let i = 0; i < size; i++) samples[i]! += input[i]! * 0.4;
    }
  }
}
