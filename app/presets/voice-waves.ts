import { FRAME_SIZE } from "#synth/wavetable.ts";

import { add, RATE, silence } from "./foley-render.ts";
import { type Chop, say, speak } from "./voice-render.ts";
import {
  AH_YEAH,
  AYY,
  GO_GO_GO,
  HEY,
  HURRY_UP,
  ITS_A_TIE,
  LETS_GO,
  LEVEL_UP,
  LOW_GO,
  LOW_POWER_UP,
  LOW_READY,
  ONE,
  POWER_UP,
  READY,
  THREE,
  TWO,
  YOU_WIN,
} from "./voice-words.ts";
import { newWaves } from "./waves.ts";

const wave = newWaves();

type Piece = Pick<Chop, "word" | "from" | "to">;

/** The syllables, in seconds from the start of their word */
const GO: Piece = { word: GO_GO_GO, from: 0.645, to: 1.1 };
const SHORT_GO: Piece = { word: GO_GO_GO, from: 0, to: 0.3 };
const REA: Piece = { word: READY, from: 0.02, to: 0.225 };
const DY: Piece = { word: READY, from: 0.225, to: 0.42 };
const YOU: Piece = { word: YOU_WIN, from: 0.1, to: 0.42 };
const WIN: Piece = { word: YOU_WIN, from: 0.435, to: 0.8 };
const LEV: Piece = { word: LEVEL_UP, from: 0.01, to: 0.25 };
const EL: Piece = { word: LEVEL_UP, from: 0.27, to: 0.4 };
const LEVEL_END: Piece = { word: LEVEL_UP, from: 0.39, to: 0.58 };
const POW: Piece = { word: POWER_UP, from: 0, to: 0.25 };
const ER: Piece = { word: POWER_UP, from: 0.25, to: 0.39 };
const UP: Piece = { word: POWER_UP, from: 0.39, to: 0.53 };
const HUR: Piece = { word: HURRY_UP, from: 0.01, to: 0.27 };
const RY: Piece = { word: HURRY_UP, from: 0.27, to: 0.4 };
const ITS: Piece = { word: ITS_A_TIE, from: 0, to: 0.3 };
const TIE: Piece = { word: ITS_A_TIE, from: 0.37, to: 0.78 };
const YEAH: Piece = { word: AH_YEAH, from: 0.52, to: 1.08 };

const lengthOf = ({ from = 0, to = 0 }: Piece) => Math.abs(to - from);
const backwards = ({ word, from, to }: Piece): Piece => ({ word, from: to, to: from });

/** A sixteenth note at 120 bpm. The recorded chops were cut like that, too: all as long as each other. */
const STEP = 0.125;

/** The same start again and again, like a sampler that hangs */
function stutter(
  piece: Piece,
  start: number,
  count: number,
  every: number,
  change: (i: number) => Partial<Chop> = () => ({}),
): Chop[] {
  const { word, from = 0 } = piece;
  // a little silence between them is what makes it sound cut
  const length = Math.min(every * STEP * 0.86, lengthOf(piece));

  return Array.from({ length: count }, (_, i) => ({
    word,
    from,
    to: from + length,
    at: (start + i * every) * STEP,
    ...change(i),
  }));
}

const on = (step: number, piece: Piece, more: Partial<Chop> = {}): Chop => ({
  ...piece,
  at: step * STEP,
  ...more,
});

const phrase = (name: string, steps: number, ...chops: Chop[]) =>
  wave(name, steps * STEP, (random) => speak(steps * STEP, chops, random));

/** One syllable that starts right away, for riffs */
const syllable = (name: string, piece: Piece, more: Partial<Chop> = {}) =>
  wave(name, (more.lasts ?? lengthOf(piece)) + 0.01, (random) =>
    say({ ...piece, ...more }, random),
  );

/** The mouth stays as it was at one moment, and the voice goes on */
const HELD_WAVES = 40;
/** 508 turns of the vocal folds fit in, so the end meets the start */
const HELD_SECONDS = (HELD_WAVES * FRAME_SIZE) / RATE;

const held = (name: string, word: string, moment: number, head = 1) =>
  wave(
    name,
    HELD_SECONDS - 0.001,
    (random) =>
      say({ word, from: moment, to: moment, lasts: HELD_SECONDS, head, isOpen: true }, random),
    true,
  );

// phrases

export const GO_GLITCH = phrase(
  "Go Glitch",
  16,
  on(0, SHORT_GO),
  on(3, SHORT_GO),
  ...stutter(SHORT_GO, 5, 4, 0.5, (i) => ({ pitch: i, gain: 0.6 + i * 0.1 })),
  on(7, { word: GO_GO_GO, from: 0.95, to: 0.7 }, { lasts: STEP * 0.95 }),
  on(8, GO, { pitch: 12 }),
  ...stutter(GO, 11, 3, 1 / 3, () => ({ pitch: 12 })),
  on(12, GO, { pitch: [7, -5], head: 0.9, lasts: STEP * 3.6 }),
);

export const POWER_CLIMB = phrase(
  "Power Climb",
  17,
  on(0, POW, { lasts: STEP * 1.9 }),
  on(2, ER, { pitch: 4 }),
  on(3, UP, { pitch: 7 }),
  on(4, UP, { pitch: 7 }),
  on(5, UP, { pitch: 12 }),
  ...stutter(POW, 6, 4, 0.5, (i) => ({ pitch: [0, 3, 7, 10][i] ?? 0 })),
  on(8, POW, { pitch: 12, lasts: STEP * 1.9 }),
  on(10, ER, { pitch: 7 }),
  on(11, UP, { pitch: 16 }),
  ...stutter(UP, 12, 8, 0.25, (i) => ({ pitch: 12, gain: 1 - i * 0.08 })),
  on(14, { ...UP, from: 0.42 }, { pitch: 19, lasts: STEP * 2.6, vibrato: 0.4 }),
);

export const LEVEL_CLIMB = phrase(
  "Level Climb",
  16,
  on(0, LEV),
  on(2, EL),
  ...[0, 3, 5, 7, 10, 12].map((pitch, i) => on(3 + i, LEVEL_END, { pitch, lasts: STEP * 0.9 })),
  ...stutter(LEV, 9, 6, 0.5, (i) => ({ pitch: 12, head: 1 + i * 0.06 })),
  on(12, LEVEL_END, { pitch: [12, 24], lasts: STEP * 3.5, head: 1.15 }),
);

export const WIN_FOREVER = phrase(
  "Win Forever",
  18,
  on(0, YOU),
  ...stutter(YOU, 3, 2, 0.5),
  on(4, { word: YOU_WIN, from: 0.435, to: 0.56 }),
  on(5, { word: YOU_WIN, from: 0.56, to: 0.6 }, { lasts: STEP * 6, vibrato: 0.5 }),
  ...stutter(WIN, 11, 6, 1 / 3, (i) => ({ pitch: i % 2 === 0 ? 0 : 12 })),
  on(13, { word: YOU_WIN, from: 0.56, to: 0.8 }, { pitch: 7, lasts: STEP * 4.8, vibrato: 0.4 }),
);

export const COUNTDOWN = phrase(
  "Countdown",
  19,
  on(0, { word: THREE, from: 0, to: 0.44 }, { pitch: 0 }),
  on(4, { word: TWO, from: 0, to: 0.45 }, { pitch: 0 }),
  on(8, { word: ONE, from: 0.02, to: 0.3 }, { pitch: 0 }),
  ...stutter({ word: ONE, from: 0.1, to: 0.3 }, 10.5, 3, 0.5, (i) => ({ pitch: i * 2 })),
  on(12, GO, { pitch: 12, lasts: STEP * 6.5, melody: 0.3 }),
  on(12, { word: LOW_GO, from: 0.38, to: 0.8 }, { pitch: -12, lasts: STEP * 6.5 }),
);

export const TAPE_STOP = phrase(
  "Tape Stop",
  17,
  on(0, REA),
  on(1.7, DY),
  ...stutter(REA, 4, 4, 0.5),
  on(6, { word: READY, from: 0.02, to: 0.42 }, { pitch: [0, -26], lasts: STEP * 10 }),
);

export const BACKWARDS = phrase(
  "Backwards",
  16,
  on(0, backwards(YOU), { lasts: STEP * 2.8 }),
  on(3, backwards(WIN), { pitch: 5, lasts: STEP * 2.8 }),
  on(6, backwards(TIE), { pitch: 7, lasts: STEP * 3.8 }),
  ...stutter(TIE, 10, 4, 0.5, () => ({ pitch: 7 })),
  on(12, backwards(GO), { pitch: 12, lasts: STEP * 3.9 }),
);

const ANYTHING = [GO, REA, DY, YOU, WIN, LEV, EL, POW, ER, UP, HUR, RY, ITS, TIE];

/** A sentence that fell on the floor */
export const SHATTERED = wave("Shattered Sentence", 18 * STEP, (random) => {
  const chops: Chop[] = [];
  const SCALE = [0, 3, 5, 7, 10, 12];

  for (let step = 0; step < 17;) {
    const piece = ANYTHING[Math.floor(random(0, ANYTHING.length))]!;
    const pitch = SCALE[Math.floor(random(0, SCALE.length))]!;
    const steps = [0.5, 1, 1, 2][Math.floor(random(0, 4))]!;
    const lasts = Math.min(steps * STEP * 0.92, lengthOf(piece));
    const { from = 0 } = piece;

    if (random() < 0.3) chops.push(...stutter(piece, step, 3, steps / 3, () => ({ pitch })));
    else if (random() < 0.25)
      chops.push(on(step, { ...piece, from: from + lasts, to: from }, { pitch }));
    else if (random() < 0.9)
      chops.push(on(step, { ...piece, to: from + lasts }, { pitch, head: random(0.92, 1.2) }));
    step += steps;
  }

  return speak(18 * STEP, chops, random);
});

/** Hundreds of tiny pieces of one word, all over the place */
export const CLOUD = wave(
  "Cloud of Go",
  2,
  (random) => {
    const out = silence(2.2);
    const CHORD = [-12, 0, 0, 7, 12, 14, 19];

    for (let i = 0; i < 80; i++) {
      const lasts = random(0.05, 0.16);
      const from = random(0.68, 0.95);
      const pitch = CHORD[Math.floor(random(0, CHORD.length))]!;
      const grain = say({ word: GO_GO_GO, from, to: from + 0.03, lasts, pitch }, random);

      for (let k = 0; k < grain.length; k++) grain[k]! *= Math.sin((Math.PI * k) / grain.length);
      add(out, grain, random(0, 2), random(0.2, 1));
    }

    return out;
  },
  true,
);

export const BREAKDOWN = phrase(
  "Announcer Breakdown",
  19,
  on(0, { word: LOW_READY, from: 0, to: 0.5 }, { pitch: -12, melody: 0.4 }),
  ...stutter({ word: LOW_POWER_UP, from: 0, to: 0.3 }, 4, 6, 0.5, () => ({ pitch: -12 })),
  on(7, { word: LOW_POWER_UP, from: 0, to: 0.7 }, { pitch: [-12, -7], lasts: STEP * 4 }),
  ...stutter({ word: LOW_POWER_UP, from: 0.4, to: 0.6 }, 11, 8, 0.25, (i) => ({
    pitch: -7 - i,
  })),
  on(13, { word: LOW_READY, from: 0.1, to: 0.6 }, { pitch: [-12, -34], lasts: STEP * 6 }),
);

export const DROP_CALL = wave("Drop Call", 1.6, (random) => {
  const shout = (pitch: number, head: number, at: number): Chop[] => [
    { word: LETS_GO, from: 0, to: 0.17, at, pitch, head, melody: 0.4 },
    { word: LETS_GO, from: 0.26, to: 0.5, at: at + 0.25, lasts: 1, pitch, head, melody: 0.4 },
  ];
  const crowd = [-12, -12, 0, -5].flatMap((pitch, i) =>
    shout(pitch + random(-0.2, 0.2), random(0.9, 1.15), i * random(0, 0.02)),
  );

  return speak(1.6, crowd, random);
});

// syllables

export const SYLLABLES = {
  pow: syllable("Pow", POW),
  er: syllable("Er", ER, { lasts: 0.2 }),
  up: syllable("Up", UP, { lasts: 0.2 }),
  tie: syllable("Tie", TIE),
  hur: syllable("Hur", HUR),
  ry: syllable("Ry", RY, { lasts: 0.2 }),
  rea: syllable("Rea", REA),
  dy: syllable("Dy", DY),
  go: syllable("Go", GO),
  lev: syllable("Lev", LEV),
  el: syllable("El", EL, { lasts: 0.2 }),
  you: syllable("You", YOU),
  win: syllable("Win", WIN),
  // men, who are small now
  hey: syllable("Small Hey", { word: HEY, from: 0.02, to: 0.28 }, { head: 1.25 }),
  ayy: syllable("Small Ayy", { word: AYY, from: 0, to: 0.22 }, { head: 1.25 }),
  yeah: syllable("Small Yeah", YEAH, { head: 1.25 }),
};

export const DEEP_GO = wave("Deep Go", 1.2, (random) =>
  say({ word: LOW_GO, from: 0.38, to: 0.84, lasts: 1.15, melody: 0.5, head: 0.9 }, random),
);

// voices that hold a note

export const HELD_OO = held("Held Oo", TWO, 0.33);
export const HELD_OH = held("Held Oh", GO_GO_GO, 0.84);
export const HELD_EH = held("Held Eh", AH_YEAH, 0.72, 1.18);
export const HELD_EE = held("Held Ee", THREE, 0.26);

// hyperpop: tiny heads, high notes, and no time to breathe

const tiny = (pitch: Chop["pitch"], head = 1.32): Partial<Chop> => ({ pitch, head });

export const BUBBLEGUM_HOOK = phrase(
  "Bubblegum Hook",
  17,
  on(0, REA, tiny(12)),
  on(1.5, DY, tiny(16)),
  on(3, GO, { ...tiny(19), lasts: STEP * 1.8 }),
  ...stutter(SHORT_GO, 5, 3, 1, (i) => tiny([16, 14, 12][i] ?? 12)),
  on(8, YOU, { ...tiny(12), lasts: STEP * 1.4 }),
  on(9.5, WIN, { ...tiny(19), lasts: STEP * 1.4 }),
  ...stutter(WIN, 11, 4, 0.25, (i) => tiny(21 + i)),
  on(12, WIN, { ...tiny([24, 19]), lasts: STEP * 3.4, vibrato: 0.5 }),
);

export const SUGAR_RUSH = phrase(
  "Sugar Rush",
  17,
  ...[0, 4, 7, 12].flatMap((pitch, i) => [
    on(i * 2, LEV, { ...tiny(12 + pitch), lasts: STEP * 0.9 }),
    on(i * 2 + 1, LEVEL_END, { ...tiny(12 + pitch, 1.4), lasts: STEP * 0.8 }),
  ]),
  ...stutter(YEAH, 8, 8, 0.5, (i) => tiny([24, 19, 16, 19, 24, 19, 28, 24][i] ?? 24)),
  on(12, YEAH, { ...tiny([24, 12], 1.45), lasts: STEP * 3.6 }),
);

export const CUTIE_CRASH = phrase(
  "Cutie Crash",
  17,
  on(0, { word: HEY, from: 0.02, to: 0.28 }, tiny(12)),
  on(2, { word: HEY, from: 0.02, to: 0.28 }, tiny(12)),
  ...stutter({ word: HEY, from: 0.02, to: 0.2 }, 3, 6, 1 / 3, (i) => tiny(12 + 2 * i)),
  on(5, UP, tiny(24)),
  on(6, backwards(YEAH), { ...tiny(12), lasts: STEP * 1.9 }),
  on(8, YEAH, { ...tiny([19, 21]), lasts: STEP * 1.9 }),
  ...stutter(TIE, 10, 8, 0.25, (i) => tiny(12 + i, 1.2 + i * 0.05)),
  on(12, GO, { ...tiny([24, -12]), lasts: STEP * 3.8 }),
);
