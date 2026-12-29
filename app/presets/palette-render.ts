import {
  add,
  lineAt,
  normalize,
  type Random,
  RATE,
  Resonator,
  silence,
  type Sound,
} from "./foley-render.ts";

type Points = [time: number, height: number][];

export const fill = (seconds: number, height: (time: number, index: number) => number): Sound => {
  const out = silence(seconds);

  for (let i = 0; i < out.length; i++) out[i] = height(i / RATE, i);

  return out;
};

export const shaped = (sound: Sound, points: Points): Sound =>
  sound.map((value, i) => value * lineAt(points, i / RATE));

export const driven = (sound: Sound, drive: number): Sound =>
  normalize(sound).map((value) => Math.tanh(value * drive));

export function noise(
  seconds: number,
  random: Random,
  hz: Points | number,
  width: Points | number,
): Sound {
  const band = new Resonator();
  const other = new Resonator();
  const at = (points: Points | number, time: number) =>
    typeof points === "number" ? points : lineAt(points, time);

  return normalize(
    fill(seconds, (time, i) => {
      if (i % 64 === 0) {
        band.tune(at(hz, time), at(width, time));
        other.tune(at(hz, time) * 1.07, at(width, time));
      }

      return other.process(band.process(random(-1, 1)));
    }),
  );
}

export const burst = (
  seconds: number,
  random: Random,
  hz: number,
  width: number,
  decay: number,
): Sound =>
  noise(seconds, random, hz, width).map(
    (value, i) => value * Math.exp(-i / RATE / decay) * Math.min(1, i / 20),
  );

export function drum(
  seconds: number,
  pitch: Points,
  decay: number,
  overtones: [ratio: number, level: number, decay: number][] = [],
): Sound {
  let turn = 0;

  return fill(seconds, (time) => {
    turn += lineAt(pitch, time) / RATE;

    const own = 2 * Math.PI * turn;
    let sum = Math.sin(own) * Math.exp(-time / decay);

    for (const [ratio, level, fade] of overtones)
      sum += Math.sin(own * ratio) * level * Math.exp(-time / fade);

    return sum * Math.min(1, time * 900);
  });
}

export function pluck(
  hz: number,
  seconds: number,
  random: Random,
  { bright = 0.6, hold = 0.996, place = 0.18 } = {},
): Sound {
  const period = RATE / hz;
  const length = Math.floor(period - 0.5);
  const rest = period - 0.5 - length;
  const line = new Float32Array(length + 1);
  let soft = 0;

  for (let i = 0; i < length; i++) {
    soft += (random(-1, 1) - soft) * bright;
    line[i] = soft;
  }

  const start = line.slice();
  const back = Math.floor(length * place);

  for (let i = 0; i < length; i++) line[i] = start[i]! - start[(i + back) % length]!;

  let last = 0;
  let before = 0;
  let all = 0;

  return normalize(
    fill(seconds, (_, i) => {
      const at = i % length;
      const value = line[at]!;
      const mean = (value + last) * 0.5 * hold;

      last = value;
      all = rest * mean + before - rest * all;
      before = mean;
      line[at] = all;

      return value;
    }),
  );
}

export const chord = (
  seconds: number,
  notes: number[],
  voice: (hz: number, id: number) => Sound,
  strum = 0,
): Sound => {
  const out = silence(seconds);

  notes.forEach((note, id) => add(out, voice(130.81 * 2 ** (note / 12), id), id * strum));

  return normalize(out);
};

export const amp = (sound: Sound, drive: number, random: Random): Sound => {
  const box = [
    [110, 90, 0.8],
    [420, 500, 0.7],
    [2300, 1800, 1],
    [3400, 1600, 0.5],
  ].map(([hz = 0, width = 0, level = 0]) => {
    const resonator = new Resonator();

    resonator.tune(hz, width);

    return { resonator, level };
  });
  let low = 0;

  return normalize(
    driven(sound, drive).map((value) => {
      const input = value + random(-0.004, 0.004);
      let sum = 0;

      for (const { resonator, level } of box) sum += resonator.process(input) * level;
      low += (sum - low) * 0.55;

      return low;
    }),
  );
};

export function horn(
  seconds: number,
  hz: number,
  random: Random,
  { blare = 1, swell = 0.03, fall = 0 } = {},
): Sound {
  let turn = random();
  const late = random(0, 0.01);
  const count = Math.min(24, Math.floor(9000 / hz));

  return fill(seconds, (time) => {
    const own = Math.max(0, time - late);
    const push = 1 - Math.exp(-own / swell);
    const left = Math.min(1, (seconds - time) * 12);
    const drop = fall === 0 ? 0 : (-fall * Math.max(0, time - seconds * 0.6)) / (seconds * 0.4);

    turn += (hz * 2 ** ((drop - 0.8 * Math.exp(-own / 0.015)) / 12)) / RATE;

    let sum = 0;

    for (let n = 1; n <= count; n++)
      sum += Math.sin(2 * Math.PI * turn * n) * Math.exp((-n * 0.42) / (blare * push + 0.12));

    return sum * push * left;
  });
}
