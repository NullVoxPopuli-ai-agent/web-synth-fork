import { lineAt, normalize, type Random, RATE, Resonator, type Sound } from "./foley-render.ts";
import { fill, noise } from "./palette-render.ts";
import { near, tones } from "./palette-waves.ts";
import { newWaves } from "./waves.ts";

const { abs, exp, floor, max, min, PI, sin } = Math;
const wave = newWaves();

type Points = [time: number, height: number][];

interface Beast {
  pitch: Points;
  loudness: Points;
  mouth: Points[];
  width?: number;
  flutter?: [hz: number, depth: number];
  jitter?: number;
  breath?: number;
  subharmonic?: number;
  drive?: number;
}

function beast(seconds: number, random: Random, design: Beast): Sound {
  const {
    pitch,
    loudness,
    mouth,
    width = 140,
    flutter: [flutterHz, depth] = [0, 0],
    jitter = 0.05,
    breath = 0.2,
    subharmonic = 0,
    drive = 2,
  } = design;
  const throat = mouth.map(() => new Resonator());
  const air = noise(seconds, random, 1800, 2600);
  let turn = 0;
  let flap = 0;
  let count = 0;
  let speed = 1;
  let strength = 1;

  return normalize(
    fill(seconds, (time, i) => {
      if (i % 64 === 0)
        throat.forEach((part, id) => {
          part.tune(lineAt(mouth[id]!, time), width * (1 + id * 0.6));
        });

      turn += (lineAt(pitch, time) * speed) / RATE;
      flap += (flutterHz * speed) / RATE;

      if (turn >= 1) {
        turn -= 1;
        count++;
        speed = 1 + random(-jitter, jitter);
        strength = 1 - (count % 2) * subharmonic + random(-jitter, jitter);
      }

      const pulse = exp(-turn * 7) * strength - 0.14;
      const closed = 1 - depth * (0.5 + 0.5 * sin(2 * PI * flap)) ** 2;
      const input = (pulse + air[i]! * breath * (0.4 + exp(-turn * 3))) * closed;
      const heard = throat.reduce(
        (sum, part, id) => sum + part.process(input) / (1 + id * 0.5),
        input * 0.05,
      );

      return Math.tanh(heard * drive * 4) * lineAt(loudness, time);
    }),
  );
}

export const LION = wave("Lion Roar", 2.2, (random) =>
  beast(2.2, random, {
    pitch: [
      [0, 95],
      [0.4, 175],
      [1.2, 150],
      [2.2, 60],
    ],
    loudness: [
      [0, 0],
      [0.25, 0.8],
      [0.6, 1],
      [1.5, 0.8],
      [2.2, 0],
    ],
    mouth: [
      [
        [0, 260],
        [0.5, 620],
        [1.4, 520],
        [2.2, 240],
      ],
      [
        [0, 800],
        [0.5, 1250],
        [2.2, 750],
      ],
      [[0, 2700]],
    ],
    flutter: [31, 0.75],
    jitter: 0.12,
    breath: 0.5,
    subharmonic: 0.5,
  }),
);
export const DOG_SNARL = wave("Dog Snarl", 1.8, (random) =>
  beast(1.8, random, {
    pitch: [
      [0, 78],
      [0.9, 88],
      [1.3, 120],
      [1.42, 380],
      [1.6, 210],
      [1.8, 90],
    ],
    loudness: [
      [0, 0],
      [0.1, 0.45],
      [1.2, 0.7],
      [1.4, 1],
      [1.6, 0.6],
      [1.66, 0],
    ],
    mouth: [
      [
        [0, 420],
        [1.2, 480],
        [1.42, 950],
        [1.7, 500],
      ],
      [
        [0, 1500],
        [1.42, 1900],
        [1.7, 1300],
      ],
      [[0, 3300]],
    ],
    width: 220,
    flutter: [24, 0.95],
    jitter: 0.2,
    breath: 0.8,
  }),
);
export const CROCODILE = wave("Crocodile Bellow", 2, (random) =>
  beast(2, random, {
    pitch: [
      [0, 38],
      [0.7, 52],
      [2, 30],
    ],
    loudness: [
      [0, 0],
      [0.15, 1],
      [1.4, 0.8],
      [2, 0],
    ],
    mouth: [
      [
        [0, 150],
        [0.8, 260],
        [2, 130],
      ],
      [
        [0, 420],
        [0.8, 640],
        [2, 380],
      ],
    ],
    width: 60,
    jitter: 0.03,
    breath: 0.1,
    drive: 5,
  }),
);
export const DINOSAUR = wave("Dinosaur Roar", 2.4, (random) =>
  beast(2.4, random, {
    pitch: [
      [0, 420],
      [0.25, 900],
      [0.7, 640],
      [1.4, 210],
      [2.4, 70],
    ],
    loudness: [
      [0, 0],
      [0.06, 1],
      [1.6, 0.9],
      [2.4, 0],
    ],
    mouth: [
      [
        [0, 700],
        [0.3, 1300],
        [1.2, 600],
        [2.4, 250],
      ],
      [
        [0, 2100],
        [0.5, 2900],
        [2.4, 900],
      ],
      [
        [0, 4200],
        [2.4, 2300],
      ],
    ],
    width: 260,
    flutter: [47, 0.6],
    jitter: 0.3,
    breath: 0.7,
    subharmonic: 0.7,
    drive: 3,
  }),
);
export const DEMON = wave("Demon Voice", 2, (random) =>
  beast(2, random, {
    pitch: [
      [0, 74],
      [0.3, 82],
      [2, 62],
    ],
    loudness: [
      [0, 0],
      [0.04, 1],
      [1.7, 0.9],
      [2, 0],
    ],
    mouth: [
      [
        [0, 340],
        [0.35, 760],
        [0.9, 700],
        [1.3, 420],
        [2, 300],
      ],
      [
        [0, 2000],
        [0.35, 1250],
        [0.9, 1700],
        [1.3, 900],
        [2, 750],
      ],
      [[0, 2600]],
    ],
    width: 110,
    flutter: [37, 0.5],
    jitter: 0.16,
    breath: 1.1,
    subharmonic: 0.8,
    drive: 4,
  }),
);

const vowel = (points: [number, number, number][], time: number) => {
  const at = min(points.length - 1.001, max(0, time * (points.length - 1)));
  const id = floor(at);
  const part = min(1, (at - id) * 2.5);

  return points[id]!.map((value, i) => value + (points[id + 1]![i]! - value) * part);
};

export const FIVE_VOWELS = tones(
  "Five Vowels",
  100,
  (n, t) => {
    const [one = 0, two = 0, three = 0] = vowel(
      [
        [11, 18, 37],
        [8, 28, 38],
        [4, 35, 46],
        [7, 13, 37],
        [5, 10, 36],
      ],
      t,
    );

    return 0.25 * exp(-n * 0.3) + near(n, one, 0.22) + near(n, two, 0.15) + near(n, three, 0.12);
  },
  3,
);
export const BEAK = tones(
  "Two Beaks",
  80,
  (n, t) =>
    0.4 * exp(-n * 0.5) +
    near(n, 4 * 2 ** (3.6 * t), 0.16) +
    near(n, 48 * 2 ** (-3 * t), 0.13) * 0.9,
  2,
);
export const GARGLE = tones(
  "Gargle",
  70,
  (n, t) =>
    n ** -0.4 *
    exp(-n * 0.03) *
    max(0, sin(t * PI * 2 * (1 + (floor(n / 3) % 5)) + floor(n / 3) * 1.9)) ** 2,
  4,
);
export const TEETH = tones(
  "Teeth",
  120,
  (n, t) => n ** -0.55 * abs(sin(n * PI * (0.02 + 0.23 * t))) ** 3,
  1,
);
export const RATCHET = tones(
  "Ratchet",
  90,
  (n, t) => {
    const step = floor(t * 7.99);
    const center = [6, 31, 11, 52, 8, 22, 70, 15][step]!;

    return 0.5 * exp(-n * 0.6) + near(n, center, 0.12) * 1.2;
  },
  0,
);
export const FALSE_CORDS = tones(
  "False Cords",
  120,
  (n, t) =>
    (n % 2 === 0 ? 1 : 0.55 + 0.45 * sin(n * 5.1 + t * 19)) *
    (near(n, 9 + 8 * sin(PI * t), 0.35) +
      0.6 * near(n, 32 - 9 * sin(PI * t), 0.25) +
      0.35 * near(n, 68, 0.2)),
  5,
);
export const HOLLOW_MAW = tones(
  "Hollow Maw",
  60,
  (n, t) => (n % 2 === 1 ? 1 : 0) * n ** -0.6 * exp(-(((n - 1) / (1.5 + 38 * t * t)) ** 2)),
  0,
);
export const DRILL_BIT = tones(
  "Drill Bit",
  140,
  (n, t) =>
    (n === 1 ? 1 : 0) +
    near(n, 26 + 90 * t, 0.05) +
    near(n, 116 - 90 * t, 0.05) +
    0.5 * near(n, 52, 0.04),
  1,
);
export const SPLIT_THROAT = tones(
  "Split Throat",
  72,
  (n, t) =>
    (n % 3 === 0 ? (1 - t) * n ** -0.4 : 0) +
    (n % 7 === 0 ? t * n ** -0.2 : 0) +
    (n === 1 ? 0.7 : 0),
  2,
);
