import {
  add,
  lineAt,
  normalize,
  type Random,
  randomFrom,
  RATE,
  Resonator,
  silence,
  type Sound,
} from "./foley-render.ts";

export interface Kick {
  /** Times are in seconds. The pitch falls in a curve between the points. */
  pitch: [seconds: number, hz: number][];
  loudness: [seconds: number, level: number][];
  /** The beater on the skin, from 0 to 1 */
  click?: number;
  /** More than 1 makes it dirty */
  drive?: number;
  /** Noise that stays for the whole kick */
  dust?: number;
}

/**
 * A kick is one low wave whose pitch falls: in the recordings from about 200 Hz to 50 Hz, and most
 * of that in the first 30 ms. That fall is the punch, and the click before it is what small
 * speakers play.
 */
export function kick(
  { pitch, loudness, click = 0.4, drive = 1.6, dust = 0 }: Kick,
  random: Random,
): Sound {
  const seconds = loudness.at(-1)?.[0] ?? 0.3;
  const out = silence(seconds);
  const logs = pitch.map(([at, hz]): [number, number] => [at, Math.log(hz)]);
  let phase = 0;
  let slow = 0;
  let level = 0;
  let step = 0;

  for (let i = 0; i < out.length; i++) {
    const t = i / RATE;

    if (i % 16 === 0) {
      level = lineAt(loudness, t);
      step = Math.exp(lineAt(logs, t)) / RATE;
    }

    phase += step;

    const noise = random(-1, 1);

    slow += (noise - slow) * 0.3;

    const body = Math.tanh(Math.sin(2 * Math.PI * phase) * drive + 0.12) / Math.tanh(drive);
    const beater =
      click * ((noise - slow) * Math.exp(-t / 0.0022) + slow * 1.5 * Math.exp(-t / 0.009));

    out[i] = body * level + beater + dust * slow * level;
  }

  return out;
}

export interface Band {
  hz: number;
  seconds: number;
  /** How much higher it starts, because a stretched band is a tight one. 0.1 is 10%. */
  stretch?: number;
  /** How fast it is quiet, in seconds */
  ring?: number;
  /** How much it hits the thing that it is on */
  buzz?: number;
  /** The box or the hand that it is on: what rings there, in Hz */
  box?: number[];
}

/**
 * A rubber band. Rubber eats the high overtones much faster than steel does, and it is so soft that
 * plucking makes it longer and tighter. So it starts bright and too high, and is dull and in tune a
 * moment later.
 */
export function rubberBand(
  { hz, seconds, stretch = 0.12, ring = 0.25, buzz = 0.4, box = [210, 430, 910, 1900] }: Band,
  random: Random,
): Sound {
  const string = silence(seconds);
  const place = random(0.18, 0.3);
  const overtones = Array.from({ length: Math.min(60, Math.floor(9000 / hz)) }, (_, i) => ({
    number: i + 1,
    level: Math.sin(Math.PI * (i + 1) * place) / (i + 1) ** 0.8,
    // each overtone is quiet sooner than the one before
    fall: 1 / ring + 0.9 * (i + 1) ** 1.5,
  }));
  let phase = 0;

  for (let i = 0; i < string.length; i++) {
    const t = i / RATE;
    let sum = 0;

    phase += (hz * (1 + stretch * Math.exp((-2.6 * t) / ring))) / RATE;

    for (const { number, level, fall } of overtones) {
      const loud = level * Math.exp(-fall * t);

      if (loud > 0.0004 || loud < -0.0004) sum += loud * Math.sin(2 * Math.PI * number * phase);
    }

    // when it swings far, it slaps the box on one side
    const over = sum - 0.35;

    string[i] = (over > 0 ? sum - over * buzz * 1.4 : sum) * Math.min(1, t / 0.0008);
  }

  const wood = box.map((pitch) => {
    const resonator = new Resonator();

    resonator.tune(pitch, pitch * 0.14);

    return resonator;
  });
  let before = 0;

  return normalize(
    string.map((value) => {
      // what shakes the box is the force on it, which has more highs than the band
      const force = value + (value - before) * 6;
      let sum = value * 0.35;

      before = value;
      for (const resonator of wood) sum += resonator.process(force) * 0.55;

      return sum;
    }),
  );
}

/** The band is let go, flies, and slaps on the skin */
export function snap(random: Random, hz = 180): Sound {
  const out = silence(0.45);

  for (let i = 0; i < 0.03 * RATE; i++) {
    const t = i / RATE;

    out[i]! += random(-1, 1) * Math.exp(-t / 0.0016) + random(-0.4, 0.4) * Math.exp(-t / 0.006);
  }

  add(
    out,
    rubberBand({ hz, seconds: 0.4, stretch: 0.5, ring: 0.09, buzz: 0.8 }, random),
    0.002,
    0.9,
  );

  return normalize(out);
}

/**
 * A knock on one end of a long spring comes out of the other end as a dive, because the high
 * pitches travel faster. Then it goes back and forth, and each dive takes longer.
 */
export function slinky(seconds: number, random: Random): Sound {
  const out = silence(seconds);

  for (let trip = 0; trip < 7; trip++) {
    const delay = 0.012 + trip * 0.1;
    const spread = 0.02 * (2 * trip + 1);
    const start = random(0, 1);
    let phase = start;

    for (let i = 0; i < (seconds - delay) * RATE; i++) {
      const t = i / RATE + 0.0006;
      // a pitch arrives after a time that gets longer with the root of its wavelength
      const hz = Math.min(14_000, 5200 * (spread / (t + spread * 0.25)) ** 1.6);

      if (hz < 90) break;
      phase += hz / RATE;
      out[Math.floor(delay * RATE) + i]! +=
        Math.sin(2 * Math.PI * phase) * 0.7 ** trip * Math.min(1, t / 0.002) * (hz / 5000) ** 0.25;
    }
  }

  return normalize(out);
}

/** Fixed phases, so that all waves of a table fit together */
export function phasesOf(count: number, spread = 0.3) {
  const random = randomFrom(count);

  return Array.from({ length: count }, () => random(-spread, spread) * Math.PI);
}
