/**
 * A small CBOR codec that can write back exactly what it read.
 *
 * JavaScript has one number type, but Serum's files have integers and three sizes of floats,
 * and Serum may care about the difference. The decoder remembers the type of each number
 * next to the object that holds it, so an unchanged document encodes to the same bytes.
 */
export type CborValue =
  null | boolean | number | bigint | string | Uint8Array | CborValue[] | CborMap;

export interface CborMap {
  [key: string]: CborValue;
}

type NumberKind = "int" | "f16" | "f32" | "f64";

/** Per map: the type of each number in it, by its key */
const numberKinds = new WeakMap<CborMap, Map<string, NumberKind>>();
/** The same for lists. A wavetable is a list of 100,000 numbers and more, so this has to be fast. */
const listKinds = new WeakMap<CborValue[], (NumberKind | undefined)[]>();

/** The keys that hold integers. Every other number that the app adds is a float, as in Serum's own files. */
const INTEGER_KEYS = new Set([
  "activeClip",
  "destModuleID",
  "destModuleParamID",
  "loopbackPointNum",
  "mpeConfig",
  "mpePitchBendRange",
  "numChannels",
  "numFrames",
  "numPoints",
  "sampleRate",
  "scale",
  "source",
  "type",
]);

const MAX_DEPTH = 100;

function float16(bits: number) {
  const sign = bits & 0x8000 ? -1 : 1;
  const exponent = (bits >> 10) & 0x1f;
  const fraction = bits & 0x3ff;

  if (exponent === 0) return sign * fraction * 2 ** -24;
  if (exponent === 31) return fraction ? NaN : sign * Infinity;

  return sign * (1 + fraction / 1024) * 2 ** (exponent - 15);
}

class Decoder {
  #bytes: Uint8Array;
  #view: DataView;
  #offset = 0;
  #kind: NumberKind | undefined;

  constructor(bytes: Uint8Array) {
    this.#bytes = bytes;
    this.#view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  decode() {
    return this.#value(0);
  }

  #take(size: number) {
    const start = this.#offset;

    if (size > this.#bytes.length - start) throw new Error("The CBOR data ends too early");
    this.#offset += size;

    return start;
  }

  /** The number after the major type. `undefined` means "until the break byte". */
  #length(info: number): number | bigint | undefined {
    if (info < 24) return info;
    if (info === 24) return this.#view.getUint8(this.#take(1));
    if (info === 25) return this.#view.getUint16(this.#take(2));
    if (info === 26) return this.#view.getUint32(this.#take(4));

    if (info === 27) {
      const value = this.#view.getBigUint64(this.#take(8));

      return value <= BigInt(Number.MAX_SAFE_INTEGER) ? Number(value) : value;
    }

    if (info === 31) return undefined;
    throw new Error("Invalid CBOR length");
  }

  #isBreak() {
    if (this.#view.getUint8(this.#take(1)) === 0xff) return true;
    this.#offset--;

    return false;
  }

  #chunks(size: number | bigint | undefined, major: number) {
    if (size !== undefined) {
      const start = this.#take(Number(size));

      return this.#bytes.slice(start, start + Number(size));
    }

    const parts: Uint8Array[] = [];

    while (!this.#isBreak()) {
      const head = this.#view.getUint8(this.#take(1));
      const length = this.#length(head & 31);

      if (head >> 5 !== major || length === undefined) throw new Error("Invalid CBOR chunk");
      parts.push(this.#chunks(length, major));
    }

    const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
    let offset = 0;

    for (const part of parts) {
      result.set(part, offset);
      offset += part.length;
    }

    return result;
  }

  #child(kinds: Map<string, NumberKind>, key: string, depth: number) {
    this.#kind = undefined;

    const value = this.#value(depth + 1);

    if (typeof value === "number" && this.#kind) kinds.set(key, this.#kind);

    return value;
  }

  #value(depth: number): CborValue {
    if (depth > MAX_DEPTH) throw new Error("The CBOR data is nested too deeply");

    const head = this.#view.getUint8(this.#take(1));
    const major = head >> 5;
    const info = head & 31;

    if (major === 7) return this.#simple(info);

    const size = this.#length(info);

    if (major === 0 || major === 1) {
      if (size === undefined) throw new Error("Invalid CBOR integer");
      this.#kind = "int";
      if (typeof size === "bigint") return major === 0 ? size : -1n - size;

      return major === 0 ? size : -1 - size;
    }

    if (major === 2) return this.#chunks(size, major);
    if (major === 3) return new TextDecoder().decode(this.#chunks(size, major));
    if (major === 6) return this.#value(depth + 1);

    const more = (count: number) => (size === undefined ? !this.#isBreak() : count < Number(size));

    if (major === 4) {
      const list: CborValue[] = [];

      const kinds: (NumberKind | undefined)[] = [];

      while (more(list.length)) {
        this.#kind = undefined;

        const item = this.#value(depth + 1);

        list.push(item);
        kinds.push(typeof item === "number" ? this.#kind : undefined);
      }

      listKinds.set(list, kinds);

      return list;
    }

    const map: CborMap = {};
    const kinds = new Map<string, NumberKind>();

    for (let count = 0; more(count); count++) {
      const name = this.#value(depth + 1);
      const key = typeof name === "string" ? name : JSON.stringify(name);
      const value = this.#child(kinds, key, depth);

      if (key !== "__proto__") map[key] = value;
    }

    numberKinds.set(map, kinds);

    return map;
  }

  #simple(info: number): CborValue {
    if (info === 20) return false;
    if (info === 21) return true;
    if (info === 22 || info === 23) return null;

    if (info === 25) {
      this.#kind = "f16";

      return float16(this.#view.getUint16(this.#take(2)));
    }

    if (info === 26) {
      this.#kind = "f32";

      return this.#view.getFloat32(this.#take(4));
    }

    if (info === 27) {
      this.#kind = "f64";

      return this.#view.getFloat64(this.#take(8));
    }

    throw new Error(`Unsupported CBOR value ${info}`);
  }
}

class Encoder {
  #bytes = new Uint8Array(64 * 1024);
  #view = new DataView(this.#bytes.buffer);
  #offset = 0;

  get result() {
    return this.#bytes.slice(0, this.#offset);
  }

  #reserve(size: number) {
    const start = this.#offset;

    if (start + size > this.#bytes.length) {
      const larger = new Uint8Array(Math.max(this.#bytes.length * 2, start + size));

      larger.set(this.#bytes);
      this.#bytes = larger;
      this.#view = new DataView(larger.buffer);
    }

    this.#offset += size;

    return start;
  }

  #head(major: number, size: number | bigint) {
    const type = major << 5;

    if (size < 24) {
      this.#view.setUint8(this.#reserve(1), type | Number(size));
    } else if (size < 0x100) {
      const at = this.#reserve(2);

      this.#view.setUint8(at, type | 24);
      this.#view.setUint8(at + 1, Number(size));
    } else if (size < 0x10000) {
      const at = this.#reserve(3);

      this.#view.setUint8(at, type | 25);
      this.#view.setUint16(at + 1, Number(size));
    } else if (size < 0x100000000) {
      const at = this.#reserve(5);

      this.#view.setUint8(at, type | 26);
      this.#view.setUint32(at + 1, Number(size));
    } else {
      const at = this.#reserve(9);

      this.#view.setUint8(at, type | 27);
      this.#view.setBigUint64(at + 1, BigInt(size));
    }
  }

  #raw(bytes: Uint8Array) {
    const at = this.#reserve(bytes.length);

    this.#bytes.set(bytes, at);
  }

  #number(value: number, kind: NumberKind) {
    if (kind === "int" && Number.isSafeInteger(value)) {
      if (value >= 0) this.#head(0, value);
      else this.#head(1, -1 - value);
    } else if (kind === "f32" && Object.is(Math.fround(value), value)) {
      const at = this.#reserve(5);

      this.#view.setUint8(at, 0xfa);
      this.#view.setFloat32(at + 1, value);
    } else {
      const at = this.#reserve(9);

      this.#view.setUint8(at, 0xfb);
      this.#view.setFloat64(at + 1, value);
    }
  }

  /** `name` is the closest map key, which says what a new number is */
  write(value: CborValue, kind?: NumberKind, name = "") {
    if (value === null) {
      this.#view.setUint8(this.#reserve(1), 0xf6);
    } else if (typeof value === "boolean") {
      this.#view.setUint8(this.#reserve(1), value ? 0xf5 : 0xf4);
    } else if (typeof value === "number") {
      this.#number(value, kind ?? (INTEGER_KEYS.has(name) ? "int" : "f64"));
    } else if (typeof value === "bigint") {
      if (value >= 0n) this.#head(0, value);
      else this.#head(1, -1n - value);
    } else if (typeof value === "string") {
      const bytes = new TextEncoder().encode(value);

      this.#head(3, bytes.length);
      this.#raw(bytes);
    } else if (value instanceof Uint8Array) {
      this.#head(2, value.length);
      this.#raw(value);
    } else if (Array.isArray(value)) {
      const kinds = listKinds.get(value);

      this.#head(4, value.length);
      value.forEach((item, index) => this.write(item, kinds?.[index], name));
    } else {
      const kinds = numberKinds.get(value);
      const entries = Object.entries(value);

      this.#head(5, entries.length);

      for (const [key, item] of entries) {
        this.write(key);
        this.write(item, kinds?.get(key), key);
      }
    }
  }
}

export function decodeCbor(bytes: Uint8Array): CborValue {
  return new Decoder(bytes).decode();
}

export function encodeCbor(value: CborValue): Uint8Array {
  const encoder = new Encoder();

  encoder.write(value);

  return encoder.result;
}

/** The text, or "" when it is something else */
export const asText = (value: unknown) => (typeof value === "string" ? value : "");

export const isMap = (value: unknown): value is CborMap =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  !(value instanceof Uint8Array);
