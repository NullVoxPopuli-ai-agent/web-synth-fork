import Component from "@glimmer/component";
import { service } from "@ember/service";

import { addNote, removeNote, setNoteEnd, STEP } from "#serum/clips.ts";
import { noteName } from "#utils/labels.ts";

import type PatchService from "#services/patch.ts";

const STEP_WIDTH = 20;
const ROW_HEIGHT = 12;
const MARGIN = 34;

/** Patterns show at least this many keys of the chord, and clips this many notes */
const PATTERN_ROWS = 8;
const CLIP_ROWS = 24;
const CLIP_BOTTOM = 48;

const isBlack = (note: number) => [1, 3, 6, 8, 10].includes(((note % 12) + 12) % 12);

export interface Signature {
  Args: {
    type: "ArpClip" | "MidiClip";
    id: number;
    /** In beats, or -1 */
    position: number;
  };
}

/** The notes of a clip, or of a pattern of the arpeggiator. A click adds or removes one. */
export class NoteGrid extends Component<Signature> {
  @service declare patch: PatchService;

  /** The note that the pointer just made, and now makes longer */
  #drawn: { row: number; start: number } | undefined;

  get clip() {
    return this.patch.clip(this.args.type, this.args.id);
  }

  get isPattern() {
    return this.args.type === "ArpClip";
  }

  get lowest() {
    const notes = this.clip.notes.map(({ note }) => note);

    if (this.isPattern) return Math.min(0, ...notes);

    return notes.length > 0 ? Math.min(...notes) - 2 : CLIP_BOTTOM;
  }

  get rowCount() {
    const highest = Math.max(...this.clip.notes.map(({ note }) => note), this.lowest);

    return Math.max(
      this.isPattern ? PATTERN_ROWS : CLIP_ROWS,
      highest - this.lowest + (this.isPattern ? 1 : 3),
    );
  }

  /** A clip without an end gets one bar with its first note */
  get beats() {
    const { start, end } = this.clip;

    return end > start ? end - start : 4;
  }

  get rows() {
    return Array.from({ length: this.rowCount }, (_, i) => {
      const note = this.lowest + this.rowCount - 1 - i;
      const isMarked = this.isPattern || note % 12 === 0;

      return {
        y: i * ROW_HEIGHT,
        textY: (i + 0.8) * ROW_HEIGHT,
        isDark: !this.isPattern && isBlack(note),
        text: isMarked ? (this.isPattern ? String(note + 1) : noteName(note)) : "",
      };
    });
  }

  get lines() {
    const steps = Math.ceil(this.beats / STEP);

    return Array.from({ length: steps + 1 }, (_, step) => ({
      x: MARGIN + step * STEP_WIDTH,
      isBeat: step % 4 === 0,
    }));
  }

  get notes() {
    const { start, end } = this.clip;

    return this.clip.notes
      .filter((note) => note.start >= start && note.start < end)
      .map((note) => ({
        x: MARGIN + ((note.start - start) / STEP) * STEP_WIDTH + 0.5,
        y: (this.lowest + this.rowCount - 1 - note.note) * ROW_HEIGHT + 0.5,
        width: Math.max(3, (note.length / STEP) * STEP_WIDTH - 1),
        opacity: 0.35 + 0.65 * note.velocity,
      }));
  }

  get width() {
    return MARGIN + Math.ceil(this.beats / STEP) * STEP_WIDTH;
  }

  get height() {
    return this.rowCount * ROW_HEIGHT;
  }

  get playhead() {
    const { position } = this.args;

    return position < 0 ? undefined : MARGIN + ((position - this.clip.start) / STEP) * STEP_WIDTH;
  }

  #place(event: PointerEvent) {
    const { left, top, width, height } = (
      event.currentTarget as SVGSVGElement
    ).getBoundingClientRect();
    const x = ((event.clientX - left) / width) * this.width - MARGIN;
    const y = Math.floor((((event.clientY - top) / height) * this.height) / ROW_HEIGHT);

    return {
      step: Math.floor(x / STEP_WIDTH),
      row: this.lowest + this.rowCount - 1 - Math.min(this.rowCount - 1, Math.max(0, y)),
    };
  }

  start = (event: PointerEvent) => {
    const { step, row } = this.#place(event);

    if (step < 0) return;

    const { type, id } = this.args;
    const start = this.clip.start + step * STEP;
    // the note under the middle of the field
    const at = start + STEP / 2;
    const isThere = this.clip.notes.some(
      (note) => note.note === row && at >= note.start && at < note.start + note.length,
    );

    if (isThere) {
      this.patch.editClip(type, id, (module) => removeNote(module, row, at));

      return;
    }

    this.patch.editClip(type, id, (module) =>
      addNote(module, row, start, this.isPattern ? 0.5 : 0.8),
    );
    this.#drawn = { row, start };
    (event.currentTarget as SVGSVGElement).setPointerCapture(event.pointerId);
  };

  move = (event: PointerEvent) => {
    const drawn = this.#drawn;

    if (!drawn) return;

    const end = Math.min(this.clip.end, this.clip.start + (this.#place(event).step + 1) * STEP);
    const { type, id } = this.args;

    this.patch.editClip(type, id, (module) => setNoteEnd(module, drawn.row, drawn.start, end));
  };

  stop = () => (this.#drawn = undefined);

  <template>
    <div class="scroll">
      <svg
        width={{this.width}}
        height={{this.height}}
        viewBox="0 0 {{this.width}} {{this.height}}"
        role="img"
        aria-label={{if this.isPattern "Pattern of the arpeggiator" "Notes of the clip"}}
        {{on "pointerdown" this.start}}
        {{on "pointermove" this.move}}
        {{on "pointerup" this.stop}}
        {{on "pointercancel" this.stop}}
      >
        {{#each this.rows as |row|}}
          <rect
            class="row"
            data-dark={{row.isDark}}
            x="0"
            y={{row.y}}
            width={{this.width}}
            height={{ROW_HEIGHT}}
          />
          <text x="4" y={{row.textY}}>{{row.text}}</text>
        {{/each}}
        {{#each this.lines as |line|}}
          <path class="line" data-beat={{line.isBeat}} d="M {{line.x}} 0 V {{this.height}}" />
        {{/each}}
        {{#each this.notes as |note|}}
          <rect
            class="note"
            data-test-note
            x={{note.x}}
            y={{note.y}}
            width={{note.width}}
            height="11"
            rx="2"
            opacity={{note.opacity}}
          />
        {{/each}}
        {{#if this.playhead}}
          <path class="playhead" d="M {{this.playhead}} 0 V {{this.height}}" />
        {{/if}}
      </svg>
    </div>

    <style scoped>
      .scroll {
        overflow: auto;
        background: #080d1a;
        border: 1px solid var(--app-line);
        border-radius: 0.35rem;
      }

      svg {
        display: block;
        cursor: pointer;
        touch-action: none;
        user-select: none;
      }

      .row {
        fill: #0c1326;
        stroke: rgb(120 150 210 / 0.1);
      }

      .row[data-dark] {
        fill: #080d1a;
      }

      .line {
        stroke: rgb(120 150 210 / 0.12);
        pointer-events: none;
      }

      .line[data-beat] {
        stroke: rgb(120 150 210 / 0.4);
      }

      .note {
        fill: var(--app-accent);
        pointer-events: none;
      }

      .playhead {
        stroke: #fff;
        pointer-events: none;
      }

      text {
        font-size: 9px;
        fill: #7f93bf;
        pointer-events: none;
      }
    </style>
  </template>
}
