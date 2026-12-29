import { table } from "./bounce-waves.ts";
import { HIGH_SITAR, LOW_SITAR } from "./sitar-profiles.ts";
import { line } from "./speech.ts";

import type { Curve } from "#synth/curve.ts";

const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";

const string = (name: string, moments: string) => {
  const known = moments
    .trim()
    .split(/\s+/)
    .map((moment) =>
      Array.from(moment, (digit) => {
        const level = DIGITS.indexOf(digit);

        return level > 0 ? 10 ** ((level - 63) / 20) : 0;
      }),
    );

  return table(name, (time) => known[Math.round(time * (known.length - 1))] ?? []);
};

export const SITAR_LOW = string("Sitar Low", LOW_SITAR);
export const SITAR_HIGH = string("Sitar High", HIGH_SITAR);

export const SITAR_SECONDS = 2;

/** The moments are close together at the start, where the most happens */
export const SITAR_TIME: Curve = line(
  ...Array.from({ length: 13 }, (_, i): [number, number] => [(i / 12) ** 2, i / 12]),
);
