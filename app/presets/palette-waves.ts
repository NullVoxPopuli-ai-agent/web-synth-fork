import { table } from "./bounce-waves.ts";
import { add, chatter, lineAt, normalize, RATE, ring, silence } from "./foley-render.ts";
import {
  amp,
  burst,
  chord,
  driven,
  drum,
  fill,
  horn,
  noise,
  pluck,
  shaped,
} from "./palette-render.ts";
import { mix, newWaves, type Wave } from "./waves.ts";

const { exp, log2, max, min, sin, cos, PI, abs } = Math;
const wave = newWaves();

export const near = (overtone: number, center: number, octaves: number) =>
  exp(-((log2(overtone / center) / octaves) ** 2));

const only =
  (levels: Record<number, number>) =>
  (overtone: number): number =>
    levels[overtone] ?? 0;
const isOdd = (overtone: number) => overtone % 2 === 1;

export const tones = (
  name: string,
  count: number,
  level: (overtone: number, time: number) => number,
  spread?: number,
): Wave =>
  table(
    name,
    (time) => Array.from({ length: count }, (_, i) => max(0, level(i + 1, time))),
    spread,
  );

const tine = only({ 1: 1, 2: 0.16, 3: 0.05 });
const drawbars = only({
  1: 1,
  2: 0.9,
  3: 0.8,
  4: 0.5,
  6: 0.32,
  8: 0.45,
  10: 0.2,
  12: 0.2,
  16: 0.35,
});

export const EPIANO = tones(
  "Tine Piano",
  24,
  (n, t) => tine(n) + near(n, 14, 0.09) * 0.7 * exp(-t * 14) + near(n, 7, 0.1) * 0.2 * exp(-t * 6),
  0,
);
export const REED_PIANO = tones(
  "Reed Piano",
  20,
  (n, t) =>
    (isOdd(n) ? 1 : 0.55) * exp(-(n - 1) * (0.42 + t * 1.4)) + near(n, 6, 0.3) * 0.12 * exp(-t * 5),
);
export const CLAVINET = tones(
  "Clavinet",
  60,
  (n, t) => abs(sin(n * PI * 0.13)) * abs(cos(n * PI * 0.045)) * n ** -0.45 * exp(-n * t * 0.13),
);
export const GRAND = tones(
  "Grand Piano",
  40,
  (n, t) =>
    abs(sin(n * PI * 0.125)) *
    n ** -0.9 *
    exp(-n * (0.05 + t * 0.5)) *
    (1 + 0.35 * sin(n * 2.4 + t * 19)),
);
export const FELT = tones(
  "Felt Piano",
  12,
  (n, t) => exp(-(n - 1) * (0.95 + t * 1.2)) * (1 + 0.3 * sin(n * 3 + t * 11)),
);
export const MARIMBA = tones(
  "Marimba",
  12,
  (n, t) => only({ 1: 1 })(n) + only({ 4: 0.5, 10: 0.25 })(n) * exp(-t * 16),
  0,
);
export const VIBES = tones(
  "Vibraphone",
  12,
  (n, t) =>
    only({ 1: 1, 4: 0.3 })(n) * (n === 4 ? exp(-t * 4) : 1) + only({ 10: 0.2 })(n) * exp(-t * 12),
  0,
);
export const KALIMBA = tones(
  "Kalimba",
  20,
  (n, t) => only({ 1: 1 })(n) + only({ 6: 0.4, 7: 0.25, 17: 0.3 })(n) * exp(-t * 11),
  0,
);
export const ORGAN = tones(
  "Drawbar Organ",
  16,
  (n, t) => drawbars(n) * (1 + 0.25 * sin(t * 2 * PI + n)),
);
export const COMBO_ORGAN = tones(
  "Combo Organ",
  48,
  (n, t) =>
    only({ 1: 1, 2: 0.7, 4: 0.8, 8: 0.6 })(n) +
    (n % 4 === 0 ? 0.5 / (n / 4) : 0) * (0.7 + 0.3 * sin(t * 2 * PI)),
);
export const PIPES = tones(
  "Pipe Organ",
  48,
  (n) =>
    only({ 1: 0.8, 2: 1, 4: 0.9, 6: 0.35, 8: 0.7, 12: 0.3, 16: 0.45, 24: 0.2, 32: 0.25 })(n) +
    0.12 * n ** -0.3,
  3,
);
export const FLUTE = tones("Flute", 8, (n, t) =>
  only({ 1: 1, 2: 0.24 + 0.1 * sin(t * 6.3), 3: 0.1, 4: 0.03 })(n),
);
export const CLARINET = tones(
  "Clarinet",
  24,
  (n, t) => (isOdd(n) ? 1 : 0.06) * exp(-(n - 1) * (0.32 - 0.1 * t)),
);
export const OBOE = tones(
  "Oboe",
  32,
  (n, t) => 0.35 * exp(-n * 0.2) + near(n, 4.5 + 0.6 * sin(t * 6.3), 0.45),
);
export const SAX = tones(
  "Saxophone",
  40,
  (n, t) => exp(-n * 0.24) + 0.75 * near(n, 3 + t, 0.4) + 0.4 * near(n, 9 + 2 * t, 0.35),
  2,
);
export const TRUMPET = tones(
  "Trumpet",
  40,
  (n, t) => exp(-n / (1.2 + 9 * (1 - exp(-t * 9)))) * (0.6 + near(n, 5, 0.9)),
);
export const MUTED_HORN = tones(
  "Muted Trumpet",
  48,
  (n, t) => 0.12 * exp(-n * 0.1) + near(n, 7, 0.28) + 0.8 * near(n, 15 + 2 * sin(t * 6.3), 0.2),
);
export const HARMONICA = tones(
  "Harmonica",
  40,
  (n, t) =>
    (isOdd(n) ? 1 : 0.5) * n ** -0.6 * exp(-n * 0.05) * (0.7 + 0.3 * sin(n * 1.7 + t * 6.3)),
);
export const ACCORDION = tones(
  "Accordion",
  40,
  (n) => n ** -0.5 * (0.35 + near(n, 6, 0.7)) * (isOdd(n) ? 1 : 0.75),
  3,
);
export const BAGPIPE = tones(
  "Bagpipe",
  48,
  (n) => 0.2 * n ** -0.2 + near(n, 5, 0.3) + 0.9 * near(n, 11, 0.25),
  3,
);
export const PAN = tones(
  "Pan Flute",
  10,
  (n, t) => only({ 1: 1, 3: 0.3, 5: 0.1 })(n) + (n === 2 ? 0.25 * exp(-t * 12) : 0),
);
export const MUTED_GUITAR = tones(
  "Muted Guitar",
  32,
  (n, t) => abs(sin(n * PI * 0.21)) * n ** -0.5 * exp(-n * (0.09 + t * 1.7)),
);
export const FRETLESS = tones(
  "Fretless Bass",
  20,
  (n, t) => exp(-(n - 1) * 0.6) + 0.55 * near(n, 2.5 + 3 * sin(PI * min(1, t * 1.6)), 0.35),
);
export const PICK_BASS = tones(
  "Picked Bass",
  48,
  (n, t) => abs(sin(n * PI * 0.08)) * n ** -0.35 * exp(-n * (0.03 + t * 0.35)),
);
export const DIGITAL_BASS = tones(
  "Digital Bass",
  32,
  (n, t) =>
    only({ 1: 1, 2: 0.5, 3: 0.65 })(n) * 1 +
    (n % 3 === 1 ? 0.75 : 0.12) * exp(-n * (0.06 + t * 0.9)),
  0,
);
export const WHISTLE = tones("Whistle", 4, (n) => only({ 1: 1, 2: 0.03 })(n), 0);
export const THEREMIN = tones(
  "Theremin",
  14,
  (n, t) => exp(-(n - 1) * 1.15) + 0.07 * near(n, 7 + sin(t * 6.3), 0.4),
);
export const PWM = tones("Pulse Sweep", 180, (n, t) => abs(sin(n * PI * (0.5 - 0.46 * t))) / n);
export const THROAT_SONG = tones(
  "Throat Song",
  28,
  (n, t) =>
    0.3 * exp(-n * 0.3) +
    1.3 *
      near(
        n,
        6 +
          7 *
            lineAt(
              [
                [0, 0],
                [0.2, 0.3],
                [0.4, 0.9],
                [0.55, 0.5],
                [0.75, 1],
                [1, 0],
              ],
              t,
            ),
        0.09,
      ),
);
export const YOI = tones(
  "Yoi Mouth",
  90,
  (n, t) =>
    n ** -0.25 *
    (near(n, 5 + 17 * sin(PI * t), 0.3) +
      0.8 * near(n, 34 - 14 * sin(PI * t), 0.2) +
      0.12 * exp(-n * 0.2)),
  3,
);
export const SPARSE = tones(
  "Sparse Chimes",
  60,
  (n, t) =>
    [1, 5, 9, 14, 23, 31, 47].includes(n)
      ? exp(-n * 0.02) * (0.5 + 0.5 * sin(n * 2.1 + t * 6.3))
      : 0,
  0,
);
export const COMBED = tones(
  "Combed Saw",
  160,
  (n, t) => abs(cos(n * PI * (0.03 + 0.11 * t))) ** 3 / n ** 0.75,
  3,
);
export const NARROW = tones(
  "Narrow Peak",
  120,
  (n, t) => near(n, 2 * 2 ** (5 * t), 0.13) + 0.12 / n,
  0,
);
export const STAIRS = tones(
  "Bit Stairs",
  160,
  (n) => (n === 1 ? 1 : (n % 16 === 1 || n % 16 === 15 ? 2.2 : 0) / n),
  0,
);
export const CHIP_NOISE = tones(
  "Chip Noise",
  200,
  (n, t) => 0.05 + abs(sin(n * n * 12.9898 + t * 40)) * 0.35,
  3,
);
export const FIFTHS = tones(
  "Power Chord",
  90,
  (n, t) =>
    (n % 2 === 0 || n % 3 === 0 ? 1 : 0.35) *
    n ** -0.55 *
    exp(-n * 0.02) *
    (0.65 + 0.35 * sin(n * 1.3 + t * 12)),
  3,
);
export const FEEDBACK = tones(
  "Guitar Feedback",
  24,
  (n, t) => 0.5 * exp(-n * 0.35) * (1 - t) + near(n, t < 0.6 ? 3 : 6, 0.07) * (0.2 + t * 1.6),
  0,
);
export const CHOIR_OH = tones(
  "Choir Oh",
  40,
  (n, t) =>
    exp(-n * 0.12) *
    (0.1 +
      near(n, 2.6 + 0.4 * sin(t * 6.3), 0.4) +
      0.4 * near(n, 5, 0.25) +
      0.16 * near(n, 17, 0.2)),
  3,
);
export const DIGITAL_WIND = tones(
  "Glass Breath",
  90,
  (n, t) =>
    only({ 1: 1, 2: 0.2 })(n) +
    (n > 20 && (n * 7) % 13 < 3 ? 0.14 * (0.5 + 0.5 * sin(n + t * 12.6)) : 0),
  3,
);

export const TRAP_SNARE = wave("Trap Snare", 0.35, (random) =>
  mix(
    0.35,
    [
      drum(
        0.2,
        [
          [0, 340],
          [0.02, 215],
          [0.2, 190],
        ],
        0.045,
      ),
      0,
      0.9,
    ],
    [burst(0.35, random, 4200, 5200, 0.075), 0, 0.8],
    [burst(0.1, random, 1900, 1800, 0.018), 0, 0.7],
  ),
);
export const RIMSHOT = wave("Rimshot", 0.12, (random) =>
  mix(
    0.12,
    [ring("480:70:6 1720:99:4 2640:60:3 4100:35:2", random), 0],
    [burst(0.03, random, 3000, 4000, 0.004), 0, 0.6],
  ),
);
export const TIGHT_HAT = wave(
  "Tight Hats",
  0.5,
  (random) =>
    mix(
      0.5,
      ...[0, 0.125, 0.25, 0.375].map((at, i): [ReturnType<typeof burst>, number, number] => [
        burst(0.12, random, 9000, 6000, i === 2 ? 0.045 : 0.013),
        at,
        i % 2 ? 0.55 : 1,
      ]),
    ),
  true,
);
export const RIDE = wave("Ride Cymbal", 1.6, (random) =>
  mix(
    1.6,
    [
      ring(
        "412:20:150 734:26:140 1190:30:150 1873:40:140 2677:55:130 3541:70:130 4630:85:110 5877:90:90 7120:80:70 9020:60:50",
        random,
      ),
      0,
    ],
    [burst(0.3, random, 6500, 5000, 0.03), 0, 0.5],
  ),
);
export const CRASH = wave("Crash Cymbal", 1.8, (random) =>
  mix(
    1.8,
    [burst(1.8, random, 6200, 9000, 0.4), 0, 1],
    [burst(1.8, random, 2900, 2500, 0.28), 0, 0.6],
    [ring("611:20:120 947:25:120 1433:30:110 2219:40:100", random), 0, 0.35],
  ),
);
export const CONGA = wave("Conga", 0.5, (random) =>
  mix(
    0.5,
    [
      drum(
        0.5,
        [
          [0, 270],
          [0.02, 238],
          [0.5, 232],
        ],
        0.13,
        [
          [1.6, 0.35, 0.04],
          [2.3, 0.25, 0.025],
        ],
      ),
      0,
    ],
    [burst(0.03, random, 1500, 1500, 0.006), 0, 0.5],
  ),
);
export const TABLA = wave("Tabla", 0.8, (random) =>
  mix(
    0.8,
    [
      drum(
        0.8,
        [
          [0, 92],
          [0.06, 105],
          [0.25, 168],
          [0.5, 150],
          [0.8, 146],
        ],
        0.24,
        [
          [2, 0.5, 0.1],
          [3, 0.2, 0.06],
        ],
      ),
      0,
    ],
    [ring("410:60:16 820:50:12 1230:35:8 1650:20:6", random), 0, 0.55],
    [burst(0.02, random, 2600, 2600, 0.004), 0, 0.4],
  ),
);
export const DJEMBE = wave("Djembe Slap", 0.3, (random) =>
  mix(
    0.3,
    [ring("330:60:10 620:99:9 870:70:7 1290:50:5 1960:30:4", random), 0],
    [burst(0.1, random, 2300, 2600, 0.014), 0, 0.9],
  ),
);
export const WOODBLOCK = wave("Wood Block", 0.18, (random) =>
  ring("830:99:9 1260:60:6 2450:30:4 3900:12:3", random),
);
export const TIMPANI = wave("Timpani", 1.8, (random) =>
  mix(
    1.8,
    [ring("98:99:170 147:80:140 194:55:110 243:40:80 292:25:60", random), 0],
    [burst(0.12, random, 320, 400, 0.02), 0, 0.6],
  ),
);
export const TAIKO = wave("Taiko", 1.1, (random) =>
  mix(
    1.1,
    [
      drum(
        1.1,
        [
          [0, 118],
          [0.05, 82],
          [1.1, 72],
        ],
        0.3,
        [
          [1.59, 0.4, 0.12],
          [2.14, 0.3, 0.09],
        ],
      ),
      0,
      1,
    ],
    [burst(0.2, random, 700, 900, 0.03), 0, 0.7],
    [burst(0.04, random, 2600, 2400, 0.006), 0, 0.5],
  ),
);
export const GONG = wave("Dark Gong", 3.4, (random) => {
  const body = ring(
    "65:70:330 92:60:320 131:99:310 176:70:280 233:80:260 311:70:220 402:60:200 530:60:170 688:50:140 905:45:110 1210:40:90",
    random,
  );

  return mix(
    3.4,
    [body, 0],
    [
      shaped(noise(3.4, random, 1500, 1800), [
        [0, 0],
        [0.25, 0.35],
        [1, 0.12],
        [3.4, 0],
      ]),
      0,
    ],
  );
});
export const CHAPEL_BELL = wave("Chapel Bell", 3.4, (random) =>
  ring(
    "131:70:330 262:99:300 312:80:240 393:50:200 524:75:170 667:30:110 786:42:100 1048:30:70 1330:22:50 1640:15:35",
    random,
  ),
);
export const STEEL_PAN = wave("Steel Pan", 0.9, (random) =>
  mix(
    0.9,
    [ring("261:99:70 523:85:55 784:50:30 1046:45:26 1318:22:18 1790:14:10", random), 0],
    [ring("263:50:60 1054:25:22", random), 0.012],
  ),
);
export const ANVIL = wave("Anvil", 1.1, (random) =>
  mix(
    1.1,
    [
      ring("1130:80:70 1745:60:80 2890:99:90 3420:50:60 4870:70:55 6310:45:40 8240:30:25", random),
      0,
    ],
    [burst(0.03, random, 4200, 5000, 0.004), 0, 0.8],
  ),
);
export const CHAIN = wave(
  "Chain Drag",
  1.5,
  (random) => {
    const link = ring("2100:60:4 3270:99:5 4610:80:4 6900:50:3", random);
    const out = silence(1.5);

    for (let i = 0; i < 70; i++)
      add(out, link, random(0, 1.4), random(0.15, 1) ** 2, random(0.6, 1.3));

    return out;
  },
  true,
);
export const OIL_DRUM = wave("Oil Drum", 1, (random) =>
  mix(
    1,
    [
      ring(
        "84:99:50 137:80:60 211:70:55 298:60:45 436:55:40 617:45:30 940:30:20 1430:22:14",
        random,
      ),
      0,
    ],
    [burst(0.2, random, 800, 900, 0.03), 0, 0.6],
  ),
);
export const THUNDER_SHEET = wave("Thunder Sheet", 2.4, (random) => {
  const flap = noise(2.4, random, 130, 160);

  return mix(
    2.4,
    [
      flap.map((v, i) => v * (0.5 + 0.5 * sin((2 * PI * 7 * i) / RATE)) * exp(-i / RATE / 0.9)),
      0,
      1,
    ],
    [burst(2.4, random, 900, 1500, 0.5), 0, 0.6],
  );
});
export const SPRING_TANK = wave("Spring Tank", 1.6, (random) => {
  const out = silence(1.6);

  for (let echo = 0; echo < 9; echo++) {
    let turn = 0;

    add(
      out,
      fill(0.12, (t) => {
        turn += (300 + 3600 * exp(-t * 26)) / RATE;

        return sin(2 * PI * turn) * min(1, t * 200) * min(1, (0.12 - t) * 30);
      }),
      0.01 + echo * 0.16 + random(0, 0.01),
      0.75 ** echo,
    );
  }

  return out;
});
export const SMASH = wave("Window Smash", 1.6, (random) => {
  const out = mix(1.6, [burst(0.4, random, 5200, 7000, 0.05), 0, 0.9]);

  for (let i = 0; i < 46; i++) {
    const hz = random(2200, 9000);

    add(
      out,
      ring(`${hz}:99:${random(4, 26)} ${hz * 1.53}:50:${random(3, 12)}`, random),
      random(0, 1) ** 2 * 1.2,
      random(0.05, 0.5),
    );
  }

  return out;
});
export const WHIP = wave("Whip Crack", 0.5, (random) =>
  mix(
    0.5,
    [
      shaped(
        noise(
          0.3,
          random,
          [
            [0, 700],
            [0.2, 3800],
          ],
          900,
        ),
        [
          [0, 0],
          [0.2, 0.35],
          [0.22, 0],
        ],
      ),
      0,
    ],
    [burst(0.25, random, 3600, 6000, 0.022), 0.21, 1.4],
  ),
);
export const SCRATCH = wave("Record Scratch", 0.62, (random) => {
  const record = noise(0.62, random, 1200, 900);
  let place = 0;

  return fill(0.62, (t) => {
    const speed = 2.2 * sin(2 * PI * 3.2 * t) * (0.5 + abs(sin(9 * t)));

    place += speed;

    const at = abs(place * 1.4) % record.length;

    return (
      (record[Math.floor(at)] ?? 0) * min(1, abs(speed)) + 0.4 * sin(at * 0.05) * abs(speed) * 0.4
    );
  });
});
export const CRACKLE = wave(
  "Vinyl Crackle",
  1.8,
  (random) => {
    const out = noise(1.8, random, 500, 900).map((v) => v * 0.05);

    for (let i = 0; i < 60; i++)
      add(
        out,
        burst(0.012, random, random(1500, 6000), 3000, 0.0015),
        random(0, 1.78),
        random(0.05, 1) ** 2,
      );

    return out;
  },
  true,
);
export const CHUG = wave("Metal Chug", 0.45, (random) =>
  shaped(
    amp(
      chord(0.45, [0, 7, 12], (hz) =>
        pluck(hz / 2, 0.45, random, { bright: 0.8, hold: 0.955, place: 0.1 }),
      ),
      22,
      random,
    ),
    [
      [0, 1],
      [0.12, 0.85],
      [0.28, 0.2],
      [0.45, 0],
    ],
  ),
);
export const POWER_CHORD = wave("Amp Chord", 1.8, (random) =>
  amp(
    chord(
      1.8,
      [0, 7, 12],
      (hz) => pluck(hz, 1.8, random, { bright: 0.8, hold: 0.9985, place: 0.12 }),
      0.008,
    ),
    14,
    random,
  ),
);
export const FUNK_GUITAR = wave("Funk Guitar", 0.2, (random) =>
  chord(
    0.2,
    [12, 16, 19, 22, 26],
    (hz) => pluck(hz, 0.2, random, { bright: 0.95, hold: 0.97, place: 0.06 }),
    0.004,
  ),
);
export const TWANG = wave("Surf Twang", 1.6, (random) =>
  mix(1.6, [driven(pluck(130.81, 1.6, random, { bright: 0.9, hold: 0.9975, place: 0.07 }), 2), 0]),
);
export const ACOUSTIC_STRUM = wave("Folk Strum", 1.4, (random) =>
  chord(
    1.4,
    [0, 7, 12, 15, 19, 24],
    (hz) => pluck(hz, 1.4, random, { bright: 0.55, hold: 0.994, place: 0.2 }),
    0.014,
  ),
);
export const HORN_STAB = wave("Horn Section Stab", 0.42, (random) =>
  chord(0.42, [0, 7, 12, 16, 19, 24, 28], (hz) =>
    horn(0.42, hz * random(0.997, 1.003), random, { blare: 6, swell: 0.02 }),
  ),
);
export const HORN_FALL = wave("Horn Section Fall", 0.9, (random) =>
  chord(0.9, [12, 16, 19, 24], (hz) =>
    horn(0.9, hz * random(0.996, 1.004), random, { blare: 7, swell: 0.02, fall: 9 }),
  ),
);
export const LOW_BRASS = wave("Low Brass Blast", 1.6, (random) =>
  driven(
    chord(1.6, [-12, -12, -5, 0, 0.1, 7], (hz) =>
      horn(1.6, hz * random(0.995, 1.005), random, { blare: 9, swell: 0.07 }),
    ),
    1.8,
  ),
);
export const RAVE_PIANO = wave("Rave Piano Chord", 0.8, (random) =>
  chord(0.8, [0, 7, 12, 15, 19, 24], (hz) =>
    pluck(hz, 0.8, random, { bright: 0.45, hold: 0.993, place: 0.125 }),
  ),
);
export const RAVE_STAB = wave("Rave Stab", 0.5, (random) =>
  driven(
    chord(0.5, [0, 3, 7, 10, 14], (hz) => {
      let turn = random();

      return fill(0.5, (t) => {
        turn = (turn + hz / RATE) % 1;

        return (turn * 2 - 1) * exp(-t / 0.16);
      });
    }),
    1.6,
  ),
);
export const CHOIR_STAB = wave("Choir Stab", 0.9, (random) =>
  chord(
    0.9,
    [0, 7, 12, 15, 19].flatMap((n) => [n, n + 0.12]),
    (hz) => {
      let turn = random();
      const wide = random(4.6, 6);

      return fill(0.9, (t) => {
        turn += (hz * (1 + 0.006 * sin(t * wide * 2 * PI))) / RATE;

        let sum = 0;

        for (let n = 1; n * hz < 5000; n++) {
          const own = n * hz;

          sum +=
            sin(2 * PI * turn * n) *
            (near(own, 750, 0.35) + 0.6 * near(own, 1150, 0.25) + 0.25 * near(own, 2800, 0.2));
        }

        return sum * min(1, t * 30) * min(1, (0.9 - t) * 5);
      });
    },
  ),
);
export const RAIN = wave(
  "Rain",
  2,
  (random) => {
    const out = noise(2, random, 5000, 8000).map((v) => v * 0.22);

    for (let i = 0; i < 170; i++)
      add(
        out,
        burst(0.02, random, random(1200, 7000), 1500, 0.003),
        random(0, 1.95),
        random(0.1, 0.9) ** 2,
      );

    return out;
  },
  true,
);
export const WIND = wave(
  "Wind",
  4,
  (random) =>
    noise(
      4,
      random,
      [
        [0, 380],
        [0.8, 620],
        [1.7, 430],
        [2.5, 880],
        [3.2, 520],
        [4, 380],
      ],
      130,
    ),
  true,
);
export const THUNDER = wave("Thunder", 3, (random) => {
  const out = silence(3);

  for (let i = 0; i < 16; i++)
    add(
      out,
      burst(0.8, random, random(50, 260), 220, random(0.06, 0.25)),
      random(0, 1) ** 1.6 * 2,
      random(0.2, 1),
    );

  return mix(3, [out, 0], [burst(0.2, random, 2400, 4000, 0.03), 0, 0.5]);
});
export const GEIGER = wave(
  "Geiger Counter",
  1.6,
  (random) => {
    const out = silence(1.6);

    for (let i = 0; i < 26; i++)
      add(out, ring("2350:99:1 3900:60:1", random), random(0, 1.55), random(0.5, 1));

    return out;
  },
  true,
);
export const DIAL_UP = wave(
  "Modem",
  2.6,
  (random) => {
    let turn = 0;
    let other = 0;
    let bit = 0;

    return fill(2.6, (t, i) => {
      if (i % 140 === 0) bit = random() > 0.5 ? 1 : 0;

      const hz = t < 0.5 ? 2100 : t < 1.1 ? 1300 + 850 * bit : t < 1.4 ? 980 : 1650 + 520 * bit;

      turn += hz / RATE;
      other += (t < 1.1 ? 440 : 2750 - 700 * bit) / RATE;

      return sin(2 * PI * turn) + 0.6 * sin(2 * PI * other) + (t > 1.7 ? random(-0.9, 0.9) : 0);
    });
  },
  true,
);
export const RADIO_DIAL = wave(
  "Radio Dial",
  2.4,
  (random) => {
    let turn = 0;
    const air = noise(2.4, random, 1800, 2600);

    return fill(2.4, (t, i) => {
      const off = abs(((t * 1.25) % 1) - 0.5);

      turn += (300 + 5200 * off) / RATE;

      return (
        (air[i] ?? 0) * (0.3 + 0.7 * min(1, off * 4)) +
        0.5 * sin(2 * PI * turn) * exp(-off * 5) +
        0.35 * sin(2 * PI * 330 * t) * sin(2 * PI * 3 * t) * max(0, 1 - off * 8)
      );
    });
  },
  true,
);
export const HEARTBEAT = wave(
  "Heartbeat",
  0.9,
  (random) => {
    const beat = mix(
      0.25,
      [
        drum(
          0.25,
          [
            [0, 75],
            [0.05, 52],
            [0.25, 44],
          ],
          0.06,
          [[2.1, 0.4, 0.03]],
        ),
        0,
      ],
      [burst(0.1, random, 160, 160, 0.02), 0, 0.4],
    );

    return mix(0.9, [beat, 0], [beat, 0.27, 0.7, 1.15]);
  },
  true,
);
export const WOLF = wave("Wolf Howl", 2.4, (random) => {
  let turn = 0;
  const air = noise(2.4, random, 900, 700);
  const pitch: [number, number][] = [
    [0, 290],
    [0.35, 520],
    [0.6, 610],
    [1.5, 590],
    [2, 480],
    [2.4, 330],
  ];

  return fill(2.4, (t, i) => {
    turn += (lineAt(pitch, t) * (1 + 0.008 * sin(t * 31))) / RATE;

    const level = lineAt(
      [
        [0, 0],
        [0.3, 0.7],
        [0.9, 1],
        [1.7, 0.8],
        [2.4, 0],
      ],
      t,
    );

    return (
      (sin(2 * PI * turn) +
        0.45 * sin(4 * PI * turn) +
        0.3 * sin(6 * PI * turn) +
        0.12 * (air[i] ?? 0)) *
      level
    );
  });
});
export const CROW = wave("Crow Caw", 0.95, (random) => {
  const caw = (length: number) => {
    let turn = 0;
    const throat = noise(length, random, 1500, 700);

    return fill(length, (t, i) => {
      const x = t / length;

      turn += (560 + 160 * sin(PI * x) + random(-60, 60)) / RATE;

      const buzz = (turn % 1) * 2 - 1;

      return (
        (buzz * (0.4 + abs(throat[i] ?? 0)) + (throat[i] ?? 0)) * sin(PI * min(1, x * 1.02)) ** 0.5
      );
    });
  };

  return mix(0.95, [caw(0.34), 0], [caw(0.4), 0.5, 0.9]);
});
export const STEAM = wave("Steam Valve", 1.1, (random) =>
  shaped(
    noise(
      1.1,
      random,
      [
        [0, 5200],
        [0.9, 3000],
        [1.1, 1500],
      ],
      4200,
    ),
    [
      [0, 1],
      [0.05, 0.75],
      [0.8, 0.5],
      [1.1, 0],
    ],
  ),
);
export const SERVO = wave("Servo", 0.9, (random) => {
  let turn = 0;

  return fill(0.9, (t) => {
    const speed = lineAt(
      [
        [0, 0],
        [0.08, 1],
        [0.35, 1.05],
        [0.4, 0.2],
        [0.45, 0.8],
        [0.75, 0.85],
        [0.85, 0],
      ],
      t,
    );

    turn += (130 + 420 * speed) / RATE;

    return (
      ((turn % 1) * 2 - 1 + 0.7 * sin(2 * PI * turn * 7) + random(-0.2, 0.2)) * min(1, speed * 3)
    );
  });
});
export const POWER_DRILL = wave(
  "Power Drill",
  1.2,
  (random) => {
    let turn = 0;

    return fill(1.2, (t) => {
      turn += (205 + 9 * sin(2 * PI * 2.5 * t)) / RATE;

      const x = turn % 1;

      return (
        (x < 0.3 ? 1 : -0.4) * (0.6 + 0.4 * sin(2 * PI * turn * 0.5)) +
        0.5 * sin(2 * PI * turn * 13.3) +
        random(-0.3, 0.3)
      );
    });
  },
  true,
);
export const PRESS = wave("Metal Press", 1, (random) =>
  mix(
    1,
    [
      drum(
        0.5,
        [
          [0, 95],
          [0.1, 48],
          [0.5, 40],
        ],
        0.14,
      ),
      0.1,
      1.2,
    ],
    [
      ring("187:80:40 331:99:45 512:70:40 803:60:35 1290:55:30 2110:45:25 3340:30:15", random),
      0.1,
      0.8,
    ],
    [
      shaped(noise(0.5, random, 5000, 4000), [
        [0, 0],
        [0.05, 0.35],
        [0.45, 0],
      ]),
      0.45,
    ],
    [burst(0.1, random, 1800, 2000, 0.01), 0, 0.4],
  ),
);
export const TYPEWRITER = wave("Typewriter", 0.16, (random) =>
  mix(
    0.16,
    [ring("1450:80:3 2830:99:4 4700:60:3", random), 0],
    [burst(0.05, random, 2500, 3500, 0.006), 0.01, 0.9],
    [burst(0.04, random, 900, 900, 0.008), 0.055, 0.5],
  ),
);
export const CAMERA = wave("Camera Shutter", 0.32, (random) =>
  mix(
    0.32,
    [burst(0.04, random, 3400, 4000, 0.004), 0],
    [burst(0.12, random, 5200, 3000, 0.03), 0.02, 0.35],
    [burst(0.05, random, 2300, 2800, 0.006), 0.13, 0.9],
  ),
);
export const ENGINE_REV = wave("Engine Rev", 2.2, (random) => {
  let turn = 0;
  let own = 1;

  return driven(
    fill(2.2, (t) => {
      const before = turn;

      turn +=
        lineAt(
          [
            [0, 26],
            [0.5, 92],
            [0.7, 60],
            [1.4, 150],
            [2.2, 34],
          ],
          t,
        ) / RATE;
      if (Math.floor(turn) !== Math.floor(before)) own = random(0.6, 1);

      const x = turn % 1;

      return own * (exp(-x * 7) * sin(2 * PI * x * 5) + 0.4 * exp(-x * 4) * random(-1, 1));
    }),
    2,
  );
});
export const SONAR = wave("Sonar Ping", 2, (random) =>
  mix(
    2,
    ...[0, 0.33, 0.66, 0.99].map((at, i): [ReturnType<typeof ring>, number, number] => [
      ring("1180:99:60 1187:60:75", random),
      at,
      0.4 ** i,
    ]),
  ),
);
export const TURNSTILE = wave("Turnstile", 0.7, (random) =>
  normalize(
    chatter(ring("620:60:6 1480:99:5 2980:70:4 5100:40:3", random), random, {
      count: 9,
      gap: 0.06,
      speedUp: 1.08,
      fade: 0.93,
    }),
  ),
);
