import { SOURCES } from "#synth/patch.ts";

import { type Effect, GLIDE, type Modulations } from "./moving.ts";
import { POLY, STACCATO, TIGHT } from "./phat.ts";
import {
  bars,
  keys,
  type Recipe,
  riff,
  SINE,
  stepsOf,
  TO_DIRECT,
  TO_FILTER,
  TO_MAIN,
  type Values,
} from "./recipe.ts";
import { line } from "./speech.ts";
import { play, type Take } from "./takes.ts";
import { SEMITONE } from "./vocals.ts";

import type { Wave } from "./waves.ts";
import type { Curve } from "#synth/curve.ts";

const { env, fixed, lfo, macro, modWheel, velocity } = SOURCES;

type Settings = Recipe["settings"];

interface Table {
  kind: "table";
  wave: Wave;
  time: number;
  isLoop: boolean;
  volume: number;
  octave: number;
  more: Values;
}

interface Plain {
  kind: "plain";
  shape: number;
  volume: number;
  octave: number;
  more: Values;
  warp?: [name: string, amount: number];
}

interface Shot {
  kind: "shot";
  take: Take;
}

type Part = Table | Plain | Shot;

export const tab = (
  wave: Wave,
  time: number,
  volume = 0.8,
  octave = -1,
  more: Values = {},
): Table => ({ kind: "table", wave, time, isLoop: false, volume, octave, more });
export const cycle = (...part: Parameters<typeof tab>): Table => ({
  ...tab(...part),
  isLoop: true,
});
export const osc = (
  shape: number,
  volume = 0.7,
  octave = -1,
  more: Values = {},
  warp?: Plain["warp"],
): Plain => ({ kind: "plain", shape, volume, octave, more, ...(warp ? { warp } : {}) });
export const shot = (wave: Wave, volume = 0.8, more: Omit<Take, "wave" | "volume"> = {}): Shot => ({
  kind: "shot",
  take: { wave, volume, ...more },
});
export const hit = (wave: Wave, volume = 0.8, pitch = 0): Shot =>
  shot(wave, volume, { pitch, follow: 0.35, settings: { kParamPitchBendTrack: true } });
export const uni = (count: number, detune: number, stereo = 80): Values => ({
  kParamUnison: count,
  kParamDetune: detune,
  kParamUnisonStereo: stereo,
});

export interface Design {
  parts: Part[];
  filter?: [type: string, cutoff: number, resonance?: number, drive?: number];
  opens?: [amount: number, seconds: number];
  shape?: [attack: number, decay: number, sustain: number, release: number];
  fx?: Effect[];
  sub?: number;
  subOctave?: number;
  hiss?: [amount: number, type?: string, isHeld?: boolean];
  play?: "poly" | "mono" | "glide";
  glide?: number;
  wobble?: [rate: number, amount: number, curve?: Curve];
  gate?: [rate: number, curve: Curve];
  falls?: [semitones: number, seconds: number];
  shakes?: [hz: number, cents: number];
  riffs?: string[];
  chords?: string[];
  step?: number;
  hold?: number;
  set?: Settings;
  curves?: Record<number, Curve>;
  moves?: Modulations;
  macros?: string[];
}

const boost = (volume: number) => Math.min(1, Math.max(1, volume) ** 1.5 / 2);

const UP_DOWN = line([0, 0], [0.5, 1], [1, 0]);

export const kind =
  (genre: string, bpm = 120) =>
  (name: string, tags: string[], volume: number, design: Design): Recipe => {
    const {
      parts,
      filter,
      opens,
      shape: [attack, decay, sustain, release] = [0.001, 1, 1, 0.08],
      fx = [],
      sub = 0,
      subOctave = -1,
      hiss,
      play: way = "poly",
      glide = 0.06,
      wobble,
      gate,
      falls,
      shakes,
      riffs = [],
      chords = [],
      step = 1 / 16,
      hold = 80,
      set = {},
      curves = {},
      moves = [],
      macros = [],
    } = design;
    const shots = parts.filter((part) => part.kind === "shot").map(({ take }) => take);
    const others = parts.filter((part) => part.kind !== "shot");
    const route = filter ? TO_FILTER : TO_MAIN;
    const played = play(...shots.map((take) => ({ route, ...take })));
    const settings: Settings = { ...played.settings };
    const shapes: Record<number, Curve> = { ...played.curves };
    const waves = { ...played.waves };
    const all: Modulations = [...played.modulations];
    const put = (target: string, values: Values) => {
      settings[target] = { ...settings[target], ...values };
    };
    const effects: Effect[] = [
      ...fx,
      ["FXEQ", { kParamFreq1: 110, kParamFreq2: 3200, kParamLevelOut: boost(volume) }],
      [
        "FXReverb",
        {
          kParamType: "kHall",
          kParamSize: 40,
          kParamWet: 0,
          kParamLevelOut: boost(volume / 4 ** (1 / 3)),
        },
      ],
      TIGHT,
    ];
    const tone = `FXEQ ${fx.length}`;
    const last = `FXUtils ${fx.length + 2}`;

    others.forEach((part, index) => {
      const id = shots.length + index;

      put(`Oscillator ${id}`, {
        kParamEnable: true,
        kParamVolume: part.volume,
        kParamOctave: part.octave,
        ...part.more,
      });
      put(`RoutingSlot ${id}`, { kParamRoutingDest: route });

      if (part.kind === "plain") {
        put(`WTOsc ${id}`, {
          kParamTablePos: part.shape,
          ...(part.shape === SINE ? { kParamRandomPhase: 0 } : {}),
          ...(part.warp ? { kParamWarpMenu: part.warp[0], kParamWarp: part.warp[1] } : {}),
        });

        return;
      }

      waves[id] = part.wave;
      shapes[id] = part.isLoop ? UP_DOWN : line([0, 0], [1, 1]);
      put(`WTOsc ${id}`, { kParamTablePos: 1, kParamRandomPhase: 0 });
      put(`LFO ${id}`, {
        kParamBeatSync: false,
        kParamRate: 1 / part.time,
        kParamMode: part.isLoop ? "Free" : "Envelope",
      });
      all.push([lfo + id, `WTOsc ${id}`, "kParamTablePos", 100]);
    });

    put("Global", {
      kParamMasterVolume: Math.min(1, volume),
      ...(riffs.length > 0 || way === "mono"
        ? STACCATO
        : way === "glide"
          ? { ...GLIDE, kParamPortamentoTime: glide }
          : POLY),
    });
    put("Env 0", {
      kParamAttack: attack,
      kParamDecay: decay,
      kParamSustain: sustain,
      kParamRelease: release,
    });

    if (filter) {
      const [type, cutoff, resonance = 10, drive = 15] = filter;

      put("VoiceFilter 0", {
        kParamEnable: true,
        kParamType: type,
        kParamFreq: cutoff,
        kParamReso: resonance,
        kParamDrive: drive,
      });
      all.push(
        [macro, "VoiceFilter 0", "kParamFreq", 30],
        [modWheel, "VoiceFilter 0", "kParamFreq", 25],
        [velocity, "VoiceFilter 0", "kParamFreq", 8],
      );
    } else
      all.push(
        [macro, tone, "kParamGain2", 25],
        [modWheel, tone, "kParamGain2", 20],
        [velocity, tone, "kParamGain2", 6],
      );

    all.push([macro + 1, `FXReverb ${fx.length + 1}`, "kParamWet", 45]);

    if (opens) {
      put("Env 1", { kParamAttack: 0.001, kParamDecay: opens[1], kParamSustain: 0 });
      all.push([env + 1, "VoiceFilter 0", "kParamFreq", opens[0]]);
    }

    if (sub > 0) {
      put("Oscillator 4", { kParamEnable: true, kParamVolume: sub, kParamOctave: subOctave });
      put("RoutingSlot 4", { kParamRoutingDest: TO_DIRECT });
    }

    if (hiss) {
      const [amount, type = "White", isHeld = false] = hiss;

      put("Oscillator 3", { kParamEnable: true, kParamVolume: 0 });
      put("NoiseOsc 3", { kParamNoiseType: type });
      put("RoutingSlot 3", { kParamRoutingDest: route });
      put("Env 3", { kParamAttack: 0, kParamDecay: 0.05, kParamSustain: 0 });
      all.push([isHeld ? env : env + 3, "Oscillator 3", "kParamVolume", amount]);
    }

    if (falls) {
      put("Env 2", { kParamAttack: 0, kParamDecay: falls[1], kParamSustain: 0 });
      others.forEach((_, index) =>
        all.push([
          env + 2,
          `Oscillator ${shots.length + index}`,
          "kParamCoarsePit",
          falls[0] * SEMITONE,
        ]),
      );
    }

    if (shakes) {
      put("LFO 4", { kParamBeatSync: false, kParamRate: shakes[0], kParamRise: 0.3 });
      others.forEach((_, index) =>
        all.push([lfo + 4, `Oscillator ${shots.length + index}`, "kParamFine", shakes[1] / 2]),
      );
    }

    if (wobble) {
      const [rate, amount, curve] = wobble;

      put("LFO 5", { kParamRate: bars(rate), kParamSmooth: 4 });
      if (curve) shapes[5] = curve;
      all.push([lfo + 5, "VoiceFilter 0", "kParamFreq", amount]);
    }

    if (gate) {
      put("LFO 6", { kParamRate: bars(gate[0]) });
      shapes[6] = gate[1];
      all.push([fixed, last, "kParamLevelOut", -50], [lfo + 6, last, "kParamLevelOut", 50]);
    }

    const [pattern, ...variations] = [...riffs.map(riff), ...chords.map(keys)];

    if (pattern) put("ArpClip 0", { kParamRate: stepsOf(step), kParamGate: hold });
    for (const [target, values] of Object.entries(set)) put(target, values);

    return {
      name,
      tags: [
        genre,
        ...(riffs.length > 0 ? ["Arp", "Hold one key"] : []),
        ...(chords.length > 0 ? ["Arp", "Hold a chord"] : []),
        ...tags,
        ...(pattern || gate || wobble ? [`${bpm} BPM`] : []),
      ],
      macros: [filter ? "Open" : "Bright", "Room", ...macros],
      settings,
      waves,
      effects,
      curves: { ...shapes, ...curves },
      modulations: [...all, ...moves],
      ...(pattern ? { pattern, variations } : {}),
    };
  };
