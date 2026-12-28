import { FRAME_SIZE } from "#synth/wavetable.ts";

import {
  CRYSTAL,
  DISHES,
  FORK,
  GLASS,
  KNIFE,
  PLATE,
  SAUCER,
  SPOON,
  TUMBLER,
  WINE_GLASS,
} from "./foley-modes.ts";
import {
  add,
  bubble,
  burp,
  chatter,
  drop,
  fizz,
  normalize,
  type Random,
  randomFrom,
  RATE,
  ring,
  silence,
  type Sound,
  stream,
  type Throat,
  toWaves,
  wrap,
} from "./foley-render.ts";

/** A sound of the kitchen, as the waves of a wavetable */
export interface Wave {
  name: string;
  /** How long it takes from the first to the last wave */
  seconds: number;
  isLoop: boolean;
  samples: () => Sound;
}

let seeds = 0;

/** All of them by name, so that a link to a sound only needs the name */
export const WAVES = new Map<string, Wave>();

function wave(name: string, seconds: number, render: (random: Random) => Sound, isLoop = false) {
  const seed = ++seeds;
  const turns = Math.ceil((seconds * RATE) / FRAME_SIZE);
  // the last wave of a sound that ends is silence
  const last = isLoop ? turns : turns + 1;
  let samples: Sound | undefined;

  const made: Wave = {
    name,
    seconds: (last * FRAME_SIZE) / RATE,
    isLoop,
    samples: () => {
      if (samples) return samples;

      const sound = render(randomFrom(seed));
      const whole = isLoop
        ? wrap(sound, (turns * FRAME_SIZE) / RATE)
        : fadeOut(sound.slice(0, turns * FRAME_SIZE));

      samples = toWaves(normalize(whole, 0.9), isLoop);

      return samples;
    },
  };

  WAVES.set(name, made);

  return made;
}

function fadeOut(sound: Sound) {
  const length = Math.min(sound.length, 0.03 * RATE);

  for (let i = 0; i < length; i++) sound[sound.length - 1 - i]! *= i / length;

  return sound;
}

const mix = (seconds: number, ...parts: [Sound, at: number, gain?: number, speed?: number][]) => {
  const out = silence(seconds);

  for (const [sound, at, gain, speed] of parts) add(out, sound, at, gain, speed);

  return out;
};

// throats, from the front of the mouth to deep down
const UH: Throat = [560, 1250, 2300, 3300, 4400];
const AH: Throat = [720, 1420, 2600, 3500, 4600];
const EH: Throat = [600, 1580, 2750, 3700, 4700];
const OH: Throat = [460, 1000, 2250, 3200, 4300];
const SHUT: Throat = [330, 850, 2100, 3000, 4100];
const smaller = (throat: Throat, by: number): Throat => [
  throat[0] * by,
  throat[1] * by,
  throat[2] * by,
  throat[3] * by,
  throat[4] * by,
];

export const POLITE_BURP = wave("Polite Burp", 0.36, (random) =>
  burp(
    {
      seconds: 0.3,
      gaps: [
        [0, 9],
        [0.5, 13],
        [1, 26],
      ],
      loudness: [
        [0, 0.2],
        [0.12, 0.9],
        [0.5, 1],
        [0.85, 0.5],
        [1, 0.15],
      ],
      mouth: [
        [0, SHUT],
        [0.4, UH],
        [1, SHUT],
      ],
      mess: 0.28,
      air: 0.05,
    },
    random,
  ),
);

export const BIG_BURP = wave("Big Burp", 1.9, (random) =>
  burp(
    {
      seconds: 1.75,
      gaps: [
        [0, 8],
        [0.08, 11],
        [0.35, 13],
        [0.5, 19],
        [0.62, 14],
        [0.8, 24],
        [1, 46],
      ],
      loudness: [
        [0, 0.3],
        [0.03, 1],
        [0.45, 0.95],
        [0.52, 0.55],
        [0.6, 1],
        [0.8, 0.7],
        [0.93, 0.45],
        [1, 0.1],
      ],
      mouth: [
        [0, SHUT],
        [0.06, OH],
        [0.18, AH],
        [0.42, EH],
        [0.52, UH],
        [0.65, AH],
        [0.85, OH],
        [1, SHUT],
      ],
      mess: 0.34,
      air: 0.07,
      wetness: 6,
    },
    random,
  ),
);

export const BABY_BURP = wave("Baby Burp", 0.32, (random) =>
  burp(
    {
      seconds: 0.24,
      gaps: [
        [0, 6],
        [0.5, 8],
        [1, 17],
      ],
      loudness: [
        [0, 0.3],
        [0.1, 1],
        [0.5, 0.8],
        [0.6, 0.25],
        [0.72, 0.8],
        [1, 0.1],
      ],
      mouth: [
        [0, smaller(OH, 1.5)],
        [0.35, smaller(AH, 1.55)],
        [1, smaller(UH, 1.5)],
      ],
      mess: 0.3,
      air: 0.06,
      wetness: 10,
    },
    random,
  ),
);

/** It comes when the can is open */
export const SODA_BURP = wave("Soda Burp", 1.25, (random) => {
  const sound = burp(
    {
      seconds: 0.68,
      gaps: [
        [0, 24],
        [0.12, 12],
        [0.5, 10],
        [0.8, 17],
        [1, 34],
      ],
      loudness: [
        [0, 0.25],
        [0.15, 0.4],
        [0.2, 1],
        [0.65, 0.9],
        [0.72, 0.2],
        [0.78, 0.7],
        [1, 0.15],
      ],
      mouth: [
        [0, SHUT],
        [0.18, UH],
        [0.45, EH],
        [0.8, UH],
        [1, SHUT],
      ],
      mess: 0.42,
      air: 0.12,
      wetness: 45,
    },
    random,
  );

  return mix(1.25, [sound, 0.42]);
});

/** A burp that hits the note, which is C */
export const SUNG_BURP = wave("Sung Burp", 0.34, (random) =>
  burp(
    {
      seconds: 0.3,
      gaps: [
        [0, 8.6],
        [0.15, 7.645],
        [0.85, 7.645],
        [1, 11],
      ],
      loudness: [
        [0, 0.3],
        [0.08, 1],
        [0.75, 0.9],
        [1, 0.1],
      ],
      mouth: [
        [0, SHUT],
        [0.25, AH],
        [0.7, UH],
        [1, SHUT],
      ],
      mess: 0.07,
      air: 0.04,
    },
    random,
  ),
);

export const CHOIR_BURP = wave("Choir Burp", 1.4, (random) =>
  burp(
    {
      seconds: 1.3,
      gaps: [
        [0, 14],
        [0.15, 10],
        [0.7, 11],
        [1, 25],
      ],
      loudness: [
        [0, 0.2],
        [0.1, 1],
        [0.7, 0.9],
        [1, 0.1],
      ],
      mouth: [
        [0, OH],
        [0.3, AH],
        [0.6, OH],
        [0.8, EH],
        [1, UH],
      ],
      mess: 0.2,
      air: 0.06,
    },
    random,
  ),
);

export const CAN = wave("Can of Soda", 1.6, (random) => {
  const out = fizz(1.6, random, 2600);

  // most of it is over soon
  for (const [i, value] of out.entries()) out[i] = value * (0.12 + Math.exp((-i / RATE) * 4));

  for (let i = 0; i < 0.05 * RATE; i++) {
    out[i]! += random(-1, 1) * 0.7 * Math.exp(-i / (0.012 * RATE));
  }

  return out;
});

export const FORK_HIT = wave("Fork", 0.85, (random) =>
  mix(
    0.85,
    [chatter(ring(FORK, random), random, { count: 5, gap: 0.013, fade: 0.8 }), 0],
    [ring(KNIFE, random, { length: 0.7 }), 0.002, 0.35],
  ),
);

export const PLATE_HIT = wave("Plate", 0.75, (random) =>
  mix(
    0.75,
    [ring(PLATE, random), 0, 0.8],
    [ring(DISHES, random, { length: 0.8 }), 0, 0.55],
    [ring(SAUCER, random), 0.028, 0.35],
  ),
);

/** The tip of the spoon only stays for a thousandth of a second, and the glass goes on */
export const GLASS_HIT = wave("Glass", 1.5, (random) =>
  mix(
    1.5,
    [ring(WINE_GLASS, random, { length: 1.5 }), 0, 0.75],
    [ring(CRYSTAL, random, { pitch: 0.62, length: 1.9 }), 0, 0.6],
    [ring(SPOON, random, { length: 0.25 }), 0, 0.35],
    [ring(TUMBLER, random, { length: 0.35 }), 0, 0.12],
  ),
);

/** Two glasses push each other away and come back, about 90 times per second */
export const GLASSES_MEET = wave("Glasses", 1.6, (random) => {
  const touch = mix(
    1.4,
    [ring(GLASS, random, { length: 0.6, brightness: -0.6 }), 0, 0.5],
    [ring(TUMBLER, random, { pitch: 1.2 }), 0, 0.9],
  );

  return mix(
    1.6,
    [chatter(touch, random, { count: 9, gap: 0.0115, speedUp: 0.93, fade: 0.72 }), 0],
    [ring(CRYSTAL, random, { pitch: 0.55, length: 2 }), 0.001, 0.4],
    [ring(CRYSTAL, random, { pitch: 0.61, length: 1.8 }), 0.012, 0.3],
  );
});

/** The spoon goes around, knocks on both sides of the glass, and the tea swirls */
export const STIRRING = wave(
  "Stirring",
  1.94,
  (random) => {
    const out = stream(1.94, random, { perSecond: 60, from: 420, to: 2400 });
    const scrape = ring(WINE_GLASS, random, { pitch: 0.92, length: 0.1 });
    // the tea takes most of the ring away
    const knocks = [0.92, 0.97, 1.06].map((pitch) =>
      mix(
        0.5,
        [ring(WINE_GLASS, random, { pitch, length: 0.45 }), 0, 0.8],
        [ring(TUMBLER, random, { pitch: pitch * 1.4, length: 0.6 }), 0, 0.4],
        [ring(SPOON, random, { length: 0.35 }), 0, 0.3],
      ),
    );

    for (const [i, value] of out.entries()) out[i] = value * 0.12;
    for (let i = 0; i < 260; i++) add(out, scrape, random(0, 1.9), 0.02 * random() ** 2);

    for (let i = 0; i < 8; i++) {
      const at = i * 0.2425 + random(0, 0.035);

      add(out, knocks[i % 3]!, at, random(0.4, 0.75) + (i % 2 === 0 ? 0.25 : 0));
      if (random() < 0.4) add(out, knocks[(i + 1) % 3]!, at + random(0.03, 0.07), random(0.1, 0.3));
    }

    return out;
  },
  true,
);

const CUTLERY = [FORK, SPOON, KNIFE];

/** Some pieces of cutlery, with the hits where `when` says */
function clatter(seconds: number, random: Random, when: [at: number, level: number][]) {
  const out = silence(seconds + 0.6);
  const pieces = CUTLERY.flatMap((modes) =>
    [0.8, 1, 1.22].map((pitch) => ring(modes, random, { pitch, length: random(0.6, 1.1) })),
  );

  for (const [at, level] of when) {
    const piece = pieces[Math.floor(random(0, pieces.length))]!;

    add(out, piece, at, level, random(0.96, 1.04));
    // hardly ever only one place touches
    add(out, piece, at + random(0.004, 0.016), level * random(0.2, 0.7), random(0.96, 1.04));
  }

  return out;
}

/** A thing that falls and jumps: each jump is shorter than the one before */
function bounces(random: Random, from: number, first: number, level: number, keeps: number) {
  const hits: [number, number][] = [];
  let at = from;
  let gap = first;
  let loudness = level;

  while (gap > 0.012 && hits.length < 30) {
    hits.push([at, loudness * random(0.6, 1)]);
    at += gap * random(0.85, 1.15);
    gap *= keeps;
    loudness *= keeps ** 1.1;
  }

  return hits;
}

export const DROPPED = wave("Dropped Cutlery", 2.2, (random) => {
  const falling = Array.from({ length: 7 }, (_, i) =>
    bounces(random, i * random(0.01, 0.045), random(0.1, 0.26), random(0.5, 1), random(0.6, 0.78)),
  ).flat();

  return mix(
    2.2,
    // the last fork does not want to lie down
    [clatter(2.2, random, [...falling, ...bounces(random, 0.5, 0.21, 0.55, 0.87)]), 0],
    [ring(PLATE, random, { length: 0.6 }), 0.004, 0.35],
    [ring(PLATE, random, { length: 0.5, pitch: 1.2 }), 0.17, 0.15],
  );
});

const RUMMAGE = (random: Random, seconds: number) => {
  const hits: [number, number][] = [];

  // a hand moves, stops, and moves again
  for (let at = 0; at < seconds; at += random(0.12, 0.42)) {
    const count = Math.round(random(2, 11));
    const level = random(0.15, 1);

    for (let i = 0; i < count; i++) {
      hits.push([at + random(0, 0.13), level * random() ** 1.6]);
    }
  }

  return clatter(seconds, random, hits);
};

export const DRAWER = wave("Drawer", 2.4, (random) => RUMMAGE(random, 2.4), true);
export const OTHER_DRAWER = wave("Second Drawer", 1.9, (random) => RUMMAGE(random, 1.9), true);

/** A finger sticks to the rim and lets go again, some hundred times per second */
export const RIM = wave(
  "Rim of a Glass",
  1.9,
  (random) => {
    const seconds = 1.9;
    const out = silence(seconds);
    // two shapes of the glass that are almost, but not quite, at the same pitch
    const tones = [
      [523.25, 1],
      [525.4, 0.55],
      [1238, 0.1],
      [1243, 0.07],
      [2263, 0.045],
      [3571, 0.018],
    ] as const;
    const phases = tones.map(() => random());
    let rough = 0;

    for (let i = 0; i < out.length; i++) {
      const t = i / RATE;
      const turn = 0.75 + 0.25 * Math.sin((2 * Math.PI * 2 * t) / seconds);

      rough += (random(-1, 1) - rough) * 0.12;
      out[i] = rough * 0.035 * turn;

      for (const [k, [hz, level]] of tones.entries()) {
        // whole turns, so that the end fits the start
        const whole = Math.round(hz * seconds) / seconds;

        out[i]! += Math.sin(2 * Math.PI * (whole * t + phases[k]!)) * level * turn;
      }
    }

    return out;
  },
  true,
);

export const DROPLET = wave("Droplet", 0.42, (random) => drop(random, 820));
export const SECOND_DROPLET = wave("Second Droplet", 0.42, (random) => drop(random, 1130));

/** The same drop, in a glass: the wall answers */
export const GLASS_DROPLET = wave("Droplet in a Glass", 0.75, (random) =>
  mix(
    0.75,
    [drop(random, 960), 0],
    [ring(TUMBLER, random, { pitch: 1.6, length: 0.7 }), 0.001, 0.1],
    [ring(WINE_GLASS, random, { length: 0.6 }), 0.001, 0.07],
  ),
);

export const POURING = wave(
  "Pouring",
  2,
  (random) => {
    const out = stream(2, random, { perSecond: 420, from: 380, to: 5200, rise: 1.2 });
    let slow = 0;
    let slower = 0;

    // the stream itself is a hiss
    for (let i = 0; i < 2 * RATE; i++) {
      slow += (random(-1, 1) - slow) * 0.45;
      slower += (slow - slower) * 0.08;
      out[i]! += (slow - slower) * 0.09;
    }

    return out;
  },
  true,
);

/** Large bubbles, for the start of a bottle or the end of a glass */
export const GLUG = wave(
  "Glug",
  2,
  (random) => {
    const out = silence(2.4);

    for (let at = 0; at < 2; at += random(0.1, 0.19)) {
      const hz = random(210, 420);

      add(out, bubble(hz, random, 2.4), at, random(0.5, 1));
      add(out, bubble(hz * random(1.8, 2.6), random, 1.8), at + random(0.01, 0.05), random(0, 0.5));
    }

    return out;
  },
  true,
);

/** A drop with a body, and a pitch that stays: C, like the key */
export const WATER_NOTE = wave("Water Note", 0.7, (random) => {
  const out = silence(0.7);
  let phase = 0;

  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;
    // the bubble closes, and then the water around it rings
    const hz = 523.25 * (1 - 0.42 * Math.exp(-t / 0.018));

    phase += hz / RATE;
    out[i] =
      Math.sin(2 * Math.PI * phase) * Math.exp(-t / 0.11) * Math.min(1, t / 0.002) +
      Math.sin(2 * Math.PI * phase * 2.01) * 0.25 * Math.exp(-t / 0.035);
  }

  add(out, drop(random, 1900), 0, 0.22);
  add(out, bubble(1046.5, random, 0.5), 0.09, 0.12);

  return out;
});

export const ICE = wave("Ice Cubes", 1.5, (random) => {
  const out = stream(1, random, { perSecond: 26, from: 300, to: 1500, rise: 1.5 });
  const clink = [0.85, 1, 1.18, 1.35].map((pitch) =>
    mix(
      0.6,
      [ring(WINE_GLASS, random, { pitch, length: 0.32 }), 0, 0.8],
      [ring(SAUCER, random, { pitch: pitch * 1.7, length: 0.5 }), 0, 0.4],
    ),
  );
  const quiet = silence(1.5);

  add(quiet, out, 0.02, 0.35);

  for (const start of [0, 0.19, 0.31, 0.62]) {
    for (const [at, level] of bounces(random, start, random(0.05, 0.12), 1 - start, 0.66)) {
      add(quiet, clink[Math.floor(random(0, 4))]!, at, level, random(0.95, 1.05));
    }
  }

  return quiet;
});
