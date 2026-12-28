import { type Cross, CROSS_MODES, ring, StartFinder } from "./cross.ts";
import { Filter, newFilterSettings } from "./filter.ts";
import { FILTER_TYPES } from "./filter-types.ts";
import { Grains, type GrainSettings } from "./grains.ts";
import { Playhead, type PlayheadSettings } from "./playhead.ts";
import { readSample, type Sample, type Zone } from "./sample.ts";
import { SpectralPlayer, type SpectralWarp } from "./spectral.ts";
import { MAX_UNISON } from "./unison.ts";
import { bendPhases, BLOCK, type ModulatorName, shapeSamples, type Warp } from "./warp.ts";
import { FRAME_STRIDE, LEVEL_SIZES, LEVEL_STARTS, levelFor, type Wavetable } from "./wavetable.ts";

import type { Unison } from "./unison.ts";

export const OSCILLATOR_TYPES = {
  wavetable: 0,
  multisample: 1,
  sample: 2,
  granular: 3,
  spectral: 4,
};

/** Everything an oscillator needs for one block, with the modulations already added */
export interface OscillatorSettings {
  type: number;
  hz: number;
  /** For samples: how much faster than recorded, for a sample whose root is C4 */
  note: number;
  unison: Unison;
  /** 0 to 1 */
  frame: number;
  hasSteps: boolean;
  unisonFrame: number;
  warps: [Warp, Warp];
  amounts: [number, number];
  variations: [number, number];
  unisonWarps: [number, number];
  graph: Float32Array;
  cross: Cross;
  playhead: PlayheadSettings;
  /** 1 is the speed of the sample */
  scan: number;
  /** 0 to 1, or -1 when the position moves on its own */
  position: number;
  grains: GrainSettings;
  formant: number;
  formantMix: number;
  lowCut: number;
  highCut: number;
  isSmooth: boolean;
  keepsTransients: boolean;
  isLocked: boolean;
  isReleased: boolean;
}

export type Modulators = Record<ModulatorName, Float32Array>;

const phases = new Float64Array(BLOCK);
const windows = new Float32Array(BLOCK);
const mono = new Float32Array(BLOCK);
const side = new Float32Array(BLOCK);
const antiphase = new Float32Array(BLOCK);
const filterSettings = newFilterSettings();
const LOW_PASS = FILTER_TYPES.indexOf("L24");
const HIGH_PASS = FILTER_TYPES.indexOf("H24");

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Oscillator A, B or C of one voice, in any of its 5 types */
export class Oscillator {
  readonly left = new Float32Array(BLOCK);
  readonly right = new Float32Array(BLOCK);
  /** One clean voice, for the oscillators that this one modulates */
  readonly raw = new Float32Array(BLOCK);

  #sampleRate: number;
  #phase = new Float64Array(MAX_UNISON);
  #last = new Float64Array(MAX_UNISON);
  /** Where in the table each voice was at the end of the last block, or below 0 at the start */
  #position = new Float64Array(MAX_UNISON).fill(-1);
  #heads = Array.from({ length: MAX_UNISON }, () => new Playhead());
  #scan = new Playhead();
  #finder = new StartFinder();
  #filters: [Filter, Filter];
  #grains: Grains | undefined;
  #spectral: [SpectralPlayer, SpectralPlayer] | undefined;

  constructor(sampleRate: number) {
    this.#sampleRate = sampleRate;
    this.#filters = [new Filter(sampleRate), new Filter(sampleRate)];
  }

  /** `phase` and `random` from 0 to 1 */
  start(phase: number, random: number) {
    for (let i = 0; i < MAX_UNISON; i++) {
      this.#phase[i] = (phase + Math.random() * random) % 1;
      this.#last[i] = 0;
      this.#position[i] = -1;
    }

    for (const filter of this.#filters) filter.reset();
  }

  startSample(sample: Sample, settings: PlayheadSettings, random: number) {
    for (const head of this.#heads) head.start(sample, settings, Math.random() * random);
    this.#scan.start(sample, settings, Math.random() * random);
    this.#grains?.start();
    for (const player of this.#spectral ?? []) player.start();
  }

  clear() {
    this.left.fill(0);
    this.right.fill(0);
    this.raw.fill(0);
  }

  renderWavetable(table: Wavetable, settings: OscillatorSettings, modulators: Modulators) {
    this.clear();

    this.#sync(settings);

    const { unison, hz } = settings;
    const step = hz / this.#sampleRate;

    for (let voice = 0; voice < unison.voices; voice++) {
      this.#readWavetable(table, settings, modulators, voice, step * unison.ratio[voice]!);
      this.#add(settings, modulators, voice);
    }

    this.#filter(settings);
  }

  #sync({ cross }: OscillatorSettings) {
    if (cross.mode === CROSS_MODES.sync && cross.total > 0) this.#finder.find(cross.input);
  }

  /** Mixes the voice that is in `mono` */
  #add(settings: OscillatorSettings, modulators: Modulators, voice: number) {
    const { unison, warps } = settings;

    for (let slot = 0; slot < 2; slot++) {
      const warp = warps[slot]!;

      shapeSamples(
        warp,
        mono,
        BLOCK,
        this.#amount(settings, slot, voice),
        modulatorOf(warp, modulators),
      );
    }

    ring(settings.cross, mono);
    if (voice === 0) this.raw.set(mono);

    const leftGain = unison.left[voice]!;
    const rightGain = unison.right[voice]!;

    for (let i = 0; i < BLOCK; i++) {
      this.left[i]! += mono[i]! * leftGain;
      this.right[i]! += mono[i]! * rightGain;
    }
  }

  #amount({ amounts, unisonWarps, unison }: OscillatorSettings, slot: number, voice: number) {
    return clamp01(amounts[slot]! + unisonWarps[slot]! * unison.spread[voice]!);
  }

  /** The filter warps work on all unison voices together, because one filter per voice is too slow */
  #filter({ warps, amounts, variations }: OscillatorSettings) {
    for (let slot = 0; slot < 2; slot++) {
      const { kind } = warps[slot]!;

      if (kind !== "low-pass" && kind !== "high-pass") continue;

      filterSettings.type = kind === "low-pass" ? LOW_PASS : HIGH_PASS;
      filterSettings.cutoff = kind === "low-pass" ? 1 - amounts[slot]! : amounts[slot]!;
      filterSettings.resonance = variations[slot]! * 0.8;
      this.#filters[slot]!.process(this.left, this.right, BLOCK, filterSettings);
    }
  }

  #readWavetable(
    table: Wavetable,
    settings: OscillatorSettings,
    modulators: Modulators,
    voice: number,
    step: number,
  ) {
    const { warps, graph } = settings;
    let phase = this.#phase[voice]!;
    let steepness = 1;
    let feedback = 0;
    let evenOdd = 0;

    windows.fill(1);
    phase = this.#modulatedPhases(settings, modulators, voice, phase, step);
    this.#phase[voice] = phase;

    for (let slot = 0; slot < 2; slot++) {
      const warp = warps[slot]!;
      const amount = this.#amount(settings, slot, voice);

      if (warp.kind === "bend") {
        steepness *= bendPhases(warp.name, phases, windows, BLOCK, amount, graph);
      } else if (warp.kind === "self") {
        feedback += amount * 0.35;
      } else if (warp.kind === "even-odd") {
        evenOdd = amount;
      }
    }

    const position = clamp01(
      settings.frame + settings.unisonFrame * settings.unison.spread[voice]!,
    );

    const before = this.#position[voice]!;

    this.#position[voice] = position;

    if (feedback > 0) {
      this.#readWithFeedback(table, position, settings.hasSteps, step * steepness, feedback, voice);
    } else {
      readTableBlock(table, position, settings.hasSteps, step * steepness, mono, before);
    }

    if (evenOdd > 0) {
      // half a wave later, the odd harmonics are upside down and the even ones are not
      for (let i = 0; i < BLOCK; i++) phases[i] = (phases[i]! + 0.5) % 1;
      readTableBlock(table, position, settings.hasSteps, step * steepness, antiphase, before);

      for (let i = 0; i < BLOCK; i++) {
        mono[i] = mono[i]! + ((mono[i]! + antiphase[i]!) / 2 - mono[i]!) * evenOdd;
      }
    }

    if (steepness > 1) for (let i = 0; i < BLOCK; i++) mono[i]! *= windows[i]!;
    else if (warps[0].kind === "bend" || warps[1].kind === "bend") {
      for (let i = 0; i < BLOCK; i++) mono[i]! *= windows[i]!;
    }
  }

  /** Fills `phases`, from 0 to 1, and returns the phase for the next block */
  #modulatedPhases(
    settings: OscillatorSettings,
    modulators: Modulators,
    voice: number,
    start: number,
    step: number,
  ) {
    let phase = start;
    let fm: Float32Array | undefined;
    let fmAmount = 0;
    let isExponential = false;

    for (let slot = 0; slot < 2; slot++) {
      const warp = settings.warps[slot]!;

      if (warp.kind === "FM" || warp.kind === "FMX") {
        fm = modulators[warp.source];
        fmAmount = this.#amount(settings, slot, voice);
        isExponential = warp.kind === "FMX";
      }
    }

    const { mode, total, input } = settings.cross;
    const isMoved = mode === CROSS_MODES.frequency && total > 0;
    const pull = mode === CROSS_MODES.sync ? Math.min(1, total) : 0;
    const { starts } = this.#finder;

    if (isMoved || pull > 0) {
      const depth = isExponential ? fmAmount * 4 : fmAmount * fmAmount * 24;

      for (let i = 0; i < BLOCK; i++) {
        // at 100%, the wave starts again with the other one, and below that it only goes back a part
        if (pull > 0 && starts[i]! >= 0) phase = phase * (1 - pull) + starts[i]! * step * pull;

        const moved = fm ? depth * fm[i]! : 0;
        const rate = isExponential ? 2 ** moved : 1 + moved;

        phase -= Math.floor(phase);
        phases[i] = phase;
        phase += step * (rate + (isMoved ? input[i]! : 0));
      }

      phase -= Math.floor(phase);
    } else if (fm && fmAmount > 0) {
      const depth = isExponential ? fmAmount * 4 : fmAmount * fmAmount * 24;

      for (let i = 0; i < BLOCK; i++) {
        phases[i] = phase;
        phase += step * (isExponential ? 2 ** (depth * fm[i]!) : 1 + depth * fm[i]!);
        phase -= Math.floor(phase);
      }
    } else {
      for (let i = 0; i < BLOCK; i++) {
        phases[i] = phase;
        phase += step;
        if (phase >= 1) phase -= Math.floor(phase);
      }
    }

    for (let slot = 0; slot < 2; slot++) {
      const warp = settings.warps[slot]!;

      if (warp.kind !== "PD") continue;

      const source = modulators[warp.source];
      const depth = this.#amount(settings, slot, voice) ** 2 * 2;

      for (let i = 0; i < BLOCK; i++) {
        const moved = phases[i]! + source[i]! * depth;

        phases[i] = moved - Math.floor(moved);
      }
    }

    if (mode === CROSS_MODES.phase && total > 0) {
      for (let i = 0; i < BLOCK; i++) {
        const moved = phases[i]! + input[i]!;

        phases[i] = moved - Math.floor(moved);
      }
    }

    return phase;
  }

  #readWithFeedback(
    table: Wavetable,
    position: number,
    hasSteps: boolean,
    step: number,
    feedback: number,
    voice: number,
  ) {
    const reader = locate(table, position, hasSteps, step * (1 + feedback * 4));
    let last = this.#last[voice]!;

    for (let i = 0; i < BLOCK; i++) {
      const moved = phases[i]! + last * feedback;
      const value = readAt(table.data, reader, moved - Math.floor(moved));

      // the average of the last two stops the feedback from whistling
      last = (last + value) * 0.5;
      mono[i] = value;
    }

    this.#last[voice] = last;
  }

  renderSample(sample: Sample, settings: OscillatorSettings, modulators: Modulators) {
    this.clear();

    this.#sync(settings);

    const { unison, note, playhead } = settings;
    const base = (sample.sampleRate / this.#sampleRate) * 2 ** ((note - sample.root) / 12);

    for (let voice = 0; voice < unison.voices; voice++) {
      const head = this.#heads[voice]!;
      const step = base * unison.ratio[voice]!;

      if (head.isDone) continue;
      this.#samplePositions(settings, modulators, voice, head, step, sample);

      const isStereo = sample.left !== sample.right;

      for (let i = 0; i < BLOCK; i++) {
        mono[i] = phases[i]! < 0 ? 0 : readSample(sample.left, phases[i]!);
        side[i] = !isStereo || phases[i]! < 0 ? 0 : readSample(sample.right, phases[i]!);
      }

      const fade = head.crossfade(sample, playhead);

      if (fade > 0) {
        const back = (playhead.loopEnd - playhead.loopStart) * sample.left.length;

        for (let i = 0; i < BLOCK; i++) {
          mono[i] = mono[i]! * (1 - fade) + readSample(sample.left, phases[i]! - back) * fade;
          side[i] = side[i]! * (1 - fade) + readSample(sample.right, phases[i]! - back) * fade;
        }
      }

      if (isStereo) this.#addStereo(settings, modulators, voice);
      else this.#add(settings, modulators, voice);
    }

    this.#filter(settings);
  }

  #addStereo(settings: OscillatorSettings, modulators: Modulators, voice: number) {
    for (let slot = 0; slot < 2; slot++) {
      const warp = settings.warps[slot]!;
      const amount = this.#amount(settings, slot, voice);
      const modulator = modulatorOf(warp, modulators);

      shapeSamples(warp, mono, BLOCK, amount, modulator);
      shapeSamples(warp, side, BLOCK, amount, modulator);
    }

    ring(settings.cross, mono);
    ring(settings.cross, side);
    if (voice === 0) for (let i = 0; i < BLOCK; i++) this.raw[i] = (mono[i]! + side[i]!) / 2;

    const leftGain = settings.unison.left[voice]!;
    const rightGain = settings.unison.right[voice]!;

    for (let i = 0; i < BLOCK; i++) {
      this.left[i]! += mono[i]! * leftGain;
      this.right[i]! += side[i]! * rightGain;
    }
  }

  /** Fills `phases` with places in the sample, or -1 after the end */
  #samplePositions(
    settings: OscillatorSettings,
    modulators: Modulators,
    voice: number,
    head: Playhead,
    step: number,
    sample: Sample,
  ) {
    const { warps, playhead, isReleased, scan } = settings;
    const [first, second] = warps;
    const fm = first.kind === "FM" ? 0 : second.kind === "FM" ? 1 : -1;
    const pd = first.kind === "PD" ? 0 : second.kind === "PD" ? 1 : -1;
    const fmDepth = fm < 0 ? 0 : this.#amount(settings, fm, voice) ** 2 * 8;
    const pdDepth = pd < 0 ? 0 : this.#amount(settings, pd, voice) ** 2 * sample.sampleRate * 0.01;
    const fmSource = fm < 0 ? undefined : modulatorOf(fm === 0 ? first : second, modulators);
    const pdSource = pd < 0 ? undefined : modulatorOf(pd === 0 ? first : second, modulators);

    const { mode, total, input } = settings.cross;
    const isOn = total > 0;
    // one full phase is 5 ms of the recording
    const crossPhase = isOn && mode === CROSS_MODES.phase ? sample.sampleRate * 0.005 : 0;
    const crossRate = isOn && mode === CROSS_MODES.frequency ? 0.5 : 0;
    const isSynced = isOn && mode === CROSS_MODES.sync;

    for (let i = 0; i < BLOCK; i++) {
      if (isSynced && this.#finder.starts[i]! >= 0) head.start(sample, playhead, 0);

      phases[i] = head.isDone
        ? -1
        : Math.max(
            0,
            head.position + (pdSource ? pdSource[i]! * pdDepth : 0) + input[i]! * crossPhase,
          );
      head.move(
        step * scan * (1 + (fmSource ? fmSource[i]! * fmDepth : 0) + input[i]! * crossRate),
        sample,
        playhead,
        isReleased,
      );
    }
  }

  renderZone(zone: Zone, settings: OscillatorSettings, modulators: Modulators) {
    this.renderSample(zone, settings, modulators);

    const left = zone.gain * Math.min(1, 1 - zone.pan);
    const right = zone.gain * Math.min(1, 1 + zone.pan);

    for (let i = 0; i < BLOCK; i++) {
      this.left[i]! *= left;
      this.right[i]! *= right;
    }
  }

  /** Where a granular or spectral oscillator reads */
  #scanPosition(sample: Sample, settings: OscillatorSettings) {
    if (settings.position >= 0) return settings.position * (sample.left.length - 1);

    const position = this.#scan.position;
    const step = (sample.sampleRate / this.#sampleRate) * BLOCK * settings.scan;

    this.#scan.move(step, sample, settings.playhead, settings.isReleased);

    return position;
  }

  renderGrains(sample: Sample, settings: OscillatorSettings, modulators: Modulators) {
    this.clear();
    if (this.#scan.isDone) return;

    const grains = (this.#grains ??= new Grains(this.#sampleRate));
    const { unison, note } = settings;

    grains.render(
      this.left,
      this.right,
      BLOCK,
      sample,
      this.#scanPosition(sample, settings),
      (sample.sampleRate / this.#sampleRate) * 2 ** ((note - sample.root) / 12),
      unison.voices,
      unison.ratio,
      unison.left,
      unison.right,
      settings.grains,
    );
    this.#finish(settings, modulators);
  }

  renderSpectral(
    sample: Sample,
    settings: OscillatorSettings,
    modulators: Modulators,
    histories: Partial<Modulators>,
  ) {
    this.clear();
    if (this.#scan.isDone) return;

    this.#spectral ??= [new SpectralPlayer(this.#sampleRate), new SpectralPlayer(this.#sampleRate)];

    const { unison, note } = settings;
    const pitch = 2 ** ((note - sample.root) / 12);
    const position = this.#scanPosition(sample, settings);
    const warps: SpectralWarp[] = [];
    let history: Float32Array | undefined;

    settings.warps.forEach((warp, slot) => {
      if (warp.kind !== "spectral") return;
      if (warp.source) history = histories[warp.source];
      warps.push({
        name: warp.name,
        amount: settings.amounts[slot]!,
        variation: settings.variations[slot]!,
      });
    });

    // two detuned copies stand in for the unison voices, because each copy needs its own FFTs
    const last = unison.voices - 1;
    const isWide = last > 0;
    const isStereo = sample.left !== sample.right;

    this.#spectral.forEach((player, channel) => {
      if (channel === 1 && !isWide && !isStereo) {
        this.right.set(this.left);

        return;
      }

      player.render(
        channel ? this.right : this.left,
        BLOCK,
        sample,
        channel ? sample.right : sample.left,
        position,
        { ...settings, pitch: pitch * unison.ratio[channel ? last : 0]!, warps },
        history,
      );
    });

    this.#finish(settings, modulators);
  }

  /** The warps for the types that render all their voices at once */
  #finish(settings: OscillatorSettings, modulators: Modulators) {
    settings.warps.forEach((warp, slot) => {
      const modulator = modulatorOf(warp, modulators);

      shapeSamples(warp, this.left, BLOCK, settings.amounts[slot]!, modulator);
      shapeSamples(warp, this.right, BLOCK, settings.amounts[slot]!, modulator);
    });
    ring(settings.cross, this.left);
    ring(settings.cross, this.right);
    this.#filter(settings);
    for (let i = 0; i < BLOCK; i++) this.raw[i] = (this.left[i]! + this.right[i]!) / 2;
  }
}

function modulatorOf(warp: Warp, modulators: Modulators) {
  return "source" in warp && warp.source ? modulators[warp.source] : undefined;
}

interface Reader {
  size: number;
  from: number;
  to: number;
  mix: number;
}

const reader: Reader = { size: 0, from: 0, to: 0, mix: 0 };

/** Finds the two frames to mix, at the level that suits the pitch */
function locate(table: Wavetable, position: number, hasSteps: boolean, step: number) {
  const level = levelFor(step);
  const at = position * (table.frames - 1);
  const frame = hasSteps ? Math.round(at) : Math.min(table.frames - 1, Math.floor(at));
  const start = LEVEL_STARTS[level]!;

  reader.size = LEVEL_SIZES[level]!;
  reader.from = frame * FRAME_STRIDE + start;
  reader.to = Math.min(table.frames - 1, frame + 1) * FRAME_STRIDE + start;
  reader.mix = hasSteps ? 0 : at - frame;

  return reader;
}

function readAt(data: Float32Array, { size, from, to, mix }: Reader, phase: number) {
  const at = phase * size;
  const index = at | 0;
  const part = at - index;
  const a = data[from + index]!;
  const value = a + (data[from + index + 1]! - a) * part;

  if (mix === 0) return value;

  const b = data[to + index]!;

  return value + (b + (data[to + index + 1]! - b) * part - value) * mix;
}

function readTableBlock(
  table: Wavetable,
  position: number,
  hasSteps: boolean,
  step: number,
  out: Float32Array,
  before: number,
) {
  const moved = (position - before) * (table.frames - 1);

  // a jump is a jump, but a slow move has to be smooth, or each block starts with a tiny click
  if (before < 0 || hasSteps || moved === 0 || Math.abs(moved) > 1) {
    const found = locate(table, position, hasSteps, step);

    for (let i = 0; i < BLOCK; i++) out[i] = readAt(table.data, found, phases[i]!);

    return;
  }

  let found = locate(table, before, hasSteps, step);
  let left = BLOCK;

  for (let i = 0; i < BLOCK; i++) {
    const mix = found.mix + moved / BLOCK;

    left--;
    // into the next or the previous wave
    if (mix > 1 || mix < 0) {
      found = locate(table, position - (moved * left) / BLOCK / (table.frames - 1), false, step);
    } else found.mix = mix;

    out[i] = readAt(table.data, found, phases[i]!);
  }
}
