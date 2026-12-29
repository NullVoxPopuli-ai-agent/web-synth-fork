import { SOURCES } from "#synth/patch.ts";

import { type Effect, type Modulations, room } from "./moving.ts";
import { type Phat, phat, POLY, PUNCH, punch, STACCATO } from "./phat.ts";
import { bars, keys, type Recipe, riff, SINE, stepsOf, TO_FILTER, type Values } from "./recipe.ts";
import { line } from "./speech.ts";
import { type Scene, scene, type Take } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";

import type { Curve } from "#synth/curve.ts";

const { env, fixed, lfo, macro } = SOURCES;

type Settings = Recipe["settings"];

export interface Style extends Omit<Phat, "pattern" | "variations"> {
  isPoly?: boolean;
  tune?: number[];
  warps?: [name: string, amount: number][];
  drop?: number;
  wobble?: { rate: number; curve?: Curve; amount: number; isFree?: boolean };
  gate?: { curve: Curve; rate?: number };
  kick?: { fall?: number; seconds?: number; duck?: boolean };
  noise?: { amount: number; type?: string; isHeld?: boolean };
  riffs?: string[];
  chords?: string[];
  step?: number;
  hold?: number;
}

export const join = (...parts: Settings[]): Settings => {
  const all: Settings = {};

  for (const part of parts)
    for (const [target, values] of Object.entries(part))
      all[target] = { ...all[target], ...values };

  return all;
};

const each = (target: string, list: Values[]): Settings =>
  Object.fromEntries(list.map((values, id) => [`${target} ${id}`, values]));

export const style =
  (genre: string, bpm: number) =>
  (name: string, tags: string[], volume: number, options: Style): Recipe => {
    const {
      isPoly = false,
      tune = [],
      warps = [],
      drop,
      wobble,
      gate,
      kick,
      noise,
      voices,
      riffs = [],
      chords = [],
      step = 1 / 16,
      hold = 80,
      settings = {},
      modulations = [],
      curves = {},
      ...rest
    } = options;
    const [pattern, ...variations] = [...riffs.map(riff), ...chords.map(keys)];
    const isTimed = pattern !== undefined || gate !== undefined || wobble?.isFree === false;
    const moves: Modulations = [];
    const shapes: Record<number, Curve> = { ...curves };

    if (wobble?.curve) shapes[0] = wobble.curve;
    if (gate) shapes[5] = gate.curve;

    if (drop) moves.push(...punch(drop, voices.length));
    if (wobble) moves.push([lfo, "VoiceFilter 0", "kParamFreq", wobble.amount]);
    if (noise)
      moves.push([noise.isHeld ? env : env + 1, "Oscillator 3", "kParamVolume", noise.amount]);
    if (kick)
      moves.push([env + 3, "Oscillator 4", "kParamCoarsePit", (kick.fall ?? 36) * SEMITONE]);

    if (kick?.duck) {
      shapes[6] = line([0, 0], [0.13, 0.03], [0.26, 1], [1, 0.85]);
      voices.forEach(([, volume], id) => {
        moves.push([lfo + 6, `Oscillator ${id}`, "kParamVolume", 100 * volume]);
      });
    }

    if (gate) {
      const last = `FXUtils ${rest.effects.length}`;

      moves.push([fixed, last, "kParamLevelOut", -50], [lfo + 5, last, "kParamLevelOut", 50]);
    }

    const recipe = phat(name, tags, volume, {
      ...(isPoly || chords.length > 0 ? { global: POLY } : {}),
      ...(riffs.length > 0 ? { global: STACCATO } : {}),
      ...rest,
      voices: kick?.duck ? voices.map(([shape, , ...others]) => [shape, 0, ...others]) : voices,
      settings: join(
        each(
          "Oscillator",
          tune.map((semitones) => ({ kParamCoarsePit: semitones })),
        ),
        each(
          "WTOsc",
          warps.map(([menu, amount]) => ({ kParamWarpMenu: menu, kParamWarp: amount })),
        ),
        each(
          "WTOsc",
          voices.map(([shape, , , count = 1]): Values =>
            shape === SINE || (drop && count === 1) ? { kParamRandomPhase: 0 } : {},
          ),
        ),
        drop ? PUNCH : {},
        wobble
          ? {
              "LFO 0": wobble.isFree
                ? { kParamBeatSync: false, kParamRate: wobble.rate, kParamMode: "Free" }
                : { kParamRate: bars(wobble.rate), kParamSmooth: 5 },
            }
          : {},
        noise
          ? {
              "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
              "NoiseOsc 3": { kParamNoiseType: noise.type ?? "White" },
              "RoutingSlot 3": { kParamRoutingDest: TO_FILTER },
            }
          : {},
        kick
          ? { "Env 3": { kParamAttack: 0, kParamDecay: kick.seconds ?? 0.045, kParamSustain: 0 } }
          : {},
        kick?.duck
          ? { "LFO 6": { kParamBeatSync: false, kParamRate: 2.4, kParamMode: "Envelope" } }
          : {},
        gate ? { "LFO 5": { kParamRate: bars(gate.rate ?? 1) } } : {},
        pattern ? { "ArpClip 0": { kParamRate: stepsOf(step), kParamGate: hold } } : {},
        settings,
      ),
      curves: shapes,
      modulations: [...moves, ...modulations],
      ...(pattern ? { pattern, variations } : {}),
    });

    return {
      ...recipe,
      tags: [
        genre,
        ...(riffs.length > 0 ? ["Arp", "Hold one key"] : []),
        ...(chords.length > 0 ? ["Arp", "Hold a chord"] : []),
        ...tags,
        ...(isTimed ? [`${bpm} BPM`] : []),
      ],
    };
  };

type More = Partial<Omit<Scene, "name" | "tags" | "volume" | "takes" | "effects">>;

export const scenes =
  (genre: string, sizeName: string, size: number) =>
  (
    name: string,
    tags: string[],
    volume: number,
    takes: Take[],
    effects: Effect[] = [],
    { modulations = [], ...more }: More = {},
  ): Recipe =>
    scene({
      name,
      tags: [genre, ...tags],
      volume,
      global: { kParamMonoToggle: true },
      release: 0.12,
      size,
      takes,
      effects: [...effects, room(0, 45)],
      macros: [sizeName, "Hall"],
      ...more,
      modulations: [[macro + 1, `FXReverb ${effects.length}`, "kParamWet", 45], ...modulations],
    });

export const layer = (
  id: number,
  shape: number,
  volume: number,
  octave: number,
  more: Values = {},
): Recipe["settings"] => ({
  [`Oscillator ${id}`]: {
    kParamEnable: true,
    kParamVolume: volume,
    kParamOctave: octave,
    ...more,
  },
  [`WTOsc ${id}`]: { kParamTablePos: shape },
  [`RoutingSlot ${id}`]: { kParamRoutingDest: TO_FILTER },
});
export const filter = (type: string, cutoff: number, resonance: number, drive = 20) => ({
  "VoiceFilter 0": {
    kParamEnable: true,
    kParamType: type,
    kParamFreq: cutoff,
    kParamReso: resonance,
    kParamDrive: drive,
  },
});
export const arp = (length: number, gate: number) => ({
  "ArpClip 0": { kParamRate: stepsOf(length), kParamGate: gate },
});
