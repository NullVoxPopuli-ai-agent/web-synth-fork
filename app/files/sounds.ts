import { buildWavetable, defaultShapes, FRAME_SIZE } from "#synth/wavetable.ts";

import { readSfz } from "./sfz.ts";
import { onSoundThread } from "./sound-thread.ts";

import type { Audio } from "./wav.ts";
import type { FileKind } from "#serum/document.ts";
import type { Sound } from "#synth/patch.ts";
import type { Sample, Zone } from "#synth/sample.ts";

/** What the preset file says about the sound file */
export interface SoundInfo {
  frames: number;
  channels: number;
  sampleRate: number;
}

export interface LoadedSound {
  sound: Sound;
  info: SoundInfo;
}

const MIDDLE_C = 60;

async function readAudio(file: Blob, signal?: AbortSignal): Promise<Audio> {
  const wav = await onSoundThread("wav", { file }, signal);

  if (wav) return wav;

  // for the other formats, the browser has a decoder
  const context = new OfflineAudioContext(1, 1, 48000);
  const audio = await context.decodeAudioData(await file.arrayBuffer());

  return {
    channels: Array.from({ length: Math.min(2, audio.numberOfChannels) }, (_, channel) =>
      audio.getChannelData(channel).slice(),
    ),
    sampleRate: audio.sampleRate,
  };
}

function toSample({ channels, sampleRate, root, loop }: Audio): Sample {
  const left = channels[0] ?? new Float32Array(1);

  return { left, right: channels[1] ?? left, sampleRate, root: root || MIDDLE_C, loop };
}

const infoOf = ({ channels, sampleRate }: Audio): SoundInfo => ({
  frames: channels[0]?.length ?? 0,
  channels: channels.length,
  sampleRate,
});

export async function loadSound(
  kind: FileKind,
  name: string,
  file: Blob,
  /** Finds a recording that an instrument uses, by its path from the instrument */
  findNext: (path: string) => Promise<Blob | undefined>,
  signal?: AbortSignal,
): Promise<LoadedSound> {
  if (/\.sfz$/i.test(name)) return loadInstrument(await file.text(), findNext, signal);

  const audio = await readAudio(file, signal);

  if (kind !== "wavetable")
    return { sound: { kind: "sample", sample: toSample(audio) }, info: infoOf(audio) };

  const { channels, frameSize } = audio;
  const samples = channels[0] ?? new Float32Array(FRAME_SIZE);
  const wavetable = await onSoundThread("table", { samples, frameSize }, signal);

  return { sound: { kind: "wavetable", wavetable }, info: infoOf(audio) };
}

export async function loadInstrument(
  text: string,
  find: (path: string) => Promise<Blob | undefined>,
  signal?: AbortSignal,
): Promise<LoadedSound> {
  const loaded = new Map<string, Promise<Audio | undefined>>();
  const load = (path: string) => {
    const found = loaded.get(path) ?? find(path).then((file) => file && readAudio(file, signal));

    loaded.set(path, found);

    return found;
  };
  const zones: Zone[] = [];

  for (const region of readSfz(text)) {
    const audio = await load(region.sample);

    if (!audio) continue;

    const sample = toSample(audio);

    zones.push({
      ...sample,
      ...region,
      root: region.root ?? sample.root,
      loop: region.isLooped === false ? undefined : (region.loop ?? sample.loop),
    });
  }

  if (zones.length === 0) throw new Error("None of the recordings of this instrument were found");

  return { sound: { kind: "zones", zones }, info: { frames: 0, channels: 2, sampleRate: 44100 } };
}

/** A wavetable that is in the preset file itself */
export async function embeddedTable(
  samples: Float32Array,
  signal?: AbortSignal,
): Promise<LoadedSound> {
  const wavetable = await onSoundThread("table", { samples }, signal);

  return {
    sound: { kind: "wavetable", wavetable },
    info: { frames: samples.length, channels: 1, sampleRate: 44100 },
  };
}

/** A wavetable of a built-in preset, by its name */
export async function computedTable(name: string, signal?: AbortSignal): Promise<LoadedSound> {
  const { frames, wavetable } = await onSoundThread("wave", { name }, signal);

  return {
    sound: { kind: "wavetable", wavetable },
    info: { frames, channels: 1, sampleRate: 44100 },
  };
}

let shapes: LoadedSound | undefined;

/** Plays in place of a wavetable that is missing */
export function defaultTable(): LoadedSound {
  shapes ??= {
    sound: { kind: "wavetable", wavetable: buildWavetable(defaultShapes()) },
    info: { frames: 9 * FRAME_SIZE, channels: 1, sampleRate: 44100 },
  };

  return shapes;
}
