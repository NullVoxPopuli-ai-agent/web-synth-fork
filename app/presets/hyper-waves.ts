import { table } from "./bounce-waves.ts";
import {
  add,
  chatter,
  lineAt,
  normalize,
  type Random,
  RATE,
  Resonator,
  ring,
  silence,
  type Sound,
} from "./foley-render.ts";
import { mix, newWaves } from "./waves.ts";

/*
 * Pops, bubbles, squeaks and metal, for the bubblegum presets. The numbers were measured in
 * recordings that are free for all (CC0): UI pops, "80 CC0 creature SFX" by rubberduck, and metal
 * hits. Latex and the big gum bubble are models, because there was no recording of them.
 */

const wave = newWaves();

type Line = [seconds: number, value: number][];

/** One pure tone that slides, which is what a pop or a bubble is */
function blip(pitch: Line, ringing: number, seconds = ringing * 7): Sound {
  const out = silence(seconds);
  let phase = 0;

  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;

    phase += lineAt(pitch, t) / RATE;
    out[i] = Math.sin(2 * Math.PI * phase) * Math.exp(-t / ringing) * Math.min(1, t / 0.0006);
  }

  return out;
}

/** Air that comes out all at once */
function puff(random: Random, seconds: number, dull = 1): Sound {
  const out = silence(seconds * 7);
  let slow = 0;

  for (let i = 0; i < out.length; i++) {
    slow += (random(-1, 1) - slow) * dull;
    out[i] = slow * Math.exp(-i / RATE / seconds);
  }

  return out;
}

/** A finger out of a cheek: 870 to 1290 Hz in 24 ms, and then only a little air */
const mouthPop = (random: Random, size = 1) =>
  mix(
    0.16,
    [
      blip(
        [
          [0, 850 * size],
          [0.012, 1053 * size],
          [0.024, 1285 * size],
        ],
        0.0075,
      ),
      0,
    ],
    [
      blip(
        [
          [0, 2300 * size],
          [0.02, 3100 * size],
        ],
        0.004,
      ),
      0,
      0.12,
    ],
    [puff(random, 0.0015), 0, 0.3],
    [puff(random, 0.02, 0.2), 0.004, 0.06],
  );

/** Under water, the pitch goes up in a straight line, and a second bubble comes along halfway */
const bubble = (hz: number, seconds: number) =>
  mix(
    seconds,
    [
      blip(
        [
          [0, hz],
          [seconds, hz * 2.17],
        ],
        seconds * 0.21,
        seconds,
      ),
      0,
    ],
    [
      blip(
        [
          [0, hz * 1.55],
          [seconds * 0.6, hz * 2.6],
        ],
        seconds * 0.14,
        seconds * 0.6,
      ),
      seconds * 0.4,
      0.26,
    ],
  );

export const MOUTH_POP = wave("Mouth Pop", 0.16, (random) => mouthPop(random));
export const BUBBLE_POP = wave("Bubble Pop", 0.2, () => bubble(409, 0.2));
export const TINY_BUBBLE = wave("Tiny Bubble", 0.08, () => bubble(1228, 0.08));

export const SODA = wave("Soda Pops", 1.6, (random) => {
  const out = silence(1.6);

  for (let i = 0; i < 46; i++) {
    const size = random(0.8, 4.2);
    const pop = random() < 0.25 ? mouthPop(random, size / 2) : bubble(409 * size, 0.17 / size);

    add(out, pop, random(0, 1) ** 1.3 * 1.4, random(0.25, 0.9) / Math.sqrt(size));
  }

  return out;
});

export interface Squeak {
  seconds: number;
  /** In Hz, from the start to the end */
  pitch: number[];
  /** How loud each 300 Hz are, from 350 Hz on, in dB */
  mouth: number[];
  loudness?: [time: number, level: number][];
  air?: number;
}

/** A tiny animal: a voice with a pitch far above ours, in a mouth that only rings at 1 and 2 kHz */
function squeak({ seconds, pitch, mouth, loudness, air = 0.02 }: Squeak, random: Random): Sound {
  const out = silence(seconds);
  const line = pitch.map((hz, i): [number, number] => [i / (pitch.length - 1), hz]);
  const shape = mouth.map((level, i): [number, number] => [350 + i * 300, level]);
  const loud = loudness ?? [
    [0, 0],
    [0.06, 1],
    [0.6, 0.8],
    [1, 0],
  ];
  let phase = 0;
  let levels: number[] = [];
  let slow = 0;
  let shake = 0;

  for (let i = 0; i < out.length; i++) {
    const time = i / out.length;

    shake += random(-1, 1) * 0.0004 - shake * 0.002;

    const hz = lineAt(line, time) * (1 + shake);

    if (i % 64 === 0)
      levels = Array.from(
        { length: Math.min(24, Math.floor(9000 / hz)) },
        (_, n) => 10 ** (lineAt(shape, hz * (n + 1)) / 20),
      );

    phase += hz / RATE;
    slow += (random(-1, 1) - slow) * 0.4;

    let sum = slow * air;

    for (const [n, level] of levels.entries())
      sum += level * Math.sin(2 * Math.PI * (n + 1) * phase + n * n * 0.7);
    out[i] = sum * lineAt(loud, time);
  }

  return out;
}

const squeaker = (name: string, shape: Squeak) =>
  wave(name, shape.seconds, (random) => squeak(shape, random));

export const SQUEAK_EE = squeaker("Squeak Ee", {
  seconds: 0.5,
  pitch: [462, 462, 516, 615, 750, 828, 787, 727, 727, 727],
  mouth: [-22, -11, -18, -26, -20, -15, -9, -15, -28, -32, -35, -27, -31, -39, -41, -58, -62],
  loudness: [
    [0, 0],
    [0.05, 0.6],
    [0.2, 0.25],
    [0.35, 1],
    [0.55, 0.35],
    [0.8, 0.6],
    [1, 0],
  ],
});
export const SQUEAK_WOO = squeaker("Squeak Woo", {
  seconds: 0.46,
  pitch: [254, 291, 403, 485, 658, 667, 578, 505, 436, 372],
  mouth: [-12, -7, -14, -13, -26, -28, -19, -26, -38, -43, -46, -45, -50, -51, -70],
  air: 0.05,
  loudness: [
    [0, 0],
    [0.1, 0.25],
    [0.3, 1],
    [0.65, 0.9],
    [1, 0],
  ],
});
export const SQUEAK_HEY = squeaker("Squeak Hey", {
  seconds: 0.4,
  pitch: [444, 420, 390, 384, 440, 533, 658, 640],
  mouth: [-7, -7, -10, -12, -21, -28, -29, -29, -40, -34, -30, -31, -44, -39, -44, -75],
});
export const SQUEAK_AW = squeaker("Squeak Aw", {
  seconds: 0.42,
  pitch: [600, 649, 667, 632, 527, 453, 400],
  mouth: [-20, -12, -28, -33, -30, -19, -24, -30, -31, -45, -49, -52, -55],
});
export const SQUEAK_AH = squeaker("Squeak Ah", {
  seconds: 0.6,
  pitch: [466, 436, 485, 533, 571, 585, 552, 522, 500, 457, 436, 440],
  mouth: [-16, -10, -17, -18, -12, -18, -24, -30, -34, -36, -35, -31, -32, -45, -54, -61],
});

interface Rub {
  seconds: number;
  pitch: Line;
  /** How often it slips at the wrong moment */
  mess?: number;
  skin?: [hz: number, width: number, level: number][];
}

/**
 * Rubber that rubs over a finger: it sticks, gets longer, and slips, hundreds of times per second.
 * Each slip is a click, and the skin of the balloon rings after it.
 */
function rub(
  {
    seconds,
    pitch,
    mess = 0.03,
    skin = [
      [620, 160, 0.7],
      [1240, 210, 1],
      [2350, 380, 0.8],
      [4100, 700, 0.5],
    ],
  }: Rub,
  random: Random,
): Sound {
  const out = silence(seconds);
  const rings = skin.map(([hz, width, level]) => {
    const resonator = new Resonator();

    resonator.tune(hz, width);

    return { resonator, level };
  });
  let phase = 0;
  let next = 1;

  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;

    phase += lineAt(pitch, t) / RATE;

    let pull = (phase % 1) * 0.5 - 0.25;

    if (phase >= next) {
      next = Math.floor(phase) + 1 + random(-mess, mess);
      pull -= 1.5;
    }

    let sum = pull * 0.12;

    for (const { resonator, level } of rings) sum += resonator.process(pull) * level * 3;
    out[i] = sum * Math.min(1, t / 0.01, (seconds - t) / 0.02);
  }

  return normalize(out);
}

export const LATEX_RUB = wave("Latex Rub", 0.55, (random) =>
  rub(
    {
      seconds: 0.55,
      pitch: [
        [0, 330],
        [0.07, 620],
        [0.16, 540],
        [0.3, 980],
        [0.38, 760],
        [0.55, 1250],
      ],
    },
    random,
  ),
);
export const LATEX_CHIRP = wave("Latex Chirp", 0.16, (random) =>
  rub(
    {
      seconds: 0.16,
      pitch: [
        [0, 520],
        [0.05, 1150],
        [0.16, 700],
      ],
    },
    random,
  ),
);

/** The bubble gets bigger, so its skin gets tighter, until it is on your nose */
export const GUM_BUBBLE = wave("Gum Bubble", 1.7, (random) => {
  const blow = silence(1.3);
  const cheek = new Resonator();

  for (let i = 0; i < blow.length; i++) {
    const t = i / RATE;

    if (i % 64 === 0) cheek.tune(1300 - 750 * (t / 1.3), 420);
    blow[i] =
      cheek.process(random(-1, 1)) * 0.9 * Math.min(1, t / 0.2) * (1 + 0.3 * Math.sin(t * 38));
  }

  const out = mix(
    1.7,
    [blow, 0, 0.8],
    [
      rub(
        {
          seconds: 0.5,
          mess: 0.12,
          pitch: [
            [0, 180],
            [0.5, 720],
          ],
        },
        random,
      ),
      0.75,
      0.5,
    ],
    [mouthPop(random, 0.55), 1.27, 1],
    [puff(random, 0.009, 0.5), 1.27, 0.9],
  );

  // and then it sticks everywhere
  for (let i = 0; i < 9; i++)
    add(out, mouthPop(random, random(1, 2.6)), 1.33 + random(0, 0.25), random(0.05, 0.16));

  return out;
});

/** A plate, and a big piece of pipe. For the format, see foley-modes.ts. */
const PLATE = "637:99:200 670:11:180 1351:5:70 1756:28:72 1816:6:90 2000:6:60 3446:10:75 5687:5:48";
const PIPE = `
  362:79:150 396:11:104 452:14:87 503:99:220 644:63:160 680:13:140 711:10:120 771:11:136 795:45:94
  819:10:75 943:35:124 1092:9:65 1233:9:80 1521:13:107 2210:12:60 2960:9:44 4300:7:30
`;

export const PLATE_HIT = wave("Plate Hit", 0.9, (random) =>
  mix(0.9, [ring(PLATE, random, { length: 0.45 }), 0], [puff(random, 0.001), 0, 0.5]),
);
export const PIPE_DROP = wave("Pipe Drop", 2.2, (random) =>
  mix(2.2, [
    chatter(ring(PIPE, random, { brightness: 0.35 }), random, {
      count: 7,
      gap: 0.24,
      speedUp: 0.74,
      fade: 0.75,
    }),
    0,
  ]),
);

export const GLITTER = wave("Glitter", 1.4, (random) => {
  const out = silence(1.4);
  // a pentatonic scale, so that it fits to everything
  const notes = [0, 2, 4, 7, 9];

  for (let i = 0; i < 60; i++) {
    const semitones = notes[Math.floor(random(0, 5))]! + 12 * Math.floor(random(0, 2.99));
    const hz = 1046.5 * 2 ** (semitones / 12);

    if (hz > 11_000) continue;
    add(
      out,
      blip([[0, hz]], random(0.012, 0.05)),
      random(0, 1) ** 1.6 * 1.1,
      (random(0.1, 0.5) * 1500) / (hz + 500),
    );
  }

  return out;
});

// the rest plays at the pitch of the key, and an LFO goes through the moments: see bounce-waves.ts

/**
 * The slipping rubber as a bass: a saw in a hollow skin, whose two resonances are pulled apart. The
 * loud ones go from the overtones 3 and 6 to 9 and 28.
 */
export const LATEX_BASS = table("Latex Bass", (time) => {
  const low = 3 * 3 ** time;
  const high = 6 * 4.7 ** time;

  return Array.from({ length: 80 }, (_, i) => {
    const number = i + 1;
    const near = (peak: number, width: number) =>
      Math.exp(-(((number - peak) / (width * peak)) ** 2));
    const hollow = number % 2 === 0 ? 0.55 : 1;

    return ((0.22 + 1.6 * near(low, 0.22) + 1.9 * near(high, 0.13)) * hollow) / number ** 0.62;
  });
});

/**
 * The overtones of the plate above are at 1, 2.76, 3.14, 5.4 and 8.9 times the lowest one. As parts
 * of one wave they are 4, 11, 13, 22 and 36, and they fade at the speeds of the real ones.
 */
export const METAL_BASS = table(
  "Metal Bass",
  (time) => {
    const levels = Array.from({ length: 60 }, (_, i) => 0.5 / (i + 1) ** 2);

    for (const [number, level, fall] of [
      [2, 0.6, 0.2],
      [4, 1, 0.6],
      [8, 0.3, 1.5],
      [11, 0.75, 1.6],
      [13, 0.4, 2],
      [22, 0.5, 2.6],
      [36, 0.35, 3.5],
      [53, 0.2, 5],
    ] as const)
      levels[number - 1]! += level * Math.exp(-time * fall);

    return levels;
  },
  0.8,
);

/** The "big blip" of one recording: each overtone is quieter, and gone sooner, than the last */
export const SUGAR = table("Sugar", (time) =>
  [0, -9, -10, -19, -22, -27, -26, -33, -32, -38, -36, -42, -40].map(
    (level, i) => 10 ** ((level - time * 7 * i) / 20),
  ),
);
