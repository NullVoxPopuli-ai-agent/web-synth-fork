/**
 * The outside of a `.SerumPreset` file (little endian):
 *
 *   "XferJson\0"
 *   uint64  size of the JSON
 *   JSON    name, author, tags, ...
 *   uint32  size of the data, when decompressed
 *   uint32  2, for zstd
 *   zstd    a CBOR map from module name to module
 */
import { decompress } from "fzstd";

import { type CborMap, decodeCbor, encodeCbor, isMap } from "./cbor.ts";
import { md5 } from "./md5.ts";

const MAGIC = "XferJson\0";
const ZSTD = 2;
const MAX_SIZE = 512 * 1024 * 1024;

export interface SerumFile {
  header: Record<string, unknown>;
  state: CborMap;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Where the JSON ends, from the first bytes of a file */
export const PREFIX_SIZE = MAGIC.length + 8;

export const headerEnd = (prefix: Uint8Array) =>
  prefix.length < PREFIX_SIZE
    ? 0
    : PREFIX_SIZE +
      Number(new DataView(prefix.buffer, prefix.byteOffset).getBigUint64(MAGIC.length, true));

/** Only the name, author and tags. It needs the file up to `headerEnd`. */
export function readSerumHeader(bytes: Uint8Array) {
  const text = new TextDecoder();

  if (text.decode(bytes.subarray(0, MAGIC.length)) !== MAGIC) return;

  const header: unknown = JSON.parse(text.decode(bytes.subarray(PREFIX_SIZE, headerEnd(bytes))));

  return isRecord(header) ? header : undefined;
}

export function readSerumFile(bytes: Uint8Array): SerumFile {
  const text = new TextDecoder();

  if (text.decode(bytes.subarray(0, MAGIC.length)) !== MAGIC) {
    const isSerum1 = text.decode(bytes.subarray(0, 4)) === "CcnK";

    throw new Error(
      isSerum1
        ? "This is a Serum 1 preset. Open it in Serum 2 and save it there first."
        : "This is not a Serum 2 preset.",
    );
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const headerStart = MAGIC.length + 8;
  const headerSize =
    headerStart <= bytes.length ? Number(view.getBigUint64(MAGIC.length, true)) : 0;
  const dataStart = headerStart + headerSize + 8;

  if (headerSize === 0 || dataStart > bytes.length) throw new Error("The preset file is cut off.");

  const header: unknown = JSON.parse(
    text.decode(bytes.subarray(headerStart, headerStart + headerSize)),
  );
  const size = view.getUint32(dataStart - 8, true);
  const encoding = view.getUint32(dataStart - 4, true);

  if (encoding !== ZSTD || size > MAX_SIZE) {
    throw new Error("This version of the Serum 2 format is not supported.");
  }

  const state = decodeCbor(decompress(bytes.subarray(dataStart), new Uint8Array(size)));

  if (!isMap(state)) throw new Error("The preset has no settings in it.");

  return { header: isRecord(header) ? header : {}, state };
}

/**
 * A zstd frame without compression, which every zstd decoder reads.
 * The settings are small, so a compressor is not worth its download size.
 */
function storeAsZstd(data: Uint8Array) {
  const blockSize = 128 * 1024;
  const blocks = Math.max(1, Math.ceil(data.length / blockSize));
  const result = new Uint8Array(9 + blocks * 3 + data.length);
  const view = new DataView(result.buffer);
  let offset = 9;

  view.setUint32(0, 0xfd2fb528, true);
  // one segment, with its size in 4 bytes
  view.setUint8(4, 0b10100000);
  view.setUint32(5, data.length, true);

  for (let i = 0; i < blocks; i++) {
    const block = data.subarray(i * blockSize, (i + 1) * blockSize);
    const head = (block.length << 3) | (i === blocks - 1 ? 1 : 0);

    view.setUint16(offset, head & 0xffff, true);
    view.setUint8(offset + 2, head >> 16);
    result.set(block, offset + 3);
    offset += 3 + block.length;
  }

  return result;
}

export function writeSerumFile({ header, state }: SerumFile): Uint8Array<ArrayBuffer> {
  const data = encodeCbor(state);
  const payload = storeAsZstd(data);
  const json = new TextEncoder().encode(
    // Serum writes the version as a float, and JSON.stringify does not
    JSON.stringify({ ...header, hash: md5(payload) }).replace(
      /"version":(\d+)(?=[,}])/,
      '"version":$1.0',
    ),
  );
  const headerStart = MAGIC.length + 8;
  const dataStart = headerStart + json.length + 8;
  const result = new Uint8Array(dataStart + payload.length);
  const view = new DataView(result.buffer);

  result.set(new TextEncoder().encode(MAGIC));
  view.setBigUint64(MAGIC.length, BigInt(json.length), true);
  result.set(json, headerStart);
  view.setUint32(dataStart - 8, data.length, true);
  view.setUint32(dataStart - 4, ZSTD, true);
  result.set(payload, dataStart);

  return result;
}
