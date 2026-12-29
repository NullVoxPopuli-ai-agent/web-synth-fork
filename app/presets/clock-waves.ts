import { fft } from "#synth/fft.ts";

import {
  ALARM_BELL,
  CASE,
  COUNTING,
  GONG,
  HALL,
  HAND_BELL,
  KITCHEN,
  LONGCASE,
  MANTEL,
  type Movement,
  PAWL,
  RATCHET,
  STUDY,
  WALL,
  WATCH,
} from "./clock-modes.ts";
import {
  add,
  chatter,
  fizz,
  normalize,
  type Random,
  RATE,
  Resonator,
  ring,
  silence,
  type Sound,
} from "./foley-render.ts";
import { mix, newWaves } from "./waves.ts";

const wave = newWaves();

const FRAME = 2048 / RATE;
const whole = (seconds: number) => Math.ceil(seconds / FRAME - 1e-6) * FRAME;

interface Shape {
  pitch?: number;
  gain?: number;
}

const SIZE = 8192;
const STEP = 0.002 * RATE;
const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz";
const levelOf = (digit: string) =>
  digit === "0" ? 0 : 10 ** ((DIGITS.indexOf(digit) - 35) * 0.08);

function hiss(low: number, high: number, random: Random): Sound {
  const re = new Float64Array(SIZE);
  const im = new Float64Array(SIZE);
  const from = Math.max(1, Math.floor((low / RATE) * SIZE));
  const to = Math.min(SIZE / 2 - 1, Math.ceil((high / RATE) * SIZE));
  const level = SIZE / Math.sqrt(2 * Math.max(1, to - from));

  for (let i = from; i < Math.max(to, from + 1); i++) {
    const angle = random(0, 2 * Math.PI);

    re[i] = level * Math.cos(angle);
    im[i] = level * Math.sin(angle);
    re[SIZE - i] = re[i]!;
    im[SIZE - i] = -im[i]!;
  }

  fft(SIZE).inverse(re, im);

  return Float32Array.from(re);
}

function beat(picture: string, random: Random, { pitch = 1 }: Shape = {}): Sound {
  const out = silence(0.11);

  picture
    .trim()
    .split(/\s+/)
    .forEach((row, band) => {
      const levels = [...row].map(levelOf);
      const noise = hiss(200 * 2 ** (band / 5), 200 * 2 ** ((band + 1) / 5), random);

      for (let i = 0; i < Math.min(out.length, (levels.length + 1) * STEP); i++) {
        const at = i / STEP - 0.5;
        const cell = Math.floor(at);
        const [one, other] = [levels[cell] ?? 0, levels[cell + 1] ?? 0];

        out[i]! += noise[i]! * (one + (other - one) * (at - cell));
      }
    });

  if (pitch === 1) return normalize(out);

  const moved = silence(0.11 / pitch);

  add(moved, out, 0, 1, pitch);

  return normalize(moved);
}

const tick = ({ tick: it }: Movement, random: Random, more?: Shape) => beat(it, random, more);
const tock = ({ tock: it }: Movement, random: Random, more?: Shape) => beat(it, random, more);

function loop(name: string, seconds: number, render: (length: number, random: Random) => Sound) {
  const length = whole(seconds);

  return wave(name, length - FRAME / 2, (random) => render(length, random), true);
}

function swing(
  length: number,
  random: Random,
  movement: Movement,
  { count = 2, uneven = 0, gain = 1, ...more }: Shape & { count?: number; uneven?: number } = {},
) {
  const out = silence(length + 0.3);

  for (let i = 0; i < count; i++) {
    const isTock = i % 2 === 1;
    const hit = isTock ? tock(movement, random, more) : tick(movement, random, more);

    add(out, hit, ((i + (isTock ? uneven : 0)) * length) / count, isTock ? gain : 1);
  }

  return out;
}

const PAIR = 0.11;

export const TICK = wave("Clock Tick", PAIR, (random) => tick(STUDY, random));
export const TOCK = wave("Clock Tock", PAIR, (random) => tock(STUDY, random));
export const DEEP_TOCK = wave("Deep Tock", 0.16, (random) =>
  tock(LONGCASE, random, { pitch: 0.75 }),
);
export const WATCH_TICK = wave("Watch Tick", PAIR, (random) => tick(WATCH, random));

export const GRANDFATHER = loop("Grandfather Clock", 2, (length, random) =>
  swing(length, random, LONGCASE, { uneven: 0.16 }),
);
export const WALL_CLOCK = loop("Wall Clock", 2, (length, random) => swing(length, random, WALL));
export const KITCHEN_CLOCK = loop("Kitchen Clock", 2, (length, random) =>
  swing(length, random, KITCHEN),
);
export const SLOW_CLOCK = loop("Slow Clock", 2, (length, random) =>
  swing(length, random, HALL, { gain: 0.85 }),
);
export const MANTEL_CLOCK = loop("Mantel Clock", 0.93, (length, random) =>
  swing(length, random, MANTEL, { count: 4 }),
);
export const COUNTING_CLOCK = loop("Counting Clock", 1.02, (length, random) =>
  swing(length, random, COUNTING, { count: 4, gain: 0.5 }),
);
export const POCKET_WATCH = loop("Pocket Watch", 0.88, (length, random) =>
  swing(length, random, WATCH, { count: 4, uneven: -0.035 }),
);

function clicks(out: Sound, hit: Sound, random: Random, at: number, count: number, gap: number) {
  for (let i = 0; i < count; i++) {
    const slow = 1 + 0.9 * Math.abs((2 * i) / count - 1) ** 3;

    add(out, hit, at, random(0.6, 1), random(0.95, 1.06));
    at += gap * slow * random(0.9, 1.1);
  }

  return at;
}

export const WINDING = wave("Winding", 2.6, (random) => {
  const out = silence(3);
  const hit = mix(
    0.12,
    [ring(PAWL, random, { length: 1.6 }), 0, 1],
    [ring(RATCHET, random, { length: 0.6 }), 0.001, 0.35],
    [ring(CASE, random), 0, 0.3],
  );
  let at = 0;

  for (let turn = 0; turn < 4; turn++) at = clicks(out, hit, random, at, 12, 0.029) + 0.16;

  return out;
});

export const RATCHETING = loop("Ratcheting", 0.6, (length, random) => {
  const out = silence(length + 0.3);
  const hit = ring(RATCHET, random);

  for (let i = 0; i < 14; i++) {
    add(out, hit, ((i + random(0, 0.15)) * length) / 14, random(0.6, 1), random(0.96, 1.05));
  }

  return out;
});

export const ALARM = loop("Alarm Clock", 1, (length, random) => {
  const out = silence(length + 1);
  const bells = [1.02, 1.21].map((pitch) =>
    mix(
      0.9,
      [ring(ALARM_BELL, random, { pitch, length: 0.32 }), 0, 0.8],
      [ring(ALARM_BELL, random, { pitch: pitch / 2, length: 0.3 }), 0, 0.5],
      [ring(PAWL, random), 0, 0.3],
    ),
  );

  for (let i = 0; i < 26; i++) {
    add(out, bells[i % 2]!, ((i + random(0, 0.12)) * length) / 26, random(0.75, 1));
  }

  return out;
});

function beep(seconds: number, hz: number): Sound {
  const out = silence(seconds + 0.02);
  const length = seconds * RATE;

  for (let i = 0; i < out.length; i++) {
    const level =
      Math.min(1, i / (0.002 * RATE)) * Math.exp(-Math.max(0, i - length) / (0.003 * RATE));
    const angle = (2 * Math.PI * hz * i) / RATE;

    out[i] =
      level * (0.35 * Math.sin(angle / 2) + 0.8 * Math.sin(angle) + 0.3 * Math.sin(1.5 * angle));
  }

  return out;
}

export const DIGITAL_ALARM = loop("Digital Alarm", 1, (length) => {
  const out = silence(length);

  for (let i = 0; i < 4; i++) add(out, beep(0.062, 4096), i * 0.125);

  return out;
});

function pipe(seconds: number, hz: number, random: Random): Sound {
  const out = silence(seconds + 0.15);
  const throat = new Resonator();
  let angle = 0;

  throat.tune(hz * 2.1, 700);

  for (let i = 0; i < out.length; i++) {
    const time = i / RATE;
    const up = 1 - Math.exp(-time / 0.018);
    const level = up * (time < seconds ? 1 : Math.exp(-(time - seconds) / 0.025));

    angle += (2 * Math.PI * hz * (1 - 0.05 * Math.exp(-time / 0.02))) / RATE;
    out[i] =
      level *
      (Math.sin(angle) +
        0.16 * Math.sin(2 * angle) +
        0.2 * Math.sin(3 * angle) +
        0.05 * Math.sin(5 * angle) +
        throat.process(random(-1, 1)) * (0.5 + 5 * Math.exp(-time / 0.02)));
  }

  return normalize(out);
}

export const CUCKOO = wave("Cuckoo", 1.15, (random) =>
  mix(
    1.15,
    [tock(STUDY, random), 0, 0.4],
    [pipe(0.2, 740, random), 0.09, 0.9],
    [ring(CASE, random), 0.33, 0.2],
    [pipe(0.4, 587, random), 0.42, 1],
    [ring(CASE, random, { pitch: 1.3 }), 0.87, 0.3],
  ),
);

const ROD_PARTS = [
  [1, 60, 3.4],
  [2.8, 99, 2.6],
  [5.49, 70, 1.5],
  [9.07, 45, 0.8],
  [13.5, 24, 0.4],
  [18.9, 14, 0.2],
] as const;

function rod(hz: number, random: Random, length = 1): Sound {
  const modes = ROD_PARTS.flatMap(([ratio, level, seconds]) =>
    [0.9988, 1.0012].map(
      (beside, i) =>
        `${hz * ratio * beside}:${level * (i === 0 ? 0.6 : 0.4)}:${100 * seconds * length}`,
    ),
  ).join(" ");

  return mix(
    3.4,
    [ring(modes, random), 0, 1],
    [ring(PAWL, random, { length: 2 }), 0, 0.3],
    [ring(CASE, random, { pitch: 1.6 }), 0, 0.12],
  );
}

export const STRIKE = wave("Clock Strike", 3.2, (random) =>
  mix(
    3.2,
    [rod(196, random), 0, 0.8],
    [rod(246.9, random, 0.9), 0.004, 0.6],
    [rod(164.8, random), 0.007, 0.7],
  ),
);

const TOWER = `
  131:40:900 262:60:700 311:75:420 392:35:330 523:99:380 659:40:240 784:60:230 1047:80:190 1319:36:130
  1568:50:110 1865:28:80 2140:36:70 2790:26:50 3480:18:34 4230:12:24
`;

export const TOWER_BELL = wave("Tower Bell", 3.6, (random) =>
  mix(
    3.6,
    [ring(TOWER, random), 0, 0.9],
    [ring(TOWER, random, { pitch: 1.003, length: 0.9 }), 0.001, 0.5],
    [ring(GONG, random, { pitch: 0.5, length: 0.35 }), 0, 0.28],
    [ring(CASE, random, { pitch: 0.6, length: 1.5 }), 0, 0.3],
  ),
);

export const CHIME = wave("Chime Rod", 3, (random) => rod(261.6, random));

export const GEARS = loop("Gears", 2, (length, random) => {
  const out = silence(length + 0.6);
  const small = ring(PAWL, random, { pitch: 1.5 });
  const large = ring(RATCHET, random, { pitch: 0.7 });
  const box = ring(CASE, random, { pitch: 0.7 });

  for (let i = 0; i < 48; i++) {
    const round = 0.55 + 0.45 * Math.sin((2 * Math.PI * i) / 16);

    add(out, small, ((i + random(0, 0.1)) * length) / 48, 0.4 * round, random(0.97, 1.03));
  }

  for (let i = 0; i < 12; i++) {
    add(out, large, ((i + 0.3) * length) / 12, i % 3 === 0 ? 0.6 : 0.3, random(0.95, 1.05));
    add(out, box, ((i + 0.3) * length) / 12, i % 3 === 0 ? 0.8 : 0.35);
  }

  for (let i = 0; i < 4; i++) {
    const hit = i % 2 === 0 ? tick(WALL, random) : tock(WALL, random);

    add(out, hit, (i * length) / 4, 0.9);
  }

  return out;
});

function shop(length: number, random: Random): Sound {
  const out = silence(length + 0.6);
  const clocks: [beats: number, movement: Movement, pitch: number, gain: number][] = [
    [4, LONGCASE, 1, 0.9],
    [4, STUDY, 0.9, 0.7],
    [6, WALL, 1, 0.6],
    [10, KITCHEN, 1.1, 0.4],
    [14, MANTEL, 1, 0.4],
    [16, WATCH, 1, 0.3],
  ];

  for (const [beats, movement, pitch, gain] of clocks) {
    const start = random();
    const [one, other] = [tick(movement, random, { pitch }), tock(movement, random, { pitch })];

    for (let i = 0; i < beats; i++) {
      add(out, i % 2 === 0 ? one : other, (((i + start) % beats) * length) / beats, gain);
    }
  }

  return out;
}

export const CLOCK_SHOP = loop("Clock Shop", 3.1, shop);

export const SAND = loop("Sand", 1.5, (length, random) => {
  const grains = fizz(length, random, 5200);
  const glass = ring(HAND_BELL, random, { pitch: 1.6, length: 0.04 });
  const out = silence(length + 0.4);

  add(out, grains, 0, 0.8);
  add(out, fizz(length, random, 1600), 0, 0.7, 0.45);

  for (let i = 0; i < 70; i++) {
    add(out, glass, random() * length, 0.12 * random() ** 2, random(0.7, 1.5));
  }

  return out;
});

export const FLIP = wave("Flip Clock", 0.42, (random) => {
  const flap = ring(PAWL, random, { pitch: 0.62, length: 2.2, brightness: -0.5 });
  const out = mix(
    0.42,
    [chatter(flap, random, { count: 4, gap: 0.012, fade: 0.6 }), 0.07, 0.9],
    [ring(CASE, random, { pitch: 1.3 }), 0.07, 0.7],
    [ring(PAWL, random), 0, 0.25],
    [ring(PAWL, random, { pitch: 1.2 }), 0.026, 0.2],
  );
  let slow = 0;

  for (let i = 0; i < 0.07 * RATE; i++) {
    slow += (random(-1, 1) - slow) * 0.25;
    out[i]! += slow * 0.35 * (i / (0.07 * RATE)) ** 2;
  }

  return out;
});

export const TIME_SLOWS = wave("Time Slows", 3.8, (random) => {
  const out = silence(3.8);
  const beats = [tick(WALL, random), tock(WALL, random)];
  let at = 0;
  let gap = 0.085;
  let speed = 1.25;

  for (let i = 0; at < 3.6; i++) {
    add(out, beats[i % 2]!, at, 0.6 + 0.4 * Math.min(1, i / 10), speed);
    at += gap;
    gap *= 1.115;
    speed *= 0.938;
  }

  return out;
});

export const REWIND = wave("Rewind", 2.6, (random) => {
  const day = shop(4, random);

  add(
    day,
    chatter(ring(HAND_BELL, random, { length: 0.3 }), random, { count: 9, gap: 0.05 }),
    1.6,
    0.5,
  );
  add(day, pipe(0.2, 740, random), 2.4, 0.4);
  add(day, pipe(0.35, 587, random), 2.75, 0.45);
  day.reverse();

  const out = silence(2.6);
  let at = 0.75 * RATE;

  for (let i = 0; i < out.length; i++) {
    const time = i / out.length;

    at += 0.7 + 2.4 * Math.sin(Math.PI * time) ** 2;

    const index = Math.floor(at) % (day.length - 1);

    out[i] =
      (day[index]! + (day[index + 1]! - day[index]!) * (at % 1)) * Math.min(1, 8 * (1 - time));
  }

  return out;
});

export const COUNTDOWN = wave("Bomb Countdown", 3.9, (random) => {
  const out = silence(3.9);
  const end = 2.55;
  let gap = 0.42;
  let at = 0;

  while (at < end - 0.02) {
    add(out, beep(Math.min(0.05, gap * 0.6), 2093), at, 0.55);
    add(out, tick(WALL, random), at, 0.5);
    at += gap;
    gap = Math.max(0.035, gap * 0.84);
  }

  const start = Math.round(end * RATE);
  let slow = 0;
  let slower = 0;
  let angle = 0;

  for (let i = 0; start + i < out.length; i++) {
    const time = i / RATE;
    const close = 0.45 * Math.exp(-time / 0.12) + 0.03;

    slow += (random(-1, 1) - slow) * close;
    slower += (slow - slower) * Math.min(1, close * 2);
    angle += (2 * Math.PI * (38 + 90 * Math.exp(-time / 0.07))) / RATE;
    out[start + i]! +=
      Math.tanh(
        3 * slower * Math.exp(-time / 0.35) + 1.6 * Math.sin(angle) * Math.exp(-time / 0.45),
      ) * 1.2;
  }

  return out;
});
