import type { Curve } from "#synth/curve.ts";

type Vowels = Record<string, number>;

/** Where the vowels are on the cutoff knob of the filter FormantONE, which is a deep voice */
export const DEEP: Vowels = { ah: 0, eh: 0.25, ee: 0.5, aw: 0.75, oo: 1 };
/** The same for FormantTWO, with the vowels of "cat", "bird", "book", "cup" and "bit" */
export const SHORT: Vowels = { a: 0, er: 0.25, u: 0.5, uh: 0.75, ih: 1 };
/** The same for FormantTWB, which is a high voice */
export const HIGH: Vowels = { ah: 0, ay: 0.25, ee: 0.5, oh: 0.75, oo: 1 };

interface Sound {
  /** Of the voice, from 0 to 1 */
  loudness: number;
  /** Of the breath */
  hiss: number;
  /** The mouth is closed first, and the breath comes all at once */
  isBurst?: boolean;
  /** The first of these that the filter has. Without one, the mouth is ready for the next vowel. */
  vowels?: string[];
}

const CONSONANTS: Record<string, Sound> = {
  h: { loudness: 0, hiss: 0.45 },
  s: { loudness: 0, hiss: 1 },
  f: { loudness: 0, hiss: 0.5 },
  t: { loudness: 0, hiss: 1, isBurst: true },
  k: { loudness: 0, hiss: 0.7, isBurst: true },
  b: { loudness: 0, hiss: 0 },
  d: { loudness: 0, hiss: 0.3, isBurst: true },
  l: { loudness: 0.5, hiss: 0 },
  r: { loudness: 0.7, hiss: 0, vowels: ["er", "oo"] },
  m: { loudness: 0.4, hiss: 0, vowels: ["oo", "u"] },
  n: { loudness: 0.4, hiss: 0, vowels: ["ee", "ih"] },
  w: { loudness: 0.7, hiss: 0, vowels: ["oo", "u"] },
  y: { loudness: 0.7, hiss: 0, vowels: ["ee", "ih"] },
  ".": { loudness: 0, hiss: 0 },
};

const VOWEL: Sound = { loudness: 1, hiss: 0 };

/** Straight lines between points. Two points at the same time are a jump. */
export const line = (...points: [x: number, y: number][]): Curve => ({
  xs: points.map(([x]) => x),
  ys: points.map(([, y]) => y),
  bends: points.slice(1).map(() => 0.5),
});

/**
 * Words for a filter with vowels, as the shapes of three LFOs: the vowels, the loudness of the
 * voice, and the breath. The sounds have spaces between them, and `:3` makes one longer.
 */
export function speech(vowels: Vowels, text: string): Record<0 | 1 | 2, Curve> {
  const parts = text
    .trim()
    .split(/\s+/)
    .map((word) => {
      const [name = "", length] = word.split(":");
      const sound = name in vowels ? { ...VOWEL, vowels: [name] } : CONSONANTS[name];

      if (!sound) throw new Error(`"${name}" is not a sound of this voice`);

      return { ...sound, length: Number(length ?? (name in vowels ? 2 : 1)) };
    });
  const total = parts.reduce((sum, { length }) => sum + length, 0);
  const placeOf = (names: string[] = []) => {
    const name = names.find((other) => other in vowels);

    return name === undefined ? undefined : vowels[name];
  };

  const mouth: [number, number][] = [];
  const voice: [number, number][] = [];
  const breath: [number, number][] = [];
  let at = 0;
  let place = 0;

  parts.forEach(({ length, loudness, hiss, isBurst }, i) => {
    const start = at / total;
    const end = (at + length) / total;
    // the mouth needs a moment to move
    const moved = start + Math.min(0.35 * length, 0.6) / total;
    const soon = start + Math.min(0.2 * length, 0.3) / total;

    place =
      parts
        .slice(i)
        .map((part) => placeOf(part.vowels))
        .find((found) => found !== undefined) ?? place;
    mouth.push([i === 0 ? start : moved, place], [end, place]);
    voice.push([i === 0 ? start : soon, loudness], [end, loudness]);
    if (isBurst)
      breath.push(
        [start, 0],
        [start + (end - start) * 0.6, 0],
        [start + (end - start) * 0.62, hiss],
        [end, 0],
      );
    else breath.push([i === 0 ? start : soon, hiss], [end, hiss]);
    at += length;
  });

  return { 0: line(...mouth), 1: line(...voice), 2: line(...breath) };
}
