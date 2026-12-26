import type { Sample } from "./sample.ts";

export const LOOP_OFF = 0;
export const LOOP_FORWARD = 1;
export const LOOP_PING_PONG = 2;
export const LOOP_REVERSE = 3;

export interface PlayheadSettings {
  /** All from 0 to 1, as a part of the sample */
  start: number;
  end: number;
  loopStart: number;
  loopEnd: number;
  loop: number;
  /** 0 to 1, as a part of the loop */
  crossfade: number;
  isReversed: boolean;
  /** The loop stops when the key goes up */
  endsAtRelease: boolean;
}

/** A place in a sample that moves, and knows about loops */
export class Playhead {
  position = 0;
  isDone = false;
  direction = 1;

  start(sample: Sample, settings: PlayheadSettings, offset: number) {
    const { start, end, isReversed } = settings;
    const length = sample.left.length;
    const from = isReversed ? end : start;

    this.isDone = false;
    this.direction = isReversed ? -1 : 1;
    this.position = Math.min(length - 1, Math.max(0, (from + offset * (end - start)) * length));
  }

  move(step: number, sample: Sample, settings: PlayheadSettings, isReleased: boolean) {
    if (this.isDone) return;

    const length = sample.left.length;
    const isLooping = settings.loop !== LOOP_OFF && !(isReleased && settings.endsAtRelease);

    this.position += step * this.direction;

    if (isLooping) {
      const from = Math.min(settings.loopStart, settings.loopEnd) * length;
      const to = Math.max(settings.loopStart, settings.loopEnd) * length;
      const size = Math.max(1, to - from);
      const forward = step * this.direction > 0;

      if (forward && this.position >= to) {
        if (settings.loop === LOOP_FORWARD) {
          this.position = from + ((this.position - to) % size);
        } else {
          this.direction *= -1;
          this.position = to - ((this.position - to) % size);
        }
      } else if (!forward && this.position < from) {
        if (settings.loop === LOOP_PING_PONG) {
          this.direction *= -1;
          this.position = from + ((from - this.position) % size);
        } else {
          this.position = to - ((from - this.position) % size);
        }
      }

      return;
    }

    const isPast =
      step * this.direction > 0
        ? this.position >= settings.end * length
        : this.position <= settings.start * length;

    if (isPast) this.isDone = true;
  }

  /** How much of the start of the loop to mix in, and where that is */
  crossfade(sample: Sample, settings: PlayheadSettings) {
    if (settings.loop !== LOOP_FORWARD || settings.crossfade <= 0 || this.direction < 0) return 0;

    const length = sample.left.length;
    const to = settings.loopEnd * length;
    const size = (settings.loopEnd - settings.loopStart) * length;
    const fade = Math.min(size, settings.loopStart * length) * settings.crossfade;
    const left = to - this.position;

    return fade > 1 && left < fade && left > 0 ? 1 - left / fade : 0;
  }
}
