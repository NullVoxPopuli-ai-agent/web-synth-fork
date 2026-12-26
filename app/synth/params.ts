/**
 * Every setting of the synth, by the names that Serum 2 uses in its presets.
 *
 * A preset only stores what differs from the default, so the defaults here matter.
 * Where a default or a name is not confirmed by a file from Serum, a comment says so.
 *
 * Names and options that start with "ws" exist only in this app.
 * They are saved with our own presets, and left out of an export to Serum.
 */
import { FILTER_TYPES } from "./filter-types.ts";

export type Unit = "" | "%" | "s" | "Hz" | "st" | "ct" | "dB" | "oct" | "°" | "ms" | "x";

export interface ParamSpec {
  label: string;
  min: number;
  max: number;
  /** In the unit of the preset file. For a choice, the index of the option. */
  initial: number;
  /** The knob is not linear: value = min + (max - min) * knob ** power */
  power: number;
  /** The knob is logarithmic, from `min` to `max` */
  isLog: boolean;
  isWhole: boolean;
  isToggle: boolean;
  options?: readonly string[];
  unit: Unit;
}

interface KnobOptions {
  power?: number;
  log?: boolean;
  whole?: boolean;
  unit?: Unit;
}

const knob = (
  label: string,
  min: number,
  max: number,
  initial: number,
  { power = 1, log = false, whole = false, unit = "" }: KnobOptions = {},
): ParamSpec => ({
  label,
  min,
  max,
  initial,
  power,
  isLog: log,
  isWhole: whole,
  isToggle: false,
  unit,
});

const toggle = (label: string, initial = false): ParamSpec => ({
  ...knob(label, 0, 1, initial ? 1 : 0, { whole: true }),
  isToggle: true,
});

const choice = (label: string, options: readonly string[], initial = options[0]): ParamSpec => ({
  ...knob(label, 0, options.length - 1, options.indexOf(initial ?? ""), { whole: true }),
  options,
});

const percent = (label: string, initial: number, min = 0, max = 100) =>
  knob(label, min, max, initial, { unit: "%" });

const seconds = (label: string, initial: number, max = 32) =>
  knob(label, 0, max, initial, { power: 5, unit: "s" });

const level = (label = "Level", initial = 0.5) => knob(label, 0, 1, initial);

export type Specs = Record<string, ParamSpec>;

const DISTORTIONS = [
  "Tube",
  "SoftClip",
  "HardClip",
  "Diode1",
  "Diode2",
  "LinFold",
  "SinFold",
  "ZeroSquare",
  "Downsample",
  "Asym",
  "Rectify",
  "XShaper",
  "XShaperAsym",
  "SineShaper",
  "StompBox",
  "TapeSat",
  "SoftSat",
  "Overdrive",
] as const;

const FM_SOURCES = ["OSC", "OSC2", "SUB", "NOISE", "FILT1", "FILT2"];

const SHARED_WARPS = [
  ...["kFM", "kPD", "kAM", "kRM"].flatMap((kind) =>
    FM_SOURCES.map((source) => `${kind}_${source}`),
  ),
  "kFilterLPF",
  "kFilterHPF",
  ...DISTORTIONS.filter((name) => name !== "Downsample" && name !== "Overdrive").map(
    (name) => `kDist${name}`,
  ),
  "kSelfPD",
];

export const WARPS = [
  "kOff",
  "kSync",
  "kSyncHalfWindow",
  "kSyncWindow",
  "kBendPos",
  "kBendNeg",
  "kBendPosNeg",
  "kPWM",
  "kASYMPos",
  "kASYMNeg",
  "kASYMPosNeg",
  "kFlip",
  "kMirror",
  "kRemap_1",
  "kRemap_2",
  "kRemap_3",
  "kRemap_4",
  "kQuantize",
  "kEvenOdd",
  "kDLM",
  ...["kFMP", "kFMX"].flatMap((kind) => FM_SOURCES.map((source) => `${kind}_${source}`)),
  ...SHARED_WARPS,
] as const;

/** The oscillators that play samples have no waveform to bend, so they have fewer warps */
export const SAMPLE_WARPS = ["kOff", ...SHARED_WARPS] as const;

export const SPECTRAL_WARPS = [
  "kOff",
  "kSpectralShift",
  "kSpectralPitchShift",
  "kSpread",
  "kDetune",
  "kSmear",
  "kGate",
  "kSpectralComb",
  "kShepardFilter",
  "kShepardNarrow",
  "kPeakOctaveUp",
  "kPeakOctaveDown",
  "kAddharmonics",
  "kAddsubharmonics",
  "kVocode_OSC",
  "kVocode_NOISE",
  "kMask_OSC",
  "kMask_NOISE",
  ...SHARED_WARPS,
] as const;

const warps = (options: readonly string[]): Specs => ({
  kParamWarpMenu: choice("Warp 1", options),
  kParamWarp: knob("Warp 1", 0, 1, 0),
  kParamWarpVar: knob("Warp 1 var", 0, 1, 0.5),
  kParamWarpMenu2: choice("Warp 2", options),
  kParamWarp2: knob("Warp 2", 0, 1, 0),
  kParamWarpVar2: knob("Warp 2 var", 0, 1, 0.5),
});

const phases = (random: number): Specs => ({
  kParamInitialPhase: knob("Phase", 0, 360, 180, { unit: "°" }),
  kParamRandomPhase: percent("Rand", random),
});

const Oscillator: Specs = {
  kParamEnable: toggle("On"),
  kParamType: choice("Type", [
    "kOsc_WT",
    "kOsc_MultiSample",
    "kOsc_Sample",
    "kOsc_Granular",
    "kOsc_Spectral",
  ]),
  kParamVolume: level("Level", 0.75),
  kParamPan: knob("Pan", -50, 50, 0),
  kParamOctave: knob("Oct", -4, 4, 0, { whole: true, unit: "oct" }),
  kParamPitch: knob("Semi", -12, 12, 0, { unit: "st" }),
  kParamFine: knob("Fine", -100, 100, 0, { unit: "ct" }),
  kParamCoarsePit: knob("Coarse", -64, 64, 0, { unit: "st" }),
  kParamHzOffset: knob("Hz", -1000, 1000, 0, { unit: "Hz" }),
  kParamPitchTrack: toggle("Key track", true),
  kParamPitchBendTrack: toggle("Bend track", true),
  kParamUnison: knob("Unison", 1, 16, 1, { whole: true }),
  kParamDetune: knob("Detune", 0, 1, 0.25, { power: 2 }),
  // the names of these two do not say which is Blend and which is Width: this is our reading
  kParamDetuneWid: percent("Blend", 75),
  kParamUnisonStereo: percent("Width", 100, -100),
  kParamUnisonRange: knob("Range", 0, 48, 2, { unit: "st" }),
  kParamUnisonStack: choice("Stack", [
    "kOff",
    "kOctave1",
    "kOctave2",
    "kOctave3",
    "kOctaveFifth1",
    "kOctaveFifth2",
    "kOctaveFifth3",
    "kCenter12",
    "kCenter24",
  ]),
  kParamDetuneMode: choice("Spread", [
    "kDetuneLinear",
    "kDetuneSuper",
    "kDetuneExp",
    "kDetuneInv",
    "kDetuneRandom",
  ]),
  kParamUnisonWarp: percent("Uni warp 1", 0, -100),
  kParamUnisonWarp2: percent("Uni warp 2", 0, -100),
  kParamKeyZoneMin: knob("Lowest key", 0, 127, 0, { whole: true }),
  kParamKeyZoneMax: knob("Highest key", 0, 127, 127, { whole: true }),
  kParamVelocityZoneMin: knob("Lowest velocity", 0, 127, 0, { whole: true }),
  kParamVelocityZoneMax: knob("Highest velocity", 0, 127, 127, { whole: true }),

  // sample, granular and spectral
  kParamStart: percent("Start", 0),
  kParamEnd: percent("End", 100),
  kParamRandomStart: percent("Rand start", 0),
  kParamLoopMode: choice("Loop", ["wsLoopOff", "wsLoopForward", "wsLoopPingPong", "wsLoopReverse"]),
  kParamLoopStart: percent("Loop start", 0),
  kParamLoopEnd: percent("Loop end", 100),
  kParamLoopCrossfade: percent("X-fade", 0),
  kParamLoopEndsAtRelease: toggle("Release ends loop"),
  kParamReverse: toggle("Reverse"),
  kParamScanRate: percent("Scan", 100, -200, 200),
  kParamManualPositionMode: toggle("Manual position"),
  kParamPosition: percent("Position", 0),
};

const WTOsc: Specs = {
  // counts frames from 1, as if every table had 256 frames
  kParamTablePos: knob("WT pos", 1, 256, 1),
  kParamUnisonWTPos: percent("Uni pos", 0, -100),
  ...phases(100),
  kParamXfadeMode: toggle("Step frames"),
  ...warps(WARPS),
};

const MultiSampleOsc: Specs = {
  kParamEnvOverride: toggle("Own envelope"),
  kParamEnvDelay: seconds("Delay", 0),
  kParamEnvAttack: seconds("Attack", 0),
  kParamEnvHold: seconds("Hold", 0),
  kParamEnvDecay: seconds("Decay", 1),
  kParamEnvSustain: knob("Sustain", 0, 1, 1),
  kParamEnvRelease: seconds("Release", 0.05),
  kParamTimbreShift: knob("Timbre", -64, 64, 0, { unit: "st" }),
  kParamVelTrackOverride: toggle("Own velocity"),
  kParamVelTrack: percent("Vel track", 100),
  kParamRandomPhase: percent("Rand", 0),
  ...warps(SAMPLE_WARPS),
};

const GranularOsc: Specs = {
  kParamDensityMode: choice("Density mode", ["wsDensityHz", "kDensityFree", "kDensityBPM"]),
  kParamDensity: knob("Density", 0, 800, 20, { power: 3, unit: "Hz" }),
  kParamLengthMode: choice("Length mode", ["wsLengthTime", "kLengthBPM"]),
  kParamGrainLength: knob("Length", 0, 10, 0.1, { power: 4, unit: "s" }),
  kParamWindowShape: choice("Window", [
    "wsWindowHann",
    "kWindowTukey",
    "kWindowTriangle",
    "kWindowExpDec",
    "kWindowBlackmanHarris",
    "kWindowGaussian",
  ]),
  kParamWindowParam: percent("Window amount", 50),
  kParamWindowSkew: percent("Skew", 0, -100),
  kParamRandomPan: percent("Rand pan", 0),
  kParamRandomGrainLength: percent("Rand length", 0),
  kParamRandomDir: percent("Rand reverse", 0),
  kParamRandomOffset: percent("Rand offset", 0),
  kParamRandomPitch: knob("Rand pitch", 0, 12, 0, { unit: "st" }),
  kParamRandomGain: percent("Rand gain", 0),
  kParamRandomWarp: percent("Rand warp", 0),
  kParamRandomWindowSkew: percent("Rand skew", 0),
  kParamRandomWindowAmount: percent("Rand window", 0),
  kParamUnisonTrigPattern: choice("Trigger", ["wsTogether", "kRandom", "kEven", "kExponential"]),
  ...warps(SAMPLE_WARPS),
};

const SpectralOsc: Specs = {
  kParamSpecFltShift: percent("Formant", 0, -100),
  kParamSpecFltWetDry: percent("Formant mix", 100),
  kParamFreqLo: knob("Low cut", 15, 20000, 15, { log: true, unit: "Hz" }),
  kParamFreqHi: knob("High cut", 15, 20000, 20000, { log: true, unit: "Hz" }),
  kParamTransients: toggle("Transients"),
  kParamPhaseLock: toggle("Phase lock"),
  kParamLoHiIsSmooth: toggle("Smooth cuts"),
  ...warps(SPECTRAL_WARPS),
};

const NoiseOsc: Specs = {
  kParamNoiseType: choice("Type", ["wsSample", "White", "Pink", "Brown", "Geiger"]),
  kParamColor: knob("Color", 0, 1, 0.5),
  kParamInitialPhase: percent("Phase", 0),
  kParamRandomPhase: percent("Rand", 100),
  kParamOneShot: toggle("One shot"),
  kParamPitchTrack: toggle("Key track"),
};

const SubOsc: Specs = {
  kParamShape: choice("Shape", ["kSine", "kRoundRect", "kTriangle", "kSaw", "kSquare", "kPulse"]),
  kParamInitialPhase: knob("Phase", 0, 360, 180, { unit: "°" }),
};

const filterKnobs: Specs = {
  kParamFreq: knob("Cutoff", 0, 1, 0.5),
  kParamReso: percent("Res", 10),
  kParamDrive: percent("Drive", 0),
  kParamVar: percent("Var", 50),
  kParamWet: percent("Mix", 100),
  kParamStereo: percent("Pan", 50),
  kParamLevelOut: level(),
  kParamX: knob("X", 0, 1, 0.5),
  kParamY: knob("Y", 0, 1, 0.5),
  // "Clean" drive in Serum: the volume before and after the drive stays the same
  kParamPad: toggle("Clean"),
};

const VoiceFilter: Specs = {
  kParamEnable: toggle("On"),
  kParamType: choice("Type", FILTER_TYPES, "MgL12"),
  ...filterKnobs,
  kParamKeyTrack: toggle("Key track"),
};

const Env: Specs = {
  kParamAttack: seconds("Attack", 0.0005153632),
  kParamHold: seconds("Hold", 0),
  kParamDecay: seconds("Decay", 1),
  kParamSustain: knob("Sustain", 0, 1, 1),
  kParamRelease: seconds("Release", 0.0147008455),
  kParamCurve1: percent("Attack curve", 50),
  kParamCurve2: percent("Decay curve", 66.6),
  kParamCurve3: percent("Release curve", 66.6),
  kParamStart: knob("Start", 0, 1, 0),
  kParamEnd: knob("End", 0, 1, 0),
  kParamBeatSync: toggle("BPM"),
  kParamLegatoInverted: toggle("Legato inverted"),
};

const LFO: Specs = {
  kParamRate: knob("Rate", 0, 100, 6.25, { power: 4, unit: "Hz" }),
  kParamBeatSync: toggle("BPM", true),
  kParamDotted: toggle("Dot"),
  kParamTriplets: toggle("Trip"),
  kParamRate10x: toggle("10x"),
  kParamMode: choice("Mode", ["Retrig", "Envelope", "Free"]),
  kParamType: choice("Type", ["Normal", "Path", "Lorenz", "Rossler", "RandomSH"]),
  kParamRise: seconds("Rise", 0, 4),
  kParamDelay: seconds("Delay", 0, 4),
  kParamSmooth: percent("Smooth", 0),
  kParamPhase: knob("Phase", 0, 360, 0, { unit: "°" }),
  kParamDirection: choice("Direction", ["0", "1", "2"]),
  kParamMono: toggle("Mono"),
  kParamAnchored: toggle("Anchor", true),
  kParamGridX: knob("Grid X", 1, 32, 8, { whole: true }),
  kParamGridY: knob("Grid Y", 1, 32, 8, { whole: true }),
};

const Macro: Specs = {
  kParamValue: percent("Macro", 0),
};

const ModSlot: Specs = {
  kParamAmount: percent("Amount", 0, -100),
  kParamBipolar: toggle("Bipolar"),
  kParamOut: percent("Output", 100),
  kParamBypass: toggle("Bypass"),
};

/** Moves one or more points of LFOs. The patch says which ones. */
const LFOPointModBus: Specs = {
  // Serum has 0 to 1 here, but a modulation can also move a point the other way
  kParamValue: knob("Move", -1, 1, 0),
};

/** The other settings of the voice panel are not in the engine yet */
const VoicePanel: Specs = {
  kParamVoiceCount: knob("Steps", 1, 8, 8, { whole: true }),
  ...Object.fromEntries(
    Array.from({ length: 8 }, (_, i) => [
      [`kParamVoice${i + 1}Mod1`, percent(`Step ${i + 1} mod 1`, 0, -100)],
      [`kParamVoice${i + 1}Mod2`, percent(`Step ${i + 1} mod 2`, 0, -100)],
    ]).flat() as [string, ParamSpec][],
  ),
};

/** Slots 0 to 2 are the oscillators, 3 the noise, 4 the sub, 5 and 6 the filters */
const RoutingSlot: Specs = {
  kParamRoutingDest: choice("To", [
    "kRoutingDestMaster",
    "kRoutingDestFilter",
    "kRoutingDestDirect",
    "kRoutingDestNone",
  ]),
  kParamFXBus1Level: percent("Bus 1", 0),
  kParamFXBus2Level: percent("Bus 2", 0),
  // files have values close to -100 but never -100 itself, so that must be the default
  kParamFilterBalance: percent("Filter 1-2", -100, -100),
};

/** What the other sources do to oscillator A, B or C. Only this app has it. */
const wsCross: Specs = {
  wsMode: choice("Mode", ["wsPhase", "wsFrequency", "wsRing", "wsSync"]),
  wsOscA: percent("Osc A", 0),
  wsOscB: percent("Osc B", 0),
  wsOscC: percent("Osc C", 0),
  wsSub: percent("Sub", 0),
  wsNoise: percent("Noise", 0),
};

const CROSS_SOURCES = ["wsOscA", "wsOscB", "wsOscC", "wsSub", "wsNoise"];

/** An oscillator does not feed itself */
export const crossSources = (id: number) => CROSS_SOURCES.filter((_, source) => source !== id);

/** How far the sound is on its way to the second preset. Only this app has it. */
const wsMorph: Specs = {
  wsPosition: percent("Morph", 0),
};

const Global: Specs = {
  // 70% is -9.3 dB
  kParamMasterVolume: knob("Main", 0, 1, 0.7),
  // from 64 semitones down to 64 up
  kParamMasterTuning: knob("Tune", 0, 1, 0.5),
  kParamGlobalTuning: knob("A4", 400, 480, 440, { unit: "Hz" }),
  kParamTranspose: knob("Transpose", -24, 24, 0, { whole: true, unit: "st" }),
  kParamMonoToggle: toggle("Mono"),
  kParamLegato: toggle("Legato"),
  kParamPolyCount: knob("Voices", 1, 32, 8, { whole: true }),
  kParamLimitSameNotePolyphony: toggle("One voice per note"),
  kParamPortamentoTime: seconds("Glide", 0, 8),
  kParamPortamentoCurve: percent("Glide curve", 50),
  kParamPortaAlways: toggle("Always"),
  kParamPortaScaled: toggle("Scaled"),
  kParamBendRangeUp: knob("Bend up", -24, 24, 2, { unit: "st" }),
  kParamBendRangeDn: knob("Bend down", -24, 24, -2, { unit: "st" }),
  // where the second half of each pair of steps starts
  kParamSwing: knob("Swing", 12.5, 87.5, 50, { unit: "%" }),
  // the numbers are our reading
  kParamSwingDiv: choice("Swing on", ["0", "1", "2", "3", "4", "5", "6"], "3"),
  kParamNoteLatch: toggle("Latch"),
  kParamModWheel: percent("Mod wheel", 0),
  kParamDirectVol: knob("Direct", 0, 2, 1),
  kParamFXBus1Vol: knob("Bus 1", 0, 2, 1),
  kParamFXBus2Vol: knob("Bus 2", 0, 2, 1),
  // where the numbers go is our reading: 0 main, 1 the other bus, 2 direct out
  kParamFXBus1Dest: choice("Bus 1 to", ["0", "1", "2"]),
  kParamFXBus2Dest: choice("Bus 2 to", ["0", "1", "2"]),
};

const mix = percent("Mix", 100);
const on = toggle("On", true);

const FXDistortion: Specs = {
  kParamEnable: on,
  kParamMode: choice(
    "Mode",
    DISTORTIONS.map((name) => `k${name}`),
  ),
  kParamDrive: percent("Drive", 25),
  kParamPrePost: choice("Filter", ["0", "1", "2"]),
  kParamFreq: knob("Freq", 0, 1, 0.5),
  kParamBW: knob("Width", 0.075, 7.6, 1.9),
  kParamLPHP: percent("LP-HP", 0),
  kParamNumStages: knob("Stages", 1, 16, 1, { whole: true }),
  kParamWet: mix,
  kParamLevelOut: level(),
};

const FXFlanger: Specs = {
  kParamEnable: on,
  kParamRate: knob("Rate", 0, 20, 0.08, { power: 4, unit: "Hz" }),
  kParamBeatSync: toggle("BPM"),
  kParamDepth: percent("Depth", 50),
  kParamFeedback: percent("Feedback", 50),
  kParamWidth: knob("Stereo", 0, 360, 180, { unit: "°" }),
  kParamWet: percent("Mix", 50),
  kParamLevelOut: level(),
};

const FXPhaser: Specs = {
  kParamEnable: on,
  kParamRate: knob("Rate", 0, 20, 0.08, { power: 4, unit: "Hz" }),
  kParamBeatSync: toggle("BPM"),
  kParamDepth: percent("Depth", 50),
  kParamDepth2: knob("Depth 2", 0, 1, 0),
  kParamFreq: knob("Freq", 20, 18000, 600, { log: true, unit: "Hz" }),
  kParamFeedback: percent("Feedback", 50),
  kParamNumPoles: knob("Poles", 1, 18, 6, { whole: true }),
  kParamWidth: knob("Stereo", 0, 360, 180, { unit: "°" }),
  kParamWet: percent("Mix", 50),
  kParamLevelOut: level(),
};

const FXChorus: Specs = {
  kParamEnable: on,
  kParamRate: knob("Rate", 0, 20, 0.08, { power: 4, unit: "Hz" }),
  kParamBeatSync: toggle("BPM"),
  kParamDelay: knob("Delay 1", 0, 20, 5, { unit: "ms" }),
  kParamDelay2: knob("Delay 2", 0, 20, 0, { unit: "ms" }),
  kParamDepth: knob("Depth", 0, 26, 8, { unit: "ms" }),
  kParamFeedback: percent("Feedback", 10),
  kParamFilt: knob("Filter", 50, 20000, 1000, { log: true, unit: "Hz" }),
  kParamFiltMode: choice("Filter type", ["0", "1"]),
  kParamWet: percent("Mix", 50),
  kParamLevelOut: level(),
};

const delayTime = (label: string) =>
  knob(label, 0.001, 0.501, 0.0831658676, { power: 4, unit: "s" });

const FXDelay: Specs = {
  kParamEnable: on,
  kParamMode: choice("Mode", ["0", "1", "2"]),
  kParamBeatSync: toggle("BPM", true),
  kParamLink: toggle("Link"),
  kParamTimeL: delayTime("Left"),
  kParamTimeR: delayTime("Right"),
  kParamOffsetL: knob("Offset L", 0.5, 1.5, 1, { unit: "x" }),
  kParamOffsetR: knob("Offset R", 0.5, 1.5, 1, { unit: "x" }),
  kParamFeedback: percent("Feedback", 40),
  kParamFreq: knob("Filter", 40, 18000, 849, { log: true, unit: "Hz" }),
  kParamBW: knob("Width", 0.75, 8.25, 6.8),
  kParamWet: percent("Mix", 30),
  kParamLevelOut: level(),
};

const time1000 = (label: string, initial: number) =>
  knob(label, 0.1, 1000, initial, { power: 2, unit: "ms" });

const band = (index: number, name: string): Specs => ({
  [`kParamGain${index}`]: knob(`${name} gain`, -24, 24, 0, { unit: "dB" }),
  [`kParamThreshUD${index}`]: percent(`${name} amount`, 100, 0, 200),
});

const FXComp: Specs = {
  kParamEnable: on,
  kParamMultiband: toggle("Multiband"),
  kParamThresh: knob("Thresh", 0, 1, 0.15),
  kParamRatio: knob("Ratio", 1, 64, 4, { log: true, unit: "x" }),
  kParamRatioBelow: knob("Below", 0, 1, 0),
  kParamAttack: time1000("Attack", 90),
  kParamRelease: time1000("Release", 90),
  kParamMakeup: knob("Makeup", 1, 31.6, 1, { log: true, unit: "x" }),
  ...band(0, "Low"),
  ...band(1, "Mid"),
  ...band(2, "High"),
  kParamXoverLow: knob("Low split", 20, 5000, 88, { log: true, unit: "Hz" }),
  kParamXoverHi: knob("High split", 200, 18000, 2500, { log: true, unit: "Hz" }),
  kParamWet: mix,
  kParamLevelOut: level(),
};

const FXReverb: Specs = {
  kParamEnable: on,
  kParamType: choice("Type", ["kPlate", "kHall", "kVintage", "kAbyss", "kSpace"]),
  kParamSize: percent("Size", 35),
  kParamDelay: knob("Decay", 0, 250, 30.6),
  kParamPreDelay: knob("Pre-delay", 0, 2.5, 0, { power: 3, unit: "s" }),
  kParamFeedback: percent("Feedback", 28),
  kParamFreq: percent("Low cut", 35),
  kParamFreqB: percent("High cut", 35),
  kParamFreqC: percent("Damp", 35),
  kParamWidth: percent("Width", 100),
  kParamMode: percent("Character", 50),
  kParamVintageScale: percent("Early size", 50),
  kParamVintageScaleB: percent("Diffusion", 50),
  kParamWet: percent("Mix", 20),
  kParamLevelOut: level(),
};

const eqBand = (index: number, name: string, freq: number): Specs => ({
  [`kParamType${index}`]: choice(`${name} type`, ["0", "1", "2"]),
  [`kParamFreq${index}`]: knob(`${name} freq`, 22, 20000, freq, { log: true, unit: "Hz" }),
  [`kParamReso${index}`]: percent(`${name} Q`, 43.3),
  [`kParamGain${index}`]: knob(`${name} gain`, -24, 24, 0, { unit: "dB" }),
});

const FXEQ: Specs = {
  kParamEnable: on,
  ...eqBand(1, "Low", 210),
  ...eqBand(2, "High", 2041),
  kParamLevelOut: level(),
};

const FXFilter: Specs = {
  kParamEnable: on,
  kParamType: choice("Type", FILTER_TYPES, "MgL6"),
  ...filterKnobs,
};

const FXHyperD: Specs = {
  kParamEnable: on,
  kParamRate: percent("Rate", 40),
  kParamDetune: percent("Detune", 25),
  kParamUnison: knob("Unison", 0, 7, 4, { whole: true }),
  kParamRetrig: toggle("Retrig"),
  kParamWet: percent("Hyper", 50),
  kParamDimESize: percent("Dim size", 50),
  kParamDimEWet: percent("Dimension", 0),
  kParamLevelOut: level(),
};

const FXBode: Specs = {
  kParamEnable: on,
  kParamShift: percent("Shift", 0, -100),
  kParamRange: knob("Range", 0.1, 5000, 100, { log: true, unit: "Hz" }),
  kParamBlur: percent("Blur", 0),
  kParamFeedback: percent("Feedback", 0),
  kParamDelayTime: knob("Delay", 0, 2, 0, { power: 4, unit: "s" }),
  kParamDelayBalance: percent("Delay L-R", 0, -100),
  kParamOutputMix: percent("Up-down", 100, -100),
  kParamOutputWidth: percent("Width", 0),
  kParamMonoInput: toggle("Mono in"),
  kParamSwapAB: toggle("Swap"),
  kParamWet: percent("Mix", 100),
  kParamLevelOut: level(),
};

const FXConv: Specs = {
  kParamEnable: on,
  kParamIpTrim: knob("Trim", -36, 12, 0, { unit: "dB" }),
  kParamSize: knob("Size", 10, 1000, 100, { log: true, unit: "%" }),
  kParamPredelay: knob("Pre-delay", 0, 1, 0, { power: 3, unit: "s" }),
  kParamAttack: seconds("Attack", 0, 10),
  kParamDecay: seconds("Decay", 40, 40),
  kParamDamping: percent("Damp", 0),
  kParamTone: percent("Tone", 0, -100),
  kParamWet: percent("Mix", 30),
  kParamLevelOut: level(),
};

const FXUtils: Specs = {
  kParamEnable: on,
  kParamHPF: knob("High-pass", 1, 400, 1, { log: true, unit: "Hz" }),
  kParamLPF: knob("Low-pass", 50, 20000, 20000, { log: true, unit: "Hz" }),
  kParamWidth: percent("Width", 100, 0, 800),
  kParamBalance: percent("Balance", 0, -100),
  kParamLFMono: toggle("Mono bass"),
  kParamLFXover: knob("Bass split", 20, 400, 120, { log: true, unit: "Hz" }),
  kParamPolarityL: toggle("Flip L"),
  kParamPolarityR: toggle("Flip R"),
  kParamWet: mix,
  kParamLevelOut: level(),
};

const moduleCount = (index: number, label: string): Specs => ({
  [`kParamModuleCount${index}`]: knob(`${label} modules`, 0, 15, 0, { whole: true }),
});

const splitFreq = (label: string, freq: number) =>
  knob(label, 20, 18000, freq, { log: true, unit: "Hz" });

const FXSplit: Specs = {
  kParamEnable: on,
  kParamFreq: splitFreq("Split", 200),
  ...moduleCount(1, "Low"),
  ...moduleCount(2, "High"),
};

const FXSplit3: Specs = {
  kParamEnable: on,
  kParamFreq: splitFreq("Low split", 200),
  kParamFreq2: splitFreq("High split", 2000),
  ...moduleCount(1, "Low"),
  ...moduleCount(2, "Mid"),
  ...moduleCount(3, "High"),
};

const FXSplitMS: Specs = {
  kParamEnable: on,
  ...moduleCount(1, "Mid"),
  ...moduleCount(2, "Side"),
};

/** The order is the `type` number in the preset file */
export const EFFECTS = {
  FXDistortion,
  FXFlanger,
  FXPhaser,
  FXChorus,
  FXDelay,
  FXComp,
  FXReverb,
  FXEQ,
  FXFilter,
  FXHyperD,
  FXBode,
  FXConv,
  FXUtils,
  FXSplit,
  FXSplit3,
  FXSplitMS,
};

export type EffectName = keyof typeof EFFECTS;

export const EFFECT_NAMES = Object.keys(EFFECTS) as EffectName[];

export const EFFECT_LABELS: Record<EffectName, string> = {
  FXDistortion: "Distortion",
  FXFlanger: "Flanger",
  FXPhaser: "Phaser",
  FXChorus: "Chorus",
  FXDelay: "Delay",
  FXComp: "Compressor",
  FXReverb: "Reverb",
  FXEQ: "EQ",
  FXFilter: "Filter",
  FXHyperD: "Hyper / Dimension",
  FXBode: "Bode shifter",
  FXConv: "Convolve",
  FXUtils: "Utility",
  FXSplit: "Split low / high",
  FXSplit3: "Split low / mid / high",
  FXSplitMS: "Split mid / side",
};

export const SHAPES = [
  "Up",
  "Down",
  "UpDown",
  "DownUp",
  "UpAndDown",
  "DownAndUp",
  "ThumbUp",
  "ThumbUD",
  "PinkyUp",
  "PinkyUD",
  "Converge",
  "Diverge",
  "ConvAndDiv",
  "Played",
  "Chord",
  "Rand",
  "RandNoDup",
  "RandDrift",
  "RandOnce",
  "Pattern",
] as const;

/** How a playhead moves over a clip or a drawn pattern. Only some names are seen in files. */
export const PLAY_MODES = [
  "Normal",
  "Reverse",
  "Pendulum",
  "Random",
  "RandomNoDup",
  "RandomStart",
  "RandomEnd",
  "OneShot",
  "Static",
] as const;

const wholeNumbers = (count: number) => Array.from({ length: count }, (_, i) => String(i));

/** The number is the place in this list, in beats */
export const LAUNCH_GRID = [
  0,
  32,
  16,
  8,
  4,
  2,
  4 / 3,
  1,
  2 / 3,
  1 / 2,
  1 / 3,
  1 / 4,
  1 / 6,
  1 / 8,
] as const;

const launchGrid = () => choice("Start on", wholeNumbers(LAUNCH_GRID.length), "11");

/** In beats */
export const RETRIGGER_GRID = [0.25, 0.5, 1, 2, 2, 4, 8, 16, 32] as const;

const offset = (label: string) => percent(label, 0, -100);

/** Notes 0 to 11 choose a slot. The number of the octave is our reading. */
const triggerOctave = () => knob("Trigger octave", -3, 8, -2, { whole: true });

/** The names that are also in ArpClip are added to the value there, for modulations */
const Arp: Specs = {
  kParamEnabled: toggle("On"),
  kParamActiveClipID: knob("Slot", 0, 11, 0, { whole: true }),
  kParamLaunchQuantize: launchGrid(),
  kParamKeyZoneMin: knob("Lowest key", 0, 127, 0, { whole: true }),
  kParamKeyZoneMax: knob("Highest key", 0, 127, 127, { whole: true }),
  kParamMidiSelectOctave: triggerOctave(),
  kParamRate: offset("Rate"),
  kParamTransposeShift: offset("Shift"),
  kParamTransposeRange: offset("Range"),
  kParamOffset: offset("Offset"),
  kParamRepeats: offset("Repeats"),
  kParamGate: offset("Gate"),
  kParamChance: offset("Chance"),
  kParamRetrigRate: offset("Retrigger rate"),
  kParamVeloDecay: offset("Velocity decay"),
  kParamVeloTarget: offset("Velocity target"),
  kParamTranspose: offset("Transpose"),
  kParamWrapTranspose: offset("Wrap pitch"),
  kParamWrapRange: offset("Wrap range"),
  kParamWrapPhantomNote: offset("Phantom note"),
};

/** One of the 12 slots of the arpeggiator */
const ArpClip: Specs = {
  kParamShape: choice("Shape", SHAPES),
  kParamRate: knob("Rate", 0, 1, 0.5),
  kParamBeatSync: toggle("BPM", true),
  kParamDotted: toggle("Dot"),
  kParamTriplets: toggle("Trip"),
  kParamTranspose: knob("Transpose", -24, 24, 0, { whole: true, unit: "st" }),
  kParamTransposeShift: knob("Shift", -24, 24, 12, { whole: true, unit: "st" }),
  kParamTransposeRange: knob("Range", 0, 8, 0, { whole: true }),
  kParamTransposeShape: choice(
    "Range shape",
    SHAPES.filter((name) => name !== "Pattern" && name !== "Played"),
  ),
  kParamOffset: knob("Offset", -16, 16, 0, { whole: true }),
  // 0 goes on for as long as the keys are down
  kParamRepeats: knob("Repeats", 0, 32, 0, { whole: true }),
  kParamGate: percent("Gate", 100, 0, 200),
  kParamChance: percent("Chance", 100),
  kParamThru: toggle("Thru"),
  kParamLaunchRetrig: toggle("On launch", true),
  kParamBeatRetrig: toggle("On rate"),
  kParamRetrigRate: choice("Retrigger rate", wholeNumbers(RETRIGGER_GRID.length), "5"),
  kParamNoteRetrig: toggle("On note"),
  kParamFirstNoteRetrig: toggle("On first note"),
  kParamVeloEnabled: toggle("Velocity"),
  kParamVeloRetrig: toggle("Velocity retrigger"),
  kParamVeloDecay: seconds("Decay", 1),
  kParamVeloTarget: percent("Target", 0),
  // for drawn patterns
  kParamPlaybackMode: choice("Mode", PLAY_MODES),
  kParamPlaybackModeTime: knob("Mode time", 0, 16, 1),
  kParamStepAction: choice("Step mode", ["Normal", "NewOnly", "Chord", "ChordNew"]),
  kParamRangeWrapMode: choice("Wrap", ["wsTranspose", "Phantom"]),
  kParamWrapRange: knob("Wrap range", 0, 12, 0, { whole: true }),
  kParamWrapTranspose: knob("Wrap pitch", 0, 24, 12, { whole: true, unit: "st" }),
  kParamWrapPhantomNote: knob("Phantom note", 0, 127, 60),
};

const ClipPlayer: Specs = {
  kParamEnabled: toggle("On"),
  // Mono: one clip at a time
  kParamMonoClipTrigger: toggle("One at a time", true),
  kParamSpanKeyboardClip: knob("Clip for the keys", -1, 11, -1, { whole: true }),
  kParamMidiSelectOctave: triggerOctave(),
  kParamRate: offset("Rate"),
  kParamTranspose: offset("Transpose"),
  kParamRegionOffset: offset("Start"),
};

const MidiClip: Specs = {
  kParamPlaybackMode: choice("Mode", PLAY_MODES),
  kParamPlaybackModeTime: knob("Mode time", 0, 16, 1),
  kParamRate: knob("Rate", 0, 1, 0.5),
  kParamBeatSync: toggle("BPM", true),
  kParamDotted: toggle("Dot"),
  kParamTriplets: toggle("Trip"),
  kParamTranspose: knob("Transpose", -24, 24, 0, { whole: true, unit: "st" }),
  kParamSpanKeyboardMode: choice("Keys", ["wsOff", "Mono", "Poly", "Offset"]),
  kParamLaunchQuantize: launchGrid(),
  kParamLaunchRetrig: toggle("Retrigger"),
  kParamVelocityTrigger: toggle("Key velocity"),
  kParamNoteGate: toggle("Note gate"),
};

const PitchQuantizer: Specs = {
  // 0 is off
  kParamKey: choice("Key", wholeNumbers(13)),
  // the notes themselves are next to the settings, so nothing here reads this number
  kParamScale: knob("Scale", 0, 127, 0, { whole: true }),
};

export const MODULES = {
  Oscillator,
  WTOsc,
  MultiSampleOsc,
  SampleOsc: warps(SAMPLE_WARPS),
  GranularOsc,
  SpectralOsc,
  NoiseOsc,
  SubOsc,
  VoiceFilter,
  Env,
  LFO,
  Macro,
  ModSlot,
  LFOPointModBus,
  VoicePanel,
  RoutingSlot,
  Global,
  Arp,
  ArpClip,
  ClipPlayer,
  MidiClip,
  PitchQuantizer,
  wsCross,
  wsMorph,
  ...EFFECTS,
} satisfies Record<string, Specs>;

export type ModuleType = keyof typeof MODULES;

export const isModuleType = (name: string): name is ModuleType => Object.hasOwn(MODULES, name);

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** From the position of the knob, 0 to 1, to the value */
export function fromKnob(spec: ParamSpec, position: number) {
  const { min, max } = spec;
  const at = clamp(position, 0, 1);
  const value = spec.isLog
    ? min * (max / min) ** at
    : min + (max - min) * (spec.power === 1 ? at : at ** spec.power);

  return spec.isWhole ? Math.round(value) : value;
}

/** From the value to the position of the knob, 0 to 1 */
export function toKnob(spec: ParamSpec, value: number) {
  const { min, max } = spec;
  const inside = clamp(value, min, max);

  if (max === min) return 0;
  if (spec.isLog) return Math.log(inside / min) / Math.log(max / min);

  return ((inside - min) / (max - min)) ** (1 / spec.power);
}

/** Some defaults depend on which one of the modules it is */
export function initialValue(type: ModuleType, id: number, name: string): number {
  if (type === "Oscillator" && name === "kParamEnable") return id === 0 ? 1 : 0;
  if (type === "RoutingSlot" && name === "kParamRoutingDest") return id === 0 ? 1 : 0;
  if (type === "Env" && id === 0 && name === "kParamAttack") return 0.001;

  const specs: Specs = MODULES[type];

  return specs[name]?.initial ?? 0;
}

const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/** How many there are of each module. The effects are not here, because each preset has its own. */
export const PLAIN_MODULES: [type: ModuleType, ids: number[]][] = [
  ["Oscillator", [0, 1, 2, 3, 4]],
  ["WTOsc", [0, 1, 2]],
  ["MultiSampleOsc", [0, 1, 2]],
  ["SampleOsc", [0, 1, 2]],
  ["GranularOsc", [0, 1, 2]],
  ["SpectralOsc", [0, 1, 2]],
  ["NoiseOsc", [3]],
  ["SubOsc", [4]],
  ["VoiceFilter", [0, 1]],
  ["Env", [0, 1, 2, 3]],
  ["LFO", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ["Macro", [0, 1, 2, 3, 4, 5, 6, 7]],
  ["RoutingSlot", [0, 1, 2, 3, 4, 5, 6]],
  ["Global", [0]],
  ["LFOPointModBus", range(16)],
  ["VoicePanel", [0]],
  ["Arp", [0]],
  ["ArpClip", range(12)],
  ["ClipPlayer", [0]],
  ["MidiClip", range(12)],
  ["PitchQuantizer", [0]],
  ["wsCross", [0, 1, 2]],
  ["wsMorph", [0]],
];

/** An effect that this app does not know is undefined, so that the others keep their slots */
export type Racks = readonly (readonly (EffectName | undefined)[])[];

/** Modulations of an effect name it by its place */
export const effectId = (rack: number, slot: number) => rack * 100 + slot;

/**
 * Gives every setting a number, so that the engine can keep them all in one array.
 *
 * The app and the audio thread both make the same layout from the same racks.
 */
export class Layout {
  readonly specs: ParamSpec[] = [];
  readonly initial: number[] = [];

  #index = new Map<string, number>();
  #start = new Map<string, number>();

  constructor(racks: Racks) {
    for (const [type, ids] of PLAIN_MODULES) {
      for (const id of ids) this.#add(type, id);
    }

    racks.forEach((names, rack) => {
      names.forEach((name, slot) => {
        if (name) this.#add(name, effectId(rack, slot));
      });
    });
  }

  #add(type: ModuleType, id: number) {
    this.#start.set(`${type}.${id}`, this.specs.length);

    for (const [name, spec] of Object.entries(MODULES[type])) {
      this.#index.set(`${type}.${id}.${name}`, this.specs.length);
      this.initial.push(initialValue(type, id, name));
      this.specs.push(spec);
    }
  }

  get size() {
    return this.specs.length;
  }

  find(type: string, id: number, name: string) {
    return this.#index.get(`${type}.${id}.${name}`);
  }

  /** Like `find`, for a setting that is known to exist */
  at(type: ModuleType, id: number, name: string) {
    const index = this.find(type, id, name);

    if (index === undefined) throw new Error(`No setting ${type}.${id}.${name}`);

    return index;
  }

  /** The numbers of all settings of a module, by name */
  module(type: ModuleType, id: number): Record<string, number> {
    const start = this.#start.get(`${type}.${id}`);

    if (start === undefined) throw new Error(`No module ${type}.${id}`);

    return Object.fromEntries(Object.keys(MODULES[type]).map((name, i) => [name, start + i]));
  }
}
