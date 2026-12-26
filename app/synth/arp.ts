import type { Layout } from "./params.ts";

const SHAPES = { up: 0, down: 1, upDown: 2, played: 3, random: 4, chord: 5 };

interface HeldKey {
  note: number;
  velocity: number;
}

interface Player {
  press: (note: number, velocity: number) => void;
  release: (note: number) => void;
}

/** Turns a held chord into a pattern of notes */
export class Arp {
  #keys: HeldKey[] = [];
  #down = new Set<number>();
  #playing: { note: number; left: number }[] = [];
  #step = 0;
  #repeat = 0;
  #wait = 0;
  #player: Player;

  constructor(player: Player) {
    this.#player = player;
  }

  press(note: number, velocity: number, isHolding: boolean) {
    // with hold, the first key after all keys are up starts a new chord
    if (isHolding && this.#down.size === 0) this.#keys = [];

    if (this.#keys.length === 0) {
      this.#step = 0;
      this.#repeat = 0;
      this.#wait = 0;
    }

    this.#down.add(note);
    this.#keys = [...this.#keys.filter((key) => key.note !== note), { note, velocity }];
  }

  release(note: number, isHolding: boolean) {
    this.#down.delete(note);
    if (!isHolding) this.#keys = this.#keys.filter((key) => key.note !== note);
  }

  stop() {
    this.#keys = [];
    this.#down.clear();
    for (const { note } of this.#playing) this.#player.release(note);
    this.#playing = [];
  }

  advance(seconds: number, bpm: number, layout: Layout, values: Float32Array) {
    const read = (name: string) => values[layout.at("wsArp", 0, name)]!;

    this.#playing = this.#playing.filter((playing) => {
      playing.left -= seconds;
      if (playing.left > 0) return true;
      this.#player.release(playing.note);

      return false;
    });

    if (read("hold") < 0.5) this.#keys = this.#keys.filter(({ note }) => this.#down.has(note));
    if (this.#keys.length === 0) return;

    this.#wait -= seconds;
    if (this.#wait > 0) return;

    const feel = [1, 1.5, 2 / 3][read("feel")] ?? 1;
    const length = (60 / bpm) * (4 / 2 ** read("rate")) * feel;
    const swing = (this.#step % 2 ? -1 : 1) * (read("swing") / 100) * 0.66;

    this.#wait += length * (1 + swing);

    if (Math.random() * 100 < read("chance")) {
      for (const { note, velocity } of this.#pick(read("shape"), read("octaves"))) {
        this.#player.press(note, velocity);
        this.#playing.push({ note, left: length * (read("gate") / 100) });
      }
    }

    if (++this.#repeat >= read("repeats")) {
      this.#repeat = 0;
      this.#step++;
    }
  }

  #pick(shape: number, octaves: number): HeldKey[] {
    const keys =
      shape === SHAPES.played ? this.#keys : [...this.#keys].sort((a, b) => a.note - b.note);

    if (shape === SHAPES.chord) {
      const up = (this.#step % octaves) * 12;

      return keys.map(({ note, velocity }) => ({ note: note + up, velocity }));
    }

    const all = Array.from({ length: octaves }, (_, octave) =>
      keys.map(({ note, velocity }) => ({ note: note + octave * 12, velocity })),
    ).flat();
    const count = all.length;
    let index = this.#step % count;

    if (shape === SHAPES.down) index = count - 1 - index;
    if (shape === SHAPES.random) index = Math.floor(Math.random() * count);

    if (shape === SHAPES.upDown && count > 1) {
      const turn = (count - 1) * 2;

      index = this.#step % turn;
      if (index >= count) index = turn - index;
    }

    return [all[index]!].filter(({ note }) => note <= 127);
  }
}
