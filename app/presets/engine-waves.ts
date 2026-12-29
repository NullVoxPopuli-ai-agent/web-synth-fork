import { fft } from "#synth/fft.ts";
import { FRAME_SIZE } from "#synth/wavetable.ts";

import {
  ARCADE,
  BLAST,
  CAR_FAST,
  CAR_SLOW,
  CONTROL_ROOM,
  DARK_HALL,
  DRIVE,
  type Engine,
  FAN,
  FIELD,
  LOW_MACHINE,
  PULSE_CORE,
  ROCKET,
  THROB,
  WARP,
} from "./engine-profiles.ts";
import { type Random, RATE, silence, type Sound } from "./foley-render.ts";
import { newWaves } from "./waves.ts";

const wave = newWaves();

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";

/** A loop of 64 waves is 3.1 seconds, and a power of 2, so that one transform makes all of it */
const SIZE = 64 * FRAME_SIZE;
const SECONDS = SIZE / RATE;
const BIN_HZ = 1 / SECONDS;

/** How the ear divides the frequencies */
const toEar = (hz: number) => 21.4 * Math.log10(1 + 0.00437 * hz);
const toHz = (ear: number) => (10 ** (ear / 21.4) - 1) / 0.00437;
const LOW = toEar(30);
const HIGH = toEar(16_000);

/** Lows, mids and highs, which get louder on their own */
const REGIONS: [from: number, to: number][] = [
  [0, 250],
  [250, 1500],
  [1500, RATE / 2],
];

/**
 * An engine that never starts and never ends. All of it is made of waves that fit into the loop a
 * whole number of times, so there is no seam. What makes it rich is that nothing in it is steady:
 * each hum is a few waves next to each other, which drift apart and meet again.
 */
function run({ noise, tones, beats }: Engine, random: Random): Sound {
  const out = silence(SECONDS).subarray(0, SIZE);
  const bands = Array.from(noise, (digit) => 10 ** ((DIGITS.indexOf(digit) - 63) / 20));
  const edges = Array.from({ length: bands.length + 1 }, (_, i) =>
    toHz(LOW + ((HIGH - LOW) * i) / bands.length),
  );
  const hums = tones
    .trim()
    .split(/\s+/)
    .map((word) => word.split(":").map(Number));

  REGIONS.forEach(([from, to], region) => {
    const re = new Float64Array(SIZE);
    const im = new Float64Array(SIZE);
    const put = (bin: number, level: number) => {
      const angle = random(0, 2 * Math.PI);

      re[bin]! += level * SIZE * Math.cos(angle);
      im[bin]! += level * SIZE * Math.sin(angle);
    };

    bands.forEach((level, band) => {
      const first = Math.ceil(edges[band]! / BIN_HZ);
      const last = Math.ceil(edges[band + 1]! / BIN_HZ);

      // the band has this level all together
      for (let bin = first; bin < last; bin++) {
        const hz = bin * BIN_HZ;

        if (hz >= from && hz < to) put(bin, level * Math.SQRT2 * Math.sqrt(1 / (last - first)));
      }
    });

    for (const [hz = 0, level = 0] of hums) {
      if (hz < from || hz >= to) continue;

      const bin = Math.round(hz / BIN_HZ);

      put(bin, (level / 99) * 0.9);
      put(bin + 1, (level / 99) * 0.3);
      put(bin - 1, (level / 99) * 0.3);
    }

    fft(SIZE).inverse(re, im);

    const [rate = 1, depth = 0] = beats[region] ?? [];
    // one beat that can be heard, and two around it that make it uneven
    const beat = [1, 0.62, 1.45].map((speed, i) => ({
      turns: Math.max(1, Math.round(rate * speed * SECONDS)),
      depth: depth * [1, 0.6, 0.5][i]!,
      start: random(0, 2 * Math.PI),
    }));

    for (let i = 0; i < SIZE; i++) {
      let gain = 1;

      for (const { turns, depth: height, start } of beat)
        gain += height * Math.sin((2 * Math.PI * turns * i) / SIZE + start);

      out[i]! += re[i]! * Math.max(0.05, gain);
    }
  });

  return out;
}

const engine = (name: string, profile: Engine) =>
  wave(name, SECONDS - 0.001, (random) => run(profile, random), true);

export const LOW_MACHINE_LOOP = engine("Low Machine", LOW_MACHINE);
export const THROB_LOOP = engine("Throb", THROB);
export const DARK_HALL_LOOP = engine("Dark Hall", DARK_HALL);
export const CONTROL_ROOM_LOOP = engine("Control Room", CONTROL_ROOM);
export const PULSE_CORE_LOOP = engine("Pulse Core", PULSE_CORE);
export const FAN_LOOP = engine("Fan", FAN);
export const ARCADE_LOOP = engine("Arcade Engine", ARCADE);
export const FIELD_LOOP = engine("Magnetic Field", FIELD);
export const CAR_FAST_LOOP = engine("Fast Car", CAR_FAST);
export const CAR_SLOW_LOOP = engine("Slow Car", CAR_SLOW);
export const WARP_LOOP = engine("Warp Field", WARP);
export const DRIVE_LOOP = engine("Drive", DRIVE);
export const BLAST_LOOP = engine("Blast", BLAST);
export const ROCKET_LOOP = engine("Rocket", ROCKET);

/** Blades that go around fast: two rows of them that almost have the same speed, and thin air */
export const TURBINE_LOOP = engine("Turbine", {
  noise: "00000000000000005AFKPUZbceccaYVR",
  tones: `
    612:20 618:14 1224:34 1236:30 1836:18 1854:15 2448:60 2472:52 3060:12 3672:24 3708:22 4896:40
    4944:36 6120:9 7344:14 7416:12 9792:8
  `,
  beats: [
    [1, 0],
    [0.7, 0.3],
    [1.3, 0.3],
  ],
});
