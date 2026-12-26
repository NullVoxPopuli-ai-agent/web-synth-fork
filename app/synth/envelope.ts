import { bend } from "./curve.ts";

const IDLE = 0;
const ATTACK = 1;
const HOLD = 2;
const DECAY = 3;
const SUSTAIN = 4;
const RELEASE = 5;

export interface EnvelopeSettings {
  attack: number;
  hold: number;
  decay: number;
  /** As the loudness that comes out, 0 to 1 */
  sustain: number;
  release: number;
  attackBend: number;
  decayBend: number;
  releaseBend: number;
  start: number;
  end: number;
}

export const newEnvelopeSettings = (): EnvelopeSettings => ({
  attack: 0.001,
  hold: 0,
  decay: 1,
  sustain: 1,
  release: 0.015,
  attackBend: 0.5,
  decayBend: 0.666,
  releaseBend: 0.666,
  start: 0,
  end: 0,
});

export class Envelope {
  value = 0;

  #stage = IDLE;
  /** 0 to 1, how far this stage is */
  #progress = 0;
  #from = 0;

  get isDone() {
    return this.#stage === IDLE;
  }

  get isReleased() {
    return this.#stage === RELEASE || this.#stage === IDLE;
  }

  start(from: number) {
    this.#stage = ATTACK;
    this.#progress = 0;
    this.#from = from;
    this.value = from;
  }

  release() {
    if (this.isReleased) return;
    this.#stage = RELEASE;
    this.#progress = 0;
    this.#from = this.value;
  }

  stop() {
    this.#stage = IDLE;
    this.value = 0;
  }

  /** Moves on by `time` seconds. Time that is left when a stage ends goes to the next stage. */
  advance(time: number, settings: EnvelopeSettings) {
    let left = time;

    if (this.#stage === ATTACK) left = this.#run(left, settings.attack, HOLD);
    if (this.#stage === HOLD) left = this.#run(left, settings.hold, DECAY);
    if (this.#stage === DECAY) left = this.#run(left, settings.decay, SUSTAIN);
    if (this.#stage === RELEASE) this.#run(left, settings.release, IDLE);

    this.value = this.#shape(settings);

    return this.value;
  }

  #run(time: number, duration: number, next: number) {
    const remaining = duration * (1 - this.#progress);

    if (time < remaining) {
      this.#progress += time / duration;

      return 0;
    }

    this.#stage = next;
    this.#progress = 0;

    return time - remaining;
  }

  #shape(settings: EnvelopeSettings) {
    const { sustain, end } = settings;

    switch (this.#stage) {
      case ATTACK:
        return this.#from + (1 - this.#from) * bend(this.#progress, settings.attackBend);
      case HOLD:
        return 1;
      case DECAY:
        return 1 + (sustain - 1) * bend(this.#progress, settings.decayBend);
      case SUSTAIN:
        return sustain;
      case RELEASE:
        return this.#from + (end - this.#from) * bend(this.#progress, settings.releaseBend);
      default:
        return end;
    }
  }
}
