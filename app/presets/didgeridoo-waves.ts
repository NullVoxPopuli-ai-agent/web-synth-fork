import { FRAME_SIZE } from "#synth/wavetable.ts";

import { burp, normalize, randomFrom, RATE, ring, silence, type Sound } from "./foley-render.ts";
import { mix, newWaves, paint, type Wave, waveOf, WAVES } from "./waves.ts";

const wave = newWaves();

const FRAMES = 64;

export const LOWEST_PEAK = 3.5;
export const PEAK_OCTAVES = 4.5;

const HIGHEST_OVERTONE = 420;

const BORE = [0, -10, -11, -8, -14, -12, -15, -23];

function levelAt(overtone: number, peak: number, uneven: number) {
  const pitch = Math.log2(overtone);
  const from = pitch - Math.log2(peak);
  const bore = (BORE[overtone - 1] ?? -24 - 15 * (pitch - 3) - 5 * Math.max(0, pitch - 5)) + uneven;
  const loud = -7 - 4.5 * Math.max(0, Math.log2(peak / 8));
  const bump = (at: number, level: number, width: number) =>
    level - 26 * (1 - Math.exp(-(((from - at) / width) ** 2)));
  const mouth = Math.max(bump(0, loud, 0.36), bump(1.25, loud - 16, 0.4));
  const closed = -9 * Math.exp(-(((from + 0.5) / 0.2) ** 2)) - 8 * Math.max(0, from - 1.5);

  return 10 ** ((bore + (overtone > 1 ? closed : 0)) / 20) + 10 ** ((mouth + uneven * 0.5) / 20);
}

function tongue(): Sound {
  const random = randomFrom(7);
  const phases = Array.from({ length: HIGHEST_OVERTONE }, () => random(-0.35, 0.35) * Math.PI);
  const uneven = Array.from({ length: HIGHEST_OVERTONE }, (_, i) => (i < 8 ? 0 : random(-4, 4)));
  const out = new Float32Array(FRAMES * FRAME_SIZE);

  for (let frame = 0; frame < FRAMES; frame++) {
    const peak = LOWEST_PEAK * 2 ** ((PEAK_OCTAVES * frame) / (FRAMES - 1));

    paint(
      waveOf(out, frame),
      uneven.map((level, i) => levelAt(i + 1, peak, level + (i < 3 ? 0 : random(-3.5, 3.5)))),
      phases,
    );
  }

  return normalize(out, 0.95);
}

let painted: Sound | undefined;

export const TONGUE: Wave = {
  name: "Didgeridoo Tongue",
  seconds: 0,
  isLoop: true,
  samples: () => (painted ??= tongue()),
};

WAVES.set(TONGUE.name, TONGUE);

export const BARK = wave("Didgeridoo Bark", 0.5, (random) =>
  burp(
    {
      seconds: 0.4,
      gaps: [
        [0, 9],
        [0.3, 5.6],
        [0.7, 6.4],
        [1, 11.5],
      ],
      loudness: [
        [0, 0.1],
        [0.14, 0.9],
        [0.4, 1],
        [0.62, 0.5],
        [1, 0],
      ],
      mouth: [
        [0, [430, 640, 1040, 1900, 3000]],
        [0.35, [500, 710, 1250, 2100, 3200]],
        [1, [420, 600, 950, 1700, 2900]],
      ],
      mess: 0.14,
      air: 0.08,
    },
    random,
  ),
);
export const HOWL = wave("Didgeridoo Howl", 1.3, (random) =>
  burp(
    {
      seconds: 1.15,
      gaps: [
        [0, 7.5],
        [0.25, 2.7],
        [0.6, 2.4],
        [1, 6.5],
      ],
      loudness: [
        [0, 0.1],
        [0.12, 0.7],
        [0.5, 1],
        [0.8, 0.6],
        [1, 0],
      ],
      mouth: [
        [0, [400, 640, 1000, 1900, 3000]],
        [0.4, [560, 980, 1700, 2500, 3400]],
        [1, [420, 620, 950, 1700, 2900]],
      ],
      mess: 0.05,
      air: 0.06,
    },
    random,
  ),
);
export const TAP = wave("Didgeridoo Tap", 0.75, (random) =>
  mix(
    0.75,
    [
      ring(
        "80:11:70 109:45:78 162:40:39 188:45:36 218:88:92 267:99:22 302:13:18 341:59:27 379:59:14 402:54:36 444:23:33 504:30:10 533:8:46 624:15:40 676:10:63 717:22:38 755:10:18 828:10:36 937:10:30 1140:10:52 1600:5:15 2400:4:8",
        random,
      ),
      0,
      1,
    ],
    [ring("900:50:2 1700:60:1.5 2900:70:1.2 4300:40:1", random), 0, 0.16],
  ),
);
export const TOOT = wave("Didgeridoo Toot", 0.6, (random) => {
  const out = silence(0.6);
  const tones = [1, 0.4, 0.09, 0.09, 0.05, 0.23, 0.04, 0.03];
  let turn = 0;

  for (let i = 0; i < out.length; i++) {
    const time = i / RATE;
    const level = Math.min(1, time / 0.03) * Math.exp(-Math.max(0, time - 0.14) / 0.075);

    turn += (166 * (1 - 0.05 * Math.exp(-time / 0.02)) * (1 + 0.004 * random(-1, 1))) / RATE;
    out[i] =
      level *
      (tones.reduce(
        (sum, tone, id) =>
          sum + tone * (id === 1 ? 0.35 : 1) * Math.sin(2 * Math.PI * turn * (id + 1) + id),
        0,
      ) +
        0.05 * random(-1, 1));
  }

  return out;
});
