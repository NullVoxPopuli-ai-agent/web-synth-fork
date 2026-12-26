import { asText, type CborMap, type CborValue, isMap } from "./cbor.ts";

import type { ClipLane, ClipNote, NoteClip } from "../synth/sequence.ts";

const list = (value: CborValue | undefined) => (Array.isArray(value) ? value : []);

const number = (value: unknown, fallback: number) => {
  const found = typeof value === "bigint" ? Number(value) : value;

  return typeof found === "number" && Number.isFinite(found) ? found : fallback;
};

/** Rows of a pattern far below 0 are switches for how a chord is strummed, and not notes */
const LOWEST_ROW = -24;

/** Per note: velocity, chance, two chances for a jump with its size, and the spread of the velocity */
function readNote(value: CborMap): ClipNote | undefined {
  const note = number(value.noteNum, 60);

  if (value.muted === true || value.muted === 1 || note < LOWEST_ROW) return;

  const attributes = list(value.attributes);
  const at = (index: number, fallback: number) =>
    Math.min(1, Math.max(0, number(attributes[index], fallback)));

  return {
    note,
    start: number(value.timeStamp, 0),
    length: Math.max(0.01, number(value.length, 0.25)),
    velocity: at(0, 0.8),
    chance: at(1, 1),
    octaveChance: at(2, 0),
    octaves: Math.trunc(16 * at(3, 0.5) - 8),
    semitoneChance: at(4, 0),
    semitones: Math.trunc(24 * at(5, 0.5) - 12),
    velocityRange: at(6, 0),
  };
}

const TARGETS: Record<string, ClipLane["target"]> = {
  kAutoDest_CC1: "mod-wheel",
  kAutoDest_PitchBend: "bend",
  kAutoDest_ChanPressure: "pressure",
};

function readLane(value: CborMap): ClipLane | undefined {
  const name = asText(value.dest);
  const macro = /^kAutoDest_Macro([0-7])$/.exec(name)?.[1];
  const target = macro ? "macro" : TARGETS[name];
  const events = list(value.events).filter(isMap);
  const times = events.length > 0 ? events.map((event) => event.timeStamp) : list(value.timeStamps);
  const values = events.length > 0 ? events.map((event) => event.value) : list(value.values);
  const count = Math.min(times.length, values.length);

  if (!target || count === 0) return;

  return {
    target,
    id: Number(macro ?? 0),
    times: times.slice(0, count).map((time) => number(time, 0)),
    values: values.slice(0, count).map((other) => Math.min(1, Math.max(0, number(other, 0)))),
  };
}

const isThere = <T>(value: T | undefined): value is T => value !== undefined;

/** The notes of a clip or of an arpeggiator pattern, as they are in `ArpClip0` or `MidiClip0` */
export function readClip(module: CborValue | undefined): NoteClip {
  const clip = isMap(module) && isMap(module.clip) ? module.clip : {};
  const notes = list(clip.notes)
    .filter(isMap)
    .map(readNote)
    .filter(isThere)
    .sort((a, b) => a.start - b.start);
  const lanes = list(clip.automation).filter(isMap).map(readLane).filter(isThere);
  const start = Math.max(0, number(clip.regionStartBeats, 0));
  const written = number(clip.regionEndBeats, 0);
  // without an end, it goes on to the end of the bar of its last note
  const last = notes.reduce((end, note) => Math.max(end, note.start + note.length), 0);
  const end = written > start ? written : Math.ceil(last / 4 - 1e-6) * 4;

  return { notes, lanes, start, end, offset: number(clip.regionOffsetBeats, 0) };
}

/** Whether the notes of a clip bend or fade one by one, which this app does not play */
export function hasNoteCurves(module: CborValue | undefined) {
  const clip = isMap(module) && isMap(module.clip) ? module.clip : {};

  return list(clip.notes).some(
    (note) =>
      isMap(note) &&
      list(note.expressionEvents).some((event) => isMap(event) && list(event.values).length > 0),
  );
}

/** The length of one step of the editor, in beats */
export const STEP = 0.25;

const clipOf = (module: CborMap): CborMap =>
  isMap(module.clip) ? module.clip : (module.clip = {});

/** Everything else in the clip stays as it was */
export function addNote(module: CborMap, note: number, start: number, velocity: number) {
  const clip = clipOf(module);

  clip.notes = [
    ...list(clip.notes),
    {
      attributes: [velocity, 1, 0, 0.5, 0, 0.5, 0, 0.5],
      channel: 0,
      length: STEP,
      noteNum: note,
      timeStamp: start,
    },
  ];
  if (!(number(clip.regionEndBeats, 0) > 0)) clip.regionEndBeats = 4;
}

const isAt = (value: CborValue, note: number, at: number) => {
  if (!isMap(value) || number(value.noteNum, 60) !== note) return false;

  const start = number(value.timeStamp, 0);

  return at >= start - 1e-6 && at < start + number(value.length, STEP) - 1e-6;
};

export function removeNote(module: CborMap, note: number, at: number) {
  const clip = clipOf(module);

  clip.notes = list(clip.notes).filter((other) => !isAt(other, note, at));
}

/** Makes the note that starts there end at another time */
export function setNoteEnd(module: CborMap, note: number, start: number, end: number) {
  const found = list(clipOf(module).notes).find((other) => isAt(other, note, start));

  if (isMap(found)) found.length = Math.max(STEP, end - start);
}

export function setClipLength(module: CborMap, beats: number) {
  const clip = clipOf(module);

  clip.regionEndBeats = number(clip.regionStartBeats, 0) + beats;
}
