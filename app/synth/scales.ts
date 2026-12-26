/** The steps of common scales, by the names that Serum 2 gives them where a preset showed one */
export const SCALES: Record<string, readonly number[]> = {
  Major: [0, 2, 4, 5, 7, 9, 11],
  Minor: [0, 2, 3, 5, 7, 8, 10],
  "Minor (Harmonic)": [0, 2, 3, 5, 7, 8, 11],
  "Minor (Melodic)": [0, 2, 3, 5, 7, 9, 11],
  Dorian: [0, 2, 3, 5, 7, 9, 10],
  Phrygian: [0, 1, 3, 5, 7, 8, 10],
  Lydian: [0, 2, 4, 6, 7, 9, 11],
  Mixolydian: [0, 2, 4, 5, 7, 9, 10],
  Locrian: [0, 1, 3, 5, 6, 8, 10],
  "Major Pentatonic": [0, 2, 4, 7, 9],
  "Minor Pentatonic": [0, 3, 5, 7, 10],
  Blues: [0, 3, 5, 6, 7, 10],
  "Whole Tone": [0, 2, 4, 6, 8, 10],
};

/** How far each of the 12 notes is from the nearest one of the scale. Between two, it goes down. */
export function scaleMoves(steps: readonly number[]) {
  if (steps.length === 0) return Array.from({ length: 12 }, () => 0);

  return Array.from({ length: 12 }, (_, note) => {
    for (let far = 0; far < 12; far++) {
      if (steps.includes((note - far + 12) % 12)) return -far;
      if (steps.includes((note + far) % 12)) return far;
    }

    return 0;
  });
}

/** `key` is 0 without a scale, and 1 for C to 12 for B */
export function toScale(note: number, key: number, moves: readonly number[]) {
  if (key < 1) return note;

  const moved = note + (moves[(note - (key - 1) + 120) % 12] ?? 0);

  return Math.min(127, Math.max(0, moved));
}
