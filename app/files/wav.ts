export interface Audio {
  channels: Float32Array<ArrayBuffer>[];
  sampleRate: number;
  /** For a wavetable: the number of samples in one frame */
  frameSize?: number;
  /** In samples */
  loop?: { start: number; end: number };
  /** The MIDI note that was recorded */
  root?: number;
}

const PCM = 1;
const FLOAT = 3;
const EXTENSIBLE = 0xfffe;

function reader(view: DataView, format: number, bits: number) {
  if (format === FLOAT && bits === 32) return (at: number) => view.getFloat32(at, true);
  if (format === FLOAT && bits === 64) return (at: number) => view.getFloat64(at, true);
  if (format !== PCM) return;
  if (bits === 8) return (at: number) => (view.getUint8(at) - 128) / 128;
  if (bits === 16) return (at: number) => view.getInt16(at, true) / 0x8000;
  if (bits === 32) return (at: number) => view.getInt32(at, true) / 0x80000000;

  if (bits === 24) {
    return (at: number) => (view.getUint16(at, true) + view.getInt8(at + 2) * 0x10000) / 0x800000;
  }
}

/**
 * Reads a WAV file, or returns undefined when it is something else.
 *
 * The browser can decode WAV too, but it changes the sample rate, and that would break
 * wavetables. It also leaves out the loop and the frame size.
 */
export function readWav(bytes: Uint8Array): Audio | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const text = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));

  if (bytes.length < 12 || text(0) !== "RIFF" || text(8) !== "WAVE") return;

  let format = 0;
  let bits = 0;
  let count = 0;
  let sampleRate = 44100;
  let data: { start: number; size: number } | undefined;
  const extra: Pick<Audio, "frameSize" | "loop" | "root"> = {};

  for (let at = 12; at + 8 <= bytes.length;) {
    const start = at + 8;
    const size = Math.min(view.getUint32(at + 4, true), bytes.length - start);

    switch (text(at)) {
      case "fmt ":
        format = view.getUint16(start, true);
        count = view.getUint16(start + 2, true);
        sampleRate = view.getUint32(start + 4, true);
        bits = view.getUint16(start + 14, true);
        if (format === EXTENSIBLE && size >= 26) format = view.getUint16(start + 24, true);

        break;
      case "data":
        data = { start, size };

        break;
      case "clm ": {
        // Serum writes "<!>2048 ..." here
        const found = /^<!>(\d+)/.exec(String.fromCharCode(...bytes.subarray(start, start + 12)));

        if (found) extra.frameSize = Number(found[1]);

        break;
      }
      case "smpl":
        if (size < 36) break;
        extra.root = view.getUint32(start + 12, true);

        if (view.getUint32(start + 28, true) > 0 && size >= 60) {
          extra.loop = {
            start: view.getUint32(start + 44, true),
            end: view.getUint32(start + 48, true) + 1,
          };
        }

        break;
    }

    // chunks start at an even place
    at = start + size + (size % 2);
  }

  const read = reader(view, format, bits);

  if (!data || !read || count === 0) return;

  const { start } = data;
  const width = bits / 8;
  const length = Math.floor(data.size / (width * count));
  const channels = Array.from({ length: Math.min(2, count) }, (_, channel) => {
    const samples = new Float32Array(length);

    for (let i = 0; i < length; i++) samples[i] = read(start + (i * count + channel) * width);

    return samples;
  });

  return { channels, sampleRate, ...extra };
}
