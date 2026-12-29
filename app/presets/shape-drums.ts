import { SOURCES } from "#synth/patch.ts";

import { type Recipe, SINE, SQUARE, TO_FILTER, TO_MAIN, type Values } from "./recipe.ts";
import { line } from "./speech.ts";
import { SEMITONE } from "./vocals.ts";

import type { Effect, Modulations } from "./moving.ts";

const { env, lfo, macro, modWheel, note, velocity } = SOURCES;

interface Squares {
  pitch: number;
  detune: number;
  blend: number;
  bend: number;
  hit: number;
  held: number;
  decay: number;
}

interface Tone {
  pitch: number;
  level: number;
  seconds: number;
  falls?: number;
}

interface Cut {
  cutoff: number;
  resonance: number;
  opens: number;
}

export interface Drum {
  isMetal?: boolean;
  high: Squares;
  middle: Squares;
  body: Tone;
  ring: Tone;
  noise: { color: number; hit: number; held: number; decay: number };
  highPass: Cut;
  bandPass: Cut;
  opensFor: number;
  shape: [attack: number, decay: number, curve: number];
  tone: [low: number, lowGain: number, high: number, highGain: number];
  level?: number;
  release: number;
  follow?: number;
  fx?: Effect[];
}

const LOWEST_KEY = 36;
const FADE = line([0, 1], [0.1, 0.71], [0.2, 0.5], [0.35, 0.3], [0.5, 0.18], [0.7, 0.09], [1, 0]);

const fades = (seconds: number): Values => ({
  kParamBeatSync: false,
  kParamMode: "Envelope",
  kParamRate: 1 / seconds,
});

export const shaped =
  (genre: string) =>
  (name: string, tags: string[], volume: number, drum: Drum): Recipe => {
    const { high, middle, body, ring, noise, highPass, bandPass, release, follow = 0.2 } = drum;
    const [attack, decay, curve] = drum.shape;
    const [low, lowGain, top, topGain] = drum.tone;
    const { fx = [], level = 0.5 } = drum;
    const at = (pitch: number): Values => ({
      kParamEnable: true,
      kParamVolume: 0,
      kParamPitchTrack: false,
      kParamCoarsePit: pitch - follow * LOWEST_KEY,
    });
    const squares = ({ pitch, detune, blend }: Squares): Values => ({
      ...at(pitch),
      kParamUnison: drum.isMetal ? 12 : 4,
      kParamDetune: detune,
      kParamUnisonRange: 48,
      kParamDetuneWid: blend,
      kParamUnisonStereo: 60,
    });
    const falls = (seconds: number): Values => ({
      kParamAttack: 0,
      kParamDecay: seconds,
      kParamSustain: 0,
      kParamRelease: release,
    });
    const filter = (type: string, { cutoff, resonance }: Cut): Values => ({
      kParamEnable: true,
      kParamType: type,
      kParamFreq: cutoff,
      kParamReso: resonance,
    });
    const track: Modulations = [0, 1, 2, 4].map((id) => [
      note,
      `Oscillator ${id}`,
      "kParamCoarsePit",
      follow * 127 * SEMITONE,
    ]);

    return {
      name,
      tags: [genre, ...tags],
      settings: {
        Global: { kParamMasterVolume: volume, kParamPolyCount: 6 },
        "Oscillator 0": squares(high),
        "WTOsc 0": {
          kParamTablePos: SQUARE,
          kParamWarpMenu: drum.isMetal ? "kRM_OSC" : "kFM_OSC",
          kParamWarp: high.bend,
        },
        "Oscillator 1": squares(middle),
        "WTOsc 1": { kParamTablePos: SQUARE, kParamWarpMenu: "kFM_OSC", kParamWarp: middle.bend },
        "Oscillator 2": at(body.pitch),
        "WTOsc 2": { kParamTablePos: SINE, kParamRandomPhase: 0 },
        "Oscillator 3": { kParamEnable: true, kParamVolume: 0 },
        "NoiseOsc 3": { kParamNoiseType: "White", kParamColor: noise.color },
        "Oscillator 4": at(ring.pitch),
        "SubOsc 4": { kParamShape: "kSine" },
        "RoutingSlot 0": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: -99.9 },
        "RoutingSlot 1": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: 99.9 },
        "RoutingSlot 2": { kParamRoutingDest: TO_MAIN },
        "RoutingSlot 3": { kParamRoutingDest: TO_FILTER, kParamFilterBalance: -99.9 },
        "RoutingSlot 4": { kParamRoutingDest: TO_MAIN },
        "VoiceFilter 0": filter("H12", highPass),
        "VoiceFilter 1": filter("B12", bandPass),
        "Env 0": { ...falls(decay), kParamAttack: attack, kParamCurve2: curve },
        "Env 1": falls(high.decay),
        "Env 2": falls(middle.decay),
        "Env 3": falls(noise.decay),
        "LFO 0": fades(body.seconds),
        "LFO 1": fades(drum.opensFor),
        "LFO 2": fades(ring.seconds),
      },
      curves: { 0: FADE, 1: FADE, 2: FADE },
      effects: [
        [
          "FXEQ",
          {
            kParamFreq1: low,
            kParamGain1: lowGain,
            kParamFreq2: top,
            kParamGain2: topGain,
            kParamLevelOut: level,
          },
        ],
        ...fx,
        ["FXReverb", { kParamType: "kPlate", kParamSize: 25, kParamWet: 0 }],
      ],
      modulations: [
        [env + 1, "Oscillator 0", "kParamVolume", high.hit],
        [env, "Oscillator 0", "kParamVolume", high.held],
        [env + 2, "Oscillator 1", "kParamVolume", middle.hit],
        [env, "Oscillator 1", "kParamVolume", middle.held],
        [env + 3, "Oscillator 3", "kParamVolume", noise.hit],
        [env, "Oscillator 3", "kParamVolume", noise.held],
        [lfo, "Oscillator 2", "kParamVolume", body.level],
        [lfo + 2, "Oscillator 4", "kParamVolume", ring.level],
        [lfo + 1, "Oscillator 2", "kParamCoarsePit", body.falls ?? 0],
        [lfo + 1, "VoiceFilter 0", "kParamFreq", highPass.opens],
        [lfo + 1, "VoiceFilter 1", "kParamFreq", bandPass.opens],
        ...track,
        [macro, "FXEQ 0", "kParamGain2", 25],
        [macro + 1, `FXReverb ${fx.length + 1}`, "kParamWet", 45],
        [macro + 2, "Env 0", "kParamDecay", 12],
        [modWheel, "FXEQ 0", "kParamGain2", 20],
        [velocity, "FXEQ 0", "kParamGain2", 6],
      ],
      macros: ["Bright", "Room", "Longer"],
    };
  };
