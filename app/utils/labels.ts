import { cutoffHz } from "#synth/filter.ts";
import { syncedRateLabel } from "#synth/lfo.ts";

import type { Setting } from "#services/patch.ts";

/** What the choices mean that the preset file only has as numbers. It is our reading of them. */
const NUMBERED: Record<string, readonly string[]> = {
  "LFO.kParamDirection": ["Forward", "Backward", "Back and forth"],
  "FXDelay.kParamMode": ["Normal", "Ping-pong", "Tap"],
  "FXDistortion.kParamPrePost": ["Off", "Before", "After"],
  "FXChorus.kParamFiltMode": ["Low-pass", "High-pass"],
  "FXEQ.kParamType1": ["Shelf", "Peak", "Cut"],
  "FXEQ.kParamType2": ["Shelf", "Peak", "Cut"],
  "Global.kParamFXBus1Dest": ["Main", "Bus 2", "Direct"],
  "Global.kParamFXBus2Dest": ["Main", "Main", "Direct"],
};

const NAMED: Record<string, string> = {
  kOsc_WT: "Wavetable",
  kOsc_MultiSample: "Multisample",
  kOsc_Sample: "Sample",
  kOsc_Granular: "Granular",
  kOsc_Spectral: "Spectral",
  kRoutingDestMaster: "Effects",
  kRoutingDestFilter: "Filter",
  kRoutingDestDirect: "Direct",
  kRoutingDestNone: "Buses only",
  kSelfPD: "Self PD",
  kDLM: "DLM",
  kPWM: "PWM",
  RandomSH: "Random S&H",
  wsDensityHz: "Hz",
  kDensityFree: "Free",
  kDensityBPM: "BPM",
};

const MODULATORS: Record<string, string> = {
  OSC: "other osc 1",
  OSC2: "other osc 2",
  SUB: "sub",
  NOISE: "noise",
  FILT1: "filter 1",
  FILT2: "filter 2",
};

const KINDS: Record<string, string> = { FMP: "FM", FMX: "Exp FM", FM: "Linear FM" };

export function optionLabel(
  setting: Pick<Setting, "type" | "name">,
  option: string,
  index: number,
) {
  const numbered = NUMBERED[`${setting.type}.${setting.name}`]?.[index];

  if (numbered) return numbered;
  if (NAMED[option]) return NAMED[option];

  const [, kind, source] = /^k([A-Z]+|Vocode|Mask)_(OSC2?|SUB|NOISE|FILT[12])$/.exec(option) ?? [];

  if (kind && source) return `${KINDS[kind] ?? kind} (${MODULATORS[source]})`;

  return option
    .replace(/^ws(Loop|Window|Length)?(?=[A-Z])/, "")
    .replace(/^k(Dist|Spectral|Detune|Window|Length)?(?=[A-Z])/, (match) =>
      match === "kDist" ? "Dist " : "",
    )
    .replace("_", " ")
    .replace(/([a-z])([A-Z\d])/g, "$1 $2")
    .replace(/PosNeg$|Pos Neg$/, "+/-")
    .replace(/Pos$/, "+")
    .replace(/Neg$/, "-");
}

const round = (value: number, digits: number) =>
  Number(value.toFixed(digits)).toLocaleString("en-US");

const hertz = (hz: number) =>
  hz >= 1000 ? `${round(hz / 1000, 2)} kHz` : `${round(hz, hz < 10 ? 2 : 0)} Hz`;

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

/** Middle C is C4 */
export const noteName = (midi: number) => `${NOTE_NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;

export function valueLabel({ type, name, spec }: Setting, value: number, isSynced = false) {
  if (type === "LFO" && name === "kParamRate" && isSynced) return syncedRateLabel(value);
  if (name === "kParamFreq" && /Filter|Distortion/.test(type)) return hertz(cutoffHz(value));
  if (/KeyZone/.test(name)) return noteName(value);

  switch (spec.unit) {
    case "s":
      return value < 1 ? `${round(value * 1000, value < 0.01 ? 1 : 0)} ms` : `${round(value, 2)} s`;
    case "Hz":
      return hertz(value);
    case "%":
      return `${round(value, value % 1 === 0 ? 0 : 1)}%`;
    case "":
      if (spec.isWhole) return String(value);
      if (spec.max === 1 && spec.min === 0) return `${round(value * 100, 0)}%`;

      return round(value, 1);
    default:
      return `${round(value, spec.isWhole ? 0 : 1)} ${spec.unit}`;
  }
}
