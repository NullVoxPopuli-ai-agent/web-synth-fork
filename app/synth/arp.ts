import { RETRIGGER_GRID, SHAPES } from "./params.ts";
import {
  arpStep,
  clampVelocity,
  ClipHead,
  type ClipNote,
  freeArpStep,
  type NoteClip,
  randomVelocity,
  Ringing,
  throwDice,
} from "./sequence.ts";

type Shape = (typeof SHAPES)[number];
export type Ids = Record<string, number>;

interface HeldKey {
  note: number;
  velocity: number;
}

export interface Player {
  /** Returns the note that it became, or undefined when none did */
  press: (note: number, velocity: number) => number | undefined;
  release: (note: number) => void;
}

export interface ArpSettings {
  values: Float32Array;
  /** The settings of all slots, which only modulations change */
  shared: Ids;
  slot: Ids;
  pattern: NoteClip | undefined;
  isLatched: boolean;
  bpm: number;
}

interface Plan {
  /** How many transpositions there are */
  steps: number;
  transpose: number;
  /** 1 is the length of the step */
  gate: number;
  chance: number;
  offset: number;
}

/** A key counts as new for this long, for the step modes that only play new notes */
const NEW_FOR = 0.03;

const TINY = 1e-6;

const up = (count: number) => Array.from({ length: count }, (_, i) => i);
const down = (count: number) => up(count).reverse();
const inner = (list: number[]) => list.slice(1, -1);

const converge = (count: number) => up(count).map((i) => (i % 2 ? count - 1 - (i - 1) / 2 : i / 2));

/** The first note goes between all others */
const thumb = (others: number[]) => others.flatMap((i) => [0, i]);
const pinky = (count: number, others: number[]) => others.flatMap((i) => [i, count - 1]);

const ORDERS: Partial<Record<Shape, (count: number) => number[]>> = {
  Down: down,
  UpDown: (count) => [...up(count), ...inner(down(count))],
  DownUp: (count) => [...down(count), ...inner(up(count))],
  UpAndDown: (count) => [...up(count), ...down(count)],
  DownAndUp: (count) => [...down(count), ...up(count)],
  ThumbUp: (count) => thumb(up(count).slice(1)),
  ThumbUD: (count) => thumb([...up(count).slice(1), ...inner(down(count).slice(0, -1))]),
  PinkyUp: (count) => pinky(count, up(count).slice(0, -1)),
  PinkyUD: (count) => pinky(count, [...up(count).slice(0, -1), ...inner(down(count).slice(1))]),
  Converge: converge,
  Diverge: (count) => converge(count).reverse(),
  ConvAndDiv: (count) => [...converge(count), ...inner(converge(count).reverse())],
};

const orders = new Map<string, readonly number[]>();

/** In which order a shape goes over that many notes, until it starts again */
export function orderOf(shape: Shape, count: number): readonly number[] {
  const key = `${shape} ${count}`;
  let order = orders.get(key);

  if (!order) {
    order = count > 1 ? (ORDERS[shape] ?? up)(count) : [0];
    orders.set(key, order);
  }

  return order;
}

/** Goes over a number of things in the order of a shape */
class Walker {
  #last = -1;
  #once: number[] = [];

  reset() {
    this.#last = -1;
    this.#once = [];
  }

  lengthOf(shape: Shape, count: number) {
    return shape.startsWith("Rand") ? count : orderOf(shape, count).length;
  }

  pick(shape: Shape, step: number, count: number) {
    if (count <= 1) return 0;

    switch (shape) {
      case "Rand":
        return (this.#last = Math.floor(Math.random() * count));
      case "RandNoDup": {
        const other = Math.floor(Math.random() * (count - 1));

        return (this.#last = other >= this.#last && this.#last >= 0 ? other + 1 : other);
      }
      case "RandDrift": {
        const by = Math.random() < 0.5 ? -1 : 1;
        const next = this.#last < 0 ? 0 : this.#last + by;

        // it turns around at the ends
        return (this.#last = next < 0 || next >= count ? this.#last - by : next);
      }
      case "RandOnce":
        while (this.#once.length < count) this.#once.push(Math.random());

        return Math.floor(this.#once[step % count]! * count);

      default: {
        const order = orderOf(shape, count);

        return order[step % order.length]!;
      }
    }
  }
}

const TRANSPOSE_SHAPES = SHAPES.filter((name) => name !== "Pattern" && name !== "Played");

/** Turns a held chord into a pattern of notes */
export class Arp {
  /** Where a drawn pattern is, or -1 */
  position = -1;

  #player: Player;
  #ringing: Ringing;
  /** In the order that they were pressed */
  #keys: HeldKey[] = [];
  #sorted: HeldKey[] = [];
  #down = new Set<number>();
  #isPedalDown = false;

  #step = 0;
  /** Beats until the next step */
  #wait = 0;
  /** Beats since the last retrigger */
  #age = 0;
  #velocityAge = 0;
  #sincePress = 0;
  #isRestarting = true;
  #isNewChord = true;
  #notes = new Walker();
  #transposition = new Walker();
  #transposeStep = -1;
  #transposeIndex = 0;
  #head = new ClipHead();

  constructor(player: Player) {
    this.#player = player;
    this.#ringing = new Ringing(player.release);
  }

  get isActive() {
    return this.#keys.length > 0;
  }

  press(note: number, velocity: number, { values, slot, isLatched }: ArpSettings) {
    const isHolding = isLatched || this.#isPedalDown;
    const isFirst = this.#down.size === 0;

    // the first key after all keys were up starts a new chord
    if (isHolding && isFirst) this.#keys = [];

    if (this.#keys.length === 0) this.#isNewChord = true;
    if (this.#isNewChord || values[slot.kParamNoteRetrig!]! > 0.5) this.restart();
    this.#sincePress = 0;
    this.#down.add(note);
    this.#keys = [...this.#keys.filter((key) => key.note !== note), { note, velocity }];
    this.#sort();
  }

  release(note: number) {
    this.#down.delete(note);
  }

  /** With an arpeggiator, the pedal is for the latch */
  sustain(isDown: boolean) {
    this.#isPedalDown = isDown;
  }

  restart() {
    this.#isRestarting = true;
  }

  stop() {
    this.#keys = [];
    this.#sorted = [];
    this.#down.clear();
    this.position = -1;
    this.#ringing.stop();
  }

  #sort() {
    this.#sorted = [...this.#keys].sort((a, b) => a.note - b.note);
  }

  advance(beats: number, settings: ArpSettings) {
    const { values, shared, slot, isLatched, bpm } = settings;
    const seconds = (beats * 60) / bpm;

    this.#ringing.advance(beats);

    if (!isLatched && !this.#isPedalDown && this.#keys.some(({ note }) => !this.#down.has(note))) {
      this.#keys = this.#keys.filter(({ note }) => this.#down.has(note));
      this.#sort();
    }

    if (this.#keys.length === 0) {
      this.position = -1;

      return;
    }

    const read = (name: string) => values[slot[name]!]!;
    const isOn = (name: string) => values[slot[name]!]! > 0.5;
    const offset = (name: string) => values[shared[name]!]! / 100;
    const pace = read("kParamRate") + offset("kParamRate");
    const length = isOn("kParamBeatSync")
      ? arpStep(pace, isOn("kParamDotted"), isOn("kParamTriplets"))
      : (freeArpStep(pace) * bpm) / 60;

    if (isOn("kParamBeatRetrig") && !this.#isRestarting) {
      const place = Math.round(read("kParamRetrigRate") + offset("kParamRetrigRate") * 8);
      const every = RETRIGGER_GRID[Math.min(RETRIGGER_GRID.length - 1, Math.max(0, place))]!;

      if (this.#age >= every - TINY) this.#isRestarting = true;
    }

    const isPattern = SHAPES[read("kParamShape")] === "Pattern";

    if (this.#isRestarting) {
      this.#isRestarting = false;
      this.#step = 0;
      this.#wait = 0;
      this.#age = 0;
      this.#transposeStep = -1;
      if (isOn("kParamVeloRetrig") || this.#isNewChord) this.#velocityAge = 0;
      this.#isNewChord = false;
      this.#notes.reset();
      this.#transposition.reset();

      if (settings.pattern) {
        this.#head.start(
          settings.pattern,
          read("kParamPlaybackMode"),
          read("kParamPlaybackModeTime"),
          settings.pattern.offset,
        );
      }
    }

    if (isPattern) {
      this.#playPattern(beats, length, settings);
    } else {
      this.position = -1;

      // a block can be longer than a step
      while (this.#wait <= TINY) {
        this.#playStep(length, settings);
        this.#wait += length;
      }

      this.#wait -= beats;
    }

    this.#age += beats;
    this.#velocityAge += seconds;
    this.#sincePress += seconds;
  }

  /** How much the velocity went down or up since the start */
  #fade({ values, shared, slot }: ArpSettings) {
    if (values[slot.kParamVeloEnabled!]! < 0.5) return 1;

    const time = values[slot.kParamVeloDecay!]! * 16 ** (values[shared.kParamVeloDecay!]! / 100);
    const target = (values[slot.kParamVeloTarget!]! + values[shared.kParamVeloTarget!]!) / 100;
    const share = time > 0 ? Math.min(1, this.#velocityAge / time) : 1;

    return 1 + (Math.min(1, Math.max(0, target)) - 1) * share;
  }

  #isFinished(rounds: number, { values, shared, slot }: ArpSettings) {
    const repeats = Math.round(
      values[slot.kParamRepeats!]! + (values[shared.kParamRepeats!]! / 100) * 8,
    );

    return repeats > 0 && rounds >= repeats;
  }

  /** How far the whole chord moves, after that many rounds */
  #transpositionAt(round: number, { values, shared, slot }: ArpSettings, steps: number) {
    const shape = TRANSPOSE_SHAPES[values[slot.kParamTransposeShape!]!] ?? "Up";

    if (round !== this.#transposeStep) {
      this.#transposeStep = round;
      this.#transposeIndex = this.#transposition.pick(shape, round, steps);
    }

    return this.#transposeIndex * this.#shift(values, shared, slot);
  }

  #shift(values: Float32Array, shared: Ids, slot: Ids) {
    return Math.round(
      values[slot.kParamTransposeShift!]! + (values[shared.kParamTransposeShift!]! / 100) * 24,
    );
  }

  #plan({ values, shared, slot }: ArpSettings): Plan {
    const read = (name: string, span: number) =>
      values[slot[name]!]! + (values[shared[name]!]! / 100) * span;

    return {
      steps: Math.max(0, Math.round(read("kParamTransposeRange", 4))) + 1,
      transpose: Math.round(read("kParamTranspose", 24)),
      gate: Math.max(0.01, read("kParamGate", 200) / 100),
      chance: read("kParamChance", 100) / 100,
      offset: Math.round(read("kParamOffset", 8)),
    };
  }

  #playStep(length: number, settings: ArpSettings) {
    const { values, slot } = settings;
    const shape = SHAPES[values[slot.kParamShape!]!] ?? "Up";
    const plan = this.#plan(settings);
    const isChord = shape === "Chord";
    const keys = shape === "Played" ? this.#keys : this.#sorted;
    const round = isChord ? 1 : this.#notes.lengthOf(shape, keys.length);
    const transposeShape = TRANSPOSE_SHAPES[values[slot.kParamTransposeShape!]!] ?? "Up";
    const isStacked = transposeShape === "Chord";
    const rounds = isStacked ? 1 : this.#transposition.lengthOf(transposeShape, plan.steps);
    const step = this.#step++;

    if (this.#isFinished(Math.floor(step / (round * rounds)), settings)) return;

    const place = Math.max(0, step + (((plan.offset % round) + round) % round));
    const index = isChord ? 0 : this.#notes.pick(shape, place, keys.length);
    const by = isStacked
      ? 0
      : this.#transpositionAt(Math.floor(step / round), settings, plan.steps);

    if (plan.chance < 1 && Math.random() >= plan.chance) return;

    const shift = this.#shift(settings.values, settings.shared, settings.slot);
    const fade = this.#fade(settings);

    for (let stack = 0; stack < (isStacked ? plan.steps : 1); stack++) {
      for (let i = 0; i < (isChord ? keys.length : 1); i++) {
        const { note, velocity } = keys[isChord ? i : index]!;

        this.#play(note + by + stack * shift + plan.transpose, velocity * fade, length * plan.gate);
      }
    }
  }

  #play(note: number, velocity: number, beats: number) {
    if (note < 0 || note > 127) return;

    const played = this.#player.press(note, clampVelocity(velocity));

    if (played !== undefined) this.#ringing.add(played, beats);
  }

  #playPattern(beats: number, length: number, settings: ArpSettings) {
    const { values, slot, pattern } = settings;
    const head = this.#head;

    if (!pattern) return;

    // one step of the pattern is 1/16, and the rate says how long it takes
    const speed = 0.25 / length;
    const mode = values[slot.kParamPlaybackMode!]!;
    const slice = values[slot.kParamPlaybackModeTime!]!;
    const plan = this.#plan(settings);

    if (this.#isFinished(Math.floor(head.rounds / plan.steps), settings)) return;

    head.advance(beats * speed, pattern, mode, slice, (from, to) => {
      for (const note of pattern.notes) {
        if (note.start >= from && note.start < to) this.#playRow(note, speed, plan, settings);
      }
    });
    this.position = head.position;
  }

  #playRow(
    row: ClipNote,
    speed: number,
    { steps, transpose, gate, chance, offset }: Plan,
    settings: ArpSettings,
  ) {
    const jump = throwDice(row);

    if (jump === undefined || (chance < 1 && Math.random() >= chance)) return;

    const { values, shared, slot } = settings;
    const action = Math.round(values[slot.kParamStepAction!]!);
    const isChord = action >= 2;

    if (action % 2 === 1 && this.#sincePress > NEW_FOR) return;

    const by = this.#transpositionAt(this.#head.rounds, settings, steps) + transpose + jump;
    const level = this.#fade(settings) * row.velocity * 2;
    const beats = (row.length / speed) * gate;
    const count = this.#sorted.length;
    const pitch = Math.round(
      values[slot.kParamWrapTranspose!]! + (values[shared.kParamWrapTranspose!]! / 100) * 24,
    );
    const range = Math.round(
      values[slot.kParamWrapRange!]! + (values[shared.kParamWrapRange!]! / 100) * 12,
    );

    for (let i = 0; i < (isChord ? count : 1); i++) {
      const place = row.note + offset + i;
      const turns = Math.floor(place / count);
      const key = this.#sorted[place - turns * count]!;
      // the range says how often it goes up at most, and 0 is without an end. That is our reading.
      const wrapped = range > 0 ? Math.sign(turns) * Math.min(range, Math.abs(turns)) : turns;
      const isPhantom = turns !== 0 && !isChord && values[slot.kParamRangeWrapMode!]! > 0.5;
      const note = isPhantom
        ? Math.round(values[slot.kParamWrapPhantomNote!]! + values[shared.kParamWrapPhantomNote!]!)
        : key.note + wrapped * (isChord ? 12 : pitch);

      this.#play(note + by, key.velocity * level + randomVelocity(row), beats);
    }
  }
}
