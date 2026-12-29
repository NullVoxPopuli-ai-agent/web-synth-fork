import {
  ALARM_BELL,
  CASE,
  CHIME_ROD,
  CLOCKWORK,
  GONG,
  HAND_BELL,
  PAWL,
  RATCHET,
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

interface Beat {
  pitch?: number;
  wood?: number;
  body?: number;
}

type Hits = [at: number, gain: number, speed: number][];

const TICK_HITS: Hits = [
  [0, 0.3, 1.06],
  [0.007, 0.16, 1.3],
  [0.035, 1, 1],
  [0.043, 0.4, 0.93],
];
const TOCK_HITS: Hits = [
  [0, 0.55, 0.86],
  [0.008, 0.6, 0.78],
  [0.036, 0.3, 0.9],
  [0.052, 0.4, 0.82],
  [0.071, 0.85, 0.75],
];
const WATCH_HITS: Hits = [
  [0, 0.45, 1.5],
  [0.0032, 0.3, 1.8],
  [0.0085, 1, 1.4],
];

function snap(random: Random): Sound {
  const out = silence(0.05);
  let slow = 0;

  for (let i = 0; i < out.length; i++) {
    const noise = random(-1, 1);

    slow += (noise - slow) * 0.12;
    out[i] = (noise - 0.7 * slow) * Math.min(1, i / 8) * Math.exp(-i / (0.0045 * RATE));
  }

  return out;
}

function beat(hits: Hits, random: Random, { pitch = 1, wood = 0.8, body = 1 }: Beat = {}): Sound {
  const out = silence(0.24 / Math.min(1, pitch) + 0.1);
  const metal = ring(CLOCKWORK, random, { brightness: -0.4, length: 0.5 });
  const box = ring(CASE, random, { pitch: body });

  for (const [at, gain, speed] of hits) {
    add(out, metal, at, gain * random(0.9, 1), speed * pitch * random(0.98, 1.02));
    add(out, snap(random), at, gain * 0.7, speed * pitch);
    add(out, box, at, gain * wood, speed ** 0.5);
  }

  return normalize(out);
}

const tick = (random: Random, more?: Beat) => beat(TICK_HITS, random, more);
const tock = (random: Random, more?: Beat) => beat(TOCK_HITS, random, more);
const watch = (random: Random, pitch = 1) =>
  beat(WATCH_HITS, random, { pitch, wood: 0.12, body: 2.4 });

function loop(name: string, seconds: number, render: (length: number, random: Random) => Sound) {
  const length = whole(seconds);

  return wave(name, length - FRAME / 2, (random) => render(length, random), true);
}

const swing = (length: number, low: Sound, high: Sound) =>
  mix(length + 1.5, [high, 0, 0.85], [low, length / 2, 1]);

export const TICK = wave("Clock Tick", 0.24, (random) => tick(random));
export const TOCK = wave("Clock Tock", 0.28, (random) => tock(random));
export const DEEP_TOCK = wave("Deep Tock", 0.4, (random) =>
  tock(random, { pitch: 0.7, wood: 1.5, body: 0.6 }),
);
export const WATCH_TICK = wave("Watch Tick", 0.1, (random) => watch(random));

export const MANTEL_CLOCK = loop("Mantel Clock", 1, (length, random) =>
  swing(length, tock(random), tick(random)),
);
export const GRANDFATHER = loop("Grandfather Clock", 2, (length, random) => {
  const out = swing(
    length,
    tock(random, { pitch: 0.72, wood: 1.6, body: 0.6 }),
    tick(random, { pitch: 0.78, wood: 1.4, body: 0.64 }),
  );
  const hum = ring(CHIME_ROD, random, { pitch: 0.5, length: 0.12, brightness: -0.3 });

  add(out, hum, 0.036, 0.05);
  add(out, hum, length / 2 + 0.07, 0.07);

  return out;
});
export const POCKET_WATCH = loop("Pocket Watch", 0.8, (length, random) => {
  const out = silence(length + 0.4);

  for (let i = 0; i < 4; i++) {
    add(out, watch(random, i % 2 === 0 ? 1.05 : 0.94), (i * length) / 4, i % 2 === 0 ? 1 : 0.8);
  }

  return out;
});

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
      [ring(CLOCKWORK, random), 0, 0.4],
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
        throat.process(random(-1, 1)) * (1.4 + 6 * Math.exp(-time / 0.02)));
  }

  return normalize(out);
}

export const CUCKOO = wave("Cuckoo", 1.15, (random) =>
  mix(
    1.15,
    [beat(TOCK_HITS, random, { pitch: 0.9, wood: 1.6 }), 0, 0.3],
    [pipe(0.2, 740, random), 0.09, 0.9],
    [ring(CASE, random), 0.33, 0.2],
    [pipe(0.4, 587, random), 0.42, 1],
    [beat(TICK_HITS, random, { pitch: 0.8, wood: 1.6 }), 0.9, 0.35],
  ),
);

export const STRIKE = wave("Clock Strike", 3.2, (random) =>
  mix(
    3.2,
    [ring(GONG, random, { pitch: 0.42, length: 1.5, brightness: -0.5 }), 0, 0.75],
    [ring(CHIME_ROD, random, { pitch: 0.5, length: 0.7 }), 0, 0.75],
    [ring(CHIME_ROD, random, { pitch: 0.753, length: 0.6 }), 0, 0.35],
    [ring(CASE, random, { pitch: 0.7 }), 0, 0.35],
  ),
);

const TOWER = `
  131:40:900 262:70:700 311:75:420 392:30:330 523:99:380 659:28:240 784:44:230 1047:52:170 1319:20:110
  1568:26:90 1865:14:70 2140:18:60 2790:12:40 3480:9:28 4230:6:20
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

export const CHIME = wave("Chime Rod", 3, (random) =>
  mix(
    3,
    [ring(CHIME_ROD, random, { pitch: 0.991, length: 0.7 }), 0, 1],
    [ring(HAND_BELL, random, { pitch: 1.077, length: 0.5 }), 0, 0.12],
    [ring(PAWL, random, { length: 1.5 }), 0, 0.12],
  ),
);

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
    const hit = i % 2 === 0 ? tick(random, { wood: 1.2 }) : tock(random, { wood: 1.4 });

    add(out, hit, (i * length) / 4, 0.9);
  }

  return out;
});

function shop(length: number, random: Random): Sound {
  const out = silence(length + 0.6);
  const clocks: [beats: number, pitch: number, wood: number, gain: number][] = [
    [4, 0.7, 1.6, 0.9],
    [6, 0.9, 1, 0.6],
    [8, 1.1, 0.8, 0.5],
    [10, 1.25, 0.5, 0.4],
    [14, 1.5, 0.3, 0.3],
    [20, 1.8, 0.1, 0.25],
  ];

  for (const [beats, pitch, wood, gain] of clocks) {
    const start = random();
    const more = { pitch, wood, body: pitch };
    const [one, other] = [tick(random, more), tock(random, more)];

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
  const beats = [tick(random, { wood: 1.1 }), tock(random, { wood: 1.3 })];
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
    add(out, tick(random, { wood: 1.4 }), at, 0.5);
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
