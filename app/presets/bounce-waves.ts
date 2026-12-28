import { FRAME_SIZE } from "#synth/wavetable.ts";

import {
  BALL,
  type BassLine,
  CLEAN,
  COIL,
  CRUNCH,
  DOORSTOP,
  GROWL,
  MATTRESS,
  ROUND,
  SLAP,
  SLIDE,
  SWELL,
  WIRE,
} from "./bounce-profiles.ts";
import { type Kick, kick, phasesOf, rubberBand, slinky, snap } from "./bounce-render.ts";
import { add, chatter, loudest, ring, type Sound } from "./foley-render.ts";
import { mix, newWaves, paint, type Wave, waveOf, WAVES } from "./waves.ts";

const wave = newWaves();

const kickWave = (name: string, shape: Kick) =>
  wave(name, shape.loudness.at(-1)?.[0] ?? 0.3, (random) => kick(shape, random));

// the points are what the recordings do
export const THICK_KICK = kickWave("Thick Kick", {
  pitch: [
    [0, 330],
    [0.008, 213],
    [0.013, 171],
    [0.02, 140],
    [0.03, 101],
    [0.045, 78],
    [0.07, 66],
    [0.1, 59],
    [0.2, 51],
  ],
  loudness: [
    [0, 0.6],
    [0.013, 0.9],
    [0.05, 0.8],
    [0.15, 0.85],
    [0.2, 0.45],
    [0.3, 0.08],
    [0.36, 0],
  ],
  click: 0.35,
});
export const BIG_KICK = kickWave("Big Kick", {
  pitch: [
    [0, 260],
    [0.008, 188],
    [0.013, 137],
    [0.02, 104],
    [0.03, 87],
    [0.045, 75],
    [0.07, 60],
    [0.1, 54],
    [0.2, 47],
  ],
  loudness: [
    [0, 0.8],
    [0.03, 1],
    [0.06, 0.65],
    [0.1, 0.55],
    [0.15, 0.3],
    [0.25, 0.12],
    [0.4, 0],
  ],
  click: 0.5,
  drive: 2.2,
});
export const LONG_KICK = kickWave("Long Kick", {
  pitch: [
    [0, 420],
    [0.008, 240],
    [0.013, 150],
    [0.02, 78],
    [0.03, 62],
    [0.07, 52],
    [0.2, 45],
    [0.6, 42],
  ],
  loudness: [
    [0, 0.6],
    [0.012, 1],
    [0.05, 0.75],
    [0.1, 0.6],
    [0.2, 0.36],
    [0.4, 0.2],
    [0.7, 0.05],
    [0.8, 0],
  ],
  click: 0.25,
  drive: 1.3,
});
export const SMALL_KICK = kickWave("Small Kick", {
  pitch: [
    [0, 420],
    [0.008, 330],
    [0.013, 257],
    [0.02, 194],
    [0.03, 151],
    [0.045, 98],
    [0.07, 68],
    [0.1, 58],
    [0.15, 47],
  ],
  loudness: [
    [0, 0.8],
    [0.045, 1],
    [0.1, 0.8],
    [0.14, 0.4],
    [0.2, 0],
  ],
  click: 0.6,
  drive: 2.4,
});
export const DUSTY_KICK = kickWave("Dusty Kick", {
  pitch: [
    [0, 300],
    [0.008, 274],
    [0.013, 238],
    [0.02, 146],
    [0.045, 119],
    [0.07, 81],
    [0.1, 69],
    [0.15, 58],
    [0.2, 48],
  ],
  loudness: [
    [0, 0.9],
    [0.01, 1],
    [0.03, 0.7],
    [0.1, 0.5],
    [0.2, 0.32],
    [0.3, 0.1],
    [0.4, 0],
  ],
  click: 0.8,
  drive: 4,
  dust: 0.8,
});
export const PSY_KICK = kickWave("Psy Kick", {
  pitch: [
    [0, 4200],
    [0.004, 900],
    [0.01, 320],
    [0.02, 150],
    [0.04, 80],
    [0.08, 54],
    [0.16, 46],
  ],
  loudness: [
    [0, 0.9],
    [0.09, 1],
    [0.13, 0.5],
    [0.19, 0],
  ],
  click: 0.15,
  drive: 1.8,
});

export const RUBBER_BOX = wave("Rubber Band Box", 0.9, (random) =>
  rubberBand({ hz: 130.8, seconds: 0.9 }, random),
);
export const RUBBER_THIN = wave("Thin Rubber Band", 0.6, (random) =>
  rubberBand(
    { hz: 261.6, seconds: 0.6, stretch: 0.2, ring: 0.14, buzz: 0.7, box: [380, 820, 1700, 3100] },
    random,
  ),
);
export const RUBBER_FAT = wave("Fat Rubber Band", 1.2, (random) =>
  rubberBand(
    { hz: 65.4, seconds: 1.2, stretch: 0.3, ring: 0.34, buzz: 0.6, box: [95, 190, 420, 800] },
    random,
  ),
);
export const RUBBER_SNAP = wave("Rubber Band Snap", 0.45, (random) => snap(random));

/** What the time between two swings of a spring is, was measured too */
export const DOORSTOP_SPRING = wave("Doorstop Spring", 1.5, (random) =>
  chatter(ring(DOORSTOP, random, { length: 0.8 }), random, {
    count: 34,
    gap: 0.0172,
    speedUp: 1,
    fade: 0.93,
  }),
);
export const COIL_SPRING = wave("Coil Spring", 1, (random) =>
  chatter(ring(COIL, random, { length: 0.4 }), random, {
    count: 18,
    gap: 0.0218,
    speedUp: 1,
    fade: 0.88,
  }),
);
export const WIRE_SPRING = wave("Wire Spring", 1, (random) =>
  chatter(ring(WIRE, random), random, { count: 26, gap: 0.021, speedUp: 1, fade: 0.84 }),
);
export const MATTRESS_SPRING = wave("Mattress Spring", 1.3, (random) =>
  chatter(ring(MATTRESS, random), random, { count: 9, gap: 0.107, speedUp: 1, fade: 0.76 }),
);
export const BALL_BOUNCE = wave("Bouncing Ball", 2.4, (random) =>
  chatter(ring(BALL, random), random, { count: 22, gap: 0.42, speedUp: 0.82, fade: 0.86 }),
);
export const SLINKY = wave("Slinky", 1.4, (random) => slinky(1.4, random));
export const SPRING_PILE = wave("Pile of Springs", 2, (random) => {
  const hits = [DOORSTOP, COIL, WIRE, MATTRESS, COIL, WIRE].map((modes) =>
    chatter(ring(modes, random, { pitch: random(0.6, 1.5) }), random, {
      count: 14,
      gap: random(0.016, 0.034),
      speedUp: 1,
      fade: 0.88,
    }),
  );
  const out = mix(2);

  for (const hit of hits) add(out, hit, random(0, 0.9), random(0.4, 1));

  return out;
});

/*
 * The other tables have one wave per moment of a sound, but the oscillator plays them at the pitch of
 * the key, so that they work as a bass. An LFO goes through the moments.
 */
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
const MOMENTS = 32;

/** `levels` are the overtones at a time from 0 to 1 */
export function table(name: string, levels: (time: number) => number[], spread?: number): Wave {
  let samples: Sound | undefined;
  const made: Wave = {
    name,
    seconds: 0,
    isLoop: true,
    samples: () => {
      if (samples) return samples;

      const out = new Float32Array(MOMENTS * FRAME_SIZE);

      for (let moment = 0; moment < MOMENTS; moment++) {
        const place = waveOf(out, moment);
        const overtones = levels(moment / (MOMENTS - 1));

        paint(place, overtones, phasesOf(overtones.length, spread));

        const gain = 0.92 / loudest(place);

        place.forEach((value, i) => (place[i] = value * gain));
      }

      samples = out;

      return out;
    },
  };

  WAVES.set(name, made);

  return made;
}

const bass = (name: string, { moments }: BassLine) => {
  const known = moments
    .trim()
    .split(/\s+/)
    .map((moment) => Array.from(moment, (digit) => DIGITS.indexOf(digit) - 63));

  return table(name, (time) => {
    const at = time * (known.length - 1);
    const index = Math.min(known.length - 2, Math.floor(at));
    const before = known[index]!;
    const after = known[index + 1]!;

    return before.map((level, i) => 10 ** ((level + (after[i]! - level) * (at - index)) / 20));
  });
};

export const ROUND_BASS = bass("Round Bass", ROUND);
export const GROWL_BASS = bass("Growl Bass", GROWL);
export const SLIDE_BASS = bass("Slide Bass", SLIDE);
export const CLEAN_BASS = bass("Clean Bass", CLEAN);
export const CRUNCH_BASS = bass("Crunch Bass", CRUNCH);
export const SWELL_BASS = bass("Swell Bass", SWELL);
export const SLAP_BASS = bass("Slap Bass", SLAP);

/**
 * A "boing" is not a note that goes up. All four recordings of one have a steady note at 88 Hz, and
 * what moves is which of its overtones is the loudest, like in a jaw harp. It goes between number 8
 * and number 20, and the table goes from 4 to 24.
 */
export const BOING = table("Boing", (time) => {
  const peak = 4 * 6 ** time;

  return Array.from({ length: 48 }, (_, i) => {
    const away = i + 1 - peak;
    const floor = i < 4 ? -38 + 3 * i : -26 - Math.max(0, away) * 1.2;
    const level = away < 0 ? 4 * away - 1.2 * away ** 2 : -2 * away - 0.4 * away ** 2;

    return 10 ** (Math.max(level, floor) / 20);
  });
});

/** The place in that table where an overtone is the loudest */
export const placeOf = (overtone: number) => Math.log(overtone / 4) / Math.log(6);

/** Under it, the fifth overtone stays as it is. This is what it looks like in the recordings. */
export const BOING_BODY = table("Boing Body", (time) =>
  [-19, -17, -17, -9, 0, -14, -25, -29, -32, -34].map((level) => 10 ** ((level - time * 4) / 20)),
);

/** The same band as above, but as a bass that any key can play */
export const RUBBER_BASS = table(
  "Rubber Bass",
  (time) =>
    Array.from({ length: 60 }, (_, i) => {
      const number = i + 1;
      const pluck = Math.abs(Math.sin(Math.PI * number * 0.23)) / number ** 0.75;

      return (pluck + 0.02 / number) * Math.exp(-time * 0.13 * number ** 1.35);
    }),
  1,
);
