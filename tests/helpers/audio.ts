/** A WAV file with 16 bits per sample */
export function wavBytes(samples: number[], sampleRate = 44100, extra: [string, number[]][] = []) {
  const chunks: [string, number[]][] = [
    [
      "fmt ",
      [...u16(1), ...u16(1), ...u32(sampleRate), ...u32(sampleRate * 2), ...u16(2), ...u16(16)],
    ],
    ...extra,
    ["data", samples.flatMap((x) => u16(Math.round(x * 0x7fff) & 0xffff))],
  ];
  const body = chunks.flatMap(([name, data]) => [
    ...text(name),
    ...u32(data.length),
    ...data,
    ...(data.length % 2 ? [0] : []),
  ]);

  return Uint8Array.from([...text("RIFF"), ...u32(body.length + 4), ...text("WAVE"), ...body]);
}

export const text = (value: string) => [...new TextEncoder().encode(value)];

const u16 = (value: number) => [value & 255, (value >> 8) & 255];

export const u32 = (value: number) => [...u16(value & 0xffff), ...u16(value >>> 16)];

export const sine = (length: number, cycles: number) =>
  Array.from({ length }, (_, i) => Math.sin((2 * Math.PI * cycles * i) / length));
