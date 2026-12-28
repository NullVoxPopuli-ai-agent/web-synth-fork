import { Engine, limit } from "./engine.ts";
import { fromKnob, Layout, type ModuleType, PLAIN_MODULES, toKnob } from "./params.ts";
import { TAPS, Taps } from "./taps.ts";
import { BLOCK } from "./warp.ts";

import type { EngineStatus, Patch, ToEngine } from "./patch.ts";

/** The size of the blocks of an AudioWorklet */
const STEP = 128;
/** The knobs move this often, in steps, and the volumes with every sample */
const MOVE_EVERY = 4;
/** How much of the way to go per step. It takes a mod wheel's jumps out. */
const SPEED = 0.15;

const PITCHES = new Set(["kParamPitch", "kParamCoarsePit", "kParamHzOffset"]);

/**
 * The knobs that move from one preset to the other, by module.
 * They only move when these choices are the same in both, because else they mean something else.
 */
const MOVING: Partial<Record<ModuleType, string[]>> = {
  Oscillator: ["kParamEnable", "kParamType"],
  WTOsc: [],
  GranularOsc: [],
  SpectralOsc: [],
  NoiseOsc: ["kParamNoiseType"],
  VoiceFilter: ["kParamEnable"],
  Env: ["kParamBeatSync"],
  LFO: ["kParamBeatSync", "kParamType"],
  RoutingSlot: ["kParamRoutingDest"],
  wsCross: ["wsMode"],
};

interface Move {
  index: number;
  /** Knob positions, 0 to 1 */
  from: number;
  to: number;
}

function movesBetween(
  layout: Layout,
  from: Float32Array,
  to: Float32Array,
  isSameTable: boolean[],
) {
  const moves: Move[] = [];

  for (const [type, ids] of PLAIN_MODULES) {
    const gates = MOVING[type];

    if (!gates) continue;

    for (const id of ids) {
      const settings = layout.module(type, id);
      const isSame = (name: string) => from[settings[name]!] === to[settings[name]!];

      if (!gates.every(isSame)) continue;

      for (const [name, index] of Object.entries(settings)) {
        const spec = layout.specs[index]!;

        if (spec.options || spec.isToggle || spec.isWhole || PITCHES.has(name)) continue;
        if (from[index] === to[index]) continue;
        // the amount of another warp, or a place in another table
        if (/^kParamWarp/.test(name) && !isSame(`kParamWarpMenu${/2$/.test(name) ? "2" : ""}`))
          continue;
        if (name === "kParamTablePos" && !isSameTable[id]) continue;

        moves.push({ index, from: toKnob(spec, from[index]!), to: toKnob(spec, to[index]!) });
      }
    }
  }

  return moves;
}

/**
 * One engine, or two that morph from one preset to the other.
 *
 * Both play all notes. While one fades into the other, the knobs of both move from where they are in
 * the first preset to where they are in the second, so the sounds become more alike on the way.
 */
export class Morpher {
  #first: Engine;
  #second: Engine;
  /** Only there while the preset has a second one */
  #morph:
    | { layout: Layout; index: number; from: Float32Array; to: Float32Array; moves: Move[] }
    | undefined;
  #tables: boolean[] = [];

  #at = 0;
  #movedAt = 0;
  #steps = 0;
  #peak = 0;
  /** For what comes out of both engines */
  #taps = new Taps();
  #left = new Float32Array(STEP);
  #right = new Float32Array(STEP);

  constructor(sampleRate: number) {
    this.#first = new Engine(sampleRate);
    this.#second = new Engine(sampleRate);
  }

  handle(message: ToEngine) {
    if (message.type === "patch") {
      this.#load(message.patch, message.isNew);

      return;
    }

    this.#first.handle(message);

    // the scopes show the first preset, and what comes out of both
    if (message.type === "taps") {
      this.#taps.choose(message.names.filter((name) => name === TAPS.output));

      return;
    }

    if (message.type === "value") {
      if (this.#morph && message.index < this.#morph.from.length) {
        const { layout, from, moves } = this.#morph;
        const move = moves.find(({ index }) => index === message.index);

        from[message.index] = message.value;
        if (move) move.from = toKnob(layout.specs[move.index]!, message.value);
        if (message.index !== this.#morph.index) this.#findMoves();
      }

      return;
    }

    // the clips of the second preset would start at other times
    if (message.type !== "clip") this.#second.handle(message);
  }

  #load(patch: Patch, isNew: boolean) {
    const { morph } = patch;
    const wasOn = this.#morph !== undefined;

    if (!morph) {
      this.#morph = undefined;
      if (wasOn) this.#second.stop();
      this.#first.handle({ type: "patch", patch, isNew });

      return;
    }

    const layout = new Layout(patch.racks);

    this.#tables = [0, 1, 2].map((id) => patch.sounds[id] === morph.sounds[id]);
    this.#morph = {
      layout,
      index: layout.at("wsMorph", 0, "wsPosition"),
      // the engines change their own copies
      from: patch.values.slice(),
      to: morph.values.slice(),
      moves: [],
    };
    this.#first.handle({ type: "patch", patch, isNew });
    this.#second.handle({ type: "patch", patch: morph, isNew: isNew || !wasOn });
    if (isNew || !wasOn) this.#at = this.#goal();
    this.#findMoves();
  }

  #findMoves() {
    const { layout, from, to, moves } = this.#morph!;

    // a knob that no longer moves goes back to where it belongs
    this.#moveTo(0, moves);
    this.#morph!.moves = movesBetween(layout, from, to, this.#tables);
    this.#moveTo(this.#at, this.#morph!.moves);
  }

  #goal() {
    return Math.min(1, Math.max(0, this.#first.valueAt(this.#morph!.index) / 100));
  }

  #moveTo(at: number, moves: Move[]) {
    const { layout } = this.#morph!;

    for (const { index, from, to } of moves) {
      const value = fromKnob(layout.specs[index]!, from + (to - from) * at);

      this.#first.handle({ type: "value", index, value });
      this.#second.handle({ type: "value", index, value });
    }

    this.#movedAt = at;
  }

  process(left: Float32Array, right: Float32Array) {
    if (!this.#morph) {
      this.#first.process(left, right);

      return;
    }

    for (let from = 0; from < left.length; from += STEP) {
      const to = Math.min(left.length, from + STEP);

      this.#mix(left.subarray(from, to), right.subarray(from, to));
    }
  }

  #mix(left: Float32Array, right: Float32Array) {
    const goal = this.#goal();
    const before = this.#at;

    this.#at = Math.abs(goal - before) < 1e-3 ? goal : before + (goal - before) * SPEED;

    if (++this.#steps % MOVE_EVERY === 0 && this.#movedAt !== this.#at)
      this.#moveTo(this.#at, this.#morph!.moves);

    const otherLeft = this.#left.subarray(0, left.length);
    const otherRight = this.#right.subarray(0, left.length);

    this.#first.process(left, right);
    this.#second.process(otherLeft, otherRight);

    for (let i = 0; i < left.length; i++) {
      const angle = (before + ((this.#at - before) * (i + 1)) / left.length) * (Math.PI / 2);
      const first = Math.cos(angle);
      const second = Math.sin(angle);

      left[i] = limit(left[i]! * first + otherLeft[i]! * second);
      right[i] = limit(right[i]! * first + otherRight[i]! * second);
      this.#peak = Math.max(this.#peak, Math.abs(left[i]!), Math.abs(right[i]!));
    }

    for (let i = 0; i + BLOCK <= left.length; i += BLOCK) {
      this.#taps.clear();
      this.#taps.add(TAPS.output, left.subarray(i), right.subarray(i));
      this.#taps.record();
    }
  }

  status(): EngineStatus {
    const status = this.#first.status();

    if (this.#morph) {
      status.peak = this.#peak;
      Object.assign(status.taps, this.#taps.take());
    }

    this.#peak = 0;

    return status;
  }
}
