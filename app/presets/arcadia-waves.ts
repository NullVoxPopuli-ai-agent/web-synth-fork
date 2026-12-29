import { kick } from "./bounce-render.ts";
import { table } from "./bounce-waves.ts";
import { newWaves } from "./waves.ts";

const wave = newWaves();

/**
 * How loud the overtones of some sounds in a mix by Geoxor ("Virtual Arcadia") are, in dB under the
 * loudest one, from the first overtone on. They were measured where a sound stands almost alone.
 * These are numbers about the tone only: no part of the recording and none of its melodies are here.
 */
type Levels = number[];

/** After the measured ones, the overtones go down by this much per octave */
const SLOPE = 9;

function levelAt(levels: Levels, index: number) {
  const known = levels[index];

  if (known !== undefined) return known;

  const { length } = levels;
  // keeps the pattern of loud and quiet overtones
  const from = length / 2 + (index % (length / 2));

  return (levels[from] ?? -60) - SLOPE * Math.log2((index + 1) / (from + 1));
}

/** It goes from the first tone to the last one, like the sound does after it starts */
const tone = (name: string, count: number, ...tones: Levels[]) =>
  table(name, (time) => {
    const at = time * (tones.length - 1);
    const index = Math.min(Math.max(0, tones.length - 2), Math.floor(at));
    const from = tones[index] ?? [];
    const to = tones[index + 1] ?? from;
    const mix = Math.min(1, at - index);

    return Array.from(
      { length: count },
      (_, i) => 10 ** ((levelAt(from, i) * (1 - mix) + levelAt(to, i) * mix) / 20),
    );
  });

/** 0:03, bright for 60 ms and then almost only one pure tone */
export const ARCADE_BELL = tone(
  "Arcade Bell",
  24,
  [
    0, -5, -13, -17, -19, -24, -28, -25, -36, -29, -37, -31, -37, -39, -38, -41, -37, -46, -42, -44,
    -41, -48, -45, -46,
  ],
  [
    0, -26, -24, -33, -31, -36, -36, -39, -44, -42, -45, -46, -52, -49, -55, -52, -56, -58, -59,
    -56, -58, -59, -59, -63,
  ],
  [
    0, -28, -26, -36, -33, -40, -40, -43, -50, -46, -50, -50, -56, -54, -60, -58, -60, -62, -62,
    -60, -62, -63, -63, -66,
  ],
);

/** 5:10, soft wide keys */
export const GLASS_KEYS = tone(
  "Glass Keys",
  32,
  [
    0, -8, -12, -10, -24, -20, -16, -30, -30, -34, -36, -33, -34, -22, -37, -31, -47, -40, -48, -41,
    -50, -44, -42, -47,
  ],
  [
    0, -14, -18, -18, -33, -23, -30, -40, -34, -44, -45, -44, -48, -46, -52, -50, -52, -48, -56,
    -52, -58, -58, -59, -59,
  ],
);

/** 9:28, a lead with a loud overtone at every fourth place */
export const SKY_LEAD = tone(
  "Sky Lead",
  96,
  [
    0, -11, -14, -21, -19, -13, -23, -30, -29, -15, -30, -35, -34, -25, -36, -37, -35, -26, -41,
    -38, -41, -29, -43, -46,
  ],
  [
    -1, 0, -17, -14, -16, -16, -20, -28, -26, -20, -27, -39, -35, -31, -35, -42, -35, -27, -41, -43,
    -40, -31, -39, -49,
  ],
);

/** 4:23, a hard and narrow tone: only the overtones 1, 2, 3, 4, 6, 8, 12 and 20 are loud */
export const CHIP = tone(
  "Chip Tone",
  96,
  [
    -6, -14, -13, -2, -52, -6, -46, 0, -39, -21, -56, -14, -65, -49, -46, -39, -43, -35, -41, -19,
    -40, -47, -54, -56,
  ],
);

/** 21:16, a voice of a robot in very short pieces */
export const GATED_ROBOT = tone(
  "Gated Robot",
  96,
  [
    -6, 0, -10, -16, -24, -3, -32, -33, -14, -36, -44, -24, -30, -49, -23, -44, -43, -25, -46, -48,
    -32, -52, -51, -42,
  ],
  [
    -8, -3, -12, 0, -17, -11, -26, -19, -22, -22, -23, -15, -24, -26, -28, -24, -30, -25, -34, -32,
    -36, -40, -40, -42,
  ],
);

/** 22:07, a sub that slides, with a hum on top */
export const SLIDING_SUB = tone(
  "Sliding Sub",
  128,
  [
    0, -10, -14, -18, -14, -15, -22, -24, -26, -15, -31, -27, -31, -28, -29, -34, -39, -34, -36,
    -33, -40, -36, -41, -41,
  ],
);

/** 16:08, a bass that sings at the overtones 6, 8, 10, 16, 20 and 24 */
export const SINGING_BASS = tone(
  "Singing Bass",
  256,
  [
    0, -3, -7, -10, -15, -13, -27, -14, -31, -12, -33, -28, -34, -29, -33, -15, -33, -32, -39, -19,
    -33, -36, -36, -24,
  ],
  [
    0, -4, -5, -12, -11, -18, -20, -20, -24, -18, -28, -24, -30, -22, -30, -22, -33, -28, -36, -24,
    -33, -30, -36, -28,
  ],
);

/** 27:09, only every third overtone sticks out */
export const REACTOR_BASS = tone(
  "Reactor Bass",
  256,
  [
    0, -25, -12, -32, -30, -16, -40, -37, -47, -35, -36, -15, -37, -37, -34, -30, -41, -24, -38,
    -37, -40, -40, -37, -31,
  ],
);

/** 28:16, a wide wall of bass */
export const WALL_BASS = tone(
  "Wall Bass",
  256,
  [
    0, -8, -4, -14, -14, -16, -20, -24, -20, -26, -22, -17, -26, -28, -26, -26, -30, -28, -28, -31,
    -28, -30, -33, -28,
  ],
  [
    0, -12, -4, -21, -20, -22, -26, -31, -26, -34, -28, -19, -32, -35, -31, -31, -37, -35, -34, -38,
    -33, -36, -40, -33,
  ],
);

/** 11:26, a dull bass with a bright edge at the overtones 6, 12 and 13 */
export const BENT_BASS = tone(
  "Bent Bass",
  256,
  [
    0, -8, -16, -22, -20, -12, -18, -22, -18, -24, -20, -15, -15, -22, -23, -20, -24, -21, -25, -26,
    -25, -26, -26, -28,
  ],
  [
    0, -12, -25, -35, -31, -19, -26, -32, -25, -33, -28, -21, -20, -29, -29, -25, -30, -25, -30,
    -31, -29, -30, -29, -33,
  ],
);

/** 23:15, warm and very wide */
export const PLUSH_KEYS = tone(
  "Plush Keys",
  128,
  [
    0, -6, -4, -9, -11, -6, -15, -15, -8, -12, -22, -17, -28, -22, -16, -20, -21, -20, -21, -23,
    -26, -24, -24, -22,
  ],
  [
    0, -10, -7, -15, -17, -10, -21, -21, -12, -16, -29, -23, -37, -29, -21, -26, -27, -25, -26, -29,
    -33, -30, -30, -27,
  ],
);

/** 7:47, the dark saws under a melody */
export const DARK_SAWS = tone(
  "Dark Saws",
  128,
  [
    0, -4, -7, -6, -14, -17, -18, -18, -16, -22, -20, -22, -25, -28, -28, -27, -30, -28, -33, -33,
    -35, -34, -36, -34,
  ],
  [
    0, -8, -12, -11, -22, -27, -29, -27, -23, -34, -30, -32, -37, -44, -44, -40, -46, -41, -49, -49,
    -52, -49, -53, -50,
  ],
);

/** 5:46, from 1300 to 60 Hz in 30 ms, and over before the bass comes back */
export const SKY_KICK = wave("Sky Kick", 0.2, (random) =>
  kick(
    {
      pitch: [
        [0, 1300],
        [0.002, 424],
        [0.004, 200],
        [0.009, 111],
        [0.018, 91],
        [0.029, 62],
        [0.045, 55],
        [0.2, 44],
      ],
      loudness: [
        [0, 0.8],
        [0.01, 1],
        [0.06, 0.9],
        [0.13, 0.5],
        [0.2, 0],
      ],
      click: 0.6,
      drive: 2.4,
    },
    random,
  ),
);

/** 15:14, a snare with a tone that falls to 200 Hz and stays there */
export const SKY_SNARE = wave("Sky Snare", 0.26, (random) =>
  kick(
    {
      pitch: [
        [0, 1700],
        [0.007, 600],
        [0.016, 296],
        [0.027, 222],
        [0.04, 200],
        [0.26, 194],
      ],
      loudness: [
        [0, 0.8],
        [0.01, 1],
        [0.05, 0.7],
        [0.12, 0.32],
        [0.26, 0],
      ],
      click: 1,
      drive: 2,
      dust: 2.2,
    },
    random,
  ),
);
