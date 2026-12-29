import { FRAME_SIZE } from "#synth/wavetable.ts";

import { add, type Random, RATE, silence, type Sound } from "./foley-render.ts";
import {
  CREAK,
  DEH,
  EXHALE,
  GASP,
  HIGH,
  KA,
  MAN_S,
  NAH,
  NOH,
  OW,
  PUFF,
  RAI,
  SHER,
  SIGH,
  SNAP,
  TEE,
  TICK,
  WHEE,
  YOH,
} from "./shred-words.ts";
import { type Chop, FRAME_SECONDS, say } from "./voice-render.ts";
import { newWaves } from "./waves.ts";

const wave = newWaves();

type Piece = Omit<Chop, "at" | "pitch"> & { to: number; key: number; heart: number };

const FRAME_DIGITS = 36;

const piece = (word: string, key = 0, more: Partial<Piece> = {}): Piece => ({
  word,
  to: (word.length / FRAME_DIGITS - 1) * FRAME_SECONDS,
  key,
  heart: 0,
  melody: 0.45,
  ...more,
});

const PIECES: Record<string, Piece> = {
  ka: piece(KA, 0, { heart: 0.045 }),
  tee: piece(TEE, 0, { heart: 0.06 }),
  nah: piece(NAH, 0, { heart: 0.06 }),
  sher: piece(SHER, 0, { heart: 0.09 }),
  yoh: piece(YOH, 0, { heart: 0.06 }),
  high: piece(HIGH, 12, { heart: 0.05 }),
  ow: piece(OW, 5, { melody: 0.7 }),
  whee: piece(WHEE, 12, { melody: 0.7 }),
  deh: piece(DEH, -12, { heart: 0.03 }),
  rai: piece(RAI, -12, { heart: 0.075, melody: 0.7 }),
  noh: piece(NOH, -12, { heart: 0.075, melody: 0.7 }),
  creak: piece(CREAK, -15, { rough: 0.24, melody: 1 }),
  ess: piece(MAN_S),
  puff: piece(PUFF),
  tick: piece(TICK),
  snap: piece(SNAP),
  gasp: piece(GASP),
  sigh: piece(SIGH),
  exhale: piece(EXHALE),
};

const STEPS = 16;
const LOOP_SECONDS = (41 * FRAME_SIZE) / RATE;
const STEP = LOOP_SECONDS / STEPS;
const GATE = 0.84;
const ROLL_GATE = 0.7;
const TINY = 0.09;
const LEVEL = 0.2;
const TOKEN = /^([a-z]+)(<?)([+-]\d+)?(?:>([+-]?\d+))?(?:\/(\d+))?(?:\^(-?\d+))?(\??)$/;

function readChops(text: string): Chop[] {
  const tokens = text.trim().split(/\s+/);

  return tokens.flatMap((token, start) => {
    if (token === "." || token === "_") return [];

    const [, name = "", back, up = "0", slide, times = "1", climb = "0", quiet] =
      TOKEN.exec(token) ?? [];
    const found = PIECES[name];

    if (!found) throw new Error(`"${token}" is not a chop`);

    const { key, to, heart, ...rest } = found;
    const rested = tokens.slice(start + 1).findIndex((next) => next !== "_");
    const steps = rested === -1 ? tokens.length - start : rested + 1;
    const count = Number(times);
    const every = (steps * STEP) / count;
    const room = every * (count > 1 ? ROLL_GATE : GATE);
    const isSlide = slide !== undefined;
    const first = room < TINY ? heart : 0;
    const lasts = isSlide ? room : Math.min(room, to - first);

    return Array.from({ length: count }, (_, i): Chop => {
      const pitch = key + Number(up) + i * Number(climb);
      const end = isSlide ? to : first + lasts;

      return {
        ...rest,
        from: back ? end : first,
        to: back ? first : end,
        lasts,
        at: start * STEP + i * every,
        pitch: isSlide ? [pitch, key + Number(slide)] : pitch,
        gain: quiet ? 0.45 : 1,
      };
    });
  });
}

function low(chops: Chop[]): Chop[] {
  return chops
    .filter(({ at = 0, word }) => Math.round(at / STEP) % 4 === 0 && word !== PUFF && word !== SNAP)
    .map((chop) => ({
      ...chop,
      pitch:
        typeof chop.pitch === "number"
          ? chop.pitch - 12
          : [chop.pitch![0] - 12, chop.pitch![1] - 12],
      head: (chop.head ?? 1) * 0.86,
      gain: 0.55,
    }));
}

function speakEvenly(chops: Chop[], random: Random) {
  const out = silence(LOOP_SECONDS);

  for (const chop of chops) {
    const sound = say(chop, random);
    const power = sound.reduce((sum, value) => sum + value * value, 0);
    const heard = Math.max(1, (chop.lasts ?? 0) * RATE);

    add(out, sound, chop.at ?? 0, ((chop.gain ?? 1) * LEVEL) / Math.sqrt(power / heard + 1e-9));
  }

  return out.map((value) => Math.tanh(value * 1.5));
}

const looped = (name: string, render: (random: Random) => Sound) =>
  wave(name, LOOP_SECONDS - 0.001, render, true);

function shred(name: string, voices: string, breaths = ".") {
  const chops = readChops(voices);

  return looped(name, (random) =>
    speakEvenly(
      [
        ...chops,
        ...low(chops),
        ...readChops(breaths).map((chop) => ({ ...chop, gain: (chop.gain ?? 1) * 0.34 })),
      ],
      random,
    ),
  );
}

export const PAPER_SHREDDER = shred(
  "Paper Shredder",
  "ka/2 nah . ka/4 tee . yoh/3 yoh<  ka . sher/2 tee/4 nah _ ka/3^2 high/6^1",
  ". . tick/2 . . puff . tick . . tick/3 . . snap . .",
);

export const TWO_IN_A_BLENDER = shred(
  "Two in a Blender",
  "deh ka/2 deh/2 tee rai . nah/3 deh/4 ka noh/2 sher< deh yoh/4 rai/4 ka/6 deh/8^-1",
  "puff . tick . snap . tick/2 . puff . . tick snap . tick/3 .",
);

export const STUCK_IN_THE_DOOR = shred(
  "Stuck in the Door",
  "yoh _ . yoh/2 yoh/2 . yoh/3 yoh/3 yoh/4 yoh/4 yoh/6 yoh/6 yoh/8^1 yoh/8^2 yoh>-24/2 _",
  ". . snap . . . snap . . . snap . . . . .",
);

export const REWIND_REWIND = shred(
  "Rewind Rewind",
  "nah< _ nah whee< _ whee/2 . ka</2 ka/2 rai< _ rai/3 sher</3 sher/4 high< high/6^-2",
  "gasp< _ . . tick . . puff< . . . snap . . tick/4 .",
);

export const LOW_THREAT = shred(
  "Low Threat",
  "noh _ _ creak/2 . deh/2 . creak rai _ _ . noh-5 _ creak/3 creak/6",
  ". . snap . . . tick/3 . . . snap . . . . .",
);

export const ACCORDION_THROAT = shred(
  "Accordion Throat",
  "ow _ _ ow+3 ow+3/2 ow+7/2 ow+7/3 ow+10/3 ow+12/4 ow+12/4 ow+15/6 ow+15/6 ow+19/8 ow+24>-12 _ _",
);

export const CREAKY_GATE = shred(
  "Creaky Gate",
  "creak/3 . creak/2 creak/6 . creak>-30 _ . creak/4^2 . creak< creak/8^-1 creak/2 deh/3 creak/6^3 creak/8^3",
  ". tick . . snap . . tick/2 . snap . . puff . . .",
);

export const OUT_OF_BREATH = shred(
  "Out of Breath",
  "puff . tick puff/2 snap . tick/4 puff . puff/3 gasp< _ snap tick/6 snap/3 snap/6",
  "tick? tick . . . tick/2 . . . . . . . . . .",
);

const VOWELS = ["ka", "nah", "yoh", "tee", "sher", "deh", "rai", "noh", "ow", "whee", "high"];

export const CONFETTI_MOUTH = looped("Confetti Mouth", (random) => {
  const pick = <T>(list: T[]) => list[Math.floor(random(0, list.length))]!;
  const words: string[] = [];

  while (words.length < STEPS) {
    const name = pick(VOWELS);
    const back = random() < 0.2 ? "<" : "";
    const pitch = pick(["+0", "+0", "+3", "+7", "-5", "+12"]);
    const times = pick(["", "/2", "/2", "/3", "/4", "/6", "/8"]);

    words.push(random() < 0.12 ? "." : `${name}${back}${pitch}${times}`);
  }

  const chops = readChops(words.join(" "));

  return speakEvenly([...chops, ...low(chops)], random);
});

const DUST_SECONDS = 2;

export const SYLLABLE_DUST = wave(
  "Syllable Dust",
  DUST_SECONDS,
  (random: Random) => {
    const out = silence(DUST_SECONDS + 0.2);

    for (let i = 0; i < 150; i++) {
      const { word, key, to, rough } = PIECES[VOWELS[Math.floor(random(0, VOWELS.length))]!]!;
      const lasts = random(0.025, 0.09);
      const from = random(0.02, to - 0.05);
      const pitch = key + [-12, 0, 0, 7, 12][Math.floor(random(0, 5))]!;
      const grain = say({ word, from, to: from + lasts, lasts, pitch, rough }, random);

      for (let k = 0; k < grain.length; k++)
        grain[k]! *= Math.sin((Math.PI * k) / grain.length) ** 0.5;
      add(out, grain, random(0, DUST_SECONDS), random(0.3, 1));
    }

    return out;
  },
  true,
);

const single = (name: string, id: string, more: Partial<Chop> = {}, skipped = 0) => {
  const { key, to, heart, ...rest } = PIECES[id]!;
  const from = heart * skipped;

  return wave(name, to - from + 0.01, (random) =>
    say({ ...rest, from, to, pitch: key, melody: 0.12, ...more }, random),
  );
};

export const BITS = {
  ka: single("Bit Ka", "ka", {}, 0.6),
  tee: single("Bit Tee", "tee", {}, 0.7),
  nah: single("Bit Nah", "nah", {}, 0.8),
  sher: single("Bit Sher", "sher", {}, 1),
  yoh: single("Bit Yoh", "yoh", {}, 1),
  ow: single("Bit Ow", "ow", { pitch: 0 }),
  whee: single("Bit Whee", "whee"),
  deh: single("Bit Deh", "deh"),
  rai: single("Bit Rai", "rai", {}, 0.8),
  noh: single("Bit Noh", "noh", {}, 0.6),
  puff: single("Bit Puff", "puff"),
  snap: single("Bit Snap", "snap"),
  gasp: single("Bit Gasp", "gasp"),
};

const HELD_SECONDS = (40 * FRAME_SIZE) / RATE;

const held = (name: string, word: string, moment: number, more: Partial<Chop> = {}) =>
  wave(
    name,
    HELD_SECONDS - 0.001,
    (random) =>
      say({ word, from: moment, to: moment, lasts: HELD_SECONDS, isOpen: true, ...more }, random),
    true,
  );

export const HELD_AH = held("Held Ah", KA, 0.1);
export const HELD_OW = held("Held Ow", OW, 0.045);
export const HELD_MAN = held("Held Man", DEH, 0.12, { pitch: -12, head: 0.94 });
export const HELD_CREAK = held("Held Creak", CREAK, 0.3, { pitch: -12, rough: 0.2 });
