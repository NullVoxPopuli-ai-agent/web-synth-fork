import { PLAY_MODES } from "./params.ts";

/** A note of a clip, or of a drawn arpeggiator pattern. All times are in beats. */
export interface ClipNote {
  /** In a pattern, the place in the held chord: 0 is the lowest key */
  note: number;
  start: number;
  length: number;
  /** 0 to 1. In a pattern, 0.5 leaves the velocity of the key as it is. */
  velocity: number;
  /** How often it plays, 0 to 1 */
  chance: number;
  /** How often it jumps, and how far, in semitones */
  octaveChance: number;
  octaves: number;
  semitoneChance: number;
  semitones: number;
  velocityRange: number;
}

/** Moves a control while a clip plays */
export interface ClipLane {
  target: "macro" | "mod-wheel" | "bend" | "pressure";
  /** The number of the macro */
  id: number;
  times: number[];
  /** 0 to 1 */
  values: number[];
}

export interface NoteClip {
  notes: ClipNote[];
  lanes: ClipLane[];
  start: number;
  end: number;
  /** Where it starts the first time, from `start` */
  offset: number;
}

const mode = (name: (typeof PLAY_MODES)[number]) => PLAY_MODES.indexOf(name);

const MODES = {
  reverse: mode("Reverse"),
  pendulum: mode("Pendulum"),
  random: mode("Random"),
  randomNoRepeat: mode("RandomNoDup"),
  randomStart: mode("RandomStart"),
  randomEnd: mode("RandomEnd"),
  oneShot: mode("OneShot"),
  static: mode("Static"),
};

const SHORTEST_SLICE = 1 / 16;
const TINY = 1e-6;

export type Visit = (from: number, to: number) => void;

/** The place in a clip, and how it moves on */
export class ClipHead {
  position = 0;
  /** How often it reached the end */
  rounds = 0;
  isDone = true;

  #limit = 0;
  #isBackward = false;
  #slice = -1;
  #isFresh = true;

  /** `offset` is how far from its normal start */
  start(clip: NoteClip, mode: number, slice: number, offset = 0) {
    const length = clip.end - clip.start;

    this.rounds = 0;
    this.#slice = -1;
    this.#isBackward = false;
    this.#isFresh = true;
    this.isDone = length <= 0;
    if (this.isDone) return;

    this.#next(clip, mode, slice);
    this.#isFresh = false;

    const by = offset % length;

    this.position += this.#isBackward ? -by : by;
    if (this.#isPast()) this.position = clip.start + by;
  }

  stop() {
    this.isDone = true;
  }

  #isPast() {
    return this.#isBackward ? this.position <= this.#limit : this.position >= this.#limit;
  }

  /** Calls `visit` with each stretch that it goes over, always from left to right */
  advance(beats: number, clip: NoteClip, mode: number, slice: number, visit: Visit) {
    if (this.isDone) return;

    if (mode === MODES.static) {
      if (this.#slice !== -2) visit(this.position, this.position + TINY);
      this.#slice = -2;

      return;
    }

    // the clip can change while it plays
    if (this.position > clip.end || this.position < clip.start) this.position = clip.start;
    this.#limit = Math.min(clip.end, Math.max(clip.start, this.#limit));

    let left = beats;

    while (left > 0 && !this.isDone) {
      const room = Math.abs(this.#limit - this.position);
      const step = Math.min(left, room);
      const from = this.position;

      if (room > TINY) {
        this.position += this.#isBackward ? -step : step;
        visit(Math.min(from, this.position), Math.max(from, this.position));
        left -= step;
      }

      if (Math.abs(this.#limit - this.position) <= TINY) {
        if (clip.end - clip.start <= TINY) this.isDone = true;
        else this.#next(clip, mode, slice);
      }
    }
  }

  /** Where it goes after the end of a stretch */
  #next({ start, end }: NoteClip, mode: number, sliceLength: number) {
    const size = Math.max(SHORTEST_SLICE, sliceLength);
    const count = Math.max(1, Math.ceil((end - start) / size - TINY));
    const random = () => Math.floor(Math.random() * count);

    if (!this.#isFresh) this.rounds++;
    this.position = start;
    this.#limit = end;

    switch (mode) {
      case MODES.reverse:
        this.#isBackward = true;

        break;
      case MODES.pendulum:
        this.#isBackward = !this.#isFresh && !this.#isBackward;

        break;
      case MODES.random:
      case MODES.randomNoRepeat: {
        let slice = random();

        if (mode === MODES.randomNoRepeat && slice === this.#slice) slice = (slice + 1) % count;
        this.#slice = slice;
        this.position = start + slice * size;
        this.#limit = Math.min(end, this.position + size);

        break;
      }
      case MODES.randomStart:
        if (!this.#isFresh) this.position = start + random() * size;

        break;
      case MODES.randomEnd:
        this.#limit = Math.min(end, start + (1 + random()) * size);

        break;
      case MODES.oneShot:
        if (!this.#isFresh) {
          this.position = end;
          this.isDone = true;
        }

        break;
    }

    if (mode !== MODES.reverse && mode !== MODES.pendulum) this.#isBackward = false;

    if (this.#isBackward) {
      this.position = end;
      this.#limit = start;
    }
  }
}

/** Where a swung beat is in straight time. Swing moves the middle of each pair of steps. */
export function swingBeat(beat: number, swing: number, division: number) {
  if (swing === 50) return beat;

  const pair = 2 * division;
  const whole = Math.floor(beat / pair);
  const at = beat / pair - whole;
  const middle = swing / 100;
  const straight = at < middle ? (at / middle) * 0.5 : 0.5 + ((at - middle) / (1 - middle)) * 0.5;

  return (whole + straight) * pair;
}

/** The notes that sound now, and when they end */
export class Ringing {
  #notes: { note: number; left: number }[] = [];
  #release: (note: number) => void;

  constructor(release: (note: number) => void) {
    this.#release = release;
  }

  add(note: number, beats: number) {
    const known = this.#notes.find((other) => other.note === note);

    if (known) known.left = beats;
    else this.#notes.push({ note, left: beats });
  }

  advance(beats: number) {
    for (let i = this.#notes.length - 1; i >= 0; i--) {
      const ringing = this.#notes[i]!;

      ringing.left -= beats;
      if (ringing.left > TINY) continue;
      this.#notes.splice(i, 1);
      this.#release(ringing.note);
    }
  }

  stop() {
    const notes = this.#notes;

    this.#notes = [];
    for (const { note } of notes) this.#release(note);
  }
}

/** Whether the note plays this time, and how far it jumps, or undefined */
export function throwDice(note: ClipNote) {
  if (note.chance < 1 && Math.random() >= note.chance) return;

  return (
    (Math.random() < note.octaveChance ? note.octaves * 12 : 0) +
    (Math.random() < note.semitoneChance ? note.semitones : 0)
  );
}

export const clampVelocity = (velocity: number) => Math.min(1, Math.max(0.01, velocity));

export const randomVelocity = ({ velocityRange }: ClipNote) =>
  velocityRange === 0 ? 0 : (Math.random() * 2 - 1) * velocityRange;

export function laneAt({ times, values }: ClipLane, at: number) {
  const next = times.findIndex((time) => time > at);

  if (next === 0) return values[0]!;
  if (next < 0) return values.at(-1)!;

  const from = times[next - 1]!;
  const share = (at - from) / (times[next]! - from);

  return values[next - 1]! + (values[next]! - values[next - 1]!) * share;
}

const FREE_BEAT = 0.5;

/**
 * How long one step of the arpeggiator is, in beats. The knob has 9 lengths, and thirds between
 * them that only count with the buttons for dots and triplets. The middle is 1/16.
 */
export function arpStep(knob: number, isDotted: boolean, isTriplet: boolean) {
  const place = Math.floor(26 * Math.min(1, Math.max(0, knob)) + 0.5);
  const third = place % 3;
  const beats = 4 / 2 ** Math.floor(place / 3);

  if (third === 2 && isTriplet) return (beats * 2) / 3;
  if (third > 0 && isDotted) return beats * 0.75;

  return beats;
}

/** Without sync, the same knob without steps. That is our reading. In seconds. */
export const freeArpStep = (knob: number) => 2 ** (2 - (26 / 3) * knob) * FREE_BEAT;

/** How fast a clip runs: 1 in the middle of the knob */
export function clipSpeed(knob: number, isDotted: boolean, isTriplet: boolean) {
  const place = Math.floor(42 * Math.min(1, Math.max(0, knob)) + 0.5);
  const third = place % 3;
  const speed = 2 ** (Math.floor(place / 3) - 7);

  if (third === 1 && isTriplet) return (speed * 4) / 3;
  if (third === 2 && isDotted) return speed * 1.5;

  return speed;
}
