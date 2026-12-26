import { LAUNCH_GRID, PLAY_MODES } from "./params.ts";
import {
  clampVelocity,
  ClipHead,
  clipSpeed,
  laneAt,
  randomVelocity,
  Ringing,
  throwDice,
} from "./sequence.ts";

import type { Ids, Player } from "./arp.ts";
import type { ClipLane, NoteClip } from "./sequence.ts";

/** The note at which a clip that follows the keys is not transposed */
const MIDDLE_C = 60;

const SPAN = { off: 0, mono: 1, poly: 2, offset: 3 };

/** For a clip that starts at another place for each key. The size of the slices is our reading. */
const KEY_SLICE = 0.25;

interface Run {
  id: number;
  /** The key that started it, or undefined for the button on the screen */
  key: number | undefined;
  velocity: number;
  /** Beats until it starts */
  wait: number;
  head: ClipHead;
  ringing: Ringing;
  isStarted: boolean;
  from: number;
  transpose: number;
}

export interface ClipSettings {
  values: Float32Array;
  shared: Ids;
  slots: Ids[];
  clips: NoteClip[];
}

/** Plays the clips of a preset */
export class ClipPlayer {
  #player: Player;
  #moveControl: (lane: ClipLane, value: number | undefined) => void;
  #runs: Run[] = [];
  #positions = new Float32Array(12);

  /** `moveControl` gets undefined when the clip that moved it ends */
  constructor(player: Player, moveControl: (lane: ClipLane, value: number | undefined) => void) {
    this.#player = player;
    this.#moveControl = moveControl;
  }

  get isActive() {
    return this.#runs.length > 0;
  }

  /** The button of a clip starts it, or stops it when it plays */
  toggle(id: number, beat: number, settings: ClipSettings) {
    if (this.#runs.some((run) => run.id === id)) this.#end((run) => run.id === id, settings);
    else this.launch({ id, beat, velocity: 1 }, settings);
  }

  launch(
    { id, beat, key, velocity }: { id: number; beat: number; key?: number; velocity: number },
    settings: ClipSettings,
  ) {
    const { values, shared, slots, clips } = settings;
    const slot = slots[id];
    const clip = clips[id];

    if (!slot || !clip || clip.end <= clip.start) return;

    const span = key === undefined ? SPAN.off : Math.round(values[slot.kParamSpanKeyboardMode!]!);
    const isAlone = values[shared.kParamMonoClipTrigger!]! > 0.5;
    const grid = LAUNCH_GRID[Math.round(values[slot.kParamLaunchQuantize!]!)] ?? 0;
    const late = grid > 0 ? beat % grid : 0;
    const isRetriggered = values[slot.kParamLaunchRetrig!]! > 0.5;

    if (span !== SPAN.poly) this.#end((run) => run.id === id || isAlone, settings);

    const ringing = new Ringing(this.#player.release);

    this.#runs.push({
      id,
      key,
      velocity,
      // a key that is only a little late still counts for this beat
      wait: late > 0.02 ? grid - late : 0,
      head: new ClipHead(),
      ringing,
      isStarted: false,
      from: (span === SPAN.offset ? ((key ?? 0) % 12) * KEY_SLICE : 0) + (isRetriggered ? 0 : beat),
      transpose:
        (span === SPAN.mono || span === SPAN.poly) && key !== undefined ? key - MIDDLE_C : 0,
    });
  }

  /** The key that started a clip is up */
  release(key: number, settings: ClipSettings) {
    this.#end((run) => {
      const slot = settings.slots[run.id]!;
      const isGated =
        settings.values[slot.kParamNoteGate!]! > 0.5 ||
        settings.values[slot.kParamSpanKeyboardMode!]! > 0.5;

      return run.key === key && isGated;
    }, settings);
  }

  stop(settings: ClipSettings) {
    this.#end(() => true, settings);
  }

  #end(isEnding: (run: Run) => boolean, { clips }: ClipSettings) {
    this.#runs = this.#runs.filter((run) => {
      if (!isEnding(run)) return true;
      run.ringing.stop();
      for (const lane of clips[run.id]?.lanes ?? []) this.#moveControl(lane, undefined);

      return false;
    });
  }

  advance(beats: number, bpm: number, settings: ClipSettings) {
    if (this.#runs.length === 0) return;

    for (const run of this.#runs) this.#advanceRun(run, beats, bpm, settings);
    this.#end(({ isStarted, head }) => isStarted && head.isDone, settings);
  }

  #advanceRun(run: Run, beats: number, bpm: number, settings: ClipSettings) {
    const { values, shared, slots } = settings;
    const clip = settings.clips[run.id];
    const slot = slots[run.id]!;

    if (run.wait > beats) {
      run.wait -= beats;

      return;
    }

    const isOn = (name: string) => values[slot[name]!]! > 0.5;
    const offset = (name: string) => values[shared[name]!]! / 100;
    const mode = values[slot.kParamPlaybackMode!]!;
    const slice = values[slot.kParamPlaybackModeTime!]!;
    const pace = clipSpeed(
      values[slot.kParamRate!]! + offset("kParamRate"),
      isOn("kParamDotted"),
      isOn("kParamTriplets"),
    );
    // without sync, it runs as it does at 120 BPM
    const speed = isOn("kParamBeatSync") ? pace : (pace * 120) / bpm;

    if (!clip) {
      run.head.stop();

      return;
    }

    if (!run.isStarted) {
      const length = clip.end - clip.start;
      const from = clip.offset + run.from * speed + offset("kParamRegionOffset") * length;

      run.head.start(clip, mode, slice, ((from % length) + length) % length);
      run.isStarted = true;
    }

    const transpose =
      Math.round(values[slot.kParamTranspose!]! + offset("kParamTranspose") * 24) + run.transpose;
    const level = isOn("kParamVelocityTrigger") ? run.velocity : 1;

    // a clip that stands still never comes to the end of its notes
    if (PLAY_MODES[mode] !== "Static") run.ringing.advance(beats * speed);
    run.head.advance((beats - run.wait) * speed, clip, mode, slice, (from, to) => {
      for (const row of clip.notes) {
        if (row.start < from || row.start >= to) continue;

        const jump = throwDice(row);
        const note = row.note + transpose + (jump ?? 0);

        if (jump === undefined || note < 0 || note > 127) continue;

        const velocity = clampVelocity((row.velocity + randomVelocity(row)) * level);
        const played = this.#player.press(note, velocity);

        if (played !== undefined) run.ringing.add(played, row.length);
      }
    });
    run.wait = 0;
    for (const lane of clip.lanes) this.#moveControl(lane, laneAt(lane, run.head.position));
  }

  /** Where each clip is, or -1 */
  positions() {
    this.#positions.fill(-1);
    for (const { id, head, isStarted } of this.#runs)
      if (isStarted) this.#positions[id] = head.position;

    return this.#positions.slice();
  }
}
