import {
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

const wave = newWaves();

const fill = (seconds: number, at: (time: number, index: number) => number): Sound =>
  silence(seconds).map((_, i) => at(i / RATE, i));

function band(low: number, high: number, input: (i: number) => number) {
  const alpha = (hz: number) => 1 - Math.exp((-2 * Math.PI * hz) / RATE);
  const [fast, slow] = [alpha(high), alpha(low)];
  let a = 0;
  let b = 0;
  let c = 0;

  return (i: number) => {
    a += (input(i) - a) * fast;
    b += (a - b) * fast;
    c += (b - c) * slow;

    return b - c;
  };
}

const hiss = (low: number, high: number, random: Random) => band(low, high, () => random(-1, 1));

function wander(random: Random, perSecond: number) {
  let from = random(-1, 1);
  let to = random(-1, 1);
  let at = 0;

  return () => {
    at += perSecond / RATE;

    if (at >= 1) {
      at -= 1;
      from = to;
      to = random(-1, 1);
    }

    return from + (to - from) * at * at * (3 - 2 * at);
  };
}

const FIELD = 59.94;

function buzz(seconds: number, random: Random, sharpness = 0.06): Sound {
  const noise = hiss(300, 7000, random);

  return fill(seconds, (time, i) => {
    const turn = (time * FIELD) % 1;
    const pulse = Math.exp(-turn / sharpness) - Math.exp(-turn / (sharpness * 0.2));

    return pulse * (0.7 + noise(i) * 1.4) - 0.12 * Math.sin(2 * Math.PI * turn);
  });
}

function snow(seconds: number, random: Random): Sound {
  const noise = hiss(150, 9000, random);
  const crackle = hiss(900, 5000, random);
  const drift = wander(random, 7);
  let spark = 0;

  return fill(seconds, (_, i) => {
    if (random() < 90 / RATE) spark = random(0.6, 2.4);

    spark *= 0.9975;

    return noise(i) * (0.8 + 0.25 * drift()) + crackle(i) * spark;
  });
}

const CLUNK =
  "84:80:14 131:99:12 212:70:9 347:60:7 498:44:6 733:52:5 1080:40:4 1610:48:3 2340:36:2.4 3480:30:1.8 5200:22:1.2";
const LATCH = "640:60:5 1190:80:4 1870:99:3.4 2760:90:2.6 3900:76:2 5600:60:1.5 7900:40:1";

const clunk = (random: Random, pitch = 1) =>
  mix(
    0.4,
    [chatter(ring(LATCH, random, { pitch }), random, { count: 3, gap: 0.017 }), 0, 0.5],
    [ring(CLUNK, random, { pitch }), 0.05, 1],
    [ring(LATCH, random, { pitch: pitch * 0.8 }), 0.09, 0.35],
  );

function motor(seconds: number, speed: [number, number][], random: Random): Sound {
  const noise = hiss(400, 5000, random);
  const drift = wander(random, 9);
  let turn = 0;

  return fill(seconds, (time, i) => {
    const now = lineAt(speed, time);

    turn += (now * (1 + 0.012 * drift())) / RATE;

    const tone = [1, 2, 3, 5, 8, 13].reduce(
      (sum, part, id) => sum + Math.sin(2 * Math.PI * turn * part + id) / (1 + id * 0.7),
      0,
    );
    const flap = 0.5 + 0.5 * Math.sin((2 * Math.PI * turn) / 6);

    return (tone * 0.32 + noise(i) * (0.35 + 0.9 * flap ** 3)) * Math.min(1, now / 160);
  });
}

function chipmunks(seconds: number, random: Random, from: number, to: number): Sound {
  const throat = [new Resonator(), new Resonator()];
  const pitch = wander(random, 13);
  const mouth = wander(random, 19);
  const loud = wander(random, 15);
  let turn = 0;

  return fill(seconds, (time, i) => {
    const fast = from + ((to - from) * time) / seconds;

    if (i % 64 === 0) {
      const open = mouth();

      throat[0]!.tune(Math.min(9000, 620 * fast * (1.3 + open * 0.7)), 260 * fast);
      throat[1]!.tune(Math.min(11_000, 1500 * fast * (1.2 - open * 0.4)), 380 * fast);
    } else mouth();

    turn = (turn + (170 * fast * 2 ** (pitch() * 0.45)) / RATE) % 1;

    const source = turn < 0.08 ? 1 - turn / 0.08 : -0.04;

    return (
      (throat[0]!.process(source) + throat[1]!.process(source) * 0.7) *
      Math.max(0, loud() * 1.1 + 0.25)
    );
  });
}

export const REWIND = wave("Tape Rewind", 2.8, (random) =>
  mix(
    2.8,
    [clunk(random), 0, 0.8],
    [
      motor(
        2.25,
        [
          [0, 40],
          [0.3, 260],
          [1.2, 520],
          [2.1, 700],
          [2.25, 90],
        ],
        random,
      ),
      0.16,
      0.55,
    ],
    [normalize(chipmunks(1.9, random, 2.2, 4.4)), 0.35, 0.38],
    [clunk(random, 0.9), 2.38, 1],
  ),
);
export const FAST_FORWARD = wave("Tape Forward", 1.6, (random) =>
  mix(
    1.6,
    [
      motor(
        1.5,
        [
          [0, 420],
          [0.2, 560],
          [1.5, 640],
        ],
        random,
      ),
      0,
      0.4,
    ],
    [normalize(chipmunks(1.55, random, 3, 3.8)), 0, 0.7],
  ),
);
export const PLAY_BUTTON = wave("Tape Play Button", 1.5, (random) => {
  const hum = buzz(1.1, random).map(
    (value, i, all) => value * Math.min(1, i / 9000) * (1 - i / all.length),
  );

  return mix(
    1.5,
    [clunk(random), 0, 1],
    [clunk(random, 1.25), 0.2, 0.4],
    [normalize(hum), 0.26, 0.22],
  );
});
export const TAPE_CHEW = wave("Tape Chew", 1.9, (random) => {
  const crumple = hiss(700, 7500, random);
  const stick = wander(random, 23);
  const body = [new Resonator(), new Resonator()];
  let turn = 0;

  const squeal = fill(1.7, (time, i) => {
    const slip = Math.max(0, stick() + 0.35);

    turn += (240 * Math.exp(-time * 0.9) * (0.35 + 1.5 * slip)) / RATE;

    const saw = 2 * (turn % 1) - 1;

    if (i % 256 === 0) {
      body[0]!.tune(420 + 500 * slip, 120);
      body[1]!.tune(1500 + 900 * slip, 260);
    }

    return (
      (body[0]!.process(saw) * 3 + body[1]!.process(saw) * 2 + crumple(i) * 1.2 * slip ** 2) *
      Math.min(1, (1.7 - time) * 3)
    );
  });

  return mix(1.9, [normalize(squeal), 0, 0.85], [clunk(random, 0.8), 1.5, 0.8]);
});

export const SNOW = wave("Television Snow", 1.7, (random) => snow(1.7, random), true);
export const FIELD_BUZZ = wave("Television Buzz", 1.001, (random) => buzz(1.001, random), true);

export const CLAP = wave("Machine Clap", 0.42, (random) => {
  const burst = hiss(850, 2600, random);
  const air = hiss(1500, 8500, random);

  return fill(0.42, (time, i) => {
    const hands = [0, 0.0105, 0.0205].reduce(
      (sum, at) => sum + (time >= at ? Math.exp((at - time) / 0.0042) : 0),
      0,
    );
    const room = time > 0.03 ? Math.exp((0.03 - time) / 0.085) : 0;

    return burst(i) * (hands + room * 0.8) * 1.6 + air(i) * (hands * 0.35 + room * 0.16);
  });
});

export const HEXAGON = wave("Hexagon Tom", 0.75, (random) => {
  const noise = hiss(500, 6000, random);
  let turn = 0;

  return fill(0.75, (time, i) => {
    const hz = 98 + 210 * Math.exp(-time / 0.075) + 60 * Math.exp(-time / 0.25);

    turn += hz / RATE;

    const phase = turn % 1;
    const triangle = 1 - 4 * Math.abs(phase - 0.5);

    return (
      Math.tanh(1.8 * (triangle + 0.25 * Math.sin(2 * Math.PI * turn))) *
        Math.exp(-time / 0.21) *
        Math.min(1, (0.75 - time) * 12) +
      noise(i) * (0.9 * Math.exp(-time / 0.018) + 0.12 * Math.exp(-time / 0.12))
    );
  });
});

export const BIG_SNARE = wave("Stadium Snare", 0.62, (random) => {
  const wires = hiss(1100, 9000, random);
  const body = hiss(180, 1400, random);
  const hall = hiss(250, 5200, random);
  let turn = 0;

  return fill(0.62, (time, i) => {
    turn += (178 + 95 * Math.exp(-time / 0.014)) / RATE;

    const gate = lineAt(
      [
        [0, 0],
        [0.012, 0.75],
        [0.3, 0.62],
        [0.335, 0],
      ],
      time,
    );

    return (
      1.1 * Math.sin(2 * Math.PI * turn) * Math.exp(-time / 0.075) +
      0.45 * Math.sin(2 * Math.PI * turn * 1.72) * Math.exp(-time / 0.045) +
      wires(i) * Math.exp(-time / 0.07) * 0.9 +
      body(i) * Math.exp(-time / 0.03) * 1.4 +
      hall(i) * gate * 0.95
    );
  });
});

export const ORCHESTRA = wave("Orchestra Stab", 0.85, (random) => {
  const notes = [-24, -12, -5, 0, 3, 7, 12, 15, 19, 24];
  const players = notes.flatMap((note, id) =>
    [-1, 0, 1].map((side) => ({
      hz: 261.63 * 2 ** ((note + side * random(0.04, 0.12)) / 12),
      level: 0.5 + 0.5 * Math.exp(-id / 6),
      turn: random(),
      late: random(0, 0.012),
      isBrass: random() < 0.45,
    })),
  );
  const bows = hiss(1500, 7000, random);
  const drum = hiss(60, 260, random);
  let held = 0;

  return fill(0.85, (time, i) => {
    let sum = 0;

    for (const player of players) {
      player.turn += player.hz / RATE;

      const own = time - player.late;

      if (own < 0) continue;

      const phase = 2 * Math.PI * player.turn;
      const swell = player.isBrass ? 1 - Math.exp(-own / 0.022) : 1 - Math.exp(-own / 0.006);
      const bright = player.isBrass
        ? 2.4 * swell * Math.exp(-own / 0.3)
        : 1.5 * Math.exp(-own / 0.25);
      const count = Math.min(18, Math.floor(8000 / player.hz));
      let tone = 0;

      for (let n = 1; n <= count; n++) tone += Math.sin(phase * n) / n ** (2.2 - bright * 0.55);

      sum += tone * swell * player.level;
    }

    const fade = Math.exp(-time / 0.34) * Math.min(1, (0.85 - time) * 14);
    const full =
      sum * 0.13 * fade +
      bows(i) * 0.7 * Math.exp(-time / 0.02) +
      drum(i) * 3 * Math.exp(-time / 0.16) +
      0.8 * Math.sin(2 * Math.PI * 65.4 * time) * Math.exp(-time / 0.22);

    if (i % 3 === 0) held = Math.round(Math.tanh(full * 0.9) * 110) / 110;

    return held;
  });
});
