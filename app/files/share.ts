import { WAVES } from "#presets/all-waves.ts";
import { asText, type CborMap, decodeCbor, encodeCbor, isMap } from "#serum/cbor.ts";
import { copyState, laterTable, laterWave, newPreset, tablesOf } from "#serum/document.ts";

import { onSoundThread } from "./sound-thread.ts";

import type { SerumFile } from "#serum/container.ts";

/**
 * A whole preset in a link.
 *
 * It is behind the "#", which browsers never send to a server.
 */
const START = "#sound=1.";
/** Browsers do not take addresses that are much longer */
const LONGEST = 500_000;
/** A link can come from anyone, and a small one can unpack to something huge */
const MAX_SIZE = 32 * 1024 * 1024;
/** In the place of a part that is like in a new preset */
const LIKE_NEW = 0;

export const isSoundLink = (hash: string) => hash.startsWith("#sound=");

const isSame = (a: CborMap, b: CborMap) => {
  const [first, second] = [encodeCbor(a), encodeCbor(b)];

  return first.length === second.length && first.every((byte, i) => byte === second[i]);
};

/** Takes out what every preset has, in place */
function pack(state: CborMap, fresh: CborMap) {
  for (const [key, original] of Object.entries(fresh)) {
    const own = state[key];

    if (!isMap(own) || !isMap(original)) continue;
    if (isSame(own, original)) state[key] = LIKE_NEW;
    else pack(own, original);
  }

  const second = isMap(state.wsMorph0) && state.wsMorph0.state;

  if (second && isMap(second)) pack(second, fresh);
}

function unpack(state: CborMap, fresh: CborMap) {
  for (const [key, original] of Object.entries(fresh)) {
    const own = state[key];

    if (!isMap(original)) continue;
    if (own === LIKE_NEW) state[key] = copyState(original);
    else if (isMap(own)) unpack(own, original);
  }

  const second = isMap(state.wsMorph0) && state.wsMorph0.state;

  if (second && isMap(second)) unpack(second, fresh);
}

/** The app can compute its own waves again, so a link only needs their names */
async function nameWaves(state: CborMap) {
  for (const table of tablesOf(state)) {
    const data = table.embeddedWTData;
    const later = laterWave(data);

    if (later !== undefined) table.embeddedWTData = later;
    if (later !== undefined || !Array.isArray(data)) continue;

    const name = asText(table.relativePathToWT).replace(/\.wav$/, "");

    if (!WAVES.has(name)) continue;

    const samples = await onSoundThread("samples", { name });

    if (samples.length === data.length && samples.every((value, i) => value === data[i]))
      table.embeddedWTData = name;
  }
}

function useWaves(state: CborMap) {
  for (const table of tablesOf(state)) {
    const name = table.embeddedWTData;

    if (typeof name !== "string") continue;
    if (WAVES.has(name)) table.embeddedWTData = laterTable(name);
    else delete table.embeddedWTData;
  }
}

/** Runs bytes through a (de)compressor, and stops when too many come out */
async function pipe(
  bytes: Uint8Array<ArrayBuffer>,
  through: CompressionStream | DecompressionStream,
) {
  const reader = new Blob([bytes]).stream().pipeThrough(through).getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  let size = 0;

  for (;;) {
    const { done, value } = await reader.read();

    if (done) break;
    size += value.length;

    if (size > MAX_SIZE) {
      await reader.cancel();
      throw new Error("The sound in this link is too large.");
    }

    parts.push(value);
  }

  return new Uint8Array(await new Blob(parts).arrayBuffer());
}

function toText(bytes: Uint8Array) {
  let binary = "";

  for (const byte of bytes) binary += String.fromCharCode(byte);

  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

const fromText = (text: string) =>
  Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (letter) =>
    letter.charCodeAt(0),
  );

/** Returns undefined when the sound does not fit, because it has its own wavetable inside */
export async function toLink({ header, state }: SerumFile, page: string) {
  const packed = copyState(state);

  await nameWaves(packed);
  pack(packed, newPreset().state);

  const data = encodeCbor({ header: JSON.stringify(header), state: packed });
  const text = toText(await pipe(Uint8Array.from(data), new CompressionStream("deflate-raw")));
  const link = `${page}${START}${text}`;

  return link.length > LONGEST ? undefined : link;
}

export async function fromLink(hash: string): Promise<SerumFile> {
  if (!hash.startsWith(START)) throw new Error("This link is from another version of the synth.");

  let data;

  try {
    data = decodeCbor(
      await pipe(fromText(hash.slice(START.length)), new DecompressionStream("deflate-raw")),
    );
  } catch (error) {
    throw new Error("The link is not complete. Ask for it again.", { cause: error });
  }

  if (!isMap(data) || !isMap(data.state) || typeof data.header !== "string")
    throw new Error("There is no sound in this link.");

  const header: unknown = JSON.parse(data.header);

  unpack(data.state, newPreset().state);
  useWaves(data.state);

  return {
    header: typeof header === "object" && header !== null ? { ...header } : {},
    state: data.state,
  };
}
